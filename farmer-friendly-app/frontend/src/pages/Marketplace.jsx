import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Marketplace() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [orderTarget, setOrderTarget] = useState(null);
  const [orderQty, setOrderQty] = useState('');
  const [message, setMessage] = useState(null);
  const [placing, setPlacing] = useState(false);

  const fetchProducts = async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.get('/products/browse', { params: q ? { search: q } : {} });
      setProducts(data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load the marketplace right now.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(search);
  };

  const openOrder = (product) => {
    setMessage(null);
    setOrderTarget(product);
    setOrderQty('');
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      await api.post('/orders', { productId: orderTarget.id, quantity: parseFloat(orderQty) });
      setMessage({ type: 'success', text: `Order placed for ${orderTarget.name}.` });
      setOrderTarget(null);
      fetchProducts(search);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not place the order.' });
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Fresh from the field</span>
            <h1>Marketplace</h1>
          </div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              className="field-input"
              style={{ border: '1.5px solid var(--color-line)', borderRadius: 6, padding: '0.55rem 0.8rem', minWidth: 220 }}
              placeholder="Search produce…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-outline" type="submit">Search</button>
          </form>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {loading ? (
          <p className="spinner-inline">Loading listings…</p>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No produce listed yet</h3>
            <p>Check back soon, or try a different search term.</p>
          </div>
        ) : (
          <div className="produce-grid">
            {products.map((p) => (
              <div className="produce-card" key={p.id}>
                {p.category && <span className="produce-card__tag">{p.category}</span>}
                <div className="produce-card__body">
                  <h3 style={{ marginBottom: 0 }}>{p.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.86rem' }}>{p.description || 'No description provided.'}</p>
                  <div className="produce-card__price">₹{p.price} <span className="produce-card__unit">/ {p.unit || 'unit'}</span></div>
                  <div className="produce-card__meta">
                    <span>{p.quantity} {p.unit || 'unit'} available</span>
                    <span>{p.farmerName}</span>
                  </div>
                  {user && user.role === 'BUYER' && (
                    <button className="btn btn-primary btn-sm" style={{ marginTop: '0.4rem' }} onClick={() => openOrder(p)}>
                      Order this
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {orderTarget && (
        <div className="modal-backdrop" onClick={() => setOrderTarget(null)}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Order {orderTarget.name}</h3>
            <p style={{ fontSize: '0.85rem' }}>
              ₹{orderTarget.price} per {orderTarget.unit || 'unit'} · {orderTarget.quantity} {orderTarget.unit || 'unit'} available
            </p>
            <form onSubmit={submitOrder}>
              <div className="field">
                <label htmlFor="qty">Quantity ({orderTarget.unit || 'unit'})</label>
                <input
                  id="qty" type="number" step="any" min="0.1" max={orderTarget.quantity}
                  required value={orderQty} onChange={(e) => setOrderQty(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setOrderTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={placing}>
                  {placing ? 'Placing…' : 'Confirm order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
