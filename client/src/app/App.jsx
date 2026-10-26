// import { useState } from 'react';
import {Routes, Route} from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import Home from '../public/Home.jsx';
// import heroImg from './assets/hero.png';
// import reactLogo from './assets/react.svg';
// import viteLogo from './assets/vite.svg';
// import './App.css';

function App() {
  // const [count, setCount] = useState(0)

  return <Routes>
    <Route element={<AppLayout />}>
      <Route path="/" element={<Home />} />
    </Route>
  </Routes>;
}

export default App
