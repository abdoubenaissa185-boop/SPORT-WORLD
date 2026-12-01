import React, { useMemo } from 'react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { AdSlot } from '../components/AdSlot';
import { LiveScoreBoard } from '../components/LiveScoreBoard';

export const LiveScoresPage: React.FC = () => {
  const { matches } = useSportWorld();

  const jsonLd = useMemo(() => {
    const featured = matches.slice(0, 6);
    return featured.map((m) => ({
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: `${m.homeTeam} vs ${m.awayTeam}`,
      startDate: m.isoDate,
      eventStatus:
        m.status === 'FT'
          ? 'https://schema.org/EventCompleted'
          : 'https://schema.org/EventScheduled',
      location: {
        '@type': 'Place',
        name: m.venue,
      },
      competitor: [
        { '@type': 'SportsTeam', name: m.homeTeam },
        { '@type': 'SportsTeam', name: m.awayTeam },
      ],
      organizer: {
        '@type': 'SportsOrganization',
        name: m.league,
      },
    }));
  }, [matches]);

  usePageMeta({
    title: 'Live Football Scores & Daily Fixtures | SPORT WORLD',
    description:
      'Real-time football scores, match clocks, goal scorers, and schedules across Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, and International matches.',
    ogType: 'website',
    jsonLd,
  });

  const liveCount = matches.filter((m) => m.status === 'LIVE' || m.status === 'HT').length;

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <AdSlot variant="header-banner" className="mb-8" />

      <div className="mb-8 flex flex-col gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-red-700 dark:text-red-400">
            Global Match Centre
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
            Live Football Scores &amp; Fixtures
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Track live scorelines, goal scorers, possession stats, and kickoff schedules across Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, and international fixtures.
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
          <span className="font-mono font-bold tabular-nums text-red-700 dark:text-red-400">
            {liveCount}
          </span>{' '}
          matches currently in play
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <LiveScoreBoard />
        </div>
        <aside className="lg:col-span-3 space-y-6">
          <AdSlot variant="sidebar" />
          <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
            <h2 className="font-serif text-base font-semibold text-neutral-950 dark:text-white">
              Competition Coverage
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Match data synchronizes automatically on your configured interval and supports real-time feeds from API-Football and Sportmonks via the SPORT WORLD service layer. Click any match row to inspect goal scorers, possession, and referee details.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};
