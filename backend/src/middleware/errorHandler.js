export function notFound(_request, response) {
  response.status(404).json({ error: 'The requested endpoint was not found.' });
}

export function errorHandler(error, _request, response, _next) {
  const status = error.status || (error.name === 'MulterError' ? (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400) : 500);
  if (status >= 500) console.error('Request failed:', error.message);
  let message = error.message || 'Something went wrong. Please try again.';
  if (error.name === 'MulterError' && error.code === 'LIMIT_FILE_SIZE') message = 'Image must be 5 MB or smaller.';
  else if (error.name === 'MulterError') message = 'Upload one image using the image field.';
  else if (status >= 500) message = 'The server could not complete your request. Please try again later.';
  response.status(status).json({ error: message });
}
