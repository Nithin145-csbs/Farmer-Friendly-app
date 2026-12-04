import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { name: '', category: '', price: '', quantity: '', unit: '', description: '', imageUrl: '' };

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products/mine');
      setProducts(data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load your listings.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name, category: p.category || '', price: p.price, quantity: p.quantity,
      unit: p.unit || '', description: p.description || '', imageUrl: p.imageUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const payload = {
      ...form,
      price: parseFloat(form.price),
      quantity: parseFloat(form.quantity),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage({ type: 'success', text: 'Listing updated.' });
      } else {
        await api.post('/products', payload);
        setMessage({ type: 'success', text: 'Listing created.' });
      }
      cancelEdit();
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not save this listing.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      load();
    } catch {
      setMessage({ type: 'error', text: 'Could not delete this listing.' });
    }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/products/${id}/toggle-availability`);
      load();
    } catch {
      setMessage({ type: 'error', text: 'Could not update availability.' });
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Field to market</span>
            <h1>My produce listings</h1>
          </div>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        <div className="card" style={{ marginBottom: '1.8rem' }}>
          <h3>{editingId ? 'Edit listing' : 'Add a new listing'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Produce name</label>
                <input id="name" name="name" required value={form.name} onChange={handleChange} placeholder="e.g. Tomatoes" />
              </div>
              <div className="field">
                <label htmlFor="category">Category</label>
                <input id="category" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Vegetables" />
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="price">Price per unit (₹)</label>
                <input id="price" name="price" type="number" step="0.01" min="0" required value={form.price} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="quantity">Quantity available</label>
                <input id="quantity" name="quantity" type="number" step="any" min="0" required value={form.quantity} onChange={handleChange} />
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="unit">Unit</label>
                <input id="unit" name="unit" value={form.unit} onChange={handleChange} placeholder="kg, dozen, crate…" />
              </div>
              <div className="field">
                <label htmlFor="imageUrl">Image URL</label>
                <input id="imageUrl" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="Optional" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea id="description" name="description" rows={2} value={form.description} onChange={handleChange} />
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Update listing' : 'Create listing'}
              </button>
              {editingId && <button type="button" className="btn btn-ghost" onClick={cancelEdit}>Cancel</button>}
            </div>
          </form>
        </div>

        {loading ? (
          <p className="spinner-inline">Loading your listings…</p>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No listings yet</h3>
            <p>Add your first produce listing above.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Name</th><th>Category</th><th>Price</th><th>Qty</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category || '—'}</td>
                    <td className="num">₹{p.price}/{p.unit || 'unit'}</td>
                    <td className="num">{p.quantity} {p.unit || 'unit'}</td>
                    <td>
                      <span className={`badge ${p.available ? 'badge-growing' : 'badge-cancelled'}`}>
                        {p.available ? 'Available' : 'Hidden'}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => startEdit(p)}>Edit</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleToggle(p.id)}>
                          {p.available ? 'Hide' : 'Show'}
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
