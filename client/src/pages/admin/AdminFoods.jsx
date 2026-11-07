import { useState } from 'react';
import { Plus, Trash2, Search, Apple } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Modal from '../../components/ui/Modal.jsx';

export default function AdminFoods() {
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useApi(`/admin/foods${search ? `?search=${encodeURIComponent(search)}` : ''}`, [search]);
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const remove = async (id) => {
    try { await api.delete(`/admin/foods/${id}`); toast.success('Removed.'); reload(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="card">
      <div className="card-title">
        <h2>Food catalogue</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--text-muted)' }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" style={{ paddingLeft: 32, border: '1px solid var(--border)', borderRadius: 9, padding: '9px 10px 9px 32px', fontSize: 13 }} />
          </div>
          <button type="button" className="button button-primary button-sm" onClick={() => setModalOpen(true)}><Plus size={13} /> Add food</button>
        </div>
      </div>
      {loading ? <Spinner /> : !data.items.length ? <EmptyState icon={Apple} title="No foods found" /> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Name</th><th>Serving</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th><th></th></tr></thead>
          <tbody>
            {data.items.map((f) => (
              <tr key={f._id}>
                <td>{f.name}</td><td>{f.servingSize}{f.servingUnit}</td><td>{f.calories}</td><td>{f.protein}g</td><td>{f.carbs}g</td><td>{f.fat}g</td>
                <td><button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={() => remove(f._id)} aria-label="Remove"><Trash2 size={13} /></button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <AddFoodModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); reload(); }} />
    </div>
  );
}

function AddFoodModal({ open, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', category: 'Other', servingSize: 100, servingUnit: 'g', calories: '', protein: '', carbs: '', fat: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.calories === '') return toast.error('Enter a name and calories.');
    setSaving(true);
    try {
      await api.post('/admin/foods', { ...form, servingSize: Number(form.servingSize), calories: Number(form.calories), protein: Number(form.protein) || 0, carbs: Number(form.carbs) || 0, fat: Number(form.fat) || 0 });
      toast.success('Food added.');
      onSaved();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add food to catalogue">
      <form onSubmit={submit}>
        <label className="field">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <div className="form-grid" style={{ marginTop: 10 }}>
          <label className="field">Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
          <label className="field">Serving size<input type="number" min={0.1} value={form.servingSize} onChange={(e) => setForm({ ...form, servingSize: e.target.value })} /></label>
          <label className="field">Serving unit<input value={form.servingUnit} onChange={(e) => setForm({ ...form, servingUnit: e.target.value })} /></label>
          <label className="field">Calories<input type="number" min={0} required value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} /></label>
          <label className="field">Protein (g)<input type="number" min={0} value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} /></label>
          <label className="field">Carbs (g)<input type="number" min={0} value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} /></label>
          <label className="field">Fat (g)<input type="number" min={0} value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} /></label>
        </div>
        <div className="modal-actions">
          <button type="button" className="button button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Add food'}</button>
        </div>
      </form>
    </Modal>
  );
}
