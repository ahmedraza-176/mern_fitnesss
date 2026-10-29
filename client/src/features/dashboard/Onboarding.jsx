import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, ArrowRight, Check, CheckCircle2, Dumbbell, Footprints, HeartPulse, Scale, Sparkles, Timer, Target } from 'lucide-react';
import { onboardingRequest } from '../../services/api.js';

const steps = [
  { path: '/onboarding/profile', number: 1, title: 'Let’s get to know you', subtitle: 'A few details help make Formwell feel like yours.' },
  { path: '/onboarding/preferences', number: 2, title: 'Build your routine', subtitle: 'Tell us what movement looks like in your life.' },
  { path: '/onboarding/goals', number: 3, title: 'Choose your direction', subtitle: 'Start with a goal that feels meaningful to you.' }
];
const goalOptions = [
  ['lose_weight', 'Lose weight', 'Build sustainable habits around movement and nutrition.'],
  ['build_muscle', 'Build muscle', 'Create consistency and get stronger over time.'],
  ['get_stronger', 'Get stronger', 'Track strength, technique and personal records.'],
  ['improve_endurance', 'Improve endurance', 'Build stamina for running, cycling or everyday life.'],
  ['stay_active', 'Stay active', 'Move more often and keep your energy up.'],
  ['general_fitness', 'Feel fitter overall', 'Build a balanced routine that works for you.']
];
const workoutOptions = [
  ['strength', 'Strength'], ['cardio', 'Cardio'], ['walking', 'Walking'], ['yoga', 'Yoga'],
  ['cycling', 'Cycling'], ['running', 'Running'], ['mobility', 'Mobility'], ['sports', 'Sports']
];
const dayOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function Progress({ step }) {
  return <div className="onboarding-progress" aria-label={`Step ${step} of 3`}>
    <div className="onboarding-progress-copy"><span>YOUR SETUP</span><strong>Step {step} <small>of 3</small></strong></div>
    <div className="onboarding-progress-track"><span style={{ width: `${step / 3 * 100}%` }} /></div>
    <div className="onboarding-step-labels">{steps.map(s => <span key={s.number} className={s.number <= step ? 'done' : ''}>{s.number < step ? <Check size={13}/> : `0${s.number}`} {s.number === step ? s.title.split(' ')[0] : ''}</span>)}</div>
  </div>;
}

function ChoiceCard({ selected, onClick, icon, title, description }) {
  return <button type="button" onClick={onClick} className={`choice-card ${selected ? 'selected' : ''}`} aria-pressed={selected}>
    <span className="choice-icon">{icon}</span><span className="choice-text"><strong>{title}</strong>{description && <small>{description}</small>}</span>
    <span className="choice-check">{selected && <Check size={14}/>}</span>
  </button>;
}

export default function Onboarding() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const [form, setForm] = useState({
        name: '', profilePicture: '', dateOfBirth: '', gender: 'prefer_not_to_say', heightCm: '', bio: '', expreience: 'beginner', activityLevel: 'moderate', preferrenceWorkout: ['strength', 'walking'], availableDays: ['Mondays','Wednesday','Friday'], sessionMinutes: 30, units: 'matric', theme: 'system', remindersEnabled: true, reminderTime: '18:00', emailUpdates: false, goals:['general_fitness'], weeklyWorkouts: 3, targetWeight: '', targetDate: ''  
    });

    useEffect(() => {
        let alive = true;
        onboardingRequest('/onboarding/me').then(({user: current}) => {
            if (!alive) return;
            setUser(current);
            setForm(prev => ({
                ...prev,
                name: current.name || '', profilePicture: current.profilePicture || '', dateOfBirth: current.profile?.dateOfBirth ? current.profile.dateOfBirth.slice(0, 10) : '' ,
                gender: current.profile?.gender || 'prefer_not_to_say', heightCm: current.profile?.heightCm ?? '', bio: current.profile?.bio || '',
                experience: current.fitnessProfile?.experience || 'beginner', activityLevel: current.fitnessProfile?.activityLevel || 'moderate',
                preferredWorkouts: current.fitnessProfile?.preferredWorkouts?.length ? current.fitnessProfile.preferredWorkouts : ['strength', 'walking'],
                availableDays: current.fitnessProfile?.availableDays?.length ? current.fitnessProfile.availableDays : ['Monday', 'Wednesday', 'Friday'],
                sessionMinutes: current.fitnessProfile?.sessionMinutes || 30, units: current.preferences?.units || 'metric',
                theme: current.preferences?.theme || 'system', remindersEnabled: current.preferences?.remindersEnabled ?? true,
                reminderTime: current.preferences?.reminderTime || '18:00', emailUpdates: current.preferences?.emailUpdates ?? false,
                goals: current.goals?.length ? current.goals.map(g => g.type) : ['general_fitness'],
                weeklyWorkouts: current.goals?.[0]?.weeklyWorkouts || 3,
                targetWeight: current.goals?.[0]?.targetWeight ?? '', targetDate: current.goals?.[0]?.targetDate ? current.goals[0].targetDate.slice(0, 10) : ''
            }));
        }).catch(err => setError(err.message)).finally(() => {if (alive) setLoading(false); });
        return () => {alive = false; };
    },[]);

    const set = (key,value) => setForm(prev => ({...prev, [key]: value}));
    const toogleArray = (key,value) => setForm(prev => ({...prev, [key]: prev[key].includes(value) ? prev[key].filter(x => x !== value) : [...prev[key],value] }));

    async function save(e) {
        e.preventDefault();
        setError('')
        setSaving(true);
        try{
            let result;
            if(step === 1) {
                result = await onboardingRequest('/onboarding/profile', 'PATCH', {
                    name: form.name, profilePicture: form.profilePicture, dateOfBirth: form.dateOfBirth || null,
                    gender: form.gender, heightCm: form.heightCm === '' ? null : Number(form.heightCm), bio: form.bio
                });
                setUser(result.user);
                navigate('/onboarding/preferences');
            }else if (step === 2) {
                result = await onboardingRequest('/onboarding/preferences', 'PATCH', {
                    experience: form.experience, activityLevel: form.activityLevel, preferredWorkouts: form.preferredWorkouts,
                    availableDays: form.availableDays, sessionMinutes: Number(form.sessionMinutes), units: form.units,
                    theme: form.theme, remindersEnabled: form.remindersEnabled, reminderTime: form.reminderTime,
                    emailUpdates: form.emailUpdates, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
                });
                setUser(result.user);
                navigate('/onboarding/goals');
            }else {
                result = await onboardingRequest('/onboarding/goals', 'PUT', {
                   goals: form.goals, weeklyWorkouts: Number(form.weeklyWorkouts),
                   targetWeight: form.targetWeight === '' ? null : Number(form.targetWeight), targetDate: form.targetDate || null
                 });
                setUser(result.user);
                sessionStorage.setItem('formwell_user', JSON.stringify(result.user));
                navigate('/app/dashboard');
            }
        }catch (err) {
            setError(err.message || 'Could not save your steup. Please Try again.');
        }finally{
            setSaving(false);
        }
    }

    if (loading) return <div className="onboarding-loading"><div className="spinner"/><p>Preparing your personal setup…</p></div>;
    if (error && !user && error.toLowerCase().includes('log in')) return <Navigate to="/login" replace />;
    if (!user && !loading) return <div className="onboarding-loading"><p>{error || 'Unable to load your profile.'}</p><Link className="button button-dark" to="/login">Back to login</Link></div>;

    return <section className="onboarding-content">
    <Progress step={step}/>
    <div className="onboarding-heading"><span className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL STARTING POINT</span><h1>{steps[step - 1].title}</h1><p>{steps[step - 1].subtitle}</p></div>
    {error && <div className="form-alert error" role="alert">{error}</div>}
    <form className="onboarding-form" onSubmit={save}>
      {step === 1 && <>
        <div className="onboarding-section-title"><span className="onboarding-section-icon"><Activity size={18}/></span><div><h2>Your profile</h2><p>Only share what you’re comfortable with.</p></div></div>
        <label className="onboarding-field">Full name<input value={form.name} onChange={e => set('name', e.target.value)} minLength={2} maxLength={80} required placeholder="How should we call you?"/></label>
        <label className="onboarding-field">Profile picture URL <span className="optional-label">Optional</span><input type="url" value={form.profilePicture} onChange={e => set('profilePicture', e.target.value)} placeholder="https://example.com/your-photo.jpg"/></label>
        <div className="onboarding-form-grid">
          <label className="onboarding-field">Date of birth <span className="optional-label">Optional</span><input type="date" value={form.dateOfBirth} max={new Date().toISOString().slice(0, 10)} onChange={e => set('dateOfBirth', e.target.value)}/></label>
          <label className="onboarding-field">Gender <span className="optional-label">Optional</span><select value={form.gender} onChange={e => set('gender', e.target.value)}><option value="prefer_not_to_say">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="non_binary">Non-binary</option></select></label>
        </div>
        <label className="onboarding-field">Height (cm) <span className="optional-label">Optional</span><input type="number" min="80" max="250" value={form.heightCm} onChange={e => set('heightCm', e.target.value)} placeholder="e.g. 172"/></label>
        <label className="onboarding-field">A little about you <span className="optional-label">Optional</span><textarea maxLength={240} rows={3} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="What would you like your fitness journey to look like?"/></label>
      </>}
      {step === 2 && <>
        <div className="onboarding-section-title"><span className="onboarding-section-icon"><Dumbbell size={18}/></span><div><h2>Your fitness background</h2><p>There’s no right answer. This is just your starting point.</p></div></div>
        <p className="onboarding-label">How would you describe your experience?</p>
        <div className="choice-grid three">{[['beginner','Just starting','I’m building the habit.'],['intermediate','Some experience','I have a regular routine.'],['advanced','Experienced','I train consistently.']].map(([value,title,desc])=><ChoiceCard key={value} selected={form.experience===value} onClick={()=>set('experience',value)} title={title} description={desc}/>)}</div>
        <p className="onboarding-label">Your usual activity level</p>
        <div className="choice-grid">{[['sedentary','Mostly sitting','A little movement day to day.'],['light','Lightly active','Some walks or light activity.'],['moderate','Moderately active','Movement on most days.'],['very_active','Very active','Frequent or physically demanding activity.']].map(([value,title,desc])=><ChoiceCard key={value} selected={form.activityLevel===value} onClick={()=>set('activityLevel',value)} title={title} description={desc}/>)}</div>
        <p className="onboarding-label">What kind of movement do you enjoy? <span className="optional-label">Choose any</span></p>
        <div className="chip-grid">{workoutOptions.map(([value,label])=><button type="button" key={value} className={`select-chip ${form.preferredWorkouts.includes(value)?'active':''}`} onClick={()=>toggleArray('preferredWorkouts',value)}>{form.preferredWorkouts.includes(value)&&<Check size={14}/>} {label}</button>)}</div>
        <p className="onboarding-label">Which days usually work for you?</p>
        <div className="day-grid">{dayOptions.map(day=><button type="button" key={day} className={`day-chip ${form.availableDays.includes(day)?'active':''}`} onClick={()=>toggleArray('availableDays',day)}>{day.slice(0,3)}</button>)}</div>
        <label className="onboarding-field">Preferred session length<select value={form.sessionMinutes} onChange={e=>set('sessionMinutes',e.target.value)}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option></select></label>
        <div className="onboarding-section-title preferences-title"><span className="onboarding-section-icon"><Scale size={18}/></span><div><h2>Units and reminders</h2><p>Set your defaults now. You can change them later.</p></div></div>
        <div className="onboarding-form-grid">
          <label className="onboarding-field">Measurement units<select value={form.units} onChange={e=>set('units',e.target.value)}><option value="metric">Metric (kg, cm)</option><option value="imperial">Imperial (lb, in)</option></select></label>
          <label className="onboarding-field">Appearance<select value={form.theme} onChange={e=>set('theme',e.target.value)}><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        </div>
        <div className="onboarding-switch-row"><span><strong><Timer size={16}/> Workout reminders</strong><small>Remind me at my preferred time.</small></span><button type="button" role="switch" aria-checked={form.remindersEnabled} className={`toggle-switch ${form.remindersEnabled?'on':''}`} onClick={()=>set('remindersEnabled',!form.remindersEnabled)}><span/></button></div>
        {form.remindersEnabled && <label className="onboarding-field">Reminder time<input type="time" value={form.reminderTime} onChange={e=>set('reminderTime',e.target.value)}/></label>}
        <div className="onboarding-switch-row"><span><strong><HeartPulse size={16}/> Product updates</strong><small>Occasional tips and updates by email.</small></span><button type="button" role="switch" aria-checked={form.emailUpdates} className={`toggle-switch ${form.emailUpdates?'on':''}`} onClick={()=>set('emailUpdates',!form.emailUpdates)}><span/></button></div>
      </>}
      {step === 3 && <>
        <div className="onboarding-section-title"><span className="onboarding-section-icon"><Target size={18}/></span><div><h2>What matters to you?</h2><p>Choose one or more. Your goals can change as you do.</p></div></div>
        <div className="goal-choice-list">{goalOptions.map(([value,title,desc])=><ChoiceCard key={value} selected={form.goals.includes(value)} onClick={()=>toggleArray('goals',value)} icon={<Target size={18}/>} title={title} description={desc}/>)}</div>
        <div className="onboarding-section-title preferences-title"><span className="onboarding-section-icon"><Footprints size={18}/></span><div><h2>Make it achievable</h2><p>Choose a weekly target that fits your life.</p></div></div>
        <label className="onboarding-field">Workouts per week <strong className="range-value">{form.weeklyWorkouts} days</strong><input className="goal-range" type="range" min="1" max="7" value={form.weeklyWorkouts} onChange={e=>set('weeklyWorkouts',e.target.value)}/><span className="field-hint">Start small. Consistency matters more than intensity.</span></label>
        <div className="onboarding-form-grid">
          <label className="onboarding-field">Target weight <span className="optional-label">Optional ({form.units==='metric'?'kg':'lb'})</span><input type="number" min="20" max="500" step="0.1" value={form.targetWeight} onChange={e=>set('targetWeight',e.target.value)} placeholder={form.units==='metric'?'e.g. 70':'e.g. 155'}/></label>
          <label className="onboarding-field">Target date <span className="optional-label">Optional</span><input type="date" min={new Date().toISOString().slice(0,10)} value={form.targetDate} onChange={e=>set('targetDate',e.target.value)}/></label>
        </div>
        <div className="onboarding-privacy-note"><CheckCircle2 size={18}/><p><strong>Your goals are personal.</strong><br/>Your fitness information is saved to your account and is not shared publicly.</p></div>
      </>}
      <div className="onboarding-actions">
        {step > 1 ? <button type="button" className="button button-outline" onClick={()=>navigate(steps[step-2].path)}><ArrowLeft size={16}/> Back</button> : <Link to="/register" className="onboarding-back-link"><ArrowLeft size={15}/> Account details</Link>}
        <button className="button button-lime onboarding-next" disabled={saving || (step===2 && (!form.availableDays.length || !form.preferredWorkouts.length)) || (step===3 && !form.goals.length)}>{saving?'Saving…':step===3?'Finish setup':'Save and continue'} {step===3?<CheckCircle2 size={17}/>:<ArrowRight size={17}/>}</button>
      </div>
    </form>
    <p className="onboarding-step-disclaimer">Step {step} of 3 · Your progress is saved as you go</p>
  </section>;

}