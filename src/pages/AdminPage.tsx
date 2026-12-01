import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FileEdit,
  Lock,
  LogOut,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { AdminAnalyticsView } from '../components/admin/AdminAnalyticsView';
import { AdminArticleEditor } from '../components/admin/AdminArticleEditor';
import { AdminLiveScoresManager } from '../components/admin/AdminLiveScoresManager';
import { AdminSettingsView } from '../components/admin/AdminSettingsView';

type AdminTab = 'analytics' | 'articles' | 'live-scores' | 'settings';

interface AdminServerStatus {
  requiresSetup: boolean;
  usesEnvPasscode: boolean;
  sportsApiConfigured: boolean;
  sportsApiSource: 'admin' | 'env' | 'none';
  sportsApiPreview: string;
  geminiConfigured: boolean;
}

export const AdminPage: React.FC = () => {
  const { theme, toggleTheme } = useSportWorld();
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<AdminServerStatus | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  usePageMeta({
    title: 'Admin Dashboard | SPORT WORLD',
    description: 'SPORT WORLD editorial CMS, traffic analytics, live score feed manager, and AdSense settings.',
  });

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: AdminServerStatus) => setServerStatus(data))
      .catch(() =>
        setServerStatus({
          requiresSetup: true,
          usesEnvPasscode: false,
          sportsApiConfigured: false,
          sportsApiSource: 'none',
          sportsApiPreview: '',
          geminiConfigured: false,
        })
      );
  }, []);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.trim().length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not initialize admin password.');
      } else {
        setAuthToken(data.token);
        setPassword('');
        setConfirmPassword('');
        setServerStatus((prev) => (prev ? { ...prev, requiresSetup: false } : prev));
      }
    } catch {
      setAuthError('Unable to connect to the authentication server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials.');
      } else {
        setAuthToken(data.token);
        setPassword('');
      }
    } catch {
      setAuthError('Unable to reach the authentication server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken(null);
  };

  // Authentication Gate (First-Run Setup or Sign In)
  if (!authToken) {
    const isSetup = serverStatus?.requiresSetup ?? false;
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F17] flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-8">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="font-serif text-xl font-bold tracking-tight text-neutral-950 dark:text-white"
            >
              SPORT <span className="text-red-700 dark:text-red-500">WORLD</span>
            </Link>
            <Lock className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          </div>

          <h1 className="mt-6 font-serif text-2xl font-bold text-neutral-950 dark:text-white">
            {isSetup ? 'Initialize Admin Access' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            {isSetup
              ? 'Create your administrator password to secure the SPORT WORLD CMS, analytics, and live score manager. For production deployments, you can also set ADMIN_PASSCODE in Settings > Secrets.'
              : 'Enter your administrator password to manage articles, live football feeds, and analytics.'}
          </p>

          <form onSubmit={isSetup ? handleSetup : handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div
                role="alert"
                className="border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-200"
              >
                {authError}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200"
              >
                {isSetup ? 'New Admin Password (min. 8 chars)' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2.5 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200"
                >
                  Confirm Admin Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2.5 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading || !serverStatus}
              className="w-full rounded-md bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 transition-colors"
            >
              {authLoading
                ? 'Verifying...'
                : isSetup
                  ? 'Set Password & Open Dashboard'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 border-t border-neutral-200 dark:border-neutral-800 pt-4 text-center">
            <Link
              to="/"
              className="text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              Return to SPORT WORLD Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'analytics', label: 'Analytics Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'articles', label: 'Article CMS & AI', icon: <FileEdit className="h-4 w-4" /> },
    { id: 'live-scores', label: 'Live Score Manager', icon: <Activity className="h-4 w-4" /> },
    { id: 'settings', label: 'SEO & Monetization', icon: <Settings className="h-4 w-4" /> },
  ];

  const activeLabel = NAV_TABS.find((t) => t.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F17] flex flex-col lg:flex-row">
      {/* 240px SaaS Admin Sidebar */}
      <aside className="w-full border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0E1420] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r flex flex-col justify-between">
        <div>
          <div className="flex h-14 items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-5">
            <Link
              to="/"
              className="font-serif text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap"
            >
              SPORT <span className="text-red-700 dark:text-red-500">WORLD</span>
            </Link>
            <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              CMS
            </span>
          </div>

          <nav aria-label="Admin sections" className="flex overflow-x-auto gap-1 p-3 lg:flex-col">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-red-700 text-white'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-neutral-200 dark:border-neutral-800 p-4 space-y-2">
          <Link
            to="/"
            className="block rounded-md border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-center text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0E1420] px-6">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 truncate">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-neutral-950 dark:text-white truncate">
              {activeLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden rounded-md border border-neutral-300 dark:border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-6">
          {activeTab === 'analytics' && <AdminAnalyticsView />}
          {activeTab === 'articles' && <AdminArticleEditor authToken={authToken} />}
          {activeTab === 'live-scores' && (
            <AdminLiveScoresManager
              authToken={authToken}
              sportsApiConfigured={Boolean(serverStatus?.sportsApiConfigured)}
              sportsApiSource={serverStatus?.sportsApiSource || 'none'}
              sportsApiPreview={serverStatus?.sportsApiPreview || ''}
              onSportsKeyUpdated={(next) =>
                setServerStatus((prev) => (prev ? { ...prev, ...next } : prev))
              }
            />
          )}
          {activeTab === 'settings' && <AdminSettingsView authToken={authToken} />}
        </main>
      </div>
    </div>
  );
};
