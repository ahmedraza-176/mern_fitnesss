import { useState } from 'react';
import { Plus, Trash2, TrendingUp } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import WeightTrendChart from '../../components/charts/WeightTrendChart.jsx';
import { formatDate, todayKey } from '../../lib/format.js';

export default function Progress() {
  const { data, loading, reload } = useApi('/progress?limit=180');
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    setBusy(true);
    try { await api.delete(`/progress/${deleting._id}`); toast.success('Entry deleted.'); setDeleting(null); reload(); }
    catch (err) { toast.error(errorMessage(err)); }
    finally { setBusy(false); }
  };

  if (loading) return <Spinner full />;
  const entries = data?.entries || [];
  const chartData = entries.filter((e) => e.weightKg != null).slice().reverse().map((e) => ({ date: e.date.slice(0, 10), weightKg: e.weightKg }));

  return (
    <div>
      <div className="grid grid-main-side" style={{ marginBottom: 20 }}>
        <div className="card"><div className="card-title"><h2>Weight trend</h2></div><WeightTrendChart data={chartData} /></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <TrendingUp size={28} style={{ color: 'var(--accent)', marginBottom: 10 }} />
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>Log your weight, measurements or a custom metric regularly to see trends here.</p>
          <button type="button" className="button button-primary" onClick={() => setModalOpen(true)}><Plus size={15} /> Add entry</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title"><h2>History</h2></div>
        {entries.length === 0 ? <EmptyState icon={TrendingUp} title="No progress logged yet" description="Add your first entry to start tracking." /> : (
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Date</th><th>Weight</th><th>Body fat</th><th>Measurements</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e._id}>
                  <td>{formatDate(e.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td>{e.weightKg ? `${e.weightKg} kg` : '—'}</td>
                  <td>{e.bodyFatPercent ? `${e.bodyFatPercent}%` : '—'}</td>
                  <td style={{ fontSize: 11.5 }}>{Object.entries(e.measurements || {}).filter(([, v]) => v != null).map(([k, v]) => `${k.replace('Cm', '')}: ${v}cm`).join(', ') || '—'}</td>
                  <td style={{ fontSize: 11.5, maxWidth: 200 }}>{e.notes || '—'}</td>
                  <td><button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={() => setDeleting(e)} aria-label="Delete"><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <AddProgressModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); reload(); }} />
      <ConfirmDialog open={!!deleting} message="This progress entry will be permanently removed." onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={busy} />
    </div>
  );
}

function AddProgressModal({ open, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ date: todayKey(), weightKg: '', bodyFatPercent: '', chestCm: '', waistCm: '', hipsCm: '', armCm: '', thighCm: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const has = form.weightKg || form.bodyFatPercent || form.chestCm || form.waistCm || form.hipsCm || form.armCm || form.thighCm;
    if (!has) return toast.error('Enter at least one measurement.');
    setSaving(true);
    try {
      await api.post('/progress', {
        date: form.date,
        weightKg: form.weightKg ? Number(form.weightKg) : null,
        bodyFatPercent: form.bodyFatPercent ? Number(form.bodyFatPercent) : null,
        measurements: {
          chestCm: form.chestCm ? Number(form.chestCm) : null, waistCm: form.waistCm ? Number(form.waistCm) : null,
          hipsCm: form.hipsCm ? Number(form.hipsCm) : null, armCm: form.armCm ? Number(form.armCm) : null, thighCm: form.thighCm ? Number(form.thighCm) : null
        },
        notes: form.notes
      });
      toast.success('Progress saved.');
      onSaved();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Log progress">
      <form onSubmit={submit}>
        <label className="field">Date<input type="date" max={todayKey()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <div className="form-grid" style={{ marginTop: 10 }}>
          <label className="field">Weight (kg)<input type="number" min={20} max={500} step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} /></label>
          <label className="field">Body fat (%)<input type="number" min={0} max={80} step="0.1" value={form.bodyFatPercent} onChange={(e) => setForm({ ...form, bodyFatPercent: e.target.value })} /></label>
          <label className="field">Chest (cm)<input type="number" min={0} value={form.chestCm} onChange={(e) => setForm({ ...form, chestCm: e.target.value })} /></label>
          <label className="field">Waist (cm)<input type="number" min={0} value={form.waistCm} onChange={(e) => setForm({ ...form, waistCm: e.target.value })} /></label>
          <label className="field">Hips (cm)<input type="number" min={0} value={form.hipsCm} onChange={(e) => setForm({ ...form, hipsCm: e.target.value })} /></label>
          <label className="field">Arm (cm)<input type="number" min={0} value={form.armCm} onChange={(e) => setForm({ ...form, armCm: e.target.value })} /></label>
        </div>
        <label className="field" style={{ marginTop: 10 }}>Notes<textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        <div className="modal-actions">
          <button type="button" className="button button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save entry'}</button>
        </div>
      </form>
    </Modal>
  );
}
