import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['GENERAL', 'WEATHER', 'PEST', 'SOIL'];

export default function Advisory() {
  const { user } = useAuth();
  const [advisories, setAdvisories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', content: '', category: 'GENERAL' });
  const [posting, setPosting] = useState(false);
  const [message, setMessage] = useState(null);

  const load = async (category) => {
    setLoading(true);
    try {
      const { data } = await api.get('/advisories/public', {
        params: category && category !== 'ALL' ? { category } : {},
      });
      setAdvisories(data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load advisories right now.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(activeCategory); }, [activeCategory]);

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    setMessage(null);
    try {
      await api.post('/advisories', form);
      setForm({ title: '', content: '', category: 'GENERAL' });
      setMessage({ type: 'success', text: 'Advisory posted.' });
      load(activeCategory);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not post advisory.' });
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/advisories/${id}`);
      load(activeCategory);
    } catch (err) {
      setMessage({ type: 'error', text: 'Could not delete this advisory.' });
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Notices from the field office</span>
            <h1>Advisory feed</h1>
          </div>
        </div>

        <div className="tabs">
          {['ALL', ...CATEGORIES].map((c) => (
            <button key={c} className={activeCategory === c ? 'active' : ''} onClick={() => setActiveCategory(c)}>
              {c.charAt(0) + c.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {user && user.role === 'ADMIN' && (
          <div className="card" style={{ marginBottom: '1.6rem' }}>
            <h3>Post a new advisory</h3>
            <form onSubmit={handlePost}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="title">Title</label>
                  <input id="title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="category">Category</label>
                  <select id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="content">Content</label>
                <textarea id="content" rows={3} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>
              <button className="btn btn-primary" type="submit" disabled={posting}>
                {posting ? 'Posting…' : 'Post advisory'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <p className="spinner-inline">Loading advisories…</p>
        ) : advisories.length === 0 ? (
          <div className="empty-state">
            <h3>Nothing posted yet</h3>
            <p>Advisory notes will show up here as soon as they're published.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {advisories.map((a) => (
              <div className="card" key={a.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div>
                    <span className="badge badge-confirmed" style={{ marginBottom: '0.5rem' }}>{a.category}</span>
                    <h3 style={{ marginBottom: '0.3rem' }}>{a.title}</h3>
                  </div>
                  {user && user.role === 'ADMIN' && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>Delete</button>
                  )}
                </div>
                <p>{a.content}</p>
                <p className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-soil)' }}>
                  Posted by {a.postedBy} · {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
