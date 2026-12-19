const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api').replace(/\/$/, '');

async function request(path, options) {
  let response;
  try { response = await fetch(`${API_BASE_URL}${path}`, options); }
  catch { throw new Error('Could not reach the store API. Check that the backend is running.'); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export const getProducts = () => request('/products');
export function createProduct(fields) {
  const body = new FormData();
  body.append('name', fields.name);
  body.append('price', fields.price);
  body.append('description', fields.description);
  body.append('image', fields.image);
  return request('/products', { method: 'POST', body });
}
