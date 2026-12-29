import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RedirectToSignIn } from '@clerk/clerk-react';
import { StudioAuthProvider, useStudioAuth } from './lib/auth';
import { ToastProvider } from './components/ui/Toast';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProposalDetailPage } from './pages/ProposalDetailPage';
import { SettingsPage } from './pages/SettingsPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { ClientUserPortalPage } from './pages/ClientUserPortalPage';

function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const { isClerkMode, isLoaded, isSignedIn } = useStudioAuth();
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center obsidian-canvas">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (isClerkMode && !isSignedIn) {
    return <RedirectToSignIn />;
  }
  return <Layout>{children}</Layout>;
}

export function App() {
  return (
    <StudioAuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Landing & Sanitized Share Link */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/p/:slug" element={<ClientPortalPage />} />

            {/* Client / User Portal (EXCLUSIVELY where proposals are created & locked) */}
            <Route path="/client" element={<ClientUserPortalPage />} />
            <Route path="/user" element={<ClientUserPortalPage />} />

            {/* Admin Dashboard (STRICTLY READ-ONLY Inbox of LOCKED submissions) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedAdmin>
                  <DashboardPage />
                </ProtectedAdmin>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedAdmin>
                  <DashboardPage />
                </ProtectedAdmin>
              }
            />
            {/* Blocked: Admins cannot create proposals */}
            <Route path="/proposals/new" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/proposals/:id"
              element={
                <ProtectedAdmin>
                  <ProposalDetailPage />
                </ProtectedAdmin>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedAdmin>
                  <SettingsPage />
                </ProtectedAdmin>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </StudioAuthProvider>
  );
}
export default App;
