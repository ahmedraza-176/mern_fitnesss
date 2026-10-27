// import { useState } from 'react';
import {Routes, Route} from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import Home from '../public/Home.jsx';
import Features from '../public/Features.jsx';
import About from '../public/About.jsx';
import Contact from '../public/Contact.jsx';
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
      <Route path="/contact" element={<Contact />} />
    </Route>
  </Routes>;
}

export default App
