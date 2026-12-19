# Little Goods

A small learning storefront built with React, Express, Amazon RDS PostgreSQL, and a private Amazon S3 bucket. The browser talks only to the Express API. The API stores product details in PostgreSQL and stores image files in S3; product records contain the S3 key rather than a public URL.

## Project structure

```text
.
├── frontend/                 React/Vite storefront
│   ├── public/
│   └── src/
│       ├── components/        Header, hero, catalogue, product form and cards
│       ├── services/          API requests
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── backend/                  Express API and AWS/PostgreSQL integration
│   ├── certs/                Optional RDS CA certificate (not committed)
│   └── src/
│       ├── config/            Environment configuration
│       ├── controllers/       HTTP product actions and validation
│       ├── db/                PostgreSQL connection pool
│       ├── middleware/        Image upload and error handling
│       ├── routes/            Health and product endpoints
│       ├── services/          PostgreSQL product queries and S3 operations
│       ├── app.js
│       └── server.js
├── database/                 PostgreSQL schema and seed notes
└── README.md
```

## Technology

- Frontend: React, Vite, JavaScript, HTML, CSS
- Backend: Node.js, Express, `pg`, Multer, AWS SDK for JavaScript v3
- Database: Amazon RDS for PostgreSQL
- Image storage: private Amazon S3 bucket
- Deployment target: Ubuntu EC2

## How the parts communicate

The React app calls `GET /api/products` and `POST /api/products` on the Express API. On upload, the browser sends a multipart form with the file field named `image`. Express validates the fields and image bytes, uploads the image to the private bucket, then inserts the product and S3 key into RDS using a parameterized query. If that insert fails, Express attempts to delete the uploaded object. Product reads ask S3 for a one-hour presigned GET URL and return it as `imageUrl`; the database never stores that temporary URL. The frontend displays `imageUrl` directly.

## 1. Create AWS resources

Create an RDS PostgreSQL database and a private S3 bucket in the AWS region you plan to use. Keep S3 Block Public Access enabled. The RDS database should be reachable from the EC2 instance's security group on TCP port 5432. The EC2 security group should allow inbound web traffic (for example, TCP 80) and SSH only from your own address. For local learning, allow your computer to reach the API port 4000 only while testing and restrict that rule to your IP.

Attach an EC2 instance role with permission limited to the bucket and `products/*` objects. An example policy is:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"], "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/products/*" }
  ]
}
```

The role is discovered through the AWS SDK default credential provider chain. Do not put AWS access keys in `.env` or source files. If testing from a personal computer instead of EC2, configure the AWS CLI profile using AWS's normal credential setup; the application still uses the SDK default provider chain.

## 2. Configure PostgreSQL

Run the schema from the project root using `psql` with your RDS connection details:

```bash
psql "host=YOUR-RDS-ENDPOINT port=5432 dbname=ecommerce user=YOUR_USER sslmode=require" -f database/schema.sql
```

The `products` table has an identity primary key, required name and price, description, S3 `image_key`, and creation timestamp. `database/seed.sql` intentionally adds no fake products; create a real product in the app so its required image is stored in S3.

## 3. Configure the backend

In a terminal, from the project root:

```bash
cd backend
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` in place of `cp`.

Edit `backend/.env` and set `DATABASE_URL`, `S3_BUCKET`, `AWS_REGION`, `CORS_ORIGIN`, and `DATABASE_SSL=true`. A typical connection URL is `postgresql://USER:PASSWORD@RDS-ENDPOINT:5432/ecommerce`. URL-encode special characters in the password. Set `RDS_CA_CERT_PATH=./certs/global-bundle.pem` and place the current AWS RDS CA bundle at that path for certificate-verified TLS. If the certificate path is blank, the driver still verifies the server certificate using the system trust store. Do not set `rejectUnauthorized` to false.

The app resolves a relative `RDS_CA_CERT_PATH` from the backend folder. `.env` and certificate files are ignored by Git.

## 4. Configure and start the frontend

From the project root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `frontend/.env` to the API's base URL, for example `http://localhost:4000/api`. On EC2, set it to the address/domain through which the browser can reach your backend (for example `http://EC2-PUBLIC-IP/api` if a web server proxies `/api` to port 4000). Restart Vite after changing environment values. Vite listens on `0.0.0.0` for EC2 testing.

## 5. Start the backend

From the project root, in a separate terminal:

```bash
cd backend
npm run dev
```

The API listens on `0.0.0.0:4000`. Set `CORS_ORIGIN` to the exact frontend origin (comma-separated origins are supported), such as `http://localhost:5173`. In production, set it to the origin serving the frontend. The health route checks database connectivity at `http://localhost:4000/api/health`.

## 6. Add and verify a product

Open the Vite URL printed in the frontend terminal, choose **Add product**, provide its name, positive price, description, and JPEG/PNG/WebP image (5 MB maximum), then save. The form shows upload progress and backend errors. After success the catalogue reloads.

Verify the private object exists in S3 under `products/` using the AWS console or:

```bash
aws s3api list-objects-v2 --bucket YOUR_BUCKET_NAME --prefix products/
```

Verify its row in PostgreSQL:

```bash
psql "host=YOUR-RDS-ENDPOINT port=5432 dbname=ecommerce user=YOUR_USER sslmode=require" -c "SELECT id, name, price, image_key, created_at FROM products ORDER BY created_at DESC;"
```

`image_key` should look like `products/<uuid>.<extension>`. Signed image URLs are generated when the API reads products and expire after one hour.

## 7. Deploy on Ubuntu EC2

Install a supported Node.js release and Git on the Ubuntu instance, copy/clone this project, and create the two `.env` files on the instance. Set the backend environment to the private RDS endpoint, bucket, region, and browser origin. Attach the EC2 role described above and allow EC2-to-RDS traffic in the RDS security group. Run the schema from a host that can reach the database if it has not been created.

Build the frontend and install/start the backend from the project root:

```bash
cd frontend
npm install
npm run build
cd ../backend
npm install
npm start
```

Vite's production output is `frontend/dist`. Serve those static files using a web server such as Nginx (installed and configured separately) and proxy `/api` to `http://127.0.0.1:4000`; this keeps the browser API URL on the same origin. Keep the Node process running with a process manager or a systemd service configured by you. Do not expose PostgreSQL publicly. Open the site at the EC2 public DNS name/domain over HTTP or HTTPS according to your web server setup.

## API reference

| Method | Path | Result |
|---|---|---|
| GET | `/api/health` | API and database health |
| GET | `/api/products` | Product list with temporary `imageUrl` values |
| GET | `/api/products/:id` | One product with a temporary `imageUrl` |
| POST | `/api/products` | Create a product (`multipart/form-data`, file field `image`) |

The project source implements these AWS integrations but has not been connected to a real AWS account in this workspace. Successful AWS operation depends on valid AWS resources, network/security group configuration, the EC2 role permissions, and environment settings.
