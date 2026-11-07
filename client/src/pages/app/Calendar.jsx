import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Moon, X, Play } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { todayKey } from '../../lib/format.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;


function buildGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;    
  const start = new Date(year, month, 1 - startOffset);
  return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
}

export default function Calendar() {
  const navigate = useNavigate();
  const toast = useToast();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const grid = useMemo(() => buildGrid(cursor.getFullYear(), cursor.getMonth()), [cursor]);
  const from = toKey(grid[0]);
  const to = toKey(grid[41]);
  const { data, loading, reload } = useApi(`/calendar?from=${from}&to=${to}`, [from, to]);
  const { data: routinesData } = useApi('/workouts/routines');
  const [dayModal, setDayModal] = useState(null);  

  const byDate = useMemo(() => {
    const map = {};
    if (data) {
      for (const e of data.entries) (map[e.dateKey] ||= { entries: [], sessions: [] }).entries.push(e);
      for (const s of data.sessions) (map[s.dateKey] ||= { entries: [], sessions: [] }).sessions.push(s);
    }
    return map;
  }, [data]);

  const today = todayKey();

  return (
    <div>
      <div className="card-title">
        <div>
          <h2>{cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
          <p>Click a day to schedule a workout or a rest day.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="icon-button" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))} aria-label="Previous month"><ChevronLeft size={16} /></button>
          <button type="button" className="button button-ghost button-sm" onClick={() => setCursor(new Date(new Date().setDate(1)))}>Today</button>
          <button type="button" className="icon-button" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))} aria-label="Next month"><ChevronRight size={16} /></button>
        </div>
      </div>

      {loading ? <Spinner full /> : (
        <div className="calendar-grid">
          {WEEKDAYS.map((w) => <div className="calendar-weekday" key={w}>{w}</div>)}
          {grid.map((d) => {
            const key = toKey(d);
            const inMonth = d.getMonth() === cursor.getMonth();
            const day = byDate[key] || { entries: [], sessions: [] };
            return (
              <div key={key} className={`calendar-cell${inMonth ? '' : ' other-month'}${key === today ? ' is-today' : ''}`} onClick={() => setDayModal(key)}>
                <span className="calendar-cell-num">{d.getDate()}</span>
                {day.entries.map((e) => <span key={e._id} className={`calendar-chip${e.type === 'rest' ? ' rest' : e.status === 'completed' ? ' completed' : e.status === 'skipped' ? ' skipped' : ''}`}>{e.type === 'rest' ? <Moon size={9} /> : null} {e.title}</span>)}
                {day.sessions.filter((s) => !day.entries.some((e) => e.sessionId === s._id)).map((s) => <span key={s._id} className="calendar-chip completed">{s.name}</span>)}
              </div>
            );
          })}
        </div>
      )}

      <DayModal dateKey={dayModal} onClose={() => setDayModal(null)} day={dayModal ? byDate[dayModal] : null} routines={routinesData?.routines || []}
        onChanged={reload} onStart={(routineId, scheduledId) => navigate(`/app/workouts/active?${routineId ? `routineId=${routineId}&` : ''}${scheduledId ? `scheduledId=${scheduledId}` : ''}`)}
        toast={toast} />
    </div>
  );
}

function DayModal({ dateKey, onClose, day, routines, onChanged, onStart, toast }) {
  const [mode, setMode] = useState('view');   
  const [routineId, setRoutineId] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  if (!dateKey) return null;
  const entries = day?.entries || [];
  const sessions = day?.sessions || [];

  const addEntry = async (type) => {
    setSaving(true);
    try {
      await api.post('/calendar', { date: dateKey, type, routineId: type === 'workout' ? (routineId || undefined) : undefined, title: type === 'rest' ? 'Rest day' : title });
      toast.success(type === 'rest' ? 'Rest day added.' : 'Workout scheduled.');
      setMode('view'); setTitle(''); setRoutineId('');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (id) => {
    try { await api.delete(`/calendar/${id}`); toast.success('Removed.'); onChanged(); } catch (err) { toast.error(errorMessage(err)); }
  };
  const skipEntry = async (id) => {
    try { await api.patch(`/calendar/${id}`, { status: 'skipped' }); toast.info('Marked as skipped.'); onChanged(); } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <Modal open onClose={onClose} title={new Date(`${dateKey}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}>
      {entries.length === 0 && sessions.length === 0 && mode === 'view' && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Nothing planned for this day yet.</p>}

      {entries.map((e) => (
        <div key={e._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 13 }}>{e.title}</strong>
            <div><span className={`badge badge-${e.status === 'completed' ? 'green' : e.status === 'skipped' ? 'danger' : 'neutral'}`}>{e.status}</span></div>
          </div>
          {e.type === 'workout' && e.status === 'planned' && <button type="button" className="button button-lime button-sm" onClick={() => onStart(e.routineId, e._id)}><Play size={12} /> Start</button>}
          {e.status === 'planned' && <button type="button" className="button button-ghost button-sm" onClick={() => skipEntry(e._id)}>Skip</button>}
          <button type="button" className="icon-button button-sm" style={{ width: 30, height: 30 }} onClick={() => removeEntry(e._id)} aria-label="Remove"><X size={13} /></button>
        </div>
      ))}
      {sessions.filter((s) => !entries.some((e) => e.sessionId === s._id)).map((s) => (
        <div key={s._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}><strong>{s.name}</strong> <span className="badge badge-green">completed</span></div>
      ))}

      {mode === 'view' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button type="button" className="button button-primary button-sm" onClick={() => setMode('addWorkout')}><Plus size={13} /> Schedule workout</button>
          <button type="button" className="button button-ghost button-sm" onClick={() => addEntry('rest')} disabled={saving}><Moon size={13} /> Mark rest day</button>
        </div>
      )}
      {mode === 'addWorkout' && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label className="field">Template (optional)
            <select value={routineId} onChange={(e) => setRoutineId(e.target.value)}>
              <option value="">— No template —</option>
              {routines.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
            </select>
          </label>
          {!routineId && <label className="field">Title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Easy run" /></label>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="button button-ghost" onClick={() => setMode('view')}>Cancel</button>
            <button type="button" className="button button-primary" onClick={() => addEntry('workout')} disabled={saving || (!routineId && !title.trim())}>{saving ? 'Saving…' : 'Schedule'}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
