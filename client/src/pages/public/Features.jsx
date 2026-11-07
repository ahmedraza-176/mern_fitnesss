import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarCheck2, Target, Apple, TrendingUp, Dumbbell, Sparkles } from 'lucide-react';

const DETAILS = [
  { icon: CalendarCheck2, eyebrow: 'Plan', title: 'Workout calendar & templates', text: 'Build reusable workout templates, schedule them on recurring days, and mark rest days. Each planned workout links straight to the session logger.' },
  { icon: Dumbbell, eyebrow: 'Execute', title: 'Guided session logging', text: 'Follow exercise instructions, use built-in rest timers between sets, and log reps and weight as you go. Finishing a workout updates your history instantly.' },
  { icon: Target, eyebrow: 'Stay consistent', title: 'Goals & habit tracking', text: 'Set measurable goals (workouts, weight, custom metrics), track weekly targets, and keep your training streak alive with automatic milestone notifications.' },
  { icon: Apple, eyebrow: 'Fuel', title: 'Nutrition & food library', text: 'Log meals from a built-in food library or add your own custom foods. See calories and macros per meal, per day, and as a 14-day trend.' },
  { icon: TrendingUp, eyebrow: 'Measure', title: 'Progress & personal records', text: 'Track weight, body measurements and custom performance metrics over time. Every workout is checked against your history for new personal records automatically.' },
  { icon: Sparkles, eyebrow: 'Ask', title: 'AI Personal Fitness Assistant', text: 'Chat with an assistant that only ever sees your own workouts, meals, goals and progress — ask it to summarize your week or draft a starter plan.' }
];

export default function Features() {
  return (
    <>
      <section className="page-hero"><div className="container">
        <span className="eyebrow"><span className="eyebrow-dot" />Product tour</span>
        <h1>One app for the entire training loop.</h1>
        <p>Plan it, do it, log it, understand it — ElevFit keeps every part of your fitness routine connected.</p>
        <Link to="/register" className="button button-dark">Get started free <ArrowUpRight size={16} /></Link>
      </div></section>

      <section className="section-pad"><div className="container">
        <div className="feature-detail-grid">
          {DETAILS.map(({ icon: Icon, eyebrow, title, text }) => (
            <div className="feature-detail" key={title}>
              <div className="detail-top"><span className="feature-icon"><Icon /></span></div>
              <span className="eyebrow">{eyebrow}</span>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div></section>

      <section className="simple-cta"><div className="container">
        <h2>See your training data come together.</h2>
        <Link to="/register" className="button button-dark">Create your account <ArrowUpRight size={16} /></Link>
      </div></section>
    </>
  );
}
