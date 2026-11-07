import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth, errorMessage } from '../../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      const from = location.state?.from;
      navigate(from || (user.onboardingCompleted ? '/app/dashboard' : '/onboarding/details'), { replace: true });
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
        <h1>Welcome back</h1>
        <p className="auth-subtitle">Log in to pick up right where you left off.</p>

        {error && <div className="form-alert error"><AlertCircle size={16} />{error}</div>}

        <form onSubmit={submit} noValidate>
          <label className="auth-field">Email
            <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </label>
          <label className="auth-field">Password
            <div className="password-wrap">
              <input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
          <div className="auth-inline">
            <label className="remember-check"><input type="checkbox" defaultChecked /> Remember me</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <button type="submit" className="button button-dark button-wide" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
        </form>

        <p className="auth-switch">Don't have an account? <Link to="/register">Sign up free</Link></p>
      </div>
      <div className="auth-safe"><ShieldCheck size={14} />Your data is private and stays yours</div>
    </div></main>
  );
}
