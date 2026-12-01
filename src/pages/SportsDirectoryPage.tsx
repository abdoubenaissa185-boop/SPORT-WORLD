import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, Search, Trophy } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { SUPPORTED_LANGUAGES } from '../data/i18nConfig';
import { WORLD_SPORTS_DIRECTORY } from '../data/sportsDirectory';
import { toClubSlug } from '../data/clubsDirectory';
import { AdSlot } from '../components/AdSlot';

export const SportsDirectoryPage: React.FC = () => {
  const { langConfig, setLanguage } = useSportWorld();
  const [query, setQuery] = useState('');

  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  const filteredSports = useMemo(() => {
    if (!lower) return WORLD_SPORTS_DIRECTORY;
    return WORLD_SPORTS_DIRECTORY.filter((sport) => {
      if (sport.name.toLowerCase().includes(lower)) return true;
      if (sport.governingBody.toLowerCase().includes(lower)) return true;
      if (sport.majorCompetitions.some((c) => c.toLowerCase().includes(lower))) return true;
      if (sport.keywords.some((k) => k.toLowerCase().includes(lower) || k.includes(trimmed))) return true;
      if (
        Object.values(sport.localizedNames).some(
          (v) => v && (v.toLowerCase().includes(lower) || v.includes(trimmed))
        )
      ) {
        return true;
      }
      return false;
    });
  }, [lower, trimmed]);

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All World Sports Directory – Global Coverage in 14 Languages | SPORT WORLD',
      inLanguage: SUPPORTED_LANGUAGES.map((l) => l.code),
      url: `${origin}/sports`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: WORLD_SPORTS_DIRECTORY.map((sport, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Thing',
            name: sport.name,
            alternateName: Object.values(sport.localizedNames).filter(Boolean),
            url: `${origin}/sport/${sport.slug}`,
          },
        })),
      },
    };
  }, []);

  usePageMeta({
    title: `${langConfig.ui.worldSportsTitle} – Global Sports Directory | SPORT WORLD`,
    description:
      'Browse Football, Basketball, Tennis, Formula 1, Cricket, Boxing, MMA, NFL, Rugby, Olympics, Volleyball, Handball, Baseball, Golf, Cycling, and every sport worldwide on SPORT WORLD.',
    ogType: 'website',
    jsonLd,
  });

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Dark Multilingual Global Sports Masthead */}
      <header className="rounded-xl border border-neutral-800 bg-[#0D131F] p-6 sm:p-8 text-white">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
          <Globe2 className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
          <span className="font-semibold uppercase tracking-wider text-red-400">
            Global Sports Index · 14 Languages
          </span>
        </div>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
          {langConfig.ui.worldSportsTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-300">
          {langConfig.ui.worldSportsSubtitle}
        </p>

        {/* Multilingual Search Input */}
        <div className="mt-5 relative max-w-2xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={langConfig.ui.searchPlaceholder}
            aria-label="Search any sport in any language"
            className="w-full rounded-lg border border-white/15 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder:text-neutral-400 focus:border-red-500 focus:bg-white/15 focus:outline-none"
          />
        </div>

        {trimmed && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <Link
              to={`/sport/${toClubSlug(trimmed)}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 font-semibold text-white hover:bg-red-600 transition-colors"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Sport Hub: “{trimmed}”</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={`/search?q=${encodeURIComponent(trimmed)}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <span>Search Clubs &amp; Matches for “{trimmed}”</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Language Quick Switcher */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          {SUPPORTED_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                langConfig.code === l.code
                  ? 'bg-white text-neutral-950'
                  : 'bg-white/10 text-neutral-300 hover:bg-white/20 hover:text-white'
              }`}
            >
              {l.nativeName}
            </button>
          ))}
        </div>
      </header>

      <AdSlot variant="header-banner" className="my-8" />

      {/* Global Sports Grid */}
      <section aria-labelledby="world-sports-grid-heading">
        <div className="mb-5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <h2
            id="world-sports-grid-heading"
            className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
          >
            International Sports Disciplines ({filteredSports.length})
          </h2>
          <Link
            to="/clubs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
          >
            <span>Clubs Directory</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSports.map((sport) => {
            const activeLocalized = sport.localizedNames[langConfig.code];
            const arabicLabel = sport.localizedNames.ar;
            return (
              <Link
                key={sport.slug}
                to={`/sport/${sport.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#101624] p-5 hover:border-red-600/60 dark:hover:border-red-500/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span className="font-semibold uppercase tracking-wider text-red-700 dark:text-red-400 truncate">
                      {sport.governingBody}
                    </span>
                    {arabicLabel && langConfig.code !== 'ar' && (
                      <span dir="rtl" className="font-medium text-neutral-400 shrink-0">
                        {arabicLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-bold text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
                    {activeLocalized && langConfig.code !== 'en'
                      ? `${activeLocalized} · ${sport.name}`
                      : sport.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 line-clamp-2">
                    {sport.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800/80 pt-3 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="truncate">{sport.majorCompetitions.slice(0, 2).join(' · ')}</span>
                  <span className="font-semibold text-red-700 dark:text-red-400 shrink-0 ml-2">
                    Explore →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
};
