import { useState } from 'react';
import { createProduct } from '../services/api.js';

export default function ProductForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', price: '', description: '', image: null });
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  function changeImage(event) {
    const file = event.target.files?.[0];
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : '');
    setForm(current => ({ ...current, image: file || null }));
    setMessage(null);
  }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(null);
    try {
      await createProduct(form);
      setForm({ name: '', price: '', description: '', image: null });
      if (preview) URL.revokeObjectURL(preview);
      setPreview(''); event.currentTarget.reset();
      setMessage({ type: 'success', text: 'Your product is ready in the shop.' });
      await onCreated();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }
  return <section className="add-section" id="add-product"><div className="add-intro"><p className="eyebrow">MAKE IT YOURS</p><h2>Add a little<br/><em>something.</em></h2><p>Give a good thing a place on the shelf. Add its details and a photo to get started.</p><div className="add-decoration">✳ <span>Thoughtfully added</span></div></div><form className="product-form" onSubmit={submit}><div className="form-heading"><h3>New product</h3><span>ALL FIELDS REQUIRED</span></div><label>Product name<input required maxLength="120" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sunday ceramic mug"/></label><div className="form-row"><label>Price <span className="field-hint">INR</span><input required type="number" min="0.01" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00"/></label></div><label>Description<textarea required rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What makes it special?"/></label><label className="upload-label">Product image <span className="field-hint">JPEG, PNG OR WEBP · UP TO 5 MB</span><div className="upload-box">{preview ? <img className="upload-preview" src={preview} alt="Selected product preview"/> : <span className="upload-icon">＋</span>}<span><strong>{preview ? 'Choose a different image' : 'Choose an image'}</strong><small>or drop it here</small></span><input required type="file" accept="image/jpeg,image/png,image/webp" onChange={changeImage}/></div></label>{message && <p role="status" className={`form-message ${message.type}`}>{message.text}</p>}<button disabled={busy} className="button button-dark submit-button" type="submit">{busy ? <><span className="spinner spinner-light"/> Uploading…</> : <>Save product <span aria-hidden="true">↗</span></>}</button><p className="form-footnote">Your photo is stored securely in Amazon S3.</p></form></section>;
}
