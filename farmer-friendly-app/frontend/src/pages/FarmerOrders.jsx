import { useEffect, useState } from 'react';
import api from '../api/axios';

const STATUS_FLOW = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const badgeClass = (status) => ({
  PENDING: 'badge-pending',
  CONFIRMED: 'badge-confirmed',
  SHIPPED: 'badge-shipped',
  DELIVERED: 'badge-delivered',
  CANCELLED: 'badge-cancelled',
}[status] || 'badge-pending');

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/as-farmer');
      setOrders(data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load your orders.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not update order status.' });
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Fulfilment</span>
            <h1>Incoming orders</h1>
          </div>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {loading ? (
          <p className="spinner-inline">Loading orders…</p>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Orders placed against your listings will show up here.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Product</th><th>Buyer</th><th>Qty</th><th>Total</th><th>Status</th><th>Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.productName}</td>
                    <td>{o.buyerName}</td>
                    <td className="num">{o.quantity}</td>
                    <td className="num">₹{o.totalPrice}</td>
                    <td><span className={`badge ${badgeClass(o.status)}`}>{o.status}</span></td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        style={{ border: '1.5px solid var(--color-line)', borderRadius: 6, padding: '0.35rem 0.5rem' }}
                      >
                        {STATUS_FLOW.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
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
