import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import AvatarUploader from '../../components/AvatarUploader.jsx';

export default function OnboardingDetails() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', gender: user?.profile?.gender || 'prefer_not_to_say', heightCm: '', dateOfBirth: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { name: form.name, gender: form.gender };
      if (form.heightCm) payload.heightCm = Number(form.heightCm);
      if (form.dateOfBirth) payload.dateOfBirth = form.dateOfBirth;
      const { data } = await api.patch('/profile/details', payload);
      updateUser(data.user);
      navigate('/onboarding/preferences');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-shell">
      <div className="onboarding-steps"><span className="active"><i /></span><span><i /></span><span><i /></span></div>
      <div className="onboarding-card">
        <h1>Tell us about you</h1>
        <p>This helps ElevFit tailor your dashboard. You can change it any time.</p>
        {error && <div className="form-alert error"><AlertCircle size={16} />{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <AvatarUploader
            pictureUrl={user?.profilePicture}
            fallbackInitial={(form.name || user?.name || '?').trim().charAt(0).toUpperCase()}
            onUploaded={updateUser}
          />
        </div>

        <form onSubmit={submit} noValidate>
          <label className="auth-field">Full name
            <input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <div className="form-row">
            <label className="auth-field">Date of birth (optional)
              <input type="date" max={new Date().toISOString().slice(0, 10)} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            </label>
            <label className="auth-field">Height in cm (optional)
              <input type="number" min={80} max={250} value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} placeholder="175" />
            </label>
          </div>
          <label className="auth-field">Gender
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non_binary">Non-binary</option>
            </select>
          </label>
          <div className="onboarding-actions">
            <span />
            <button type="submit" className="button button-dark" disabled={loading}>{loading ? 'Saving…' : 'Continue'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
