import { NavLink, Outlet, Link } from 'react-router-dom';
import { Activity, ArrowLeft } from 'lucide-react';

const TABS = [['/admin', 'Overview'], ['/admin/users', 'Users'], ['/admin/support', 'Support'], ['/admin/foods', 'Food catalogue']];

export default function AdminLayout() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--app-bg)' }}>
      <header className="app-topbar" style={{ position: 'static' }}>
        <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="brand-mark" style={{ background: 'var(--green)', width: 32, height: 32, borderRadius: 9, display: 'grid', placeItems: 'center', color: '#1d2b18' }}><Activity size={16} /></span>
          <h1>Admin</h1>
        </div>
        <Link to="/app/dashboard" className="button button-ghost button-sm"><ArrowLeft size={13} /> Back to app</Link>
      </header>
      <div className="app-content">
        <div className="tabs">
          {TABS.map(([to, label]) => <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>{label}</NavLink>)}
        </div>
        <Outlet />
      </div>
    </div>
  );
}
