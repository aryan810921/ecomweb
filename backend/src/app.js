import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';
import healthRoutes from './routes/healthRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
app.use(cors({ origin(origin, callback) {
  if (!origin || config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('This origin is not allowed by the CORS configuration.'));
} }));
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/products', productRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
