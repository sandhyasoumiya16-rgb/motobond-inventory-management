import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Cpu, Factory, Phone, Mail, MapPin } from 'lucide-react';

const CATEGORIES = [
  {
    title: 'Exterior Automotive Branding',
    desc: 'High-shear acrylic foam tapes engineered for emblems, body-side moldings, and aerodynamic trim under extreme UV and weather exposure.',
  },
  {
    title: 'Interior Trim & Badge Mounting',
    desc: 'Low-VOC, high-tack bonding films designed for instrument panels, pillar garnishes, and soft-touch cabin assemblies.',
  },
  {
    title: 'High-Temp Masking & Paint',
    desc: 'Clean-removal crepe and polyimide masking rolls rated up to 180°C for OEM E-coat and dual-tone paint lines.',
  },
  {
    title: 'Reflective & Safety Striping',
    desc: 'Micro-prismatic conspicuity and bumper marking tapes meeting AIS and ECE automotive visibility standards.',
  },
  {
    title: 'NVH & Foam Gasketing',
    desc: 'Closed-cell EPDM and polyurethane acoustic damping tapes eliminating buzz, squeak, and rattle in EV and ICE cabins.',
  },
  {
    title: 'Protective Surface Film',
    desc: 'Transit and assembly-line surface protection films for gloss pillars, chrome bezels, and painted fascias.',
  },
];

export default function LandingPage() {
  const [form, setForm] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    tierLevel: 'Tier 1 Automotive Supplier',
    message: '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });

  async function handleEnquiry(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');
      setStatus({ type: 'success', text: data.message });
      setForm({
        fullName: '',
        company: '',
        email: '',
        phone: '',
        tierLevel: 'Tier 1 Automotive Supplier',
        message: '',
      });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-300">
              Tier 1 & Tier 2 Automotive Adhesive Partner
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Precision Adhesive Tape Systems for Modern Mobility.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              Motobond Industries supplies 200+ engineered adhesive tape specifications in bulk and
              custom-slit roll lengths for automotive branding, structural emblem mounting, and
              assembly-line stickering.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#enquiry"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500"
              >
                Request Technical Spec & Quote
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/employee"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Open Warehouse Floor Portal
              </Link>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-6 border-t border-slate-800 pt-10 sm:grid-cols-4">
            <div>
              <p className="text-3xl font-bold text-white">200+</p>
              <p className="mt-1 text-sm text-slate-400">Automotive Tape SKUs</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">±0.1 mm</p>
              <p className="mt-1 text-sm text-slate-400">Precision Slitting Tolerance</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">100%</p>
              <p className="mt-1 text-sm text-slate-400">Roll-Level Meter Traceability</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">24 Hr</p>
              <p className="mt-1 text-sm text-slate-400">Tier-1 Line Dispatch</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section id="products" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Product Portfolio
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Engineered Tape Categories
          </h2>
          <p className="mt-3 text-slate-600">
            Sourced from qualified global polymer manufacturers and converted in controlled
            environments to match exact OEM peel, shear, and thermal specifications.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-slate-900">{cat.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Industries & Capabilities */}
      <section className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Industries & Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                Built for Tier 1 & Tier 2 Automotive Production Lines
              </h2>
              <p className="mt-4 text-slate-600">
                From passenger vehicles and commercial fleets to electric two-wheelers, Motobond
                Industries bridges bulk roll procurement and just-in-time shop-floor cutting.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  Custom length slitting and rewinding with zero waste tracking
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  Multi-vendor lot traceability per individual roll ID
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  PPAP documentation & adhesion peel-test validation
                </li>
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200">
                <Factory className="h-7 w-7 text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-900">OEM Exterior Branding</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Weather-sealed emblem, nameplate, and decal carrier systems.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200">
                <Cpu className="h-7 w-7 text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-900">EV Battery & Thermal</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Dielectric insulation and flame-retardant module bonding tapes.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200 sm:col-span-2">
                <Shield className="h-7 w-7 text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-900">Quality & Inventory Assurance</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Every partial roll returned to storage retains exact remaining meter telemetry
                  for uninterrupted production scheduling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Enquiry */}
      <section id="enquiry" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Contact Us</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Motobond Industries HQ &amp; Slitting Center
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Need bulk rolls or pre-cut meter lengths for your assembly plant? Send us your
              substrate and width specs.
            </p>
            <div className="mt-8 space-y-4 text-sm text-slate-700">
              <p className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                <span>Plot 14, Sipcot Industrial Park, Oragadam, Chennai 602105</span>
              </p>
              <a href="tel:+914448129400" className="flex items-center gap-3 hover:text-blue-700">
                <Phone className="h-4 w-4 text-blue-600" />
                +91 44 4812 9400
              </a>
              <a
                href="mailto:sales@motobond-industries.com"
                className="flex items-center gap-3 hover:text-blue-700"
              >
                <Mail className="h-4 w-4 text-blue-600" />
                sales@motobond-industries.com
              </a>
            </div>
          </div>

          <form
            onSubmit={handleEnquiry}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Full Name *
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Company Name *
                </label>
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Supplier Classification
                </label>
                <select
                  value={form.tierLevel}
                  onChange={(e) => setForm({ ...form, tierLevel: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option>Tier 1 Automotive Supplier</option>
                  <option>Tier 2 Component Manufacturer</option>
                  <option>OEM Assembly Plant</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Tape Specifications / Monthly Volume *
              </label>
              <textarea
                rows={3}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {status.text && (
              <p
                className={`rounded-xl px-3.5 py-2 text-sm ${
                  status.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {status.text}
              </p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Submit Industrial Enquiry
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-950 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Link to="/employee" className="hover:text-white">
              Employee Portal
            </Link>
            <Link to="/admin" className="hover:text-white">
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
