import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(here, '../..');
const required = ['DATABASE_URL', 'AWS_REGION', 'S3_BUCKET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

export const config = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  databaseSsl: (process.env.DATABASE_SSL || 'false').toLowerCase() === 'true',
  rdsCaCertPath: process.env.RDS_CA_CERT_PATH ? path.resolve(backendRoot, process.env.RDS_CA_CERT_PATH) : null,
  awsRegion: process.env.AWS_REGION,
  s3Bucket: process.env.S3_BUCKET,
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim()),
};
