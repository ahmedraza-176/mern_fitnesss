import { Activity, Target, Users, Sparkles } from 'lucide-react';

const VALUES = [
  { icon: Target, title: 'Built around real training', text: 'Every feature exists because it helps someone finish a workout, not because it looks good in a screenshot.' },
  { icon: Users, title: 'Your data stays yours', text: 'Your workouts, meals and progress belong to you. You can export or delete everything, any time.' },
  { icon: Sparkles, title: 'Useful AI, not gimmicky AI', text: 'The AI assistant only ever answers from your own logged data — no guessing, no generic advice.' },
  { icon: Activity, title: 'Consistency over intensity', text: 'Streaks, weekly targets and gentle reminders are designed to keep you showing up, not burning out.' }
];

export default function About() {
  return (
    <>
      <section className="page-hero"><div className="container">
        <span className="eyebrow"><span className="eyebrow-dot" />About ElevFit</span>
        <h1>We built the fitness app we wanted to use.</h1>
        <p>A single, clean place to plan workouts, log nutrition and watch real progress add up.</p>
      </div></section>

      <section className="section-pad"><div className="container about-intro">
        <div className="about-art"><span className="about-circle"><Activity size={48} /></span><span className="about-art-label">ELEVFIT</span></div>
        <div>
          <p className="body-large">ElevFit started as a simple question: why does tracking a workout, a meal and your bodyweight require three different apps?</p>
          <p>We combined a workout calendar, an exercise and food library, goal and streak tracking, and a data-grounded AI assistant into one dashboard — so logging takes seconds and reviewing your progress takes one glance.</p>
        </div>
      </div></section>

      <section className="section-pad values-section"><div className="container">
        <div className="section-heading"><h2>What we care about</h2></div>
        <div className="values-grid">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div className="value-card" key={title}><Icon size={22} /><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </div></section>
    </>
  );
}
