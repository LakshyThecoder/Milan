import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ExecutiveSidebar from './components/ExecutiveSidebar';
import Topbar from './components/Topbar';
import AnimatedCursor from './components/AnimatedCursor';
import AuthGuard from './components/AuthGuard';
import DemoBanner from './components/DemoBanner';

const LandingV3    = lazy(() => import('./pages/LandingV3'));
const Demo         = lazy(() => import('./pages/Demo'));
const Login        = lazy(() => import('./pages/Login'));
const Register     = lazy(() => import('./pages/Register'));
const Onboarding   = lazy(() => import('./pages/Onboarding'));
const AgentSelect  = lazy(() => import('./pages/AgentSelect'));
const AgentDashboard = lazy(() => import('./pages/AgentDashboard'));
const WarRoom      = lazy(() => import('./pages/WarRoom'));
const Dashboard    = lazy(() => import('./pages/Dashboard'));
const Brand        = lazy(() => import('./pages/Brand'));
const Content      = lazy(() => import('./pages/Content'));
const SEO          = lazy(() => import('./pages/SEO'));
const Social       = lazy(() => import('./pages/Social'));
const Campaigns    = lazy(() => import('./pages/Campaigns'));
const Email        = lazy(() => import('./pages/Email'));
const Analytics    = lazy(() => import('./pages/Analytics'));
const Competitors  = lazy(() => import('./pages/Competitors'));
const Voice        = lazy(() => import('./pages/Voice'));
const Integrations = lazy(() => import('./pages/Integrations'));
const Settings     = lazy(() => import('./pages/Settings'));
// C-Suite Agents
const CEO          = lazy(() => import('./pages/CEO'));
const CFO          = lazy(() => import('./pages/CFO'));
const CSO          = lazy(() => import('./pages/CSO'));
const CMOPage      = lazy(() => import('./pages/CMO'));
const CTOPage      = lazy(() => import('./pages/CTO'));
// C-Suite Collaboration & Inbox
const AgentCollaboration = lazy(() => import('./pages/AgentCollaboration'));
const AgentInbox       = lazy(() => import('./pages/AgentInbox'));
const CMOIntelligence  = lazy(() => import('./pages/CMOIntelligence'));
const WorkflowRunner   = lazy(() => import('./pages/WorkflowRunner'));
const CompetitorAnalysis = lazy(() => import('./pages/CompetitorAnalysis'));
const WebsiteAudit     = lazy(() => import('./pages/WebsiteAudit'));
const ContentLaunchPad = lazy(() => import('./pages/ContentLaunchPad'));

function PageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)', gap: 12 }}>
      <div className="pulse-dot" style={{ width: 10, height: 10 }} />
      <span style={{ fontSize: '0.9rem' }}>Loading agent...</span>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"             element={<LandingV3 />} />
        <Route path="/demo"          element={<Demo />} />
        <Route path="/login"        element={<Login />} />
        <Route path="/register"     element={<Register />} />
        <Route path="/onboarding"   element={<Onboarding />} />
        <Route path="/select-agents" element={<AgentSelect />} />
        <Route path="/dashboard"    element={<Dashboard />} />
        <Route path="/brand"        element={<Brand />} />
        <Route path="/content"      element={<Content />} />
        <Route path="/seo"          element={<SEO />} />
        <Route path="/social"       element={<Social />} />
        <Route path="/campaigns"    element={<Campaigns />} />
        <Route path="/email"        element={<Email />} />
        <Route path="/analytics"    element={<Analytics />} />
        <Route path="/competitors"  element={<Competitors />} />
        <Route path="/voice"        element={<Voice />} />
        <Route path="/integrations" element={<Integrations />} />
        <Route path="/settings"     element={<Settings />} />
        {/* C-Suite Routes */}
        <Route path="/ceo"          element={<CEO />} />
        <Route path="/cfo"          element={<CFO />} />
        <Route path="/cso"          element={<CSO />} />
        <Route path="/cmo"          element={<CMOPage />} />
        <Route path="/cto"          element={<CTOPage />} />
        {/* Collaboration & Inbox */}
        <Route path="/collaboration" element={<AgentCollaboration />} />
        <Route path="/inbox"         element={<AgentInbox />} />
        <Route path="/agent/:agentType" element={<AgentDashboard />} />
        <Route path="/war-room"       element={<WarRoom />} />
        <Route path="/cmo-intelligence" element={<CMOIntelligence />} />
        <Route path="/workflow"          element={<WorkflowRunner />} />
        <Route path="/competitor-analysis" element={<CompetitorAnalysis />} />
        <Route path="/website-audit"     element={<WebsiteAudit />} />
        <Route path="/launch-pad"        element={<ContentLaunchPad />} />
      </Routes>
    </AnimatePresence>
  );
}

function Layout({ children }) {
  const location = useLocation();
  const isLanding = ['/', '/login', '/register', '/demo', '/onboarding', '/select-agents'].includes(location.pathname);

  if (isLanding) {
    return <div className="landing-shell">{children}</div>;
  }

  return (
    <div className="app-shell">
      <ExecutiveSidebar />
      <div className="app-main" style={{ marginLeft: '240px' }}>
        <Topbar />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DemoBanner />
      <AnimatedCursor />
      <Layout>
        <AuthGuard>
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </AuthGuard>
      </Layout>
    </BrowserRouter>
  );
}
