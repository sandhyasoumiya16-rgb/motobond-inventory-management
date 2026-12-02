import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const EmployeePortal = lazy(() => import('./pages/EmployeePortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));

export default function App() {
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
