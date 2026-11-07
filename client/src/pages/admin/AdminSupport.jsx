import { useState } from 'react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { LifeBuoy } from 'lucide-react';
import { formatDateTime } from '../../lib/format.js';

const STATUSES = ['open', 'in_progress', 'resolved'];

export default function AdminSupport() {
  const [status, setStatus] = useState('');
  const { data, loading, reload } = useApi(`/admin/support${status ? `?status=${status}` : ''}`, [status]);
  const toast = useToast();

  const update = async (id, next) => {
    try { await api.patch(`/admin/support/${id}`, { status: next }); toast.success('Ticket updated.'); reload(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="card">
      <div className="card-title">
        <h2>Support tickets</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '7px 9px', fontSize: 12 }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>
      {loading ? <Spinner /> : !data.items.length ? <EmptyState icon={LifeBuoy} title="No tickets" description="Support requests will appear here." /> : (
        data.items.map((t) => (
          <div key={t._id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <div><strong style={{ fontSize: 13 }}>{t.subject}</strong><div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{t.name} · {t.email} · {formatDateTime(t.createdAt)}</div></div>
              <select value={t.status} onChange={(e) => update(t._id, e.target.value)} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '5px 8px', fontSize: 11, height: 30 }}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <p style={{ fontSize: 12.5, margin: '8px 0 0', color: 'var(--text)' }}>{t.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
