import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, LifeBuoy } from 'lucide-react';

const CATEGORIES = ['All', 'Getting started', 'Workouts', 'Nutrition', 'Goals', 'AI assistant', 'Account'];

const ARTICLES = [
  { category: 'Getting started', q: 'How do I set up my profile?', a: 'After creating your account you will walk through three quick onboarding steps: basic details, training preferences, and your fitness goals. You can change any of this later from Settings.' },
  { category: 'Workouts', q: 'What is the difference between a template and a session?', a: 'A template (found under Workouts → Templates) is a reusable plan: a list of exercises, sets and reps you can schedule on your calendar. A session is the actual workout you log when you train — it can be based on a template or started from scratch.' },
  { category: 'Workouts', q: 'How are personal records detected?', a: 'Every time you finish a workout, ElevFit compares each exercise to your best-ever result for it. A heavier weight, a better estimated one-rep max, or more reps at bodyweight all count as a new record, and you will get a notification.' },
  { category: 'Nutrition', q: 'Can I add my own foods?', a: 'Yes. If a food is not in the library, add it as a custom food with its calories and macros per serving. It will then show up alongside the built-in foods whenever you search.' },
  { category: 'Goals', q: 'How do weekly targets and streaks work?', a: 'Set a weekly workout target in Goals. Your streak counts consecutive days with a logged workout, and stays alive as long as you train again the next day. Weekly targets reset every Monday.' },
  { category: 'AI assistant', q: 'What data can the AI assistant see?', a: 'Only your own data: recent workouts, meals, progress entries and goals. It never sees other users\u2019 information, and nothing you ask it is used to change your records unless you explicitly confirm a suggested plan.' },
  { category: 'Account', q: 'How do I delete my account?', a: 'Go to Settings → Account and choose Delete account. This permanently removes your profile and every workout, meal, progress entry and goal associated with it.' },
  { category: 'Account', q: 'I forgot my password. What now?', a: 'Use "Forgot password" on the login page. If email sending is not configured for this deployment, the reset link is shown directly on screen after you submit the form.' }
];

export default function Help() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const results = useMemo(() => ARTICLES.filter((a) =>
    (category === 'All' || a.category === category) &&
    (query.trim() === '' || `${a.q} ${a.a}`.toLowerCase().includes(query.trim().toLowerCase()))
  ), [query, category]);

  return (
    <>
      <section className="help-hero"><div className="container">
        <span className="eyebrow"><span className="eyebrow-dot" />Help center</span>
        <h1>How can we help?</h1>
        <p>Search common questions, or browse by topic below.</p>
        <label className="help-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles, e.g. &quot;personal record&quot;" aria-label="Search help articles" />
        </label>
      </div></section>

      <section className="section-pad"><div className="container help-content">
        <div className="help-categories">
          <strong>Categories</strong>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={c === category ? 'category-active' : ''} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
        <div>
          <div className="results-heading"><h2>{category === 'All' ? 'All articles' : category}</h2><span>{results.length} article{results.length === 1 ? '' : 's'}</span></div>
          {results.length === 0 ? (
            <div className="empty-state"><LifeBuoy size={28} /><h3>No matching articles</h3><p>Try another search term, or reach out below.</p></div>
          ) : results.map((a) => (
            <details className="help-article" key={a.q}>
              <summary><div><small>{a.category}</small>{a.q}</div><ChevronDown size={18} /></summary>
              <p>{a.a}</p>
            </details>
          ))}
          <div className="support-callout">
            <div><h3>Still need help?</h3><p>Send us a message and we will get back to you.</p></div>
            <Link to="/contact" className="button button-dark">Contact support</Link>
          </div>
        </div>
      </div></section>
    </>
  );
}
