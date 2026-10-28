import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { apiRequest } from '../../services/api.js';

export default function VerifyEmail() {
  const { token } = useParams();

  const [state, setState] = useState({
    loading: true,
    ok: false,
    message: 'Verifying your email...',
  });

  useEffect(() => {
    if (!token) {
      setState({
        loading: false,
        ok: false,
        message: 'Verification token is missing.',
      });
      return;
    }

    apiRequest(
      `/auth/verify-email/${encodeURIComponent(token)}`
    )
      .then((response) => {
        setState({
          loading: false,
          ok: true,
          message: response.message || 'Email verified successfully.',
        });
      })
      .catch((error) => {
        setState({
          loading: false,
          ok: false,
          message:
            error.message || 'Verification link is invalid or expired.',
        });
      });
  }, [token]);

  return (
    <section className="auth-page">
      <div className="auth-shell">
        <div className="auth-card verify-card">
          {state.loading ? ( <div className="spinner" />) : state.ok ? (
            <CheckCircle2 className="verify-icon success-icon" size={42} />
          ) : ( <XCircle className="verify-icon error-icon" size={42} /> )}

          <h1>{state.loading ? 'One moment...' : state.ok ? 'Email verified' : 'Verification issue'}</h1>
          <p className="auth-subtitle">{state.message}</p>

          {!state.loading && (
            <Link className="button button-lime button-wide" to="/login">Continue to login </Link>
          )}
        </div>
      </div>
    </section>
  );
}