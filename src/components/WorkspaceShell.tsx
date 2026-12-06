import React, { useState } from 'react';
import {
  LayoutDashboard,
  MessageSquareWarning,
  Globe,
  Mail,
  Briefcase,
  UserCheck,
  Bot,
  History,
  FileText,
  BookOpen,
  LifeBuoy,
  UserCircle,
  Lock,
  ShieldAlert,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  Plus,
} from 'lucide-react';
import { useApp, type AppPage } from '../context/AppContext';

const PAGE_LABELS: Record<AppPage, string> = {
  landing: 'Home',
  auth: 'Sign In',
  dashboard: 'Dashboard',
  'scan-message': 'Message Scanner',
  'scan-url': 'URL Scanner',
  'scan-email': 'Email Analyzer',
  'scan-job': 'Fake Job Detector',
  'scan-social': 'Social Engineering',
  assistant: 'ScamShield Guardian',
  history: 'Scan History',
  report: 'Threat Report',
  learn: 'Learning Center',
  'india-help': 'India Cyber Help',
  profile: 'User Profile',
  privacy: 'Privacy & Security',
  admin: 'Admin Console',
};

interface NavGroup {
  heading: string;
  items: Array<{ id: AppPage; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'assistant', label: 'ScamShield Guardian', icon: Bot },
      { id: 'history', label: 'Scan History', icon: History },
      { id: 'report', label: 'Threat Report', icon: FileText },
    ],
  },
  {
    heading: 'Detection Modules',
    items: [
      { id: 'scan-message', label: 'Message Scanner', icon: MessageSquareWarning },
      { id: 'scan-url', label: 'URL Scanner', icon: Globe },
      { id: 'scan-email', label: 'Email Analyzer', icon: Mail },
      { id: 'scan-job', label: 'Fake Job Detector', icon: Briefcase },
      { id: 'scan-social', label: 'Social Engineering', icon: UserCheck },
    ],
  },
  {
    heading: 'Guidance & Safety',
    items: [
      { id: 'learn', label: 'Learning Center', icon: BookOpen },
      { id: 'india-help', label: 'India Cyber Help', icon: LifeBuoy },
    ],
  },
  {
    heading: 'Account & Governance',
    items: [
      { id: 'profile', label: 'User Profile', icon: UserCircle },
      { id: 'privacy', label: 'Privacy & Security', icon: Lock },
      { id: 'admin', label: 'Admin Dashboard', icon: ShieldAlert },
    ],
  },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { page, navigate, user, profile, theme, toggleTheme, language, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: AppPage) => {
    navigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B1220] border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
        >
          AI Scam Shield
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {group.heading}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {profile?.displayName || user.displayName || 'Shield User'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              title="Sign Out"
              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleNav('auth')}
            className="w-full py-2 px-3 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Sign In / Register
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070D19] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#070D19]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
              >
                AI Scam Shield
              </button>
              <span className="text-slate-400">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {PAGE_LABELS[page]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden sm:inline-block text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {language}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Light/Dark Mode"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('scan-message')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Scan
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
