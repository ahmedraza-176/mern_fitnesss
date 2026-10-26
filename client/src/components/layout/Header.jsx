import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Activity, Menu, X, ArrowUpRight } from 'lucide-react';

export default function Header() {
  const [open, setOpen] = useState(false);

  const links = [['Features', '/features'],['About', '/about'], ['Help', '/help'],];

  return (
    <header className="sticky top-0 z-50 h-[78px] border-b border-[rgba(228,233,223,0.8)] bg-[rgba(251,252,248,0.93)] backdrop-blur-[16px]">
      <div className="container mx-auto flex h-full items-center justify-between gap-[30px]">

        <Link to="/" className="inline-flex shrink-0 items-center gap-[10px] whitespace-nowrap font-['Manrope',sans-serif] text-[23px] font-extrabold tracking-[-1.1px]" onClick={() => setOpen(false)}>
          <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-[var(--green)] text-[#20321d]"><Activity size={30} /></span><span>ElevFit</span>
        </Link>

        <button type="button" className="ml-auto hidden items-center justify-center rounded-lg p-2 max-md:flex" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-[78px] z-50 flex-col gap-6 border-b border-[#e4e9df] bg-[#fbfcf8] p-6 md:static md:flex md:flex-row md:items-center md:gap-[30px] md:border-0 md:bg-transparent md:p-0`}>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}  className={({ isActive }) => `text-[14px] font-semibold transition-colors duration-200 ${ isActive ? 'text-[#1d271e]' : 'text-[#596459] hover:text-[#1d271e]' }`}>
              {label}
            </NavLink> ))}

          <div className="flex flex-col items-start gap-5 md:hidden">
            <Link to="/login" className="text-[14px] font-semibold text-[#596459]" onClick={() => setOpen(false)}> Log In </Link>
            <Link to="/register" className="inline-flex items-center justify-center gap-[10px] rounded-full bg-[var(--dark)] px-[17px] py-[12px] text-[14px] font-bold text-white transition-colors duration-200 hover:bg-[#263727]" onClick={() => setOpen(false)}>
              Get started <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>

        <div className="hidden items-center gap-[30px] md:flex">
          <Link to="/login" className="text-[14px] font-semibold text-[#596459] transition-colors duration-200 hover:text-[#1d271e]"> Log In </Link>
          <Link to="/register" className="inline-flex items-center justify-center gap-[10px] rounded-full bg-[var(--dark)] px-[17px] py-[12px] text-[14px] font-bold text-white transition-[transform,background-color] duration-200 hover:-translate-y-[2px] hover:bg-[#263727]">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>

      </div>
    </header>
  );
}
