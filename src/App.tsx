import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom';
import { SportWorldProvider, useSportWorld } from './context/SportWorldContext';
import { isSupportedLang } from './data/i18nConfig';
import { SiteHeader } from './components/SiteHeader';
import { LiveTickerStrip } from './components/LiveTickerStrip';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { LiveScoresPage } from './pages/LiveScoresPage';
import { CategoryPage } from './pages/CategoryPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import {
  AboutPage,
  ContactPage,
  EditorialGuidelinesPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalPages';
import { AdminPage } from './pages/AdminPage';
import { ClubPage } from './pages/ClubPage';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { ClubsDirectoryPage } from './pages/ClubsDirectoryPage';
import { SportsDirectoryPage } from './pages/SportsDirectoryPage';
import { SportHubPage } from './pages/SportHubPage';

const LocalizedHomeRoute: React.FC = () => {
  const { lang = '' } = useParams<{ lang: string }>();
  const { setLanguage } = useSportWorld();

  useEffect(() => {
    if (isSupportedLang(lang)) {
      setLanguage(lang);
    }
  }, [lang, setLanguage]);

  if (!isSupportedLang(lang)) {
    return <Navigate to="/" replace />;
  }

  return <HomePage />;
};

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111827] dark:bg-[#0B0F17] dark:text-[#F3F4F6]">
    <SiteHeader />
    <LiveTickerStrip />
    <div className="flex-1">
      <Outlet />
    </div>
    <SiteFooter />
  </div>
);

export default function App() {
  return (
    <SportWorldProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/live-scores" element={<LiveScoresPage />} />
            <Route path="/sports" element={<SportsDirectoryPage />} />
            <Route path="/sport/:slug" element={<SportHubPage />} />
            <Route path="/clubs" element={<ClubsDirectoryPage />} />
            <Route path="/search" element={<ClubsDirectoryPage />} />
            <Route path="/club/:slug" element={<ClubPage />} />
            <Route path="/match/:slug" element={<MatchDetailPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/news" element={<CategoryPage forcedSlug="all-news" />} />
            <Route path="/news/:slug" element={<ArticleDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/editorial-guidelines" element={<EditorialGuidelinesPage />} />
            {/* Clean 2-letter international language landing pages (/ar, /es, /fr, /pt, /de, /it, /tr, /zh, /ja, /hi, /ru, /id, /ko) */}
            <Route path="/:lang" element={<LocalizedHomeRoute />} />
          </Route>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SportWorldProvider>
  );
}
