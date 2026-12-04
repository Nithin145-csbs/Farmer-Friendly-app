import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(user?.role === 'ADMIN');

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.get('/admin/stats')
        .then(({ data }) => setStats(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Entry for today</span>
            <h1>Welcome back, {user?.fullName?.split(' ')[0]}</h1>
          </div>
          <span className="badge badge-confirmed">{user?.role}</span>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="stat-grid">
            <div className="card stat-card">
              <div className="label">Total users</div>
              <div className="value">{loading ? '—' : stats?.totalUsers ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Farmers</div>
              <div className="value">{loading ? '—' : stats?.totalFarmers ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Buyers</div>
              <div className="value">{loading ? '—' : stats?.totalBuyers ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Listings</div>
              <div className="value">{loading ? '—' : stats?.totalProducts ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Orders</div>
              <div className="value">{loading ? '—' : stats?.totalOrders ?? 0}</div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
          {user?.role === 'FARMER' && (
            <>
              <Link to="/my-products" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-growing mono" style={{ marginBottom: '0.6rem' }}>Produce</span>
                <h3>My listings</h3>
                <p>Add, edit, or take down produce you have for sale.</p>
              </Link>
              <Link to="/crop-records" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-confirmed mono" style={{ marginBottom: '0.6rem' }}>Ledger</span>
                <h3>Crop records</h3>
                <p>Track sowing dates, harvest windows, and field notes.</p>
              </Link>
              <Link to="/farmer-orders" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-pending mono" style={{ marginBottom: '0.6rem' }}>Orders</span>
                <h3>Incoming orders</h3>
                <p>Confirm, ship, and mark orders as delivered.</p>
              </Link>
            </>
          )}

          {user?.role === 'BUYER' && (
            <>
              <Link to="/marketplace" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-growing mono" style={{ marginBottom: '0.6rem' }}>Browse</span>
                <h3>Marketplace</h3>
                <p>Find fresh produce listed directly by farmers.</p>
              </Link>
              <Link to="/my-orders" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-confirmed mono" style={{ marginBottom: '0.6rem' }}>Orders</span>
                <h3>My orders</h3>
                <p>Track the status of everything you've ordered.</p>
              </Link>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <Link to="/admin" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-growing mono" style={{ marginBottom: '0.6rem' }}>Manage</span>
                <h3>Admin panel</h3>
                <p>Review users, listings, and orders across the platform.</p>
              </Link>
              <Link to="/advisory" className="card" style={{ textDecoration: 'none' }}>
                <span className="badge badge-confirmed mono" style={{ marginBottom: '0.6rem' }}>Publish</span>
                <h3>Advisory feed</h3>
                <p>Post weather, pest, or soil notices for every farmer.</p>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
