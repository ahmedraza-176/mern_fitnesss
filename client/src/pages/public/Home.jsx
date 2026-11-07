import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Activity, CalendarCheck2, Apple, TrendingUp, Sparkles, Target,
  PlayCircle, ShieldCheck, Flame, Dumbbell
} from 'lucide-react';

const FEATURES = [
  { icon: CalendarCheck2, title: 'Workout calendar', text: 'Plan sessions, templates and rest days on a real calendar, then execute them with built-in timers and set tracking.' },
  { icon: Target, title: 'Goals & streaks', text: 'Set measurable goals, keep a training streak alive and watch weekly targets and milestones update automatically.' },
  { icon: Apple, title: 'Nutrition & food library', text: 'Log meals from a reusable food library, see your daily macros, and add your own custom foods in seconds.' },
  { icon: TrendingUp, title: 'Progress & personal records', text: 'Track weight, measurements and performance metrics over time, and get notified the moment you set a new PR.' },
  { icon: Dumbbell, title: 'Exercise library', text: 'Browse exercises by muscle group and equipment, complete with step-by-step instructions, or add your own.' },
  { icon: Sparkles, title: 'AI fitness assistant', text: 'Ask your assistant to summarize your week or draft a workout plan, grounded entirely in your own logged data.' }
];

export default function Home() {
  return (
    <>
      <section className="hero section-pad">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />Fitness tracking, elevated</span>
            <h1>Plan workouts, track progress, <em>reach your goals.</em></h1>
            <p className="hero-lede">ElevFit brings your training calendar, nutrition log, progress charts and an AI coach into one clean, fast dashboard. No spreadsheets, no guesswork.</p>
            <div className="hero-actions">
              <Link to="/register" className="button button-lime">Start free <ArrowUpRight size={16} /></Link>
              <Link to="/features" className="text-link"><span className="play-icon"><PlayCircle size={14} /></span>See how it works</Link>
            </div>
            <div className="hero-proof">
              <span className="avatar-stack"><span>JK</span><span>MR</span><span>SA</span><span>+</span></span>
              <div><strong>Built for real training</strong><small>Workouts, nutrition and progress in one place</small></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="dashboard-preview">
              <div className="preview-top"><div><span className="preview-label">THIS WEEK</span><h3>Training overview</h3></div><span className="live-pill"><i />Live</span></div>
              <div className="preview-stats">
                <div><span>Workouts</span><strong>4 <small>/5</small></strong></div>
                <div><span>Volume</span><strong>12.4k <small>kg</small></strong></div>
                <div><span>Streak</span><strong className="positive">6 days</strong></div>
              </div>
              <div className="chart-panel">
                <div className="chart-heading"><span>VOLUME</span><strong>Last 7 days</strong></div>
                <div className="chart-bars">
                  {[40, 65, 30, 80, 55, 95, 20].map((h, i) => (
                    <div className="bar-col" key={i}><div className={`bar${h > 60 ? ' active' : ''}`} style={{ height: `${h}%` }} /><small>{'MTWTFSS'[i]}</small></div>
                  ))}
                </div>
              </div>
              <div className="preview-bottom"><span className="round-icon"><Flame size={16} /></span><div><strong>New personal record</strong><small>Back squat · 110kg × 5</small></div></div>
            </div>
            <div className="floating-note note-one"><span className="note-icon"><Apple size={14} /></span><div><strong>2,180 kcal</strong><small>Logged today</small></div></div>
            <div className="floating-note note-two"><span className="note-spark"><Sparkles size={14} /></span><div><strong>AI Coach</strong><small>Weekly summary ready</small></div></div>
          </div>
        </div>
      </section>

      <section className="trust-strip"><div className="container trust-inner">
        <span>WHAT YOU GET</span>
        <div><ShieldCheck size={15} />Private by default</div>
        <div><Activity size={15} />Built-in exercise library</div>
        <div><TrendingUp size={15} />Real analytics, not vanity charts</div>
        <div><Sparkles size={15} />AI assistant grounded in your data</div>
      </div></section>

      <section className="section-pad"><div className="container">
        <div className="section-heading"><h2>Everything your training needs <em>in one app.</em></h2><p>From planning a session to reviewing eight weeks of progress, ElevFit keeps it organized.</p></div>
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <div className="feature-card" key={title}>
              <span className="feature-icon"><Icon /></span>
              <span className="card-index">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div></section>

      <section className="section-pad dark-band"><div className="container dark-band-grid">
        <div>
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />How it works</span>
          <h2>Log it once. See it everywhere.</h2>
          <p>Every workout, meal and measurement you log feeds your dashboard, your goals and your AI assistant automatically — no duplicate entry, no separate spreadsheets.</p>
          <Link to="/register" className="button button-lime">Create your free account <ArrowUpRight size={16} /></Link>
        </div>
        <div className="principles">
          <div><span>01</span><div><h3>Plan</h3><p>Build workout templates and schedule them on your calendar for the week.</p></div><CalendarCheck2 /></div>
          <div><span>02</span><div><h3>Train</h3><p>Log sets and reps with built-in rest timers, and ElevFit flags new personal records for you.</p></div><Dumbbell /></div>
          <div><span>03</span><div><h3>Review</h3><p>Charts turn your history into a clear picture of streaks, volume and nutrition trends.</p></div><TrendingUp /></div>
        </div>
      </div></section>

      <section className="final-cta"><div className="container final-cta-inner">
        <div><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" />Ready when you are</span><h2>Start your first workout today.</h2><p>Free to use. No credit card required.</p></div>
        <Link to="/register" className="button button-lime">Get started <ArrowUpRight size={16} /></Link>
      </div></section>
    </>
  );
}
