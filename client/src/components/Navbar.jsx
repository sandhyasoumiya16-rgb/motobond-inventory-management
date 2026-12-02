import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Layers, Wrench, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-950">
              MOTOBOND
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Industries
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Company
          </NavLink>
          <NavLink to="/employee" className={linkClass}>
            <Wrench className="h-4 w-4" />
            Employee Portal
          </NavLink>
          <NavLink to="/admin" className={linkClass}>
            <ShieldCheck className="h-4 w-4" />
            Admin Portal
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
