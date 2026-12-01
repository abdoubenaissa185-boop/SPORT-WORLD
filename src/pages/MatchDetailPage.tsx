import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronRight, MapPin, RefreshCw, UserCheck } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  humanizeSlug,
  resolveClubProfile,
  toClubSlug,
  toMatchSlug,
} from '../data/clubsDirectory';
import { Match } from '../types/sports';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard } from '../components/ArticleCard';
import { TeamLogo } from '../components/TeamLogo';

export const MatchDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { matches, publishedArticles, liveFeedLoading, triggerLiveSync, lastSyncedAt } =
    useSportWorld();

  const resolved = useMemo(() => {
    const normalized = slug.toLowerCase();

    // 1. Match exact fixture by slug or ID
    const directMatch = matches.find(
      (m) =>
        toMatchSlug(m.homeTeam, m.awayTeam) === normalized ||
        toMatchSlug(m.awayTeam, m.homeTeam) === normalized ||
        m.id.toLowerCase() === normalized
    );

    if (directMatch) {
      return {
        match: directMatch,
        isLiveData: true,
        homeClub: resolveClubProfile(directMatch.homeTeam, matches),
        awayClub: resolveClubProfile(directMatch.awayTeam, matches),
      };
    }

    // 2. Dynamically parse ANY "team-a-vs-team-b" slug so every match query has a valid SEO page
    const parts = normalized.split('-vs-');
    const rawHome = parts[0] || 'home-team';
    const rawAway = parts[1] || 'away-team';
    const homeClub = resolveClubProfile(rawHome, matches);
    const awayClub = resolveClubProfile(rawAway, matches);

    const syntheticMatch: Match = {
      id: `match-${normalized}`,
      league:
        homeClub.league === 'Premier League' ||
        homeClub.league === 'La Liga' ||
        homeClub.league === 'Serie A' ||
        homeClub.league === 'Bundesliga' ||
        homeClub.league === 'Ligue 1' ||
        homeClub.league === 'Champions League'
          ? homeClub.league
          : 'International',
      leagueDisplayName:
        homeClub.league === awayClub.league ? homeClub.league : 'International Matchup',
      dayBucket: 'today',
      kickoffTime: 'TBA',
      isoDate: new Date().toISOString(),
      homeTeam: homeClub.name || humanizeSlug(rawHome),
      homeShort: homeClub.shortCode,
      homeLogo: homeClub.logo,
      awayTeam: awayClub.name || humanizeSlug(rawAway),
      awayShort: awayClub.shortCode,
      awayLogo: awayClub.logo,
      homeScore: 0,
      awayScore: 0,
      status: 'Scheduled',
      statusShort: 'NS',
      venue: homeClub.stadium,
      referee: 'To be confirmed',
      pinned: false,
      events: [],
    };

    return {
      match: syntheticMatch,
      isLiveData: false,
      homeClub,
      awayClub,
    };
  }, [slug, matches]);

  const { match, homeClub, awayClub } = resolved;

  const otherLeagueMatches = useMemo(
    () =>
      matches
        .filter((m) => m.id !== match.id && m.league === match.league)
        .slice(0, 5),
    [matches, match]
  );

  const relatedArticles = useMemo(() => {
    const terms = [
      match.homeTeam.toLowerCase(),
      match.awayTeam.toLowerCase(),
      match.league.toLowerCase(),
    ];
    const filtered = publishedArticles.filter((a) => {
      const hay = `${a.title} ${a.excerpt} ${a.category} ${a.tags.join(' ')}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    return (filtered.length > 0 ? filtered : publishedArticles).slice(0, 4);
  }, [match, publishedArticles]);

  const statusText =
    match.status === 'LIVE'
      ? `LIVE (${match.minute ? `${match.minute}'` : match.statusShort || 'In Play'}) — ${match.homeScore}-${match.awayScore}`
      : match.status === 'HT'
        ? `Half Time — ${match.homeScore}-${match.awayScore}`
        : match.status === 'FT'
          ? `Full Time — ${match.homeScore}-${match.awayScore}`
          : `Scheduled · Kickoff ${match.kickoffTime} UTC`;

  const faqs = useMemo(
    () => [
      {
        q: `What is the live score of ${match.homeTeam} vs ${match.awayTeam}?`,
        a:
          match.status === 'Scheduled'
            ? `${match.homeTeam} vs ${match.awayTeam} in ${match.leagueDisplayName || match.league} is currently scheduled with kickoff at ${match.kickoffTime} UTC. Follow live score updates automatically on SPORT WORLD.`
            : `${match.homeTeam} ${match.homeScore} – ${match.awayScore} ${match.awayTeam} (${statusText}) in ${match.leagueDisplayName || match.league}.`,
      },
      {
        q: `Where is ${match.homeTeam} vs ${match.awayTeam} being played?`,
        a: `The match takes place at ${match.venue}. Match official: ${match.referee}.`,
      },
      {
        q: `How can I track ${match.homeTeam} and ${match.awayTeam} fixtures?`,
        a: `Visit the dedicated ${match.homeTeam} and ${match.awayTeam} club hubs on SPORT WORLD for real-time scores, schedules, goal timelines, and newsroom match reports.`,
      },
    ],
    [match, statusText]
  );

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const matchUrl = `${origin}/match/${toMatchSlug(match.homeTeam, match.awayTeam)}`;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SportsEvent',
          name: `${match.homeTeam} vs ${match.awayTeam}`,
          description: `${match.homeTeam} vs ${match.awayTeam} live score, match timeline, stats, and ${match.leagueDisplayName || match.league} updates on SPORT WORLD.`,
          url: matchUrl,
          startDate: match.isoDate,
          eventStatus:
            match.status === 'FT'
              ? 'https://schema.org/EventCompleted'
              : 'https://schema.org/EventScheduled',
          location: {
            '@type': 'Place',
            name: match.venue,
          },
          homeTeam: {
            '@type': 'SportsTeam',
            name: match.homeTeam,
            url: `${origin}/club/${toClubSlug(match.homeTeam)}`,
          },
          awayTeam: {
            '@type': 'SportsTeam',
            name: match.awayTeam,
            url: `${origin}/club/${toClubSlug(match.awayTeam)}`,
          },
          competitor: [
            { '@type': 'SportsTeam', name: match.homeTeam },
            { '@type': 'SportsTeam', name: match.awayTeam },
          ],
          organizer: {
            '@type': 'SportsOrganization',
            name: match.leagueDisplayName || match.league,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Live Scores', item: `${origin}/live-scores` },
            {
              '@type': 'ListItem',
              position: 3,
              name: `${match.homeTeam} vs ${match.awayTeam}`,
              item: matchUrl,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        },
      ],
    };
  }, [match, faqs]);

  usePageMeta({
    title: `${match.homeTeam} vs ${match.awayTeam} Live Score, Stats & Result | SPORT WORLD`,
    description: `Follow ${match.homeTeam} vs ${match.awayTeam} (${match.leagueDisplayName || match.league}) live score, goal scorers, possession stats, venue (${match.venue}), and match report on SPORT WORLD.`,
    ogType: 'website',
    jsonLd,
  });

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <Link to="/" className="hover:text-neutral-950 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/live-scores" className="hover:text-neutral-950 dark:hover:text-white">
          Live Scores
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-neutral-900 dark:text-neutral-100">
          {match.homeTeam} vs {match.awayTeam}
        </span>
      </nav>

      {/* Dark Broadcast Scoreboard */}
      <section
        aria-label="Live match scoreboard"
        className="overflow-hidden rounded-xl border border-neutral-800 bg-[#0D131F] p-6 sm:p-8 text-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-xs text-neutral-300">
          <div className="flex items-center gap-2">
            {match.leagueLogo && (
              <TeamLogo
                src={match.leagueLogo}
                alt={match.leagueDisplayName || match.league}
                fallbackCode={match.league.slice(0, 2)}
                size="xs"
              />
            )}
            <span className="font-semibold uppercase tracking-wider text-red-400">
              {match.leagueDisplayName || match.league}
            </span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span className="font-mono tabular-nums text-neutral-300">
              Synced {lastSyncedAt}
            </span>
          </div>

          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={liveFeedLoading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${liveFeedLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Score</span>
          </button>
        </div>

        <div className="my-7 grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr]">
          {/* Home Club */}
          <Link
            to={`/club/${homeClub.slug}`}
            className="group flex flex-col items-center sm:items-end text-center sm:text-right gap-2"
          >
            <div className="flex items-center gap-3">
              <div className="order-2 sm:order-1">
                <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-white group-hover:text-red-400 transition-colors">
                  {match.homeTeam}
                </h1>
                {homeClub.arabicName && (
                  <p dir="rtl" className="text-xs text-neutral-400">
                    {homeClub.arabicName}
                  </p>
                )}
              </div>
              <div className="order-1 sm:order-2 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <TeamLogo
                  src={match.homeLogo}
                  alt={match.homeTeam}
                  fallbackCode={match.homeShort}
                  size="md"
                />
              </div>
            </div>
            <span className="text-[11px] font-medium text-neutral-400 group-hover:text-white">
              View {match.homeTeam} Club Hub →
            </span>
          </Link>

          {/* Center Score */}
          <div className="flex flex-col items-center text-center">
            <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-white">
              {match.status === 'Scheduled' ? 'VS' : `${match.homeScore} – ${match.awayScore}`}
            </div>
            <p
              className={`mt-2 font-mono text-xs font-bold uppercase tracking-wider tabular-nums ${
                match.status === 'LIVE'
                  ? 'text-red-400'
                  : match.status === 'HT'
                    ? 'text-amber-400'
                    : 'text-neutral-300'
              }`}
            >
              {statusText}
            </p>
          </div>

          {/* Away Club */}
          <Link
            to={`/club/${awayClub.slug}`}
            className="group flex flex-col items-center sm:items-start text-center sm:text-left gap-2"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <TeamLogo
                  src={match.awayLogo}
                  alt={match.awayTeam}
                  fallbackCode={match.awayShort}
                  size="md"
                />
              </div>
              <div>
                <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-white group-hover:text-red-400 transition-colors">
                  {match.awayTeam}
                </p>
                {awayClub.arabicName && (
                  <p dir="rtl" className="text-xs text-neutral-400">
                    {awayClub.arabicName}
                  </p>
                )}
              </div>
            </div>
            <span className="text-[11px] font-medium text-neutral-400 group-hover:text-white">
              View {match.awayTeam} Club Hub →
            </span>
          </Link>
        </div>

        {/* Venue, Kickoff & Referee Footer */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs text-neutral-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            <span>{match.venue}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            <span className="font-mono tabular-nums">Kickoff {match.kickoffTime} UTC</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            <span>Referee: {match.referee}</span>
          </span>
        </div>
      </section>

      <AdSlot variant="header-banner" className="my-8" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Match Insights & FAQ */}
        <div className="lg:col-span-8 space-y-8">
          {/* Match Timeline & Possession */}
          <section className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6 space-y-6">
            <h2 className="font-serif text-xl font-bold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
              Match Timeline &amp; Live Statistics
            </h2>

            {match.events.length > 0 ? (
              <div className="space-y-2.5">
                {match.events.map((ev, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg bg-neutral-50 dark:bg-[#0B0F17] px-4 py-2.5 text-sm"
                  >
                    <span className="font-mono text-xs font-bold tabular-nums text-red-700 dark:text-red-400">
                      {ev.minute}&apos;
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {ev.player}
                    </span>
                    <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {ev.team === 'home' ? match.homeTeam : match.awayTeam}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Goal scorers and key match events appear here automatically as play unfolds.
              </p>
            )}

            {typeof match.possessionHome === 'number' && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  <span>
                    {match.homeTeam} · <span className="font-mono tabular-nums">{match.possessionHome}%</span>
                  </span>
                  <span className="uppercase tracking-wider text-neutral-400 text-[11px]">
                    Possession
                  </span>
                  <span>
                    <span className="font-mono tabular-nums">{100 - match.possessionHome}%</span> · {match.awayTeam}
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="bg-red-700 dark:bg-red-500"
                    style={{ width: `${match.possessionHome}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Match FAQ Section (mirrors FAQPage JSON-LD for Google Rich Results) */}
          <section
            aria-labelledby="match-faq-heading"
            className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6"
          >
            <h2
              id="match-faq-heading"
              className="font-serif text-xl font-bold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3"
            >
              Match Information &amp; Frequently Asked Questions
            </h2>
            <dl className="mt-4 divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
              {faqs.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-sm font-semibold text-neutral-950 dark:text-white">
                    {item.q}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Related Coverage */}
          <section aria-labelledby="match-news-heading">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h2
                id="match-news-heading"
                className="font-serif text-2xl font-bold text-neutral-950 dark:text-white"
              >
                Related Coverage &amp; Analysis
              </h2>
              <Link
                to="/news"
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
              >
                <span>All News</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-5">
              {relatedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: More Competition Matches + Ad */}
        <aside className="lg:col-span-4 space-y-6">
          {otherLeagueMatches.length > 0 && (
            <section className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6">
              <h2 className="border-b border-neutral-200 dark:border-neutral-800 pb-3 text-xs font-bold uppercase tracking-wider text-neutral-950 dark:text-white">
                More {match.league} Fixtures
              </h2>
              <div className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {otherLeagueMatches.map((m) => (
                  <Link
                    key={m.id}
                    to={`/match/${toMatchSlug(m.homeTeam, m.awayTeam)}`}
                    className="block py-3 first:pt-0 last:pb-0 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      <span className="truncate">
                        {m.homeTeam} vs {m.awayTeam}
                      </span>
                      <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400 shrink-0 ml-2">
                        {m.status === 'Scheduled' ? m.kickoffTime : `${m.homeScore}-${m.awayScore}`}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <AdSlot variant="sidebar" />
        </aside>
      </div>
    </main>
  );
};
