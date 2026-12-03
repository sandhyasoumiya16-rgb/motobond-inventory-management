import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const EmployeePortal = lazy(() => import('./pages/EmployeePortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));
const SITE_ORIGIN = 'https://client-motobond-inventory.vercel.app';
const PAGE_METADATA = {
  '/': {
    title: 'Motobond Industries | Precision Automotive Adhesive Tapes & Bonding Solutions',
    description:
      'Motobond Industries supplies OEM-grade automotive adhesive tapes, emblem mounting films, and high-temp masking rolls to Tier 1 and Tier 2 automotive suppliers.',
    indexable: true,
  },
  '/employee': {
    title: 'Employee Inventory Portal | Motobond Industries',
    description:
      'View available tape inventory, record received stock, process roll cuts, and review stock history.',
    indexable: false,
  },
  '/admin': {
    title: 'Admin Inventory Portal | Motobond Industries',
    description:
      'Manage tape products, vendors, inventory valuation, stock health, and procurement history.',
    indexable: false,
  },
};

function setMetaTag(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function App() {
  const location = useLocation();
  const previousTrackedPage = useRef('');
  const pagePath = location.pathname;
  const pageMetadata = PAGE_METADATA[pagePath] || {
    title: 'Page Not Found | Motobond Industries',
    description: 'The requested Motobond Industries page could not be found.',
    indexable: false,
  };

  useEffect(() => {
    const pageUrl = `${SITE_ORIGIN}${pagePath}`;
    document.title = pageMetadata.title;
    setMetaTag('name', 'description', pageMetadata.description);
    setMetaTag('name', 'robots', pageMetadata.indexable ? 'index,follow' : 'noindex,nofollow');
    setMetaTag('property', 'og:title', pageMetadata.title);
    setMetaTag('property', 'og:description', pageMetadata.description);
    setMetaTag('property', 'og:url', pageUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;

    const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
    if (verification) {
      setMetaTag('name', 'google-site-verification', verification);
    }
  }, [pageMetadata, pagePath]);

  useEffect(() => {
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (!measurementId) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag() {
        window.dataLayer.push(arguments);
      };

    if (!document.getElementById('google-analytics-script')) {
      const script = document.createElement('script');
      script.id = 'google-analytics-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
      window.gtag('js', new Date());
      window.gtag('config', measurementId, { send_page_view: false });
    }

    const pageKey = `${measurementId}:${pagePath}`;
    if (previousTrackedPage.current !== pageKey) {
      previousTrackedPage.current = pageKey;
      window.gtag('event', 'page_view', { page_path: pagePath });
    }
  }, [pagePath]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading Motobond workspace...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/employee" element={<EmployeePortal />} />
            <Route path="/admin" element={<AdminPortal />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
