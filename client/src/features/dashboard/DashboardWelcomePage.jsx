import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Dumbbell, Settings2, Sparkles, Target, Utensils } from 'lucide-react';

export default function DashboardWelcome() {
  const navigate = useNavigate();
  const raw = sessionStorage.getItem('formwell_user');
  let user = {};
  try { user = raw ? JSON.parse(raw) : {}; } catch { user = {}; }
  async function logout() { try { await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/auth/logout', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' }); } catch {} sessionStorage.removeItem('formwell_user'); navigate('/login'); }
  return <main className="welcome-dashboard">
    <header className="welcome-topbar"><Link to="/" className="brand"><span className="brand-mark"><Activity size={20}/></span><span>formwell<span className="brand-dot">.</span></span></Link><div className="welcome-top-actions"><span className="welcome-user">{user.name || 'Your account'}</span><button className="button button-outline button-small" onClick={logout}>Log out</button></div></header>
    <section className="welcome-main">
      <div className="welcome-banner"><div><span className="eyebrow"><Sparkles size={14}/> YOUR JOURNEY STARTS HERE</span><h1>You’re all set{user.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1><p>Your profile is ready. Progress comes from small steps, repeated over time.</p><span className="welcome-complete"><CheckCircle2 size={16}/> Onboarding complete</span></div><div className="welcome-banner-art"><Activity size={72}/><span>ONE DAY AT A TIME</span></div></div>
      <div className="welcome-section-heading"><div><h2>Your next steps</h2><p>Your setup is complete. Here are a few places to start.</p></div><span className="setup-progress-badge"><CheckCircle2 size={15}/> 3 of 3 complete</span></div>
      <div className="welcome-action-grid">
        <Link to="/app/dashboard" className="welcome-action-card"><span className="welcome-action-icon"><Activity size={21}/></span><h3>Dashboard</h3><p>Your future home for activity, recent records and goal progress.</p><span>Explore dashboard <ArrowRight size={15}/></span></Link>
        <Link to="/onboarding/goals" className="welcome-action-card"><span className="welcome-action-icon"><Target size={21}/></span><h3>Your goals</h3><p>Review the targets you chose and adjust them as your routine evolves.</p><span>Review goals <ArrowRight size={15}/></span></Link>
        <Link to="/onboarding/preferences" className="welcome-action-card"><span className="welcome-action-icon"><Settings2 size={21}/></span><h3>Preferences</h3><p>Update your training days, units, theme and reminder settings.</p><span>Update preferences <ArrowRight size={15}/></span></Link>
      </div>
      <div className="welcome-coming"><div><span className="eyebrow">COMING UP IN YOUR FITNESS SPACE</span><h2>Your tracking tools will live here.</h2><p>The next development phase will add workout logging, nutrition tracking, progress charts and a calendar.</p></div><div className="welcome-coming-icons"><span><Dumbbell size={20}/></span><span><Utensils size={20}/></span><span><CalendarDays size={20}/></span></div></div>
    </section>
  </main>;
}
