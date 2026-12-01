import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronRight, Globe2, MapPin, Shield } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  GLOBAL_CLUBS_DIRECTORY,
  resolveClubProfile,
  toClubSlug,
  toMatchSlug,
} from '../data/clubsDirectory';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard } from '../components/ArticleCard';
import { TeamLogo } from '../components/TeamLogo';

export const ClubPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { matches, publishedArticles } = useSportWorld();

  const club = useMemo(() => resolveClubProfile(slug, matches), [slug, matches]);

  const clubMatches = useMemo(() => {
    const targetSlug = club.slug;
    const lowerName = club.name.toLowerCase();
    return matches
      .filter(
        (m) =>
          toClubSlug(m.homeTeam) === targetSlug ||
          toClubSlug(m.awayTeam) === targetSlug ||
          m.homeTeam.toLowerCase().includes(lowerName) ||
          m.awayTeam.toLowerCase().includes(lowerName)
      )
      .sort((a, b) => {
        const order = { LIVE: 0, HT: 1, Scheduled: 2, FT: 3 };
        return order[a.status] - order[b.status];
      });
  }, [club, matches]);

  const relatedArticles = useMemo(() => {
    const terms = [club.name.toLowerCase(), ...club.aliases.map((a) => a.toLowerCase())];
    const direct = publishedArticles.filter((a) => {
      const haystack = `${a.title} ${a.excerpt} ${a.tags.join(' ')} ${a.category}`.toLowerCase();
      return terms.some((t) => t.length >= 3 && haystack.includes(t));
    });
    if (direct.length >= 3) return direct.slice(0, 6);
    const leagueFallback = publishedArticles.filter(
      (a) =>
        a.category.toLowerCase() === club.league.toLowerCase() &&
        !direct.some((d) => d.id === a.id)
    );
    return [...direct, ...leagueFallback].slice(0, 6);
  }, [club, publishedArticles]);

  const sameLeagueClubs = useMemo(
    () =>
      GLOBAL_CLUBS_DIRECTORY.filter(
        (c) => c.league === club.league && c.slug !== club.slug
      ).slice(0, 8),
    [club]
  );

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pageUrl = `${origin}/club/${club.slug}`;
    const events = clubMatches.slice(0, 5).map((m) => ({
      '@type': 'SportsEvent',
      name: `${m.homeTeam} vs ${m.awayTeam}`,
      url: `${origin}/match/${toMatchSlug(m.homeTeam, m.awayTeam)}`,
      startDate: m.isoDate,
      eventStatus:
        m.status === 'FT'
          ? 'https://schema.org/EventCompleted'
          : 'https://schema.org/EventScheduled',
      location: { '@type': 'Place', name: m.venue },
      competitor: [
        { '@type': 'SportsTeam', name: m.homeTeam },
        { '@type': 'SportsTeam', name: m.awayTeam },
      ],
    }));

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SportsTeam',
          name: club.name,
          alternateName: club.arabicName ? [club.arabicName, club.shortCode] : [club.shortCode],
          sport: club.sport,
          url: pageUrl,
          memberOf: {
            '@type': 'SportsOrganization',
            name: club.league,
          },
          location: {
            '@type': 'Place',
            name: club.stadium,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Clubs', item: `${origin}/clubs` },
            { '@type': 'ListItem', position: 3, name: club.name, item: pageUrl },
          ],
        },
        ...(events.length > 0
          ? [
              {
                '@type': 'ItemList',
                name: `${club.name} Fixtures & Live Matches`,
                itemListElement: events.map((ev, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  item: ev,
                })),
              },
            ]
          : []),
      ],
    };
  }, [club, clubMatches]);

  usePageMeta({
    title: `${club.name} Live Scores, Fixtures, Results & News | SPORT WORLD`,
    description: `${club.name}${club.arabicName ? ` (${club.arabicName})` : ''} live scores, upcoming ${club.league} fixtures, match results, lineups, and breaking club journalism on SPORT WORLD.`,
    ogType: 'website',
    jsonLd,
  });

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <Link to="/" className="hover:text-neutral-950 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/clubs" className="hover:text-neutral-950 dark:hover:text-white">
          Clubs Directory
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-neutral-900 dark:text-neutral-100">{club.name}</span>
      </nav>

      {/* Club Masthead */}
      <header className="overflow-hidden rounded-xl border border-neutral-800 bg-[#0D131F] p-6 sm:p-8 text-white">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
              {club.logo ? (
                <TeamLogo src={club.logo} alt={club.name} fallbackCode={club.shortCode} size="md" />
              ) : (
                <span className="font-mono text-lg font-bold tracking-wider text-white">
                  {club.shortCode}
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
                <span className="font-semibold uppercase tracking-wider text-red-400">
                  {club.league}
                </span>
                <span aria-hidden="true" className="text-neutral-500">
                  ·
                </span>
                <span>{club.sport}</span>
                {club.arabicName && (
                  <>
                    <span aria-hidden="true" className="text-neutral-500">
                      ·
                    </span>
                    <span dir="rtl" className="font-medium text-neutral-200">
                      {club.arabicName}
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {club.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-300">
                {club.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                  <span>{club.stadium}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                  <span>{club.country}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                  <span>{club.league}</span>
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/live-scores"
            className="inline-flex items-center justify-center gap-2 self-start md:self-center rounded-lg bg-red-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-600 transition-colors whitespace-nowrap"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>All Live Matches</span>
          </Link>
        </div>
      </header>

      <AdSlot variant="header-banner" className="my-8" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Column: Fixtures & Club News */}
        <div className="lg:col-span-8 space-y-10">
          {/* Club Fixtures & Results */}
          <section aria-labelledby="club-fixtures-heading">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h2
                id="club-fixtures-heading"
                className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
              >
                {club.name} Live Scores &amp; Fixtures
              </h2>
              <Link
                to="/live-scores"
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
              >
                <span>Full Schedule</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {clubMatches.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101624] p-6">
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                  No active fixtures in today’s live feed for {club.name}.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Check the global Match Centre for live updates across {club.league} or connect your API-Football v3 key in the Admin Live Score Manager to sync every fixture worldwide.
                </p>
                <Link
                  to="/live-scores"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950"
                >
                  <span>Browse Global Live Scores</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {clubMatches.map((m) => {
                  const matchUrl = `/match/${toMatchSlug(m.homeTeam, m.awayTeam)}`;
                  return (
                    <Link
                      key={m.id}
                      to={matchUrl}
                      className="block rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#101624] p-5 hover:border-red-600/60 dark:hover:border-red-500/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span className="font-medium">{m.leagueDisplayName || m.league}</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            m.status === 'LIVE'
                              ? 'text-red-600 dark:text-red-400'
                              : m.status === 'HT'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {m.status === 'LIVE'
                            ? `${m.statusShort || 'LIVE'} ${m.minute ? `${m.minute}'` : ''}`
                            : m.status === 'Scheduled'
                              ? `${m.statusShort || 'NS'} · ${m.kickoffTime}`
                              : m.statusShort || m.status}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                          <span className="text-sm sm:text-base font-semibold text-neutral-950 dark:text-white truncate">
                            {m.homeTeam}
                          </span>
                          <TeamLogo
                            src={m.homeLogo}
                            alt={m.homeTeam}
                            fallbackCode={m.homeShort}
                            size="sm"
                          />
                        </div>

                        <div className="rounded-lg bg-neutral-100 dark:bg-neutral-900 px-3.5 py-1.5 font-mono text-base font-bold tabular-nums text-neutral-950 dark:text-white">
                          {m.status === 'Scheduled' ? 'vs' : `${m.homeScore} – ${m.awayScore}`}
                        </div>

                        <div className="flex items-center gap-2.5 min-w-0">
                          <TeamLogo
                            src={m.awayLogo}
                            alt={m.awayTeam}
                            fallbackCode={m.awayShort}
                            size="sm"
                          />
                          <span className="text-sm sm:text-base font-semibold text-neutral-950 dark:text-white truncate">
                            {m.awayTeam}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800/80 pt-2.5 text-xs text-neutral-500 dark:text-neutral-400">
                        <span className="truncate">{m.venue}</span>
                        <span className="font-semibold text-red-700 dark:text-red-400 shrink-0">
                          Open Match Centre →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Related Club News */}
          <section aria-labelledby="club-news-heading">
            <div className="mb-5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h2
                id="club-news-heading"
                className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
              >
                Latest {club.name} &amp; {club.league} News
              </h2>
              <Link
                to="/news"
                className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
              >
                All News
              </Link>
            </div>
            <div className="space-y-5">
              {relatedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: League Rivals & AdSlot */}
        <aside className="lg:col-span-4 space-y-6">
          {sameLeagueClubs.length > 0 && (
            <section
              aria-labelledby="rivals-heading"
              className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6"
            >
              <h2
                id="rivals-heading"
                className="border-b border-neutral-200 dark:border-neutral-800 pb-3 text-xs font-bold uppercase tracking-wider text-neutral-950 dark:text-white"
              >
                More {club.league} Clubs
              </h2>
              <ul className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {sameLeagueClubs.map((rival) => (
                  <li key={rival.slug} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      to={`/club/${rival.slug}`}
                      className="flex items-center justify-between gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                    >
                      <span className="truncate">
                        {rival.name}
                        {rival.arabicName ? (
                          <span className="ml-2 text-xs text-neutral-400">{rival.arabicName}</span>
                        ) : null}
                      </span>
                      <span className="font-mono text-[11px] text-neutral-400 shrink-0">
                        {rival.shortCode}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/clubs"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
              >
                <span>Explore Full Clubs Directory</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>
          )}

          <AdSlot variant="sidebar" />
        </aside>
      </div>
    </main>
  );
};
