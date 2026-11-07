import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { browserTimeZone } from '../../lib/format.js';

const EXPERIENCE = [
  { value: 'beginner', label: 'Beginner', hint: 'New to structured training' },
  { value: 'intermediate', label: 'Intermediate', hint: 'Training consistently for 6+ months' },
  { value: 'advanced', label: 'Advanced', hint: 'Years of consistent, progressive training' }
];
const WORKOUT_TYPES = ['strength', 'cardio', 'walking', 'yoga', 'cycling', 'running', 'mobility', 'sports'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function OnboardingPreferences() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [experience, setExperience] = useState('beginner');
  const [preferredWorkouts, setPreferredWorkouts] = useState(['strength']);
  const [availableDays, setAvailableDays] = useState(['Monday', 'Wednesday', 'Friday']);
  const [sessionMinutes, setSessionMinutes] = useState(30);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = (list, setList, value) => setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const submit = async (e) => {
    e.preventDefault();
    if (!availableDays.length) { setError('Select at least one training day.'); return; }
    setError('');
    setLoading(true);
    try {
      const { data } = await api.patch('/profile/preferences', { experience, preferredWorkouts, availableDays, sessionMinutes, timeZone: browserTimeZone() });
      updateUser(data.user);
      navigate('/onboarding/goals');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-shell">
      <div className="onboarding-steps"><span className="done"><i /></span><span className="active"><i /></span><span><i /></span></div>
      <div className="onboarding-card">
        <h1>Your training style</h1>
        <p>We'll use this to suggest a starting workout plan.</p>
        {error && <div className="form-alert error"><AlertCircle size={16} />{error}</div>}
        <form onSubmit={submit} noValidate>
          <strong style={{ fontSize: 12.5 }}>Experience level</strong>
          <div className="option-grid" style={{ gridTemplateColumns: '1fr' }}>
            {EXPERIENCE.map((opt) => (
              <button type="button" key={opt.value} className={`option-card${experience === opt.value ? ' selected' : ''}`} onClick={() => setExperience(opt.value)}>
                <strong>{opt.label}</strong><small>{opt.hint}</small>
              </button>
            ))}
          </div>

          <strong style={{ fontSize: 12.5 }}>Preferred workout types</strong>
          <div className="chip-group">
            {WORKOUT_TYPES.map((w) => (
              <button type="button" key={w} className={`chip${preferredWorkouts.includes(w) ? ' selected' : ''}`} onClick={() => toggle(preferredWorkouts, setPreferredWorkouts, w)} style={{ textTransform: 'capitalize' }}>{w}</button>
            ))}
          </div>

          <strong style={{ fontSize: 12.5 }}>Days you can train</strong>
          <div className="chip-group">
            {DAYS.map((d) => (
              <button type="button" key={d} className={`chip${availableDays.includes(d) ? ' selected' : ''}`} onClick={() => toggle(availableDays, setAvailableDays, d)}>{d.slice(0, 3)}</button>
            ))}
          </div>

          <label className="auth-field">Typical session length
            <select value={sessionMinutes} onChange={(e) => setSessionMinutes(Number(e.target.value))}>
              {[15, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </label>

          <div className="onboarding-actions">
            <button type="button" className="button button-ghost" onClick={() => navigate('/onboarding/details')}>Back</button>
            <button type="submit" className="button button-dark" disabled={loading}>{loading ? 'Saving…' : 'Continue'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
