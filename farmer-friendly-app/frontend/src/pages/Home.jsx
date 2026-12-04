import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="container">
        <div style={{ maxWidth: 640, margin: '2rem 0 3rem' }}>
          <span className="page-header eyebrow">Field ledger, entry 001</span>
          <h1>One record book for the whole harvest — selling, tracking, and knowing what's next.</h1>
          <p style={{ fontSize: '1.05rem' }}>
            Kisaan Sahayak connects farmers directly with buyers, keeps a running ledger of every crop
            in the ground, and surfaces weather and advisory notes so nothing catches you off guard.
          </p>
          <div style={{ display: 'flex', gap: '0.7rem', marginTop: '1.2rem', flexWrap: 'wrap' }}>
            <Link to="/marketplace" className="btn btn-primary">Browse the marketplace</Link>
            {!user && <Link to="/register" className="btn btn-outline">Create a free account</Link>}
          </div>
        </div>

        <div className="section-divider" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
          <div className="card">
            <span className="badge badge-growing mono" style={{ marginBottom: '0.6rem' }}>01 — Sell</span>
            <h3>List your produce</h3>
            <p>Farmers post what's ready for harvest — price, quantity, unit — and buyers order directly, no middleman markup.</p>
          </div>
          <div className="card">
            <span className="badge badge-confirmed mono" style={{ marginBottom: '0.6rem' }}>02 — Track</span>
            <h3>Keep crop records</h3>
            <p>Log sowing dates, expected harvest, area under cultivation, and notes — a running ledger for every plot.</p>
          </div>
          <div className="card">
            <span className="badge badge-pending mono" style={{ marginBottom: '0.6rem' }}>03 — Plan</span>
            <h3>Read the advisory feed</h3>
            <p>Weather warnings, pest alerts, and general farming tips posted by agricultural admins, open to everyone.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
