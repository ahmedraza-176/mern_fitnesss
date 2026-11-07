import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Trash2, Check, Timer, Award, X } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { todayKey } from '../../lib/format.js';

const MUSCLES = ['Full body', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Legs', 'Cardio', 'Mobility'];
const blankExercise = () => ({ name: '', muscleGroup: 'Full body', sets: [{ reps: 10, weightKg: 0, completed: false, restSeconds: 60 }] });

const fromRoutine = (routine) => ({
  name: routine.name,
  category: routine.category,
  exercises: routine.exercises.map((ex) => ({ name: ex.name, muscleGroup: ex.muscleGroup, sets: ex.sets.map((s) => ({ reps: s.reps, weightKg: s.weightKg, completed: false, restSeconds: s.restSeconds || 60 })) }))
});

function useStopwatch() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return { seconds, label: `${mm}:${ss}` };
}

export default function ActiveSession() {
  const [params] = useSearchParams();
  const routineId = params.get('routineId');
  const scheduledId = params.get('scheduledId');
  const navigate = useNavigate();
  const toast = useToast();
  const stopwatch = useStopwatch();

  const [loadingRoutine, setLoadingRoutine] = useState(!!routineId);
  const [name, setName] = useState('Workout');
  const [category, setCategory] = useState('strength');
  const [exercises, setExercises] = useState([blankExercise()]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [restTimer, setRestTimer] = useState(null);     // { seconds, total } | null
  const restIntervalRef = useRef(null);

  useEffect(() => {
    if (!routineId) return;
    api.get(`/workouts/routines/${routineId}`).then(({ data }) => {
      const f = fromRoutine(data.routine);
      setName(f.name); setCategory(f.category); setExercises(f.exercises);
    }).catch((err) => toast.error(errorMessage(err))).finally(() => setLoadingRoutine(false));
  }, [routineId]);

  useEffect(() => () => clearInterval(restIntervalRef.current), []);

  const startRest = (seconds) => {
    clearInterval(restIntervalRef.current);
    if (!seconds) return;
    setRestTimer({ seconds, total: seconds });
    restIntervalRef.current = setInterval(() => {
      setRestTimer((t) => {
        if (!t || t.seconds <= 1) { clearInterval(restIntervalRef.current); return null; }
        return { ...t, seconds: t.seconds - 1 };
      });
    }, 1000);
  };

  const updateSet = (ei, si, patch) => setExercises((list) => list.map((e, i) => (i === ei ? { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) } : e)));
  const toggleComplete = (ei, si) => {
    const set = exercises[ei].sets[si];
    const completed = !set.completed;
    updateSet(ei, si, { completed });
    if (completed) startRest(set.restSeconds || 60);
  };
  const addSet = (ei) => setExercises((list) => list.map((e, i) => (i === ei ? { ...e, sets: [...e.sets, { ...e.sets[e.sets.length - 1], completed: false }] } : e)));
  const removeSet = (ei, si) => setExercises((list) => list.map((e, i) => (i === ei ? { ...e, sets: e.sets.filter((_, j) => j !== si) } : e)));
  const addExercise = () => setExercises((list) => [...list, blankExercise()]);
  const removeExercise = (ei) => setExercises((list) => list.filter((_, i) => i !== ei));
  const updateExercise = (ei, patch) => setExercises((list) => list.map((e, i) => (i === ei ? { ...e, ...patch } : e)));

  const totalCompletedSets = useMemo(() => exercises.reduce((n, e) => n + e.sets.filter((s) => s.completed).length, 0), [exercises]);

  const finish = async () => {
    if (!name.trim()) return toast.error('Give your workout a name.');
    const usable = exercises.filter((e) => e.name.trim() && e.sets.length);
    if (!usable.length) return toast.error('Add at least one exercise.');
    setSaving(true);
    try {
      const { data } = await api.post('/workouts/sessions', {
        name: name.trim(), category, date: todayKey(), durationMinutes: Math.round(stopwatch.seconds / 60),
        routineId: routineId || undefined, scheduledId: scheduledId || undefined, notes,
        exercises: usable.map((e) => ({ name: e.name.trim(), muscleGroup: e.muscleGroup, sets: e.sets.map((s) => ({ reps: Number(s.reps) || 0, weightKg: Number(s.weightKg) || 0, completed: s.completed })) }))
      });
      if (data.newRecords?.length) toast.success(`Workout saved — ${data.newRecords.length} new personal record${data.newRecords.length === 1 ? '' : 's'}!`);
      else toast.success('Workout saved.');
      navigate(`/app/workouts/sessions/${data.session._id}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadingRoutine) return <Spinner full label="Loading your template…" />;

  return (
    <div>
      {restTimer && (
        <div className="card" style={{ marginBottom: 18, background: 'var(--accent-soft)', border: '1px solid #cfe3bd' }}>
          <div className="set-timer">
            <Timer size={22} />
            <strong>{String(Math.floor(restTimer.seconds / 60)).padStart(2, '0')}:{String(restTimer.seconds % 60).padStart(2, '0')}</strong>
            <button type="button" className="button button-ghost button-sm" onClick={() => { clearInterval(restIntervalRef.current); setRestTimer(null); }}>Skip rest</button>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${100 - (restTimer.seconds / restTimer.total) * 100}%` }} /></div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <input value={name} onChange={(e) => setName(e.target.value)} style={{ fontSize: 17, fontWeight: 800, border: 0, outline: 'none', flex: 1, minWidth: 180 }} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', fontSize: 12.5 }}>
          {['strength', 'cardio', 'mobility', 'yoga', 'sports', 'mixed'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div style={{ textAlign: 'right' }}>
          <strong style={{ fontSize: 22, fontFamily: 'Manrope,sans-serif' }}>{stopwatch.label}</strong>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{totalCompletedSets} sets logged</div>
        </div>
      </div>

      {exercises.map((ex, ei) => (
        <div className="exercise-builder-row" key={ei}>
          <div className="exercise-builder-head">
            <input value={ex.name} onChange={(e) => updateExercise(ei, { name: e.target.value })} placeholder="Exercise name" />
            <select value={ex.muscleGroup} onChange={(e) => updateExercise(ei, { muscleGroup: e.target.value })}>
              {MUSCLES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button type="button" className="icon-button button-sm" style={{ width: 32, height: 32 }} onClick={() => removeExercise(ei)} aria-label="Remove exercise"><X size={14} /></button>
          </div>
          <div className="set-row"><span>#</span><span style={{ textAlign: 'left' }}>Reps</span><span style={{ textAlign: 'left' }}>Weight (kg)</span><span /><span /></div>
          {ex.sets.map((s, si) => (
            <div className="set-row" key={si} style={{ opacity: s.completed ? 0.75 : 1 }}>
              <span>{si + 1}</span>
              <input type="number" min={0} value={s.reps} onChange={(e) => updateSet(ei, si, { reps: e.target.value })} />
              <input type="number" min={0} step="0.5" value={s.weightKg} onChange={(e) => updateSet(ei, si, { weightKg: e.target.value })} />
              <button type="button" className={s.completed ? 'button button-lime button-sm' : 'button button-outline button-sm'} onClick={() => toggleComplete(ei, si)}><Check size={13} /></button>
              <button type="button" className="remove-set" onClick={() => removeSet(ei, si)} aria-label="Remove set" disabled={ex.sets.length === 1}><Trash2 size={13} /></button>
            </div>
          ))}
          <button type="button" className="button button-ghost button-sm" onClick={() => addSet(ei)}><Plus size={12} /> Add set</button>
        </div>
      ))}
      <button type="button" className="button button-ghost" onClick={addExercise} style={{ marginBottom: 20 }}><Plus size={14} /> Add exercise</button>

      <div className="card" style={{ marginBottom: 20 }}>
        <label className="field">Notes (optional)<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did it feel?" /></label>
      </div>

      <button type="button" className="button button-primary" style={{ width: '100%', padding: '14px' }} onClick={finish} disabled={saving}>
        <Award size={16} /> {saving ? 'Saving…' : 'Finish workout'}
      </button>
    </div>
  );
}
