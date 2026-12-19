import fs from 'node:fs';
import pg from 'pg';
import { config } from '../config/config.js';

const ssl = config.databaseSsl
  ? { rejectUnauthorized: true, ...(config.rdsCaCertPath ? { ca: fs.readFileSync(config.rdsCaCertPath, 'utf8') } : {}) }
  : false;

export const pool = new pg.Pool({ connectionString: config.databaseUrl, ssl });
pool.on('error', error => console.error('Unexpected PostgreSQL pool error:', error.message));

export async function checkDatabase() {
  await pool.query('SELECT 1');
}
