import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, ArrowUpRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { authRequest } from '../../../services/api.js';

function Field({label,type='text',name, value, onChange, placeholder, required=true, autoComplete}){
    return (
        <label className="auth-field">
            {label}
            <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required={required} autoComplete={autoComplete} />
        </label>
    )
}

export default function AuthPage({mode}) {
    const [form, setForm] = useState({
        name:'',
        email:'',
        password:'',
        confirmPassword:'',
    });
    const [showPass, setShowPass] = useState(false);
    const [status, setStatus] = useState({type:'',text:''});
    const [busy, setBusy] = useState(false);
    const nav = useNavigate();
    const {token} = useParams();
    const update = e => setForm(previous => ({
        ...previous,
        [e.target.name] : e.target.value
    }));
    const title = {
        login : 'Welcome back.', 
        register : 'Start with a small step', 
        forgot: 'Reset your password.',
        reset: 'Choose a new password'
    }[mode];
    const subtitle = {
        login: 'Your next good day starts here.',
        register: 'Create an account and make room for progress.',
        forgot: 'We’ll help you get back into your account.',
        reset: 'Use a strong password you haven’t used before.'
    }[mode];

    async function submit(e) {
        e.preventDefault();
        setStatus({type:'', text:''});

        if((mode === 'register' || mode === 'reset')
            && form.password !== form.confirmPassword
        ){
            setStatus({type:'error', text:'Passwords do not match.'});
            return
        }
        setBusy(true);
        try {
            let result;
            if (mode === 'register')
                result = await authRequest('/auth/register',
                    {name: form.name,
                     email: form.email,
                     password: form.password
                    }
                );
            else if (mode === 'login')
                result = await authRequest('/auth/login',
                    {email: form.email,
                     password: form.password
                    }
                );
            else if (mode === 'forgot')
                result = await authRequest('/auth/forgot-password',
                    {email:form.email}
                );
            else if (mode === 'reset')
                result = await authRequest('/auth/reset-password',
                    {token,password:form.password}
                );
            else
                throw new Error('Unsupported authentication action.');

            setStatus({type:'success', text:result.message || 'Request completed.'});
            if (mode === 'login' && result.user) {
                sessionStorage.setItem('formwell_user', JSON.stringify(result.user));
                nav(result.user.role === 'admin' ? '/admin' : (result.user.onboardingCompleted ? '/app/dashboard' : '/onboarding/profile'), {replace:true});
            }
            if(mode === 'register' && result.verificationUrl && !import.meta.env.PROD)
                setStatus({
                    type:'success',
                    text:`Account created. Development verification link: ${result.verificationUrl}`
                });
            if(mode === 'forgot' && result.resetUrl && !import.meta.env.PROD)
                setStatus({
                    type:'success',
                    text:`If this email exists, a reset link is ready for development: ${result.resetUrl}`
                })
        } catch(err) {
            setStatus({
                type:'error',
                text:err.message || 'Something went wrong.'
            })
        } finally {
            setBusy(false)
        }
    }
    return (
        <section className="auth-page">
            <div className="auth-shell">
                <Link to='/' className='back-home'><ArrowUpRight size={16} />Back to home</Link>
                <div className="auth-card">
                    <Link to='/' className='brand auth-brand'>
                       <span className="brand-mark"><Activity size={20} /></span>
                       <span>Elevfit</span>
                    </Link>
                    <h1>{title}</h1>
                    <p className="auth-subtitle">{subtitle}</p>
                    {status.text && 
                        <div className={`form-alert ${status.type}`}>{status.text}</div>
                    }
                    <form action="" onSubmit={submit}>
                        {mode === 'register' &&
                         <>
                          <Field label='Full name' name='name' value={form.name} onChange={update} placeholder='Your full name' autoComplete='name' />
                         </>
                        }
                        {mode !== 'reset' &&
                            <Field label='Email address' type='email' name='email' value={form.email} onChange={update} placeholder='you@example.com' autoComplete='email' />
                        }
                        {(mode === 'login' || mode === 'register' || mode === 'reset') && 
                            <label className="auth-field">Password
                                <div className="password-wrap">
                                    <input type={showPass ? 'text' : 'password'} name='password' value={form.password} onChange={update} placeholder={mode === 'login' ? 'Enter your password' : 'Atleast 8 characters'} required minLength={mode === 'login' ? 1:8} autoComplete={mode === 'login' ? 'current-password': 'new-password'} />
                                    <button type='button' aria-label="Toggle password visibility" onClick={() => setShowPass(previous => !previous)}>{showPass ? <EyeOff size={17} />:<Eye size={17} />}</button>
                                </div>
                            </label>
                        }
                        {(mode === 'register' || mode === 'reset') && 
                            <Field label='Confirm password' type={showPass ? 'text' : 'password'} name='confirmPassword' value={form.confirmPassword} onChange={update} placeholder='Enter password again' autoComplete='new-password' />
                        }
                        {mode === 'login' && 
                            <div className="auth-inline">
                                <label className="remember-check">
                                    <input type="checkbox" />
                                    Remember me
                                </label>
                                <Link to='/forgot-password'>Forgot password?</Link>
                            </div>
                        }
                        <button className="button button-lime button-wide" disabled={busy}>{busy ? 'Please wait...' : ({login:'Login',register:'Create account', forgot:'Send reset link', reset:'Update password'}[mode])}<ArrowUpRight size={17} /></button>
                    </form>
                    {mode === 'login' && 
                        <p className="auth-switch">New to Elevfit?
                          <Link to='/register'>Create an account</Link>
                        </p>
                    }
                    {mode === 'register' && 
                        <p className="auth-switch">Already have an account?
                            <Link to='/login'>Login</Link>
                        </p>
                    }
                    {mode === 'forgot' && 
                        <p className="auth-switch">
                            <Link to='/login'>Back to login</Link>
                        </p>
                    }
                    {mode === 'reset' && 
                        <p className="auth-switch">
                            <Link to='/login'>Back to login</Link>
                        </p>
                    }
                    <div className="auth-safe"><CheckCircle2 size={15} />Your journey, your information.</div>
                </div>
                <p className="auth-legal">By continuing, you agree to our <Link to='/terms'>Terms</Link>
                    <Link to='/privacy'>Privacy Policy</Link>.
                </p>
            </div>
        </section>
    )
}