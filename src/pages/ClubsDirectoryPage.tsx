import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, Search, Shield } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  GLOBAL_CLUBS_DIRECTORY,
  toClubSlug,
  toMatchSlug,
} from '../data/clubsDirectory';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard } from '../components/ArticleCard';
import { TeamLogo } from '../components/TeamLogo';

const LEAGUE_FILTERS = [
  'All',
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'International',
  'American Football',
  'Rugby',
];

export const ClubsDirectoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedLeague, setSelectedLeague] = useState('All');
  const { matches, publishedArticles } = useSportWorld();

  // Merge static global clubs with any live clubs returned from API-Football
  const allClubs = useMemo(() => {
    const map = new Map(GLOBAL_CLUBS_DIRECTORY.map((c) => [c.slug, { ...c }]));
    for (const m of matches) {
      const pairs = [
        { name: m.homeTeam, short: m.homeShort, logo: m.homeLogo },
        { name: m.awayTeam, short: m.awayShort, logo: m.awayLogo },
      ];
      for (const team of pairs) {
        const slug = toClubSlug(team.name);
        const existing = map.get(slug);
        if (existing) {
          if (team.logo && !existing.logo) existing.logo = team.logo;
        } else {
          map.set(slug, {
            slug,
            name: team.name,
            shortCode: team.short,
            league: m.league,
            country: 'Global',
            stadium: m.venue,
            sport: 'Football',
            aliases: [team.name.toLowerCase()],
            summary: `Live scores, fixtures, and match statistics for ${team.name} on SPORT WORLD.`,
            logo: team.logo,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [matches]);

  const trimmedQuery = query.trim();
  const lowerQuery = trimmedQuery.toLowerCase();

  const filteredClubs = useMemo(() => {
    return allClubs.filter((club) => {
      if (selectedLeague !== 'All' && club.league !== selectedLeague) return false;
      if (!lowerQuery) return true;
      return (
        club.name.toLowerCase().includes(lowerQuery) ||
        (club.arabicName && club.arabicName.includes(trimmedQuery)) ||
        club.shortCode.toLowerCase().includes(lowerQuery) ||
        club.league.toLowerCase().includes(lowerQuery) ||
        club.aliases.some((a) => a.toLowerCase().includes(lowerQuery) || a.includes(trimmedQuery))
      );
    });
  }, [allClubs, selectedLeague, lowerQuery, trimmedQuery]);

  const filteredMatches = useMemo(() => {
    if (!lowerQuery) return matches.slice(0, 6);
    return matches.filter((m) => {
      const hay = `${m.homeTeam} ${m.awayTeam} ${m.league} ${m.leagueDisplayName || ''} ${m.venue}`.toLowerCase();
      if (hay.includes(lowerQuery)) return true;
      // Also match by Arabic club name
      const matchedClubNames = filteredClubs.map((c) => c.name.toLowerCase());
      return matchedClubNames.some(
        (name) => m.homeTeam.toLowerCase().includes(name) || m.awayTeam.toLowerCase().includes(name)
      );
    });
  }, [matches, lowerQuery, filteredClubs]);

  const filteredArticles = useMemo(() => {
    if (!lowerQuery) return [];
    return publishedArticles
      .filter((a) => {
        const hay = `${a.title} ${a.excerpt} ${a.category} ${a.tags.join(' ')}`.toLowerCase();
        return hay.includes(lowerQuery);
      })
      .slice(0, 4);
  }, [publishedArticles, lowerQuery]);

  // Detect if user typed a matchup like "Real Madrid vs Arsenal" so we can offer an instant Match Page
  const directMatchSuggestion = useMemo(() => {
    if (!trimmedQuery) return null;
    const vsMatch = trimmedQuery.split(/\s+(?:vs\.?|v|ضد|و)\s+/i);
    if (vsMatch.length === 2 && vsMatch[0].trim().length >= 2 && vsMatch[1].trim().length >= 2) {
      const home = vsMatch[0].trim();
      const away = vsMatch[1].trim();
      return {
        label: `${home} vs ${away}`,
        url: `/match/${toMatchSlug(home, away)}`,
      };
    }
    return null;
  }, [trimmedQuery]);

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: trimmedQuery
        ? `Search Results for "${trimmedQuery}" | SPORT WORLD`
        : 'Global Football, NFL & Rugby Clubs Directory | SPORT WORLD',
      url: `${origin}/clubs`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: GLOBAL_CLUBS_DIRECTORY.slice(0, 25).map((club, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'SportsTeam',
            name: club.name,
            url: `${origin}/club/${club.slug}`,
          },
        })),
      },
    };
  }, [trimmedQuery]);

  usePageMeta({
    title: trimmedQuery
      ? `${trimmedQuery} – Live Matches, Club Profile & News | SPORT WORLD`
      : 'Clubs & Match Search Directory – Live Scores & Fixtures | SPORT WORLD',
    description:
      'Search any football, NFL, or rugby club or match on SPORT WORLD for real-time live scores, daily schedules, team hubs, and in-depth journalism.',
    ogType: 'website',
    jsonLd,
  });

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Instant Search */}
      <header className="rounded-xl border border-neutral-800 bg-[#0D131F] p-6 sm:p-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
          Global Club &amp; Match Index
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Search Any Club or Match
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-300">
          Explore dedicated live score hubs, fixtures, and news for clubs across Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, NFL, and International Rugby.
        </p>

        <div className="mt-5 relative max-w-2xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search club or match (e.g. Real Madrid, Arsenal vs Liverpool, ريال مدريد, برشلونة)..."
            aria-label="Search clubs, matches, and sports news"
            className="w-full rounded-lg border border-white/15 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder:text-neutral-400 focus:border-red-500 focus:bg-white/15 focus:outline-none"
          />
        </div>

        {/* Direct dynamic match or club link when typing a custom query */}
        {trimmedQuery && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            {directMatchSuggestion ? (
              <Link
                to={directMatchSuggestion.url}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 font-semibold text-white hover:bg-red-600 transition-colors"
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Match Page: {directMatchSuggestion.label}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to={`/club/${toClubSlug(trimmedQuery)}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <Shield className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                <span>Open Club Hub for “{trimmedQuery}”</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </header>

      <AdSlot variant="header-banner" className="my-8" />

      {/* Matching Live Fixtures */}
      {filteredMatches.length > 0 && (
        <section aria-labelledby="search-matches-heading" className="mb-10">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <h2
              id="search-matches-heading"
              className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
            >
              {trimmedQuery ? `Matches for “${trimmedQuery}”` : 'Featured Live & Daily Matches'}
            </h2>
            <Link
              to="/live-scores"
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
            >
              <span>All Live Scores</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMatches.slice(0, 6).map((m) => (
              <Link
                key={m.id}
                to={`/match/${toMatchSlug(m.homeTeam, m.awayTeam)}`}
                className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#101624] p-4 hover:border-red-600/60 dark:hover:border-red-500/60 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span className="truncate font-medium">{m.leagueDisplayName || m.league}</span>
                  <span className="font-mono font-bold tabular-nums text-red-700 dark:text-red-400">
                    {m.status === 'LIVE'
                      ? `${m.statusShort || 'LIVE'} ${m.minute ? `${m.minute}'` : ''}`
                      : m.status === 'Scheduled'
                        ? m.kickoffTime
                        : m.statusShort || m.status}
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-sm font-semibold text-neutral-950 dark:text-white">
                    <span className="flex items-center gap-2 truncate">
                      <TeamLogo src={m.homeLogo} alt={m.homeTeam} fallbackCode={m.homeShort} size="xs" />
                      <span className="truncate">{m.homeTeam}</span>
                    </span>
                    <span className="font-mono tabular-nums">
                      {m.status === 'Scheduled' ? '–' : m.homeScore}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-semibold text-neutral-950 dark:text-white">
                    <span className="flex items-center gap-2 truncate">
                      <TeamLogo src={m.awayLogo} alt={m.awayTeam} fallbackCode={m.awayShort} size="xs" />
                      <span className="truncate">{m.awayTeam}</span>
                    </span>
                    <span className="font-mono tabular-nums">
                      {m.status === 'Scheduled' ? '–' : m.awayScore}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Clubs Directory Grid */}
      <section aria-labelledby="clubs-grid-heading">
        <div className="mb-4 flex flex-col gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4 md:flex-row md:items-center md:justify-between">
          <h2
            id="clubs-grid-heading"
            className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
          >
            Indexed Clubs ({filteredClubs.length})
          </h2>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {LEAGUE_FILTERS.map((league) => (
              <button
                key={league}
                type="button"
                onClick={() => setSelectedLeague(league)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedLeague === league
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                }`}
              >
                {league}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredClubs.map((club) => (
            <Link
              key={club.slug}
              to={`/club/${club.slug}`}
              className="group flex items-start gap-3.5 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#101624] p-4 hover:border-red-600/60 dark:hover:border-red-500/60 transition-colors"
            >
              <TeamLogo
                src={club.logo}
                alt={club.name}
                fallbackCode={club.shortCode}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
                  {club.league}
                </p>
                <h3 className="mt-0.5 font-serif text-base font-bold text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors truncate">
                  {club.name}
                </h3>
                {club.arabicName && (
                  <p dir="rtl" className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {club.arabicName}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                  {club.stadium}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Matching Articles if Searching */}
      {filteredArticles.length > 0 && (
        <section aria-labelledby="search-articles-heading" className="mt-12">
          <h2
            id="search-articles-heading"
            className="mb-5 font-serif text-2xl font-bold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3"
          >
            Related Stories for “{trimmedQuery}”
          </h2>
          <div className="space-y-5">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
