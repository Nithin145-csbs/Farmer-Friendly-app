import { useEffect, useState } from 'react';
import api from '../api/axios';

const TABS = ['Users', 'Products', 'Orders'];

const orderBadge = (status) => ({
  PENDING: 'badge-pending',
  CONFIRMED: 'badge-confirmed',
  SHIPPED: 'badge-shipped',
  DELIVERED: 'badge-delivered',
  CANCELLED: 'badge-cancelled',
}[status] || 'badge-pending');

export default function AdminPanel() {
  const [tab, setTab] = useState('Users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, u, p, o] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/products'),
        api.get('/admin/orders'),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setProducts(p.data);
      setOrders(o.data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load admin data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const toggleUser = async (id, active) => {
    try {
      await api.patch(`/admin/users/${id}/${active ? 'deactivate' : 'activate'}`);
      loadAll();
    } catch {
      setMessage({ type: 'error', text: 'Could not update this user.' });
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Field office</span>
            <h1>Admin panel</h1>
          </div>
        </div>

        <div className="stat-grid">
          <div className="card stat-card">
            <div className="label">Total users</div>
            <div className="value">{stats?.totalUsers ?? '—'}</div>
          </div>
          <div className="card stat-card">
            <div className="label">Farmers</div>
            <div className="value">{stats?.totalFarmers ?? '—'}</div>
          </div>
          <div className="card stat-card">
            <div className="label">Buyers</div>
            <div className="value">{stats?.totalBuyers ?? '—'}</div>
          </div>
          <div className="card stat-card">
            <div className="label">Listings</div>
            <div className="value">{stats?.totalProducts ?? '—'}</div>
          </div>
          <div className="card stat-card">
            <div className="label">Orders</div>
            <div className="value">{stats?.totalOrders ?? '—'}</div>
          </div>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {loading ? (
          <p className="spinner-inline">Loading…</p>
        ) : tab === 'Users' ? (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Location</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td><span className="badge badge-confirmed">{u.role}</span></td>
                    <td>{u.location || '—'}</td>
                    <td>
                      <span className={`badge ${u.active ? 'badge-growing' : 'badge-cancelled'}`}>
                        {u.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>
                      {u.role !== 'ADMIN' && (
                        <button
                          className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-outline'}`}
                          onClick={() => toggleUser(u.id, u.active)}
                        >
                          {u.active ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'Products' ? (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr><th>Name</th><th>Farmer</th><th>Category</th><th>Price</th><th>Qty</th><th>Status</th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.farmerName}</td>
                    <td>{p.category || '—'}</td>
                    <td className="num">₹{p.price}/{p.unit || 'unit'}</td>
                    <td className="num">{p.quantity} {p.unit || 'unit'}</td>
                    <td>
                      <span className={`badge ${p.available ? 'badge-growing' : 'badge-cancelled'}`}>
                        {p.available ? 'Available' : 'Hidden'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr><th>Product</th><th>Farmer</th><th>Buyer</th><th>Qty</th><th>Total</th><th>Status</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.productName}</td>
                    <td>{o.farmerName}</td>
                    <td>{o.buyerName}</td>
                    <td className="num">{o.quantity}</td>
                    <td className="num">₹{o.totalPrice}</td>
                    <td><span className={`badge ${orderBadge(o.status)}`}>{o.status}</span></td>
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
