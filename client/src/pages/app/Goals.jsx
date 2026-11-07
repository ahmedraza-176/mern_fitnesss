import { useState } from 'react';
import { Plus, Trash2, Flame, Target, Pencil } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import WeeklyWorkoutsChart from '../../components/charts/WeeklyWorkoutsChart.jsx';
import { formatDate } from '../../lib/format.js';

const GOAL_TYPES = ['workouts', 'weight', 'calories', 'steps', 'strength', 'custom'];

export default function Goals() {
  const { data: summary, loading: loadingSummary, reload: reloadSummary } = useApi('/goals/summary');
  const { data: goalsData, loading: loadingGoals, reload: reloadGoals } = useApi('/goals');
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [targetDraft, setTargetDraft] = useState(null);

  const reloadAll = () => { reloadSummary(); reloadGoals(); };

  const saveWeeklyTarget = async () => {
    try { await api.put('/goals/weekly-target', { weeklyWorkouts: targetDraft }); toast.success('Weekly target updated.'); setTargetDraft(null); reloadAll(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try { await api.delete(`/goals/${deleting._id}`); toast.success('Goal deleted.'); setDeleting(null); reloadGoals(); }
    catch (err) { toast.error(errorMessage(err)); }
    finally { setBusy(false); }
  };

  if (loadingSummary || loadingGoals) return <Spinner full />;
  const goals = goalsData?.goals || [];
  const active = goals.filter((g) => g.status === 'active');
  const other = goals.filter((g) => g.status !== 'active');

  return (
    <div>
      <div className="grid grid-main-side" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title"><div><h2>This week</h2><p>Workouts per day</p></div></div>
          <WeeklyWorkoutsChart data={summary.days} />
        </div>
        <div className="card">
          <div className="grid grid-2" style={{ marginBottom: 16 }}>
            <div className="stat-card accent-orange"><div className="stat-card-icon"><Flame size={17} /></div><div><strong>{summary.streak.current}</strong><span>Day streak</span></div></div>
            <div className="stat-card"><div className="stat-card-icon"><Target size={17} /></div><div><strong>{summary.weeklyCompleted}/{summary.weeklyTarget}</strong><span>This week</span></div></div>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Longest streak: {summary.streak.longest} days · {summary.weeksOnTarget} week{summary.weeksOnTarget === 1 ? '' : 's'} hitting your target in a row.</p>
          <ProgressBar percent={summary.weeklyPercent} />
          <div style={{ display: 'flex', gap: 8, marginTop: 14, alignItems: 'center' }}>
            {targetDraft === null ? (
              <button type="button" className="button button-ghost button-sm" onClick={() => setTargetDraft(summary.weeklyTarget)}><Pencil size={12} /> Change weekly target</button>
            ) : (
              <>
                <select value={targetDraft} onChange={(e) => setTargetDraft(Number(e.target.value))} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', fontSize: 12 }}>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} per week</option>)}
                </select>
                <button type="button" className="button button-primary button-sm" onClick={saveWeeklyTarget}>Save</button>
                <button type="button" className="button button-ghost button-sm" onClick={() => setTargetDraft(null)}>Cancel</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title"><div><h2>Goals</h2></div><button type="button" className="button button-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={15} /> New goal</button></div>
        {active.length === 0 && other.length === 0 ? (
          <EmptyState icon={Target} title="No goals yet" description="Set a measurable goal to track your progress." action={<button type="button" className="button button-primary" onClick={() => setModalOpen(true)}>Set your first goal</button>} />
        ) : (
          <div className="grid grid-3">
            {[...active, ...other].map((g) => (
              <div className="card" key={g._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className={`badge badge-${g.status === 'completed' ? 'green' : g.status === 'paused' ? 'neutral' : 'info'}`}>{g.status}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={() => { setEditing(g); setModalOpen(true); }} aria-label="Edit"><Pencil size={12} /></button>
                    <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={() => setDeleting(g)} aria-label="Delete"><Trash2 size={12} /></button>
                  </div>
                </div>
                <h3 style={{ fontSize: 14, margin: '10px 0 8px' }}>{g.title}</h3>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{g.currentValue} / {g.targetValue} {g.unit} {g.deadline && `· by ${formatDate(g.deadline, { month: 'short', day: 'numeric' })}`}</div>
                <ProgressBar percent={g.percent} />
                {g.autoTrack && <small style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Updates automatically</small>}
              </div>
            ))}
          </div>
        )}
      </div>

      <GoalModal open={modalOpen} onClose={() => setModalOpen(false)} goal={editing} onSaved={() => { setModalOpen(false); reloadAll(); }} />
      <ConfirmDialog open={!!deleting} message={`"${deleting?.title}" will be permanently deleted.`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={busy} />
    </div>
  );
}

function GoalModal({ open, onClose, goal, onSaved }) {
  const toast = useToast();
  const isEdit = !!goal;
  const [form, setForm] = useState(() => (goal
    ? { title: goal.title, type: goal.type, targetValue: goal.targetValue, unit: goal.unit, deadline: goal.deadline ? goal.deadline.slice(0, 10) : '', description: goal.description || '' }
    : { title: '', type: 'workouts', targetValue: '', unit: '', deadline: '', description: '' }));
  const [key, setKey] = useState(goal?._id || 'new');
  if ((goal?._id || 'new') !== key) {
    setKey(goal?._id || 'new');
    setForm(goal ? { title: goal.title, type: goal.type, targetValue: goal.targetValue, unit: goal.unit, deadline: goal.deadline ? goal.deadline.slice(0, 10) : '', description: goal.description || '' } : { title: '', type: 'workouts', targetValue: '', unit: '', deadline: '', description: '' });
  }
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.targetValue) return toast.error('Give the goal a title and a target.');
    setSaving(true);
    try {
      const payload = { title: form.title.trim(), type: form.type, targetValue: Number(form.targetValue), unit: form.unit, description: form.description, deadline: form.deadline || null };
      if (isEdit) await api.patch(`/goals/${goal._id}`, payload); else await api.post('/goals', payload);
      toast.success(isEdit ? 'Goal updated.' : 'Goal created.');
      onSaved();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit goal' : 'New goal'}>
      <form onSubmit={submit}>
        <label className="field">Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Reach 20 workouts this month" /></label>
        <div className="form-grid" style={{ marginTop: 10 }}>
          <label className="field">Type
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {GOAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">Target value<input type="number" required min={0.01} step="any" value={form.targetValue} onChange={(e) => setForm({ ...form, targetValue: e.target.value })} /></label>
          <label className="field">Unit (optional)<input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="kg, sessions…" /></label>
          <label className="field">Deadline (optional)<input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
        </div>
        <label className="field" style={{ marginTop: 10 }}>Notes<textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {(form.type === 'workouts' || form.type === 'weight') && <p className="field-hint" style={{ marginTop: 8 }}>This goal type updates automatically from your workouts/progress log.</p>}
        <div className="modal-actions">
          <button type="button" className="button button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save goal'}</button>
        </div>
      </form>
    </Modal>
  );
}
