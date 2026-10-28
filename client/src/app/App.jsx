// import { useState } from 'react';
import {Routes, Route} from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import Home from '../public/Home.jsx';
import Features from '../public/Features.jsx';
import About from '../public/About.jsx';
import Contact from '../public/Contact.jsx';
import Help from '../public/Help.jsx';
import Legal from '../public/Legal.jsx';
import AuthPage from '../features/auth/components/AuthPage.jsx';
import VerifyEmail from '../features/auth/VerifyEmail.jsx';
// import heroImg from './assets/hero.png';
// import reactLogo from './assets/react.svg';
// import viteLogo from './assets/vite.svg';
// import './App.css';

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
  </Routes>;
}

export default App
