import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import ExplorePage from './pages/ExplorePage';
import ReportItemPage from './pages/ReportItemPage';
import MatchComparisonPage from './pages/MatchComparisonPage';
import AutonomousAgentPage from './pages/AutonomousAgentPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function AppShell() {
  const { activePage, toast } = useApp();
  const [authModalMode, setAuthModalMode] = useState(null);

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onOpenAuth={(mode) => setAuthModalMode(mode)} />;
      case 'explore':
        return <ExplorePage />;
      case 'report-lost':
        return <ReportItemPage type="lost" />;
      case 'report-found':
        return <ReportItemPage type="found" />;
      case 'match-comparison':
        return <MatchComparisonPage />;
      case 'agent':
        return <AutonomousAgentPage />;
      case 'dashboard':
        return <UserDashboardPage onOpenAuth={(mode) => setAuthModalMode(mode)} />;
      case 'admin':
        return <AdminDashboardPage onOpenAuth={(mode) => setAuthModalMode(mode)} />;
      default:
        return <LandingPage onOpenAuth={(mode) => setAuthModalMode(mode)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar onOpenAuth={(mode) => setAuthModalMode(mode)} />
      <main>{renderPage()}</main>

      {authModalMode && (
        <AuthModal initialMode={authModalMode} onClose={() => setAuthModalMode(null)} />
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-2xl transition-all ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : toast.type === 'info'
              ? 'bg-slate-900'
              : 'bg-gradient-to-r from-blue-600 to-purple-600'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
