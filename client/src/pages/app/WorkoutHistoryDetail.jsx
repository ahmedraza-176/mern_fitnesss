import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Award, Clock, Dumbbell } from 'lucide-react';
import { useApi } from '../../lib/useApi.js';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { formatDate, formatDuration } from '../../lib/format.js';

export default function WorkoutHistoryDetail() {
  const { id } = useParams();
  const { data, loading, error } = useApi(`/workouts/sessions/${id}`, [id]);

  if (loading) return <Spinner full />;
  if (error || !data) return <EmptyState title="Workout not found" description={error} action={<Link to="/app/workouts" className="button button-primary">Back to workouts</Link>} />;

  const s = data.session;
  return (
    <div>
      <Link to="/app/workouts" className="button button-ghost button-sm" style={{ marginBottom: 16 }}><ArrowLeft size={14} /> Back to workouts</Link>
      <div className="card" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: 19, margin: '0 0 4px' }}>{s.name}</h2>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{formatDate(s.dateKey, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · <Clock size={12} style={{ verticalAlign: '-1px' }} /> {formatDuration(s.durationMinutes)}</p>
        {s.newRecords?.length > 0 && (
          <div style={{ marginTop: 10 }}>
            {s.newRecords.map((r, i) => <span key={i} className="badge badge-warn" style={{ marginRight: 6 }}><Award size={11} /> {r.exercise}: new {r.kind === '1rm' ? 'est. 1RM' : r.kind} {r.value}</span>)}
          </div>
        )}
        {s.notes && <p style={{ fontSize: 13, marginTop: 12, background: 'var(--surface-soft)', padding: 12, borderRadius: 10 }}>{s.notes}</p>}
      </div>

      {s.exercises.map((ex, i) => (
        <div className="card" key={i} style={{ marginBottom: 14 }}>
          <div className="card-title"><h2 style={{ fontSize: 14 }}><Dumbbell size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />{ex.name}</h2><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ex.muscleGroup}</span></div>
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Set</th><th>Reps</th><th>Weight</th><th></th></tr></thead>
            <tbody>
              {ex.sets.map((set, si) => (
                <tr key={si}>
                  <td>{si + 1}</td><td>{set.reps}</td><td>{set.weightKg} kg</td>
                  <td>{set.isPR && <span className="badge badge-warn"><Award size={10} /> PR</span>}{set.completed === false && <span className="badge badge-neutral">Skipped</span>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      ))}
    </div>
  );
}
