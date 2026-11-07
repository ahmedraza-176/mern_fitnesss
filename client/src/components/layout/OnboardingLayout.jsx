import { Link, Outlet } from 'react-router-dom';
import { Activity, ShieldCheck } from 'lucide-react';

export default function OnboardingLayout() {
  return (
    <main className="onboarding-page">
      <header className="onboarding-topbar">
        <Link to="/" className="brand"><span className="brand-mark"><Activity size={18} /></span><span>ElevFit</span></Link>
        <span className="onboarding-private"><ShieldCheck size={15} /> Your information stays yours</span>
      </header>
      <Outlet />
      <p className="onboarding-footnote">You can update your profile and preferences at any time in Settings.</p>
    </main>
  );
}
