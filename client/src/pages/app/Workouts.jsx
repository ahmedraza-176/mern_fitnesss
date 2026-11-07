import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Dumbbell, Play, Pencil, Trash2, Search, Award, ChevronRight } from 'lucide-react';
import { useApi } from '../../lib/useApi.js';
import api, { errorMessage } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Badge from '../../components/ui/Badge.jsx';
import RoutineBuilder from '../../components/RoutineBuilder.jsx';
import VolumeTrendChart from '../../components/charts/VolumeTrendChart.jsx';
import MuscleSplitChart from '../../components/charts/MuscleSplitChart.jsx';
import ExerciseProgressChart from '../../components/charts/ExerciseProgressChart.jsx';
import { formatDate, formatDuration, formatNumber } from '../../lib/format.js';

const TABS = ['Templates', 'History', 'Records', 'Analytics'];

export default function Workouts() {
  const [tab, setTab] = useState('Templates');
  return (
    <div>
      <div className="tabs">
        {TABS.map((t) => <button key={t} type="button" className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {tab === 'Templates' && <TemplatesTab />}
      {tab === 'History' && <HistoryTab />}
      {tab === 'Records' && <RecordsTab />}
      {tab === 'Analytics' && <AnalyticsTab />}
    </div>
  );
}

function TemplatesTab() {
  const { data, loading, reload } = useApi('/workouts/routines');
  const toast = useToast();
  const navigate = useNavigate();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const openNew = () => { setEditing(null); setBuilderOpen(true); };
  const openEdit = (r) => { setEditing(r); setBuilderOpen(true); };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/workouts/routines/${deleting._id}`);
      toast.success('Template deleted.');
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner full />;
  const routines = data?.routines || [];

  return (
    <>
      <div className="card-title"><div><h2>Workout templates</h2><p>Reusable plans you can start, or schedule on your calendar.</p></div>
        <button type="button" className="button button-primary" onClick={openNew}><Plus size={15} /> New template</button>
      </div>
      {routines.length === 0 ? (
        <EmptyState icon={Dumbbell} title="No templates yet" description="Create a template, or start a blank workout from History." action={<button type="button" className="button button-primary" onClick={openNew}>Create your first template</button>} />
      ) : (
        <div className="grid grid-3">
          {routines.map((r) => (
            <div className="card" key={r._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div><Badge tone="green">{r.category}</Badge><h3 style={{ fontSize: 15, margin: '10px 0 4px' }}>{r.name}</h3></div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', minHeight: 32 }}>{r.description || `${r.exercises.length} exercise${r.exercises.length === 1 ? '' : 's'}`}</p>
              <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{r.exercises.slice(0, 3).map((e) => e.name).join(', ')}{r.exercises.length > 3 ? ', …' : ''}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="button" className="button button-lime" style={{ flex: 1 }} onClick={() => navigate(`/app/workouts/active?routineId=${r._id}`)}><Play size={14} /> Start</button>
                <button type="button" className="icon-button" onClick={() => openEdit(r)} aria-label="Edit"><Pencil size={15} /></button>
                <button type="button" className="icon-button" onClick={() => setDeleting(r)} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <RoutineBuilder open={builderOpen} onClose={() => setBuilderOpen(false)} routine={editing} onSaved={() => { setBuilderOpen(false); reload(); }} />
      <ConfirmDialog open={!!deleting} title="Delete template?" message={`"${deleting?.name}" will be removed. Your workout history stays intact.`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={busy} />
    </>
  );
}

function HistoryTab() {
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useApi(`/workouts/sessions?search=${encodeURIComponent(search)}&limit=20`, [search]);
  const toast = useToast();
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/workouts/sessions/${deleting._id}`);
      toast.success('Workout deleted.');
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">
        <div><h2>Workout history</h2><p>Search by workout or exercise name.</p></div>
        <div className="field" style={{ width: 240 }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--text-muted)' }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" style={{ paddingLeft: 32 }} />
          </div>
        </div>
      </div>
      {loading ? <Spinner /> : !data?.sessions.length ? (
        <EmptyState icon={Dumbbell} title="No workouts found" description={search ? 'Try a different search.' : 'Finish a workout to see it listed here.'} />
      ) : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Date</th><th>Workout</th><th>Duration</th><th>Volume</th><th>Sets</th><th></th><th></th></tr></thead>
          <tbody>
            {data.sessions.map((s) => (
              <tr key={s._id}>
                <td>{formatDate(s.dateKey)}</td>
                <td><Link to={`/app/workouts/sessions/${s._id}`}>{s.name}</Link>{s.newRecords?.length > 0 && <Award size={12} style={{ color: '#9a7a1f', marginLeft: 6, verticalAlign: '-2px' }} />}</td>
                <td>{formatDuration(s.durationMinutes)}</td>
                <td>{formatNumber(s.volumeKg)} kg</td>
                <td>{s.totalSets}</td>
                <td><Link to={`/app/workouts/sessions/${s._id}`} className="icon-button button-sm" style={{ width: 30, height: 30 }}><ChevronRight size={14} /></Link></td>
                <td><button type="button" className="icon-button button-sm" style={{ width: 30, height: 30 }} onClick={() => setDeleting(s)} aria-label="Delete"><Trash2 size={13} /></button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <ConfirmDialog open={!!deleting} title="Delete workout?" message="This removes it from your history and personal records may be recalculated." onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={busy} />
    </div>
  );
}

function RecordsTab() {
  const { data, loading } = useApi('/workouts/records');
  if (loading) return <Spinner full />;
  const records = data?.records || [];
  return (
    <div className="card">
      <div className="card-title"><h2>Personal records</h2></div>
      {records.length === 0 ? <EmptyState icon={Award} title="No records yet" description="Your best lifts will show up here as you train." /> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Exercise</th><th>Best weight</th><th>Est. 1RM</th><th>Max reps (bodyweight)</th><th>Achieved</th></tr></thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td style={{ fontWeight: 700 }}>{r.exerciseName}</td>
                <td>{r.bestWeightKg ? `${r.bestWeightKg} kg × ${r.bestWeightReps}` : '—'}</td>
                <td>{r.best1RM ? `${r.best1RM} kg` : '—'}</td>
                <td>{r.maxReps || '—'}</td>
                <td>{formatDate(r.achievedAt, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}

function AnalyticsTab() {
  const [weeks, setWeeks] = useState(8);
  const [exercise, setExercise] = useState('');
  const { data, loading } = useApi(`/workouts/analytics?weeks=${weeks}${exercise ? `&exercise=${encodeURIComponent(exercise)}` : ''}`, [weeks, exercise]);
  if (loading && !data) return <Spinner full />;
  if (!data) return null;

  return (
    <div>
      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        <div className="stat-card"><div className="stat-card-icon"><Dumbbell size={18} /></div><div><strong>{data.totals.workouts}</strong><span>Workouts</span></div></div>
        <div className="stat-card accent-blue"><div className="stat-card-icon"><Award size={18} /></div><div><strong>{formatDuration(data.totals.minutes)}</strong><span>Total time</span></div></div>
        <div className="stat-card accent-orange"><div className="stat-card-icon"><Dumbbell size={18} /></div><div><strong>{formatNumber(data.totals.volumeKg)} kg</strong><span>Total volume</span></div></div>
      </div>

      <div className="grid grid-main-side" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title"><div><h2>Weekly volume</h2></div>
            <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', fontSize: 12 }}>
              {[4, 8, 12, 26].map((w) => <option key={w} value={w}>{w} weeks</option>)}
            </select>
          </div>
          <VolumeTrendChart data={data.weekly} />
        </div>
        <div className="card"><div className="card-title"><h2>Muscle split</h2></div><MuscleSplitChart data={data.muscles} /></div>
      </div>

      <div className="card">
        <div className="card-title"><div><h2>Exercise progression</h2></div>
          <select value={exercise || data.selectedExercise || ''} onChange={(e) => setExercise(e.target.value)} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', fontSize: 12 }}>
            {data.exerciseNames.length === 0 && <option value="">No exercises yet</option>}
            {data.exerciseNames.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <ExerciseProgressChart data={data.progression} />
      </div>
    </div>
  );
}
