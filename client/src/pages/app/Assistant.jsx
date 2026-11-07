import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Plus, MessageSquare, Trash2, Wand2, Check, X, Apple, Dumbbell, RefreshCw, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { formatDateTime, todayKey } from '../../lib/format.js';

const CHAT_PROMPTS = [
  'Summarize my training this week and suggest a focus for next week.',
  'How is my nutrition looking over the last 7 days?',
  'Am I on track with my goals?',
  'What personal records have I set recently?'
];

export default function Assistant() {
  const toast = useToast();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [planOpen, setPlanOpen] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try { const { data } = await api.get('/ai/conversations'); setConversations(data.conversations); }
    catch (err) { toast.error(errorMessage(err)); }
    finally { setLoadingList(false); }
  };

  useEffect(() => { loadConversations(); api.get('/ai/status').then(({ data }) => setMode(data.mode)).catch(() => {}); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const openConversation = async (id) => {
    setActiveId(id);
    try { const { data } = await api.get(`/ai/conversations/${id}`); setMessages(data.conversation.messages); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  const newConversation = () => { setActiveId(null); setMessages([]); };

  const deleteConversation = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/ai/conversations/${id}`);
      setConversations((list) => list.filter((c) => c._id !== id));
      if (activeId === id) newConversation();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: message, createdAt: new Date().toISOString() }]);
    setSending(true);
    try {
      const { data } = await api.post('/ai/chat', { message, conversationId: activeId || undefined });
      setMessages((m) => [...m, { role: 'assistant', content: data.reply, createdAt: new Date().toISOString() }]);
      if (!activeId) { setActiveId(data.conversationId); loadConversations(); }
    } catch (err) {
      toast.error(errorMessage(err));
      setMessages((m) => m.slice(0, -1));
      setInput(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="assistant-layout">
      <div className="card" style={{ padding: 14 }}>
        <button type="button" className="button button-primary" style={{ width: '100%', marginBottom: 12 }} onClick={newConversation}><Plus size={14} /> New chat</button>
        <button type="button" className="button button-lime" style={{ width: '100%', marginBottom: 16 }} onClick={() => setPlanOpen(true)}><Wand2 size={14} /> Generate a plan</button>
        {loadingList ? <Spinner /> : conversations.length === 0 ? <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>No conversations yet.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {conversations.map((c) => (
              <div key={c._id} onClick={() => openConversation(c._id)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 10px', borderRadius: 9, cursor: 'pointer', background: activeId === c._id ? 'var(--accent-soft)' : 'transparent' }}>
                <MessageSquare size={13} style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <span style={{ fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
                <button type="button" onClick={(e) => deleteConversation(c._id, e)} style={{ border: 0, background: 'none', color: '#aab3a3', cursor: 'pointer', flexShrink: 0 }} aria-label="Delete"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="chat-shell">
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 20, textAlign: 'center' }}>
            <Sparkles size={30} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, fontSize: 16 }}>Your Personal Fitness Assistant</h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', maxWidth: 360 }}>Ask about your training, nutrition, or progress — answers are grounded entirely in your own logged data.</p>
            {mode && <span className="badge badge-neutral">{mode === 'provider' ? 'AI provider connected' : 'Built-in assistant'}</span>}
          </div>
        ) : (
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.role}`}>
                {m.content}
                <div className="chat-meta">{formatDateTime(m.createdAt)}</div>
              </div>
            ))}
            {sending && <div className="chat-bubble assistant"><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /></div>}
            <div ref={bottomRef} />
          </div>
        )}
        {messages.length === 0 && (
          <div className="chat-suggestions">
            {CHAT_PROMPTS.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
          </div>
        )}
        <div className="chat-input-row">
          <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your training, nutrition or goals…"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <button type="button" className="button button-primary button-icon" onClick={() => send()} disabled={sending || !input.trim()} aria-label="Send"><Send size={16} /></button>
        </div>
      </div>

      <SuggestionsPanel />

      <PlanModal open={planOpen} onClose={() => setPlanOpen(false)} />
    </div>
  );
}

/**
 * "Suggested for you": concrete meal and workout picks from GET /api/ai/suggestions,
 * grounded in the user's own remaining calorie/protein budget and which muscle groups
 * haven't been trained recently (see server/src/services/suggestion.service.js).
 */
function SuggestionsPanel() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingId, setLoggingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data: body } = await api.get('/ai/suggestions');
      setData(body);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const logMeal = async (meal) => {
    setLoggingId(meal.foodId || meal.name);
    try {
      await api.post('/nutrition/meals/items', {
        date: todayKey(), mealType: 'snack', name: meal.name, foodId: meal.foodId || undefined,
        servingQuantity: 1, servingUnit: meal.servingUnit, calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat
      });
      toast.success(`${meal.name} added to today's snacks.`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <div className="card suggestions-panel">
      <div className="card-title">
        <div><h2 style={{ fontSize: 14 }}>Suggested for you</h2><p>Based on your recent data</p></div>
        <button type="button" className="icon-button button-sm" onClick={load} disabled={loading} aria-label="Refresh suggestions"><RefreshCw size={14} /></button>
      </div>

      {loading ? <Spinner /> : !data ? null : (
        <>
          <h3 style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-muted)', margin: '0 0 8px' }}>
            <Apple size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />Meals
          </h3>
          {data.meals.length === 0 ? <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>No food library match right now.</p> : data.meals.map((meal) => (
            <div className="suggestion-card" key={meal.foodId || meal.name}>
              <div className="suggestion-card-head">
                <strong>{meal.name}</strong>
                <button type="button" className="icon-button button-sm" style={{ width: 26, height: 26 }} onClick={() => logMeal(meal)} disabled={loggingId === (meal.foodId || meal.name)} aria-label={`Log ${meal.name}`} title="Add to today's snacks">
                  {loggingId === (meal.foodId || meal.name) ? <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> : <PlusCircle size={14} />}
                </button>
              </div>
              <p className="suggestion-reason">{meal.reason}</p>
              <span className="suggestion-meta">{Math.round(meal.calories)} kcal · {Math.round(meal.protein)}g protein / serving</span>
            </div>
          ))}

          <h3 style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-muted)', margin: '16px 0 8px' }}>
            <Dumbbell size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />Workouts
          </h3>
          {data.workouts.length === 0 ? <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Log a workout to get tailored picks.</p> : data.workouts.map((group) => (
            <div className="suggestion-card" key={group.muscle}>
              <div className="suggestion-card-head"><strong>{group.muscle}</strong></div>
              <p className="suggestion-reason">{group.reason}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {group.exercises.map((ex) => (
                  <span key={ex.exerciseId} className="suggestion-meta">{ex.name} <em style={{ fontStyle: 'normal', color: 'var(--text-muted)' }}>· {ex.equipment}</em></span>
                ))}
              </div>
            </div>
          ))}
          <Link to="/app/workouts" className="button button-ghost button-sm" style={{ width: '100%', marginTop: 4 }}>Build a workout <Dumbbell size={13} /></Link>
        </>
      )}
    </div>
  );
}

function PlanModal({ open, onClose }) {
  const toast = useToast();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) { setPlan(null); return; }
    setLoading(true);
    api.post('/ai/plan').then(({ data }) => setPlan(data.plan)).catch((err) => toast.error(errorMessage(err))).finally(() => setLoading(false));
  }, [open]);

  const confirm = async () => {
    setSaving(true);
    try {
      await api.post('/ai/plan/save', { plan });
      toast.success('Saved as a workout template.');
      onClose();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="AI-drafted workout plan" wide>
      {loading || !plan ? <Spinner label="Drafting a plan from your profile…" /> : (
        <div>
          <h3 style={{ margin: '0 0 4px' }}>{plan.name}</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{plan.description}</p>
          {plan.exercises.map((ex, i) => (
            <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <strong style={{ fontSize: 13 }}>{ex.name}</strong> <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({ex.muscleGroup})</span>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{ex.sets.map((s, j) => <span key={j}>{s.reps} reps{s.weightKg ? ` × ${s.weightKg}kg` : ''}{j < ex.sets.length - 1 ? ', ' : ''}</span>)}</div>
              {ex.notes && <div style={{ fontSize: 11.5, marginTop: 3 }}>{ex.notes}</div>}
            </div>
          ))}
          <p className="field-hint" style={{ margin: '14px 0' }}>This is a draft. Nothing is saved until you confirm.</p>
          <div className="modal-actions">
            <button type="button" className="button button-ghost" onClick={onClose}><X size={14} /> Discard</button>
            <button type="button" className="button button-primary" onClick={confirm} disabled={saving}><Check size={14} /> {saving ? 'Saving…' : 'Save as template'}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
