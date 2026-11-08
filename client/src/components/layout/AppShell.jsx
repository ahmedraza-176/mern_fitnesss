import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, LayoutDashboard, Dumbbell, CalendarDays, Apple, TrendingUp, Target,
  Sparkles, Settings, LogOut, Menu, Bell, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import api, { assetUrl } from '../../lib/api.js';
import NotificationPanel from '../NotificationPanel.jsx';
import ThemeToggle from '../ThemeToggle.jsx';

const NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/app/nutrition', label: 'Nutrition', icon: Apple },
  { to: '/app/progress', label: 'Progress', icon: TrendingUp },
  { to: '/app/goals', label: 'Goals', icon: Target },
  { to: '/app/assistant', label: 'AI Assistant', icon: Sparkles }
];

const PAGE_TITLES = { dashboard: 'Dashboard', workouts: 'Workouts', calendar: 'Calendar', nutrition: 'Nutrition', progress: 'Progress', goals: 'Goals', assistant: 'AI Assistant', settings: 'Settings' };

export default function AppShell() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const pollRef = useRef(null);

  const section = location.pathname.split('/')[2] || 'dashboard';
  const title = PAGE_TITLES[section] || 'ElevFit';

  const refreshUnread = async () => {
    try {
      const { data } = await api.get('/notifications?limit=1');
      setUnread(data.unread || 0);
    } catch { /* silent: the badge just stays as-is */ }
  };

  // Ask the server to create any due reminders, then refresh the bell. Runs on load and every 10 minutes.
  useEffect(() => {
    const tick = async () => {
      try { await api.post('/notifications/check-reminders'); } catch { /* ignore */ }
      refreshUnread();
    };
    tick();
    pollRef.current = setInterval(tick, 10 * 60 * 1000);
    return () => clearInterval(pollRef.current);
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      <aside className={sidebarOpen ? 'app-sidebar open' : 'app-sidebar'}>
        <div className="sidebar-brand"><span className="brand-mark"><Activity size={18} /></span><span>ElevFit</span></div>
        <nav className="sidebar-nav">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <Icon size={17} /><span>{label}</span>
            </NavLink>
          ))}
          <div className="sidebar-section">Account</div>
          <NavLink to="/app/settings" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><Settings size={17} /><span>Settings</span></NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><ShieldCheck size={17} /><span>Admin</span></NavLink>
          )}
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-user">
            {user?.profilePicture ? (
              <img src={assetUrl(user.profilePicture)} alt="" className="sidebar-avatar sidebar-avatar-img" />
            ) : (
              <span className="sidebar-avatar">{initial}</span>
            )}
            <div><strong>{user?.name}</strong><span>@{user?.username}</span></div>
          </div>
          <button type="button" className="sidebar-logout" onClick={handleLogout}><LogOut size={14} /> Log out</button>
        </div>
      </aside>

      <div className="app-main">
        <div className="mobile-topbar">
          <button type="button" className="icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
          <strong>{title}</strong>
          <div style={{ display: 'flex', gap: 6 }}>
            <ThemeToggle className="icon-button" />
            <button type="button" className="icon-button" onClick={() => setNotifOpen(true)} aria-label="Notifications">
              <Bell size={17} />{unread > 0 && <span className="dot" />}
            </button>
          </div>
        </div>
        <header className="app-topbar">
          <div className="topbar-title"><h1>{title}</h1><span>Welcome back, {user?.name?.split(' ')[0]}.</span></div>
          <div className="topbar-actions">
            <ThemeToggle className="icon-button" />
            <button type="button" className="icon-button" onClick={() => setNotifOpen(true)} aria-label="Notifications">
              <Bell size={17} />{unread > 0 && <span className="dot" />}
            </button>
          </div>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </div>

      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} onChange={refreshUnread} />
    </div>
  );
}
