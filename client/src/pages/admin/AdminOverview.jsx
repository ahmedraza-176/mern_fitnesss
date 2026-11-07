import { Users, Dumbbell, Apple, Target, LifeBuoy, ShieldCheck } from 'lucide-react';
import { useApi } from '../../lib/useApi.js';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDate } from '../../lib/format.js';

export default function AdminOverview() {
  const { data, loading } = useApi('/admin/overview');
  if (loading) return <Spinner full />;
  const { stats, recentUsers } = data;

  return (
    <div>
      <div className="admin-kpis" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-card-icon"><Users size={17} /></div><div><strong>{stats.users}</strong><span>Users ({stats.activeUsers} active)</span></div></div>
        <div className="stat-card accent-blue"><div className="stat-card-icon"><Dumbbell size={17} /></div><div><strong>{stats.sessions}</strong><span>Workouts logged</span></div></div>
        <div className="stat-card accent-orange"><div className="stat-card-icon"><Apple size={17} /></div><div><strong>{stats.meals}</strong><span>Nutrition logs</span></div></div>
        <div className="stat-card accent-purple"><div className="stat-card-icon"><Target size={17} /></div><div><strong>{stats.goals}</strong><span>Goals set</span></div></div>
      </div>
      <div className="grid grid-main-side">
        <div className="card">
          <div className="card-title"><h2>Recently joined</h2></div>
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {recentUsers.map((u) => (
                <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role === 'admin' ? <span className="badge badge-warn"><ShieldCheck size={11} /> admin</span> : 'user'}</td><td>{formatDate(u.createdAt, { month: 'short', day: 'numeric' })}</td></tr>
              ))}
            </tbody>
          </table></div>
        </div>
        <div className="card">
          <div className="card-title"><h2>Content library</h2></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}><span>Exercises</span><strong>{stats.exercises}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}><span>Foods</span><strong>{stats.foods}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}><span>Templates</span><strong>{stats.routines}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}><span><LifeBuoy size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />Open support tickets</span><strong>{stats.openTickets}</strong></div>
        </div>
      </div>
    </div>
  );
}
