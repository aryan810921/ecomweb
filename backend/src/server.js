import app from './app.js';
import { config } from './config/config.js';
import { pool } from './db/connection.js';

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`Little Goods API listening on 0.0.0.0:${config.port}`);
});

function stop() {
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
