import { useState } from 'react';
import { Mail, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import api, { errorMessage } from '../../lib/api.js';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);   
  const [statusMessage, setStatusMessage] = useState('');

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.subject.trim().length < 3) next.subject = 'Enter a subject.';
    if (form.message.trim().length < 10) next.message = 'Message must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    try {
      await api.post('/support', form);
      setStatus('success');
      setStatusMessage('Thanks for reaching out. We typically reply within one business day.');
      setForm(initialForm);
    } catch (error) {
      setStatus('error');
      setStatusMessage(errorMessage(error));
    }
  };

  return (
    <section className="section-pad"><div className="container contact-layout">
      <div className="contact-info">
        <h2>Let's talk</h2>
        <p>Have a question, found a bug, or want to suggest a feature? Send us a message.</p>
        <div className="contact-info-item"><span><Mail size={18} /></span><div><strong>Email</strong><p>support@elevfit.app</p><small>We reply within one business day</small></div></div>
        <div className="contact-info-item"><span><Clock size={18} /></span><div><strong>Hours</strong><p>Monday – Friday, 9am – 6pm</p></div></div>
        <div className="contact-info-item"><span><MapPin size={18} /></span><div><strong>Remote-first</strong><p>Supporting users worldwide</p></div></div>
      </div>

      <form className="contact-form" onSubmit={submit} noValidate>
        <h2>Send a message</h2>
        <p className="form-subtitle">Fill out the form and our team will get back to you.</p>

        {status === 'success' && <div className="form-alert success"><CheckCircle2 size={16} />{statusMessage}</div>}
        {status === 'error' && <div className="form-alert error"><AlertCircle size={16} />{statusMessage}</div>}

        <div className="form-row">
          <label>Name
            <input value={form.name} onChange={update('name')} placeholder="Jane Doe" />
            {errors.name && <span className="auth-field-error">{errors.name}</span>}
          </label>
          <label>Email
            <input type="email" value={form.email} onChange={update('email')} placeholder="jane@example.com" />
            {errors.email && <span className="auth-field-error">{errors.email}</span>}
          </label>
        </div>
        <label>Subject
          <input value={form.subject} onChange={update('subject')} placeholder="How can we help?" />
          {errors.subject && <span className="auth-field-error">{errors.subject}</span>}
        </label>
        <label>Message
          <textarea value={form.message} onChange={update('message')} placeholder="Tell us more..." />
          {errors.message && <span className="auth-field-error">{errors.message}</span>}
        </label>

        <button type="submit" className="button button-dark button-wide" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </div></section>
  );
}
