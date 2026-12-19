import { fileTypeFromBuffer } from 'file-type';
import { v4 as uuidv4 } from 'uuid';
import { allowedTypes } from '../middleware/upload.js';
import { createImageUrl, deleteImage, uploadImage } from '../services/s3Service.js';
import { findProduct, insertProduct, listProducts } from '../services/productService.js';

const validMimeByExtension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function getProducts(_request, response) {
  response.json(await listProducts());
}

export async function getProduct(request, response) {
  if (!/^\d+$/.test(request.params.id)) return response.status(404).json({ error: 'Product not found.' });
  const product = await findProduct(request.params.id);
  if (!product) return response.status(404).json({ error: 'Product not found.' });
  response.json(product);
}

export async function createProduct(request, response) {
  const name = typeof request.body.name === 'string' ? request.body.name.trim() : '';
  const description = typeof request.body.description === 'string' ? request.body.description.trim() : '';
  const price = Number(request.body.price);
  if (!name || name.length > 120) return response.status(400).json({ error: 'Product name is required and must be 120 characters or fewer.' });
  if (!Number.isFinite(price) || price <= 0 || Math.round(price * 100) !== price * 100 || price >= 100000000) return response.status(400).json({ error: 'Enter a valid price greater than zero with up to two decimal places.' });
  if (!description) return response.status(400).json({ error: 'Product description is required.' });
  if (!request.file) return response.status(400).json({ error: 'A product image is required in the image field.' });

  const detectedType = await fileTypeFromBuffer(request.file.buffer);
  if (!detectedType || !allowedTypes.has(detectedType.mime) || request.file.mimetype !== detectedType.mime) {
    return response.status(400).json({ error: 'Image content must be a valid JPEG, PNG, or WebP file.' });
  }
  const imageKey = `products/${uuidv4()}.${validMimeByExtension[detectedType.mime]}`;
  try {
    await uploadImage({ key: imageKey, buffer: request.file.buffer, contentType: detectedType.mime });
  } catch (error) {
    console.error('S3 image upload failed:', error.message);
    const problem = new Error('The product image could not be uploaded to storage. Please try again.');
    problem.status = 502;
    throw problem;
  }

  let imageUrl;
  try {
    imageUrl = await createImageUrl(imageKey);
  } catch (error) {
    console.error('Could not create a signed URL for the uploaded image:', error.message);
    try { await deleteImage(imageKey); }
    catch (cleanupError) { console.error('Could not clean up image after signed URL failure:', cleanupError.message); }
    const problem = new Error('The product image could not be prepared for display. Please try again.');
    problem.status = 502;
    throw problem;
  }

  let row;
  try {
    row = await insertProduct({ name, price, description, imageKey });
  } catch (error) {
    try { await deleteImage(imageKey); }
    catch (cleanupError) { console.error('Could not clean up uploaded image after database failure:', cleanupError.message); }
    console.error('Product database insert failed:', error.message);
    const problem = new Error('The product could not be saved to the database. Please try again.');
    problem.status = 503;
    throw problem;
  }

  response.status(201).json({ ...row, price: Number(row.price), imageUrl });
}
