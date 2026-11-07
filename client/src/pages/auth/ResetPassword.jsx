import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api.post('/auth/reset-password', { token, password });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setMessage(errorMessage(err));
    }
  };

  return (
    <main className="auth-page"><div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><Activity size={20} /></span></div>
        <h1>Set a new password</h1>
        <p className="auth-subtitle">Choose a new password for your account.</p>

        {status === 'error' && <div className="form-alert error"><AlertCircle size={16} />{message}</div>}
        {status === 'success' ? (
          <>
            <div className="form-alert success"><CheckCircle2 size={16} />Your password has been updated.</div>
            <button type="button" className="button button-dark button-wide" onClick={() => navigate('/login')}>Go to login</button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <label className="auth-field">New password
              <div className="password-wrap">
                <input type={showPassword ? 'text' : 'password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
                <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <button type="submit" className="button button-dark button-wide" disabled={status === 'sending'}>{status === 'sending' ? 'Saving…' : 'Update password'}</button>
          </form>
        )}
        <p className="auth-switch"><Link to="/login">Back to login</Link></p>
      </div>
    </div></main>
  );
}
