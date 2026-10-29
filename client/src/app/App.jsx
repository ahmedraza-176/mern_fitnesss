// import { useState } from 'react';
import {Routes, Route} from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import Home from '../public/Home.jsx';
import Features from '../public/Features.jsx';
import About from '../public/About.jsx';
import Contact from '../public/Contact.jsx';
import Help from '../public/Help.jsx';
import Legal from '../public/Legal.jsx';
import AuthPage from '../features/auth/AuthPage.jsx';
import VerifyEmail from '../features/auth/VerifyEmail.jsx';
import Onboarding from '../features/dashboard/Onboarding.jsx'

function OnboardingGuard({ children }) {
  const user = sessionStorage.getItem('formwell_user');
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  // const [count, setCount] = useState(0)

  return <Routes>
    <Route element={<AppLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/features" element={<Features />} />
      <Route path="/about" element={<About />} />
      <Route path="/help" element={<Help />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Legal type='privacy' />} />
      <Route path="/terms" element={<Legal type='terms' />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
      <Route path="/reset-password/:token" element={<AuthPage mode="reset" />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
    </Route>

    <Route element={<OnboardingGuard> <Onboarding /> </OnboardingGuard>} >
      <Route path='/onboarding/profile' element={<Onboarding step={1} />} />
      <Route path='/onboarding/preferences' element={<Onboarding step={2} />} />
      <Route path='/onboarding/goals' element={<Onboarding step={3} />} />
    </Route>

  </Routes>;
}

export default App
