import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Layers, Wrench, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
      isActive
        ? 'bg-[#172631] text-white shadow-sm'
        : 'text-slate-600 hover:bg-white hover:text-[#172631]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7e1d7] bg-[#f8f6f1]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#b8734f] text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#172631]">
              MOTOBOND
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Industries
            </span>
          </div>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex w-full items-center gap-1 overflow-x-auto pb-0.5 sm:w-auto sm:justify-end sm:gap-1"
        >
          <NavLink to="/" end className={linkClass}>
            Company
          </NavLink>
          <a href="/#products" className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-[#172631]">
            Products
          </a>
          <a href="/#industries" className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-[#172631]">
            Industries
          </a>
          <a href="/#capabilities" className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-[#172631]">
            Capabilities
          </a>
          <a href="/#enquiry" className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-[#172631]">
            Contact
          </a>
          <span aria-hidden="true" className="mx-1 hidden h-7 border-l border-[#ded7cb] sm:block" />
          <NavLink to="/employee" className={linkClass} aria-label="Employee portal">
            <Wrench className="h-3.5 w-3.5" />
            Employee
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-[#172631] text-white shadow-sm'
                  : 'bg-[#b8734f] text-white hover:bg-[#a56240]'
              }`
            }
            aria-label="Admin portal"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
