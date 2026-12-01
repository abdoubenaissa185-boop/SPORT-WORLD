import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe2, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { SUPPORTED_LANGUAGES, SupportedLangCode } from '../data/i18nConfig';

export const SiteHeader: React.FC = () => {
  const { theme, toggleTheme, lang, langConfig, setLanguage } = useSportWorld();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: langConfig.ui.home, end: true },
    { to: '/live-scores', label: langConfig.ui.liveScores },
    { to: '/sports', label: langConfig.ui.allSports },
    { to: '/clubs', label: langConfig.ui.clubs },
    { to: '/category/premier-league', label: 'Premier League' },
    { to: '/category/la-liga', label: 'La Liga' },
    { to: '/category/nfl', label: 'NFL' },
    { to: '/category/rugby', label: 'Rugby' },
    { to: '/news', label: langConfig.ui.allNews },
  ];

  const handleSelectLanguage = (code: SupportedLangCode) => {
    setLanguage(code);
    setLangMenuOpen(false);
    if (window.location.pathname === '/' || /^\/[a-z]{2}$/i.test(window.location.pathname)) {
      navigate(code === 'en' ? '/' : `/${code}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/90 dark:border-neutral-800/90 bg-white/90 dark:bg-[#090D16]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Editorial Wordmark */}
        <Link
          to={lang === 'en' ? '/' : `/${lang}`}
          className="inline-flex items-center gap-2.5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-block h-5 w-1.5 rounded-[2px] bg-red-700 dark:bg-red-500"
          />
          <span>
            SPORT <span className="text-red-700 dark:text-red-500">WORLD</span>
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav
          aria-label="Primary sports sections"
          className="hidden lg:flex items-center gap-4 xl:gap-6 overflow-x-auto"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-5 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-neutral-950 dark:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-red-700 dark:after:bg-red-500'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher, Search, Theme Toggle & Admin Action */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Global 14-Language Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Select site language"
              aria-expanded={langMenuOpen}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 px-2.5 text-xs font-semibold uppercase text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-colors"
            >
              <Globe2 className="h-4 w-4 text-red-700 dark:text-red-400" aria-hidden="true" />
              <span>{lang}</span>
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 max-h-80 overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101624] p-1.5 shadow-xl z-50"
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectLanguage(item.code)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      lang === item.code
                        ? 'bg-red-700 text-white'
                        : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <span>{item.nativeName}</span>
                    <span className="font-mono text-[10px] uppercase opacity-75">{item.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/search"
            aria-label="Search clubs, sports, and matches"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 hover:text-neutral-950 dark:hover:text-white transition-colors"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 hover:text-neutral-950 dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-red-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 hover:bg-red-700 dark:hover:bg-red-500 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#090D16] px-4 py-4 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-red-700 dark:text-red-400'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 border-t border-neutral-200 dark:border-neutral-800 pt-3">
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-lg bg-neutral-950 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-neutral-950"
            >
              Admin Dashboard
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};
