import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth, errorMessage } from '../../context/AuthContext.jsx';
import { browserTimeZone } from '../../lib/format.js';

const empty = { name: '', username: '', email: '', password: '' };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const data = await register({ ...form, name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), timeZone: browserTimeZone() });
      if (data.requiresVerification) {
        setNotice(data.verificationUrl
          ? `Account created. Since this is a development setup without email sending, you can verify instantly: ${data.verificationUrl}`
          : 'Account created. Please check your email for a verification link.');
      } else {
        navigate('/onboarding/details', { replace: true });
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page"><div className="auth-shell">
      <Link to="/" className="back-home"><ArrowLeft size={14} /> Back to home</Link>
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><Activity size={20} /></span></div>
        <h1>Create your account</h1>
        <p className="auth-subtitle">Free to use. Start planning your first workout in minutes.</p>

        {error && <div className="form-alert error"><AlertCircle size={16} />{error}</div>}
        {notice && <div className="form-alert success"><CheckCircle2 size={16} />{notice}</div>}

        {!notice && (
          <form onSubmit={submit} noValidate>
            <label className="auth-field">Full name
              <input required minLength={2} maxLength={80} value={form.name} onChange={update('name')} placeholder="Jane Doe" />
            </label>
            <label className="auth-field">Username
              <input required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" value={form.username} onChange={update('username')} placeholder="janedoe" />
              <span className="field-hint" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Lowercase letters, numbers and underscores only.</span>
            </label>
            <label className="auth-field">Email
              <input type="email" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
            </label>
            <label className="auth-field">Password
              <div className="password-wrap">
                <input type={showPassword ? 'text' : 'password'} required minLength={8} value={form.password} onChange={update('password')} placeholder="At least 8 characters" />
                <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="field-hint" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Must include at least one letter and one number.</span>
            </label>
            <button type="submit" className="button button-dark button-wide" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
          </form>
        )}

        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        <p className="auth-legal">By signing up you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</p>
      </div>
      <div className="auth-safe"><ShieldCheck size={14} />Your data is private and stays yours</div>
    </div></main>
  );
}
