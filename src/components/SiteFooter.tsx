import React from 'react';
import { Link } from 'react-router-dom';

export const SiteFooter: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0E1420]">
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              to="/"
              className="font-serif text-xl font-bold tracking-tight text-neutral-950 dark:text-white"
            >
              SPORT <span className="text-red-700 dark:text-red-500">WORLD</span>
            </Link>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Independent international sports journalism, tactical analysis, and live football score coverage across European football, American Football (NFL), and global Rugby Union.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-950 dark:text-white">
              Sports Desks
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li>
                <Link to="/live-scores" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Live Football Scores
                </Link>
              </li>
              <li>
                <Link to="/category/premier-league" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Premier League
                </Link>
              </li>
              <li>
                <Link to="/category/la-liga" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  La Liga
                </Link>
              </li>
              <li>
                <Link to="/category/champions-league" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  UEFA Champions League
                </Link>
              </li>
              <li>
                <Link to="/category/nfl" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  American Football (NFL)
                </Link>
              </li>
              <li>
                <Link to="/category/rugby" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  International Rugby
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-950 dark:text-white">
              About & Compliance
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li>
                <Link to="/about" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/editorial-guidelines" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Editorial Guidelines
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider uppercase text-neutral-950 dark:text-white">
              Publishing & Indexing
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li>
                <Link to="/clubs" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Global Clubs &amp; Match Search
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  All Sports News Archive
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  XML Sitemap
                </a>
              </li>
              <li>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  Robots.txt
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Editorial Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Global Sports & Popular Club Hubs Internal SEO Strip */}
        <div className="mt-10 border-t border-neutral-200 dark:border-neutral-800 pt-6 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              All World Sports Coverage
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              {[
                ['football', 'Football'],
                ['basketball', 'Basketball (NBA)'],
                ['tennis', 'Tennis'],
                ['formula-1', 'Formula 1'],
                ['cricket', 'Cricket'],
                ['boxing-mma', 'Boxing & UFC'],
                ['american-football', 'NFL'],
                ['rugby', 'Rugby'],
                ['athletics-olympics', 'Olympics & Athletics'],
                ['volleyball', 'Volleyball'],
                ['handball', 'Handball'],
                ['baseball', 'Baseball'],
                ['ice-hockey', 'Ice Hockey'],
                ['golf', 'Golf'],
                ['cycling', 'Cycling'],
                ['swimming', 'Swimming'],
                ['badminton', 'Badminton'],
                ['esports', 'Esports'],
              ].map(([sportSlug, label]) => (
                <Link
                  key={sportSlug}
                  to={`/sport/${sportSlug}`}
                  className="hover:text-red-700 dark:hover:text-red-400 transition-colors"
                >
                  {label}
                </Link>
              ))}
              <Link
                to="/sports"
                className="font-semibold text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 transition-colors"
              >
                All Sports →
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Popular Club Hubs &amp; Match Centres
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              {[
                ['real-madrid', 'Real Madrid'],
                ['fc-barcelona', 'FC Barcelona'],
                ['arsenal', 'Arsenal'],
                ['liverpool', 'Liverpool'],
                ['manchester-city', 'Manchester City'],
                ['bayern-munich', 'Bayern Munich'],
                ['paris-saint-germain', 'Paris Saint-Germain'],
                ['inter-milan', 'Inter Milan'],
                ['juventus', 'Juventus'],
                ['al-hilal', 'Al Hilal'],
                ['al-nassr', 'Al Nassr'],
                ['al-ahly', 'Al Ahly'],
              ].map(([clubSlug, label]) => (
                <Link
                  key={clubSlug}
                  to={`/club/${clubSlug}`}
                  className="hover:text-red-700 dark:hover:text-red-400 transition-colors"
                >
                  {label}
                </Link>
              ))}
              <Link
                to="/match/real-madrid-vs-fc-barcelona"
                className="font-medium text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 transition-colors"
              >
                El Clásico Live
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              International Editions (14 Languages)
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              {[
                ['/', 'English', 'en'],
                ['/ar', 'العربية', 'ar'],
                ['/es', 'Español', 'es'],
                ['/fr', 'Français', 'fr'],
                ['/pt', 'Português', 'pt'],
                ['/de', 'Deutsch', 'de'],
                ['/it', 'Italiano', 'it'],
                ['/tr', 'Türkçe', 'tr'],
                ['/zh', '中文', 'zh'],
                ['/ja', '日本語', 'ja'],
                ['/hi', 'हिन्दी', 'hi'],
                ['/ru', 'Русский', 'ru'],
                ['/id', 'Bahasa Indonesia', 'id'],
                ['/ko', '한국어', 'ko'],
              ].map(([path, label, code]) => (
                <Link
                  key={code}
                  to={path}
                  hrefLang={code}
                  lang={code}
                  className="hover:text-red-700 dark:hover:text-red-400 transition-colors"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-neutral-200 dark:border-neutral-800 pt-6 text-xs text-neutral-500 dark:text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} SPORT WORLD Media. All rights reserved.</p>
          <p>Global Sports Journalism · Live Scores · All World Sports in 14 Languages</p>
        </div>
      </div>
    </footer>
  );
};
