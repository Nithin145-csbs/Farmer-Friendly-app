import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { cropName: '', areaInAcres: '', sowingDate: '', expectedHarvestDate: '', status: 'GROWING', notes: '' };
const STATUS_OPTIONS = ['GROWING', 'HARVESTED', 'FAILED'];

export default function CropRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/crop-records');
      setRecords(data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load your crop records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (r) => {
    setEditingId(r.id);
    setForm({
      cropName: r.cropName, areaInAcres: r.areaInAcres ?? '', sowingDate: r.sowingDate ?? '',
      expectedHarvestDate: r.expectedHarvestDate ?? '', status: r.status, notes: r.notes || '',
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
      areaInAcres: form.areaInAcres === '' ? null : parseFloat(form.areaInAcres),
      sowingDate: form.sowingDate || null,
      expectedHarvestDate: form.expectedHarvestDate || null,
    };
    try {
      if (editingId) {
        await api.put(`/crop-records/${editingId}`, payload);
        setMessage({ type: 'success', text: 'Record updated.' });
      } else {
        await api.post('/crop-records', payload);
        setMessage({ type: 'success', text: 'Record added.' });
      }
      cancelEdit();
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not save this record.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/crop-records/${id}`);
      load();
    } catch {
      setMessage({ type: 'error', text: 'Could not delete this record.' });
    }
  };

  const badgeClass = (status) => {
    if (status === 'HARVESTED') return 'badge-harvested';
    if (status === 'FAILED') return 'badge-failed';
    return 'badge-growing';
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Field notebook</span>
            <h1>Crop records</h1>
          </div>
        </div>

        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        <div className="card" style={{ marginBottom: '1.8rem' }}>
          <h3>{editingId ? 'Edit record' : 'Log a new crop'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="cropName">Crop name</label>
                <input id="cropName" name="cropName" required value={form.cropName} onChange={handleChange} placeholder="e.g. Wheat" />
              </div>
              <div className="field">
                <label htmlFor="areaInAcres">Area (acres)</label>
                <input id="areaInAcres" name="areaInAcres" type="number" step="any" min="0" value={form.areaInAcres} onChange={handleChange} />
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="sowingDate">Sowing date</label>
                <input id="sowingDate" name="sowingDate" type="date" value={form.sowingDate} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="expectedHarvestDate">Expected harvest date</label>
                <input id="expectedHarvestDate" name="expectedHarvestDate" type="date" value={form.expectedHarvestDate} onChange={handleChange} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" value={form.status} onChange={handleChange}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="notes">Notes</label>
              <textarea id="notes" name="notes" rows={2} value={form.notes} onChange={handleChange} placeholder="Irrigation, pest sightings, anything worth remembering" />
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Update record' : 'Add record'}
              </button>
              {editingId && <button type="button" className="btn btn-ghost" onClick={cancelEdit}>Cancel</button>}
            </div>
          </form>
        </div>

        {loading ? (
          <p className="spinner-inline">Loading your records…</p>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <h3>No crop records yet</h3>
            <p>Log your first crop above to start the ledger.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Crop</th><th>Area</th><th>Sown</th><th>Expected harvest</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.cropName}</td>
                    <td className="num">{r.areaInAcres ?? '—'}</td>
                    <td className="num">{r.sowingDate || '—'}</td>
                    <td className="num">{r.expectedHarvestDate || '—'}</td>
                    <td><span className={`badge ${badgeClass(r.status)}`}>{r.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => startEdit(r)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Delete</button>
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
