import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Cpu, Factory, Phone, Mail, MapPin } from 'lucide-react';

const CATEGORIES = [
  {
    title: 'Exterior Automotive Branding',
    desc: 'High-shear acrylic foam tapes engineered for emblems, body-side moldings, and aerodynamic trim under extreme UV and weather exposure.',
    tone: 'blue',
    detail: 'Acrylic foam',
  },
  {
    title: 'Interior Trim & Badge Mounting',
    desc: 'Low-VOC, high-tack bonding films designed for instrument panels, pillar garnishes, and soft-touch cabin assemblies.',
    tone: 'amber',
    detail: 'Interior bonding',
  },
  {
    title: 'High-Temp Masking & Paint',
    desc: 'Clean-removal crepe and polyimide masking rolls rated up to 180°C for OEM E-coat and dual-tone paint lines.',
    tone: 'rose',
    detail: 'Heat resistant',
  },
  {
    title: 'Reflective & Safety Striping',
    desc: 'Micro-prismatic conspicuity and bumper marking tapes meeting AIS and ECE automotive visibility standards.',
    tone: 'emerald',
    detail: 'Visibility',
  },
  {
    title: 'NVH & Foam Gasketing',
    desc: 'Closed-cell EPDM and polyurethane acoustic damping tapes eliminating buzz, squeak, and rattle in EV and ICE cabins.',
    tone: 'violet',
    detail: 'Foam & sealing',
  },
  {
    title: 'Protective Surface Film',
    desc: 'Transit and assembly-line surface protection films for gloss pillars, chrome bezels, and painted fascias.',
    tone: 'cyan',
    detail: 'Surface protection',
  },
];

const TAPE_TONES = {
  blue: { tape: '#647985', edge: '#354b57', core: '#e0e3df' },
  amber: { tape: '#b8734f', edge: '#754833', core: '#f1e4d7' },
  rose: { tape: '#a96860', edge: '#68413e', core: '#eee1d9' },
  emerald: { tape: '#778675', edge: '#465448', core: '#e4e6da' },
  violet: { tape: '#827480', edge: '#514852', core: '#e8e2e4' },
  cyan: { tape: '#71858a', edge: '#455a60', core: '#e0e6e4' },
};

function TapeRollIllustration({ tone = 'blue', label = 'Automotive adhesive tape', className = '' }) {
  const colors = TAPE_TONES[tone];

  function Roll({ cx, cy, radius, strokeWidth }) {
    return (
      <g>
        <circle cx={cx + 4} cy={cy + 7} r={radius} fill="#0f172a" opacity="0.12" />
        <circle cx={cx} cy={cy} r={radius} fill={colors.edge} />
        <circle
          cx={cx}
          cy={cy}
          r={radius - strokeWidth / 2}
          fill={colors.core}
          stroke={colors.tape}
          strokeWidth={strokeWidth}
        />
        <circle cx={cx} cy={cy} r={radius * 0.39} fill="#cbd5e1" />
        <circle cx={cx} cy={cy} r={radius * 0.29} fill="#f8fafc" />
      </g>
    );
  }

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 340 210"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="176" cy="184" rx="116" ry="12" fill="#0f172a" opacity="0.08" />
      <Roll cx={226} cy={78} radius={48} strokeWidth={15} />
      <Roll cx={131} cy={119} radius={64} strokeWidth={20} />
      <path d="M183 152c21 5 37 4 54-2" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.76" />
    </svg>
  );
}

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
      <section className="relative isolate overflow-hidden bg-[#172631] text-[#f8f6f1]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_18%,rgba(184,115,79,0.23),transparent_42%)]" />
        <div className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-8 lg:gap-14 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6a17f]/30 bg-[#d6a17f]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e2b79a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d6a17f]" />
              Automotive tape, cut to your line
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.75rem]">
              Precision tape. Cut to the length your line needs.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#c5ced0] sm:text-lg">
              Motobond Industries supplies automotive bonding and protection tapes, converted to
              production-ready widths and roll lengths for modern vehicle manufacturing.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#enquiry"
                className="inline-flex items-center gap-2 rounded-xl bg-[#bd7955] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#ca8965]"
              >
                Request a quotation
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#products"
                className="inline-flex items-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-[#f2eee7] transition hover:border-white/40 hover:bg-white/5"
              >
                View tape categories
              </a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#aebbbd]">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#d6a17f]" />Application-led selection</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#d6a17f]" />Precision-converted rolls</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[580px]">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#bd7955]/15 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#e8e3d9] p-4 shadow-2xl sm:p-6">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.9),transparent_70%)]" />
              <div className="absolute left-5 top-5 z-10 rounded-full border border-[#172631]/10 bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#53636a]">
                Material / 01
              </div>
              <div className="relative pt-5">
                <TapeRollIllustration
                  label="Illustration of precision automotive adhesive tape rolls"
                  className="mx-auto h-64 w-full max-w-[480px] sm:h-[19rem]"
                />
              </div>
              <div className="relative flex items-center justify-between border-t border-[#172631]/10 px-1 pt-3">
                <p className="text-xs font-semibold tracking-wide text-[#263943]">ENGINEERED FOR THE ASSEMBLY LINE</p>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a674c]">MOTOBOND / IN</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-black/10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-6 sm:px-6 md:grid-cols-4 lg:px-8">
            <div><p className="text-2xl font-semibold text-white">200+</p><p className="mt-1 text-xs text-[#aebbbd]">Automotive tape SKUs</p></div>
            <div><p className="text-2xl font-semibold text-white">±0.1 mm</p><p className="mt-1 text-xs text-[#aebbbd]">Precision slitting tolerance</p></div>
            <div><p className="text-2xl font-semibold text-white">100%</p><p className="mt-1 text-xs text-[#aebbbd]">Roll-level meter traceability</p></div>
            <div><p className="text-2xl font-semibold text-white">24 hr</p><p className="mt-1 text-xs text-[#aebbbd]">Tier-1 line dispatch</p></div>
          </div>
        </div>
      </section>

      <div aria-label="Motobond precision tape services" className="overflow-hidden border-b border-[#e1cdb9] bg-[#eadbca] text-[#293941]">
        <div className="ticker-track flex w-max items-center gap-8 whitespace-nowrap py-3 text-[10px] font-bold uppercase tracking-[0.2em] sm:text-xs">
          {[0, 1].map((repeat) => (
            <div key={repeat} aria-hidden={repeat === 1} className="flex items-center gap-8 px-4">
              {['Precision converting', 'Automotive bonding', 'Every roll traceable', 'Cut to your line'].map((item) => (
                <span key={`${repeat}-${item}`} className="flex items-center gap-8">
                  {item}
                  <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#b8734f]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section id="products" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a56846]">
            Tape systems / 01
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            The right tape for every connection.
          </h2>
          <p className="mt-3 text-slate-600">
            Explore purpose-built solutions for the details that protect, bond, seal, and finish a
            modern vehicle.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.title}
              className="group overflow-hidden rounded-2xl border border-[#e7e1d7] bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#d3b39c] hover:shadow-lg"
            >
              <div className="relative overflow-hidden bg-slate-50 px-4 pt-3">
                <TapeRollIllustration
                  tone={cat.tone}
                  label={`${cat.detail} automotive tape roll illustration`}
                  className="h-40 w-full transition duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-3 left-4 rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-600 shadow-sm">
                  {cat.detail}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-slate-900">{cat.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="capabilities" className="scroll-mt-24 border-y border-[#e7e1d7] bg-[#fbfaf7] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a56846]">
                Made for manufacturing / 02
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                A practical partner from specification to shop floor.
              </h2>
              <p className="mt-4 text-slate-600">
                We work with OEMs, Tier 1 and Tier 2 suppliers, component makers, and mobility
                innovators to make tape sourcing and conversion work with real production needs.
              </p>
              <div id="industries" className="mt-6 flex scroll-mt-24 flex-wrap gap-2">
                {['Passenger vehicles', 'Commercial vehicles', 'Electric mobility', 'Auto components'].map((industry) => (
                  <span key={industry} className="rounded-full border border-[#e7e1d7] bg-white px-3 py-1.5 text-xs font-medium text-slate-600">{industry}</span>
                ))}
              </div>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#a56846]" />
                  Custom length slitting and rewinding with zero waste tracking
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#a56846]" />
                  Multi-vendor lot traceability per individual roll ID
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#a56846]" />
                  PPAP documentation & adhesion peel-test validation
                </li>
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <Factory className="h-7 w-7 text-[#a56846]" />
                <h3 className="mt-4 font-bold text-slate-900">OEM Exterior Branding</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Weather-sealed emblem, nameplate, and decal carrier systems.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <Cpu className="h-7 w-7 text-[#a56846]" />
                <h3 className="mt-4 font-bold text-slate-900">EV Battery & Thermal</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Dielectric insulation and flame-retardant module bonding tapes.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200 sm:col-span-2">
                <Shield className="h-7 w-7 text-[#a56846]" />
                <h3 className="mt-4 font-bold text-slate-900">Quality & Inventory Assurance</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Every partial roll returned to storage retains exact remaining meter telemetry
                  for uninterrupted production scheduling.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:col-span-2">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-[#f0e2d7] p-2.5"><CheckCircle2 className="h-5 w-5 text-[#8d573b]" /></div>
                  <div>
                    <h3 className="font-bold text-slate-900">Flexible conversion & supply</h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Custom slit widths, rewound lengths, and bulk supply aligned to your assembly
                      requirements.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="enquiry" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#a56846]">Contact Us</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Motobond Industries HQ &amp; Slitting Center
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Need bulk rolls or pre-cut meter lengths for your assembly plant? Send us your
              substrate and width specs.
            </p>
            <div className="mt-8 space-y-4 text-sm text-slate-700">
              <p className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#a56846]" />
                <span>Plot 14, Sipcot Industrial Park, Oragadam, Chennai 602105</span>
              </p>
              <a href="tel:+919730059960" className="flex items-center gap-3 hover:text-[#8d573b]">
                <Phone className="h-4 w-4 text-[#a56846]" />
                +91 97300 59960
              </a>
              <a
                href="mailto:sales@motobond-industries.com"
                className="flex items-center gap-3 hover:text-[#8d573b]"
              >
                <Mail className="h-4 w-4 text-[#a56846]" />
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
              className="rounded-xl bg-[#172631] px-6 py-3 text-sm font-semibold text-white hover:bg-[#263b47]"
            >
              Submit Industrial Enquiry
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#172631] py-10 text-slate-400">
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
