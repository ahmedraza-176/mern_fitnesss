import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Activity } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';

export default function VerifyEmail() {
  const { token } = useParams();
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get(`/auth/verify-email/${token}`)
      .then(() => { if (!cancelled) setState('success'); })
      .catch((err) => { if (!cancelled) { setState('error'); setMessage(errorMessage(err)); } });
    return () => { cancelled = true; };
  }, [token]);

  return (
    <main className="auth-page"><div className="auth-shell">
      <div className="auth-card verify-card">
        <div className="auth-brand"><span className="brand-mark"><Activity size={20} /></span></div>
        {state === 'loading' && (<><span className="spinner" style={{ display: 'block', margin: '0 auto 18px' }} /><h1>Verifying your email…</h1></>)}
        {state === 'success' && (<><CheckCircle2 size={44} className="verify-icon success-icon" /><h1>Email verified</h1><p className="auth-subtitle">You can now log in to your account.</p><Link to="/login" className="button button-dark button-wide">Go to login</Link></>)}
        {state === 'error' && (<><XCircle size={44} className="verify-icon error-icon" /><h1>Verification failed</h1><p className="auth-subtitle">{message}</p><Link to="/login" className="button button-dark button-wide">Back to login</Link></>)}
      </div>
    </div></main>
  );
}
