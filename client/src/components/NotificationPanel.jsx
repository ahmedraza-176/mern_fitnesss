import { useEffect, useState } from 'react';
import { X, Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { relativeTime } from '../lib/format.js';
import Spinner from './ui/Spinner.jsx';
import EmptyState from './ui/EmptyState.jsx';

export default function NotificationPanel({ open, onClose, onChange }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=30');
      setItems(data.items);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (open) load(); }, [open]);

  const markRead = async (id) => {
    setItems((list) => list.map((n) => (n._id === id ? { ...n, readAt: new Date().toISOString() } : n)));
    try { await api.patch(`/notifications/${id}/read`); onChange?.(); } catch { /* keep optimistic state */ }
  };

  const markAllRead = async () => {
    setItems((list) => list.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
    try { await api.patch('/notifications/read-all'); onChange?.(); } catch { /* ignore */ }
  };

  const remove = async (id) => {
    setItems((list) => list.filter((n) => n._id !== id));
    try { await api.delete(`/notifications/${id}`); onChange?.(); } catch { /* ignore */ }
  };

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-panel" style={{ position: 'fixed', right: 16, top: 16, bottom: 16, margin: 0, maxHeight: 'calc(100vh - 32px)', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-head">
          <h3><Bell size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />Notifications</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="icon-button" onClick={markAllRead} aria-label="Mark all read" title="Mark all as read"><CheckCheck size={16} /></button>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={16} /></button>
          </div>
        </div>
        <div className="modal-body" style={{ overflowY: 'auto', flex: 1 }}>
          {loading ? <Spinner full label="Loading notifications…" /> : items.length === 0 ? (
            <EmptyState icon={Bell} title="You're all caught up" description="New workout reminders and milestones will show up here." />
          ) : (
            items.map((n) => (
              <div key={n._id} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)', opacity: n.readAt ? 0.6 : 1 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link to={n.href || '/app/dashboard'} onClick={() => { if (!n.readAt) markRead(n._id); onClose(); }} style={{ fontWeight: 700, fontSize: 13 }}>{n.title}</Link>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>{n.message}</p>
                  <small style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{relativeTime(n.createdAt)}</small>
                </div>
                <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={() => remove(n._id)} aria-label="Delete"><Trash2 size={13} /></button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
