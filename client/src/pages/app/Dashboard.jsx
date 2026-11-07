import { Link } from 'react-router-dom';
import { Dumbbell, Flame, Apple, TrendingUp, Target, Award, Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import { useApi } from '../../lib/useApi.js';
import Spinner from '../../components/ui/Spinner.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import VolumeTrendChart from '../../components/charts/VolumeTrendChart.jsx';
import WeeklyWorkoutsChart from '../../components/charts/WeeklyWorkoutsChart.jsx';
import CalorieTrendChart from '../../components/charts/CalorieTrendChart.jsx';
import { formatDate, formatDuration, formatNumber } from '../../lib/format.js';

export default function Dashboard() {
  const { data, loading, error } = useApi('/dashboard');

  if (loading) return <Spinner full label="Loading your dashboard…" />;
  if (error) return <EmptyState title="Could not load your dashboard" description={error} />;

  const s = data.summary;
  return (
    <div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard icon={Dumbbell} label={`workouts this week (of ${s.weeklyTarget})`} value={s.workoutsThisWeek} hint={formatDuration(s.minutesThisWeek)} />
        <StatCard icon={Flame} label="day streak" value={s.streak} hint={`Longest: ${s.longestStreak} days`} accent="orange" />
        <StatCard icon={Apple} label="calories today" value={formatNumber(s.caloriesToday)} hint={`Target ${formatNumber(s.calorieTarget)} kcal`} accent="purple" />
        <StatCard icon={TrendingUp} label="latest weight" value={s.latestWeightKg ? `${s.latestWeightKg} kg` : '—'} hint={`${s.activeGoals} active goal${s.activeGoals === 1 ? '' : 's'}`} accent="blue" />
      </div>

      <div className="grid grid-main-side" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title"><div><h2>Training volume</h2><p>Last 8 weeks, kg lifted</p></div><Link to="/app/workouts" className="button button-ghost button-sm">Analytics <ArrowUpRight size={14} /></Link></div>
          <VolumeTrendChart data={data.volumeTrend} />
        </div>
        <div className="card">
          <div className="card-title"><div><h2>This week</h2><p>Workouts per day</p></div></div>
          <WeeklyWorkoutsChart data={data.weeklyDays} />
        </div>
      </div>

      <div className="grid grid-main-side" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title"><div><h2>Calories</h2><p>Last 7 days</p></div><Link to="/app/nutrition" className="button button-ghost button-sm">Nutrition <ArrowUpRight size={14} /></Link></div>
          <CalorieTrendChart data={data.calorieTrend} target={s.calorieTarget} />
        </div>
        <div className="card">
          <div className="card-title"><div><h2>Today's macros</h2></div></div>
          {data.macros.calories ? (
            <>
              <div className="macro-bar">
                <span style={{ width: '40%', background: 'var(--accent)' }} />
                <span style={{ width: '35%', background: '#8cbd4e' }} />
                <span style={{ width: '25%', background: '#c98227' }} />
              </div>
              <div className="macro-legend">
                <span><i className="macro-dot" style={{ background: 'var(--accent)' }} />Protein {data.macros.protein}g</span>
                <span><i className="macro-dot" style={{ background: '#8cbd4e' }} />Carbs {data.macros.carbs}g</span>
                <span><i className="macro-dot" style={{ background: '#c98227' }} />Fat {data.macros.fat}g</span>
              </div>
              <p style={{ fontSize: 24, fontFamily: 'Manrope,sans-serif', margin: '18px 0 0' }}>{formatNumber(data.macros.calories)} <small style={{ fontSize: 13, color: 'var(--text-muted)' }}>kcal logged</small></p>
            </>
          ) : <EmptyState icon={Apple} title="No food logged today" description="Add your first meal to see your macros here." action={<Link to="/app/nutrition" className="button button-primary button-sm">Log a meal</Link>} />}
        </div>
      </div>

      <div className="grid grid-main-side">
        <div className="card">
          <div className="card-title"><div><h2>Recent workouts</h2></div><Link to="/app/workouts" className="button button-ghost button-sm">View all</Link></div>
          {data.recentSessions.length === 0 ? (
            <EmptyState icon={Dumbbell} title="No workouts yet" description="Start your first session to see it here." action={<Link to="/app/workouts" className="button button-primary button-sm">Log a workout</Link>} />
          ) : data.recentSessions.map((sess) => (
            <div className="session-row" key={sess._id}>
              <span className="session-icon"><Dumbbell size={16} /></span>
              <div className="meta"><strong>{sess.name}</strong><small>{formatDate(sess.dateKey)} · {formatDuration(sess.durationMinutes)} · {formatNumber(sess.volumeKg)} kg</small></div>
              {sess.newRecords?.length > 0 && <span className="badge badge-warn"><Award size={11} />{sess.newRecords.length} PR</span>}
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title"><div><h2>Active goals</h2></div><Link to="/app/goals" className="button button-ghost button-sm">Manage</Link></div>
          {data.goals.length === 0 ? (
            <EmptyState icon={Target} title="No active goals" description="Set a goal to track progress over time." action={<Link to="/app/goals" className="button button-primary button-sm">Set a goal</Link>} />
          ) : data.goals.map((g) => (
            <div key={g._id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                <strong>{g.title}</strong><span style={{ color: 'var(--text-muted)' }}>{g.currentValue}/{g.targetValue} {g.unit}</span>
              </div>
              <ProgressBar percent={g.percent} />
            </div>
          ))}

          <div className="card-title" style={{ marginTop: 22 }}><div><h2>Today</h2></div></div>
          {data.todayPlan.length === 0 ? <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Nothing scheduled today. <Link to="/app/calendar">Plan a workout</Link>.</p> : data.todayPlan.map((e) => (
            <div key={e._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0' }}>
              <Clock size={15} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: 13 }}>{e.title}</span>
              <span className={`badge badge-${e.status === 'completed' ? 'green' : e.status === 'skipped' ? 'danger' : 'neutral'}`} style={{ marginLeft: 'auto' }}>{e.status}</span>
            </div>
          ))}

          <Link to="/app/assistant" className="button button-lime" style={{ width: '100%', marginTop: 16 }}><Sparkles size={15} /> Ask your AI coach</Link>
        </div>
      </div>
    </div>
  );
}
