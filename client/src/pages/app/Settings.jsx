import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, SlidersHorizontal, Lock, Download, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import AvatarUploader from '../../components/AvatarUploader.jsx';

const TABS = [['profile', 'Profile', User], ['preferences', 'Preferences', SlidersHorizontal], ['security', 'Security', Lock], ['data', 'Data & account', Trash2]];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WORKOUT_TYPES = ['strength', 'cardio', 'walking', 'yoga', 'cycling', 'running', 'mobility', 'sports'];

export default function Settings() {
  const [tab, setTab] = useState('profile');
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="grid" style={{ gridTemplateColumns: '200px 1fr', gap: 22 }}>
      <nav className="settings-nav">
        {TABS.map(([key, label, Icon]) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon size={14} style={{ verticalAlign: '-2px', marginRight: 8 }} />{label}</button>
        ))}
      </nav>
      <div className="card">
        {tab === 'profile' && <ProfileTab />}
        {tab === 'preferences' && <PreferencesTab />}
        {tab === 'security' && <SecurityTab />}
        {tab === 'data' && <DataTab />}
      </div>
    </div>
  );
}

function Alert({ ok, children }) {
  if (!children) return null;
  return <div className={`form-alert ${ok ? 'success' : 'error'}`}>{ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}{children}</div>;
}

function ProfileTab() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, gender: user.profile.gender, heightCm: user.profile.heightCm || '', bio: user.profile.bio || '' });
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      const { data } = await api.patch('/profile/details', { name: form.name, gender: form.gender, heightCm: form.heightCm ? Number(form.heightCm) : null, bio: form.bio });
      updateUser(data.user);
      setMsg({ ok: true, text: 'Profile saved.' });
    } catch (err) { setMsg({ ok: false, text: errorMessage(err) }); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      <h2 style={{ fontSize: 15, marginTop: 0 }}>Profile</h2>
      <Alert ok={msg?.ok}>{msg?.text}</Alert>
      <div style={{ marginBottom: 20 }}>
        <AvatarUploader pictureUrl={user.profilePicture} fallbackInitial={user.name.trim().charAt(0).toUpperCase()} onUploaded={updateUser} />
      </div>
      <label className="field">Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <div className="form-grid" style={{ marginTop: 12 }}>
        <label className="field">Gender
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="prefer_not_to_say">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="non_binary">Non-binary</option>
          </select>
        </label>
        <label className="field">Height (cm)<input type="number" min={80} max={250} value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} /></label>
      </div>
      <label className="field" style={{ marginTop: 12 }}>Bio<textarea rows={2} maxLength={240} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
      <button type="submit" className="button button-primary" style={{ marginTop: 16 }} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
    </form>
  );
}

function PreferencesTab() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    experience: user.fitnessProfile.experience, availableDays: user.fitnessProfile.availableDays, preferredWorkouts: user.fitnessProfile.preferredWorkouts,
    sessionMinutes: user.fitnessProfile.sessionMinutes, units: user.preferences.units, theme: user.preferences.theme,
    remindersEnabled: user.preferences.remindersEnabled, reminderTime: user.preferences.reminderTime, calorieTarget: user.preferences.calorieTarget
  });
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const toggle = (list, key, value) => setForm({ ...form, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try { const { data } = await api.patch('/profile/preferences', form); updateUser(data.user); setMsg({ ok: true, text: 'Preferences saved.' }); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err) }); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      <h2 style={{ fontSize: 15, marginTop: 0 }}>Training preferences</h2>
      <Alert ok={msg?.ok}>{msg?.text}</Alert>
      <div className="field">Experience
        <select value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} style={{ marginTop: 6 }}>
          <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
        </select>
      </div>
      <div className="field" style={{ marginTop: 14 }}>Preferred workouts
        <div className="chip-group">{WORKOUT_TYPES.map((w) => <button type="button" key={w} className={`chip${form.preferredWorkouts.includes(w) ? ' selected' : ''}`} onClick={() => toggle(form.preferredWorkouts, 'preferredWorkouts', w)} style={{ textTransform: 'capitalize' }}>{w}</button>)}</div>
      </div>
      <div className="field" style={{ marginTop: 14 }}>Available days
        <div className="chip-group">{DAYS.map((d) => <button type="button" key={d} className={`chip${form.availableDays.includes(d) ? ' selected' : ''}`} onClick={() => toggle(form.availableDays, 'availableDays', d)}>{d.slice(0, 3)}</button>)}</div>
      </div>
      <div className="form-grid" style={{ marginTop: 14 }}>
        <label className="field">Session length<select value={form.sessionMinutes} onChange={(e) => setForm({ ...form, sessionMinutes: Number(e.target.value) })}>{[15, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
        <label className="field">Units<select value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })}><option value="metric">Metric (kg, cm)</option><option value="imperial">Imperial (lb, in)</option></select></label>
        <label className="field">Theme<select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label className="field">Daily calorie target<input type="number" min={800} max={10000} value={form.calorieTarget} onChange={(e) => setForm({ ...form, calorieTarget: Number(e.target.value) })} /></label>
      </div>
      <div className="toggle-row" style={{ marginTop: 14 }}>
        <div><strong>Reminders</strong><small>Get nudged if you haven't trained or logged food</small></div>
        <label className="switch"><input type="checkbox" checked={form.remindersEnabled} onChange={(e) => setForm({ ...form, remindersEnabled: e.target.checked })} /><span /></label>
      </div>
      {form.remindersEnabled && <label className="field" style={{ marginTop: 10 }}>Reminder time<input type="time" value={form.reminderTime} onChange={(e) => setForm({ ...form, reminderTime: e.target.value })} /></label>}
      <button type="submit" className="button button-primary" style={{ marginTop: 16 }} disabled={saving}>{saving ? 'Saving…' : 'Save preferences'}</button>
    </form>
  );
}

function SecurityTab() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      await api.patch('/profile/password', form);
      setMsg({ ok: true, text: 'Password changed. Other sessions have been logged out.' });
      setForm({ currentPassword: '', newPassword: '' });
      toast.success('Password updated.');
    } catch (err) { setMsg({ ok: false, text: errorMessage(err) }); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      <h2 style={{ fontSize: 15, marginTop: 0 }}>Change password</h2>
      <Alert ok={msg?.ok}>{msg?.text}</Alert>
      <label className="field">Current password<input type="password" required value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} /></label>
      <label className="field" style={{ marginTop: 10 }}>New password<input type="password" required minLength={8} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} /></label>
      <button type="submit" className="button button-primary" style={{ marginTop: 16 }} disabled={saving}>{saving ? 'Saving…' : 'Update password'}</button>
    </form>
  );
}

function DataTab() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState('');

  const exportCsv = async (type) => {
    setExporting(type);
    try {
      const response = await api.get(`/reports/export/${type}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url; a.download = `elevfit-${type}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setExporting(''); }
  };

  const deleteAccount = async () => {
    setBusy(true);
    try {
      await api.delete('/profile', { data: { password } });
      await logout();
      toast.info('Your account has been deleted.');
      navigate('/');
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h2 style={{ fontSize: 15, marginTop: 0 }}>Export your data</h2>
      <div style={{ display: 'flex', gap: 10, marginBottom: 28 }}>
        {['workouts', 'nutrition', 'progress'].map((type) => (
          <button key={type} type="button" className="button button-outline" onClick={() => exportCsv(type)} disabled={exporting === type}><Download size={14} /> {exporting === type ? 'Exporting…' : `${type[0].toUpperCase()}${type.slice(1)}`}</button>
        ))}
      </div>
      <h2 style={{ fontSize: 15, color: 'var(--danger)' }}>Danger zone</h2>
      <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Deleting your account permanently removes your profile and every workout, meal, progress entry and goal. This cannot be undone.</p>
      <button type="button" className="button button-danger" onClick={() => setConfirmOpen(true)}><Trash2 size={14} /> Delete my account</button>

      <ConfirmDialog open={confirmOpen} title="Delete your account?" confirmLabel="Delete permanently" busy={busy}
        onCancel={() => { setConfirmOpen(false); setPassword(''); }} onConfirm={deleteAccount}
        message="This cannot be undone. Enter your password to confirm."
        extra={<input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ marginTop: 10, width: '100%', border: '1px solid var(--border)', borderRadius: 9, padding: '10px 12px' }} />} />
    </div>
  );
}
