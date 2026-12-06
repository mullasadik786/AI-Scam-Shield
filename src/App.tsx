import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WorkspaceShell } from './components/WorkspaceShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ScannerPage } from './pages/ScannerPage';
import { AssistantPage } from './pages/AssistantPage';
import { ScanHistoryPage } from './pages/ScanHistoryPage';
import { ThreatReportPage } from './pages/ThreatReportPage';
import { LearningCenterPage } from './pages/LearningCenterPage';
import { IndiaHelpPage } from './pages/IndiaHelpPage';
import { ProfilePage } from './pages/ProfilePage';
import { PrivacySettingsPage } from './pages/PrivacySettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function PageRouter() {
  const { page } = useApp();

  if (page === 'landing') {
    return <LandingPage />;
  }

  if (page === 'auth') {
    return <AuthPage />;
  }

  return (
    <WorkspaceShell>
      {page === 'dashboard' && <DashboardPage />}
      {page === 'scan-message' && <ScannerPage scanType="MESSAGE" />}
      {page === 'scan-url' && <ScannerPage scanType="URL" />}
      {page === 'scan-email' && <ScannerPage scanType="EMAIL" />}
      {page === 'scan-job' && <ScannerPage scanType="JOB_OFFER" />}
      {page === 'scan-social' && <ScannerPage scanType="SOCIAL_ENGINEERING" />}
      {page === 'assistant' && <AssistantPage />}
      {page === 'history' && <ScanHistoryPage />}
      {page === 'report' && <ThreatReportPage />}
      {page === 'learn' && <LearningCenterPage />}
      {page === 'india-help' && <IndiaHelpPage />}
      {page === 'profile' && <ProfilePage />}
      {page === 'privacy' && <PrivacySettingsPage />}
      {page === 'admin' && <AdminDashboardPage />}
    </WorkspaceShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <PageRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
