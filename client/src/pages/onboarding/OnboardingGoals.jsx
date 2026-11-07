import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const GOALS = [
  { value: 'lose_weight', label: 'Lose weight' }, { value: 'build_muscle', label: 'Build muscle' },
  { value: 'get_stronger', label: 'Get stronger' }, { value: 'improve_endurance', label: 'Improve endurance' },
  { value: 'stay_active', label: 'Stay active' }, { value: 'general_fitness', label: 'General fitness' }
];

export default function OnboardingGoals() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [goals, setGoals] = useState(['general_fitness']);
  const [weeklyWorkouts, setWeeklyWorkouts] = useState(3);
  const [targetWeight, setTargetWeight] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = (value) => setGoals((list) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]));

  const submit = async (e) => {
    e.preventDefault();
    if (!goals.length) { setError('Select at least one goal.'); return; }
    setError('');
    setLoading(true);
    try {
      const payload = { goals, weeklyWorkouts };
      if (targetWeight) payload.targetWeight = Number(targetWeight);
      const { data } = await api.put('/profile/goals', payload);
      updateUser(data.user);
      navigate('/app/dashboard');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-shell">
      <div className="onboarding-steps"><span className="done"><i /></span><span className="done"><i /></span><span className="active"><i /></span></div>
      <div className="onboarding-card">
        <h1>What are you working toward?</h1>
        <p>Pick everything that applies — you can add more specific goals later.</p>
        {error && <div className="form-alert error"><AlertCircle size={16} />{error}</div>}
        <form onSubmit={submit} noValidate>
          <div className="option-grid">
            {GOALS.map((g) => (
              <button type="button" key={g.value} className={`option-card${goals.includes(g.value) ? ' selected' : ''}`} onClick={() => toggle(g.value)}>
                <strong>{g.label}</strong>
              </button>
            ))}
          </div>
          <div className="form-row">
            <label className="auth-field">Weekly workout target
              <select value={weeklyWorkouts} onChange={(e) => setWeeklyWorkouts(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} per week</option>)}
              </select>
            </label>
            <label className="auth-field">Target weight in kg (optional)
              <input type="number" min={20} max={500} value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} placeholder="e.g. 70" />
            </label>
          </div>
          <div className="onboarding-actions">
            <button type="button" className="button button-ghost" onClick={() => navigate('/onboarding/preferences')}>Back</button>
            <button type="submit" className="button button-lime" disabled={loading}>{loading ? 'Finishing…' : 'Finish setup'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
