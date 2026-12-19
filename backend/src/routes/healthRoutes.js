import { Router } from 'express';
import { checkDatabase } from '../db/connection.js';

const router = Router();
router.get('/', async (_request, response) => {
  try { await checkDatabase(); response.json({ status: 'ok', database: 'connected' }); }
  catch (error) { console.error('Health check database connection failed:', error.message); response.status(503).json({ status: 'error', database: 'unavailable', error: 'The database is unavailable.' }); }
});
export default router;
