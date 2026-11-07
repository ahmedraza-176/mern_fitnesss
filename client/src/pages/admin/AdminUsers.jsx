import { useState } from 'react';
import { Search, ShieldCheck, ShieldOff, UserX, UserCheck } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDate } from '../../lib/format.js';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useApi(`/admin/users?search=${encodeURIComponent(search)}&limit=25`, [search]);
  const toast = useToast();

  const update = async (id, patch) => {
    try { await api.patch(`/admin/users/${id}`, patch); toast.success('User updated.'); reload(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="card">
      <div className="card-title">
        <h2>Users</h2>
        <div style={{ position: 'relative', width: 220 }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--text-muted)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" style={{ paddingLeft: 32, width: '100%', border: '1px solid var(--border)', borderRadius: 9, padding: '9px 10px 9px 32px', fontSize: 13 }} />
        </div>
      </div>
      {loading ? <Spinner /> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {data.items.map((u) => (
              <tr key={u._id}>
                <td>{u.name} <small style={{ color: 'var(--text-muted)' }}>@{u.username}</small></td>
                <td>{u.email}</td>
                <td>{u.role === 'admin' ? <span className="badge badge-warn">admin</span> : <span className="badge badge-neutral">user</span>}</td>
                <td>{u.isActive === false ? <span className="badge badge-danger">suspended</span> : <span className="badge badge-green">active</span>}</td>
                <td>{formatDate(u.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} title={u.role === 'admin' ? 'Revoke admin' : 'Make admin'} onClick={() => update(u._id, { role: u.role === 'admin' ? 'user' : 'admin' })}>
                    {u.role === 'admin' ? <ShieldOff size={13} /> : <ShieldCheck size={13} />}
                  </button>
                  <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} title={u.isActive === false ? 'Reactivate' : 'Suspend'} onClick={() => update(u._id, { isActive: u.isActive === false })}>
                    {u.isActive === false ? <UserCheck size={13} /> : <UserX size={13} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
