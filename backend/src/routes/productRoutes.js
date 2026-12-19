import { Router } from 'express';
import { createProduct, getProduct, getProducts } from '../controllers/productController.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', uploadImage.single('image'), createProduct);
export default router;
