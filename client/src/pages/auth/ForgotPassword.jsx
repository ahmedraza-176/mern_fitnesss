import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setStatus('success');
      setMessage(data.resetUrl ? `${data.message} Development link: ${data.resetUrl}` : data.message);
    } catch (err) {
      setStatus('error');
      setMessage(errorMessage(err));
    }
  };

  return (
    <main className="auth-page"><div className="auth-shell">
      <Link to="/login" className="back-home"><ArrowLeft size={14} /> Back to login</Link>
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><Activity size={20} /></span></div>
        <h1>Reset your password</h1>
        <p className="auth-subtitle">Enter your email and we will send you a link to reset your password.</p>

        {status === 'error' && <div className="form-alert error"><AlertCircle size={16} />{message}</div>}
        {status === 'success' && <div className="form-alert success"><CheckCircle2 size={16} />{message}</div>}

        {status !== 'success' && (
          <form onSubmit={submit} noValidate>
            <label className="auth-field">Email
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <button type="submit" className="button button-dark button-wide" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
      </div>
    </div></main>
  );
}
