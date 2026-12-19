import { pool } from '../db/connection.js';
import { createImageUrl } from './s3Service.js';

const fields = 'id, name, price, description, image_key, created_at';

async function withImageUrl(row) {
  try {
    const imageUrl = await createImageUrl(row.image_key);
    return { ...row, price: Number(row.price), imageUrl };
  } catch (error) {
    console.error('Could not create a signed URL for product image:', error.message);
    const problem = new Error('Could not prepare a product image. Please try again later.');
    problem.status = 502;
    throw problem;
  }
}

export async function listProducts() {
  const { rows } = await pool.query(`SELECT ${fields} FROM products ORDER BY created_at DESC, id DESC`);
  return Promise.all(rows.map(withImageUrl));
}

export async function findProduct(id) {
  const { rows } = await pool.query(`SELECT ${fields} FROM products WHERE id = $1`, [id]);
  return rows[0] ? withImageUrl(rows[0]) : null;
}

export async function insertProduct({ name, price, description, imageKey }) {
  const { rows } = await pool.query(
    `INSERT INTO products (name, price, description, image_key) VALUES ($1, $2, $3, $4) RETURNING ${fields}`,
    [name, price, description, imageKey],
  );
  return rows[0];
}
