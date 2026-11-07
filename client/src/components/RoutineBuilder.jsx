import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from './ui/Modal.jsx';
import api, { errorMessage } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const CATEGORIES = ['strength', 'cardio', 'mobility', 'yoga', 'sports', 'mixed'];
const MUSCLES = ['Full body', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Legs', 'Cardio', 'Mobility'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const blankExercise = () => ({ name: '', muscleGroup: 'Full body', notes: '', sets: [{ reps: 10, weightKg: 0, restSeconds: 60 }] });
const toForm = (routine) => (routine
  ? { name: routine.name, description: routine.description || '', category: routine.category, scheduledDays: routine.scheduledDays || [], exercises: routine.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s })) })) }
  : { name: '', description: '', category: 'strength', scheduledDays: [], exercises: [blankExercise()] });

export default function RoutineBuilder({ open, onClose, routine, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(() => toForm(routine));
  const [saving, setSaving] = useState(false);

  const key = routine?._id || 'new';
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) { setLastKey(key); setForm(toForm(routine)); }

  const toggleDay = (d) => setForm((f) => ({ ...f, scheduledDays: f.scheduledDays.includes(d) ? f.scheduledDays.filter((x) => x !== d) : [...f.scheduledDays, d] }));
  const updateExercise = (i, patch) => setForm((f) => ({ ...f, exercises: f.exercises.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) }));
  const updateSet = (ei, si, patch) => setForm((f) => ({ ...f, exercises: f.exercises.map((e, idx) => (idx === ei ? { ...e, sets: e.sets.map((s, sidx) => (sidx === si ? { ...s, ...patch } : s)) } : e)) }));
  const addSet = (ei) => setForm((f) => ({ ...f, exercises: f.exercises.map((e, idx) => (idx === ei ? { ...e, sets: [...e.sets, { ...e.sets[e.sets.length - 1] }] } : e)) }));
  const removeSet = (ei, si) => setForm((f) => ({ ...f, exercises: f.exercises.map((e, idx) => (idx === ei ? { ...e, sets: e.sets.filter((_, sidx) => sidx !== si) } : e)) }));
  const addExercise = () => setForm((f) => ({ ...f, exercises: [...f.exercises, blankExercise()] }));
  const removeExercise = (i) => setForm((f) => ({ ...f, exercises: f.exercises.filter((_, idx) => idx !== i) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Give the template a name.');
    if (!form.exercises.length || form.exercises.some((ex) => !ex.name.trim())) return toast.error('Every exercise needs a name.');
    setSaving(true);
    try {
      const payload = { ...form, exercises: form.exercises.map((ex) => ({ ...ex, sets: ex.sets.map((s) => ({ reps: Number(s.reps) || 0, weightKg: Number(s.weightKg) || 0, restSeconds: Number(s.restSeconds) || 0 })) })) };
      const { data } = routine ? await api.patch(`/workouts/routines/${routine._id}`, payload) : await api.post('/workouts/routines', payload);
      toast.success(routine ? 'Template updated.' : 'Template created.');
      onSaved(data.routine);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={routine ? 'Edit template' : 'New workout template'} wide>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="field">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Push day" /></label>
          <label className="field">Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>)}
            </select>
          </label>
        </div>
        <label className="field" style={{ marginTop: 12 }}>Description<textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional notes about this template" /></label>

        <div className="field" style={{ marginTop: 12 }}>Repeats on
          <div className="chip-group">
            {DAYS.map((d) => <button type="button" key={d} className={`chip${form.scheduledDays.includes(d) ? ' selected' : ''}`} onClick={() => toggleDay(d)}>{d.slice(0, 3)}</button>)}
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div className="card-title"><h2 style={{ fontSize: 13 }}>Exercises</h2><button type="button" className="button button-ghost button-sm" onClick={addExercise}><Plus size={14} /> Add exercise</button></div>
          {form.exercises.map((ex, ei) => (
            <div className="exercise-builder-row" key={ei}>
              <div className="exercise-builder-head">
                <input value={ex.name} onChange={(e) => updateExercise(ei, { name: e.target.value })} placeholder="Exercise name" required />
                <select value={ex.muscleGroup} onChange={(e) => updateExercise(ei, { muscleGroup: e.target.value })}>
                  {MUSCLES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <button type="button" className="icon-button button-sm" style={{ width: 32, height: 32 }} onClick={() => removeExercise(ei)} aria-label="Remove exercise"><Trash2 size={14} /></button>
              </div>
              <div className="set-row"><span>#</span><span style={{ textAlign: 'left' }}>Reps</span><span style={{ textAlign: 'left' }}>Weight (kg)</span><span style={{ textAlign: 'left' }}>Rest (s)</span><span /></div>
              {ex.sets.map((s, si) => (
                <div className="set-row" key={si}>
                  <span>{si + 1}</span>
                  <input type="number" min={0} value={s.reps} onChange={(e) => updateSet(ei, si, { reps: e.target.value })} />
                  <input type="number" min={0} step="0.5" value={s.weightKg} onChange={(e) => updateSet(ei, si, { weightKg: e.target.value })} />
                  <input type="number" min={0} value={s.restSeconds} onChange={(e) => updateSet(ei, si, { restSeconds: e.target.value })} />
                  <button type="button" className="remove-set" onClick={() => removeSet(ei, si)} aria-label="Remove set" disabled={ex.sets.length === 1}><Trash2 size={13} /></button>
                </div>
              ))}
              <button type="button" className="button button-ghost button-sm" onClick={() => addSet(ei)}><Plus size={12} /> Add set</button>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="button button-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save template'}</button>
        </div>
      </form>
    </Modal>
  );
}
