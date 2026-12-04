import { useEffect, useState } from 'react';
import api from '../api/axios';

const badgeClass = (status) => ({
  PENDING: 'badge-pending',
  CONFIRMED: 'badge-confirmed',
  SHIPPED: 'badge-shipped',
  DELIVERED: 'badge-delivered',
  CANCELLED: 'badge-cancelled',
}[status] || 'badge-pending');

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api.get('/orders/as-buyer')
      .then(({ data }) => setOrders(data))
      .catch(() => setMessage({ type: 'error', text: 'Could not load your orders.' }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Your basket, tracked</span>
            <h1>My orders</h1>
          </div>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {loading ? (
          <p className="spinner-inline">Loading your orders…</p>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Head to the marketplace to place your first order.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Product</th><th>Farmer</th><th>Qty</th><th>Total</th><th>Status</th><th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.productName}</td>
                    <td>{o.farmerName}</td>
                    <td className="num">{o.quantity}</td>
                    <td className="num">₹{o.totalPrice}</td>
                    <td><span className={`badge ${badgeClass(o.status)}`}>{o.status}</span></td>
                    <td className="num">{new Date(o.orderDate).toLocaleDateString()}</td>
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
