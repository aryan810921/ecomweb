import multer from 'multer';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_request, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Image must be a JPEG, PNG, or WebP file.');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

export { allowedTypes };
