import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ProductList from './components/ProductList.jsx';
import ProductForm from './components/ProductForm.jsx';
import { getProducts } from './services/api.js';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadProducts = useCallback(async () => {
    setLoading(true); setError('');
    try { setProducts(await getProducts()); }
    catch (problem) { setError(problem.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadProducts(); }, [loadProducts]);
  return <><Header/><main><Hero/><ProductList products={products} loading={loading} error={error} onRetry={loadProducts}/><ProductForm onCreated={loadProducts}/></main><footer><a className="wordmark" href="#home"><span className="brand-mark">l.</span> little goods</a><span>A little good goes a long way.</span><span>MADE FOR THE EVERYDAY · EST. 2025</span></footer></>;
}
