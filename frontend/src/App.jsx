import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PortfolioView from './components/templates/PortfolioView';
import GlassCursor from './components/atoms/GlassCursor';
import CookieConsent from './components/organisms/CookieConsent';
const PrivacyPolicy = lazy(() => import('./pages/legal/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/legal/TermsOfService'));
const RefundPolicy = lazy(() => import('./pages/legal/RefundPolicy'));
const CookiePolicy = lazy(() => import('./pages/legal/CookiePolicy'));
const Licenses = lazy(() => import('./pages/legal/Licenses'));
const NotFound = lazy(() => import('./pages/NotFound'));
import './App.css';

// Authentication and dashboard code are not loaded on public routes.
const AdminRoutes = lazy(() => import('./pages/AdminRoutes'));

function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <GlassCursor />
      <BrowserRouter>
        <CookieConsent />
        <Suspense fallback={<div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#0a0a0a' }} />}>
          <Routes>
            <Route path="/" element={<PortfolioView />} />
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="/legal/privacy" element={<PrivacyPolicy />} />
            <Route path="/legal/terms" element={<TermsOfService />} />
            <Route path="/legal/refund" element={<RefundPolicy />} />
            <Route path="/legal/cookies" element={<CookiePolicy />} />
            <Route path="/legal/licenses" element={<Licenses />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
