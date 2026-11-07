import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Activity, Menu, X, ArrowUpRight } from 'lucide-react';
import ThemeToggle from '../ThemeToggle.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const links = [['Features', '/features'], ['About', '/about'], ['Help', '/help'], ['Contact', '/contact']];

  return (
    <header className="site-header">
      <div className="nav-wrap container">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Activity size={20} /></span><span>ElevFit</span>
        </Link>

        <button type="button" className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={open ? 'nav-links open' : 'nav-links'}>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <div className="mobile-actions">
            <Link to="/login" onClick={() => setOpen(false)}>Log In</Link>
            <Link to="/register" className="button button-dark" onClick={() => setOpen(false)}>
              Get started <ArrowUpRight size={16} />
            </Link>
            <ThemeToggle />
          </div>
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/login" className="login-link">Log In</Link>
          <Link to="/register" className="button button-dark">Get started <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </header>
  );
}
