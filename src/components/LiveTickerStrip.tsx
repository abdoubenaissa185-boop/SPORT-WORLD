import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { Match } from '../types/sports';
import { TeamLogo } from './TeamLogo';

function formatMatchClock(match: Match): string {
  if (match.status === 'LIVE') {
    const code = match.statusShort && match.statusShort !== 'NS' ? match.statusShort : 'LIVE';
    return `${code} ${match.minute ?? 1}'`;
  }
  if (match.status === 'HT') return 'HT';
  if (match.status === 'FT') return match.statusShort || 'FT';
  return `${match.statusShort || 'NS'} ${match.kickoffTime}`;
}

export const LiveTickerStrip: React.FC = () => {
  const { matches, settings, recentlyChangedMatchIds } = useSportWorld();

  const tickerMatches = matches
    .filter(
      (m) =>
        m.dayBucket === 'today' &&
        settings.liveFeed.enabledLeagues.includes(m.league)
    )
    .sort((a, b) => {
      const rank = (m: Match) => (m.pinned ? 0 : m.status === 'LIVE' ? 1 : m.status === 'HT' ? 2 : 3);
      return rank(a) - rank(b);
    })
    .slice(0, 6);

  if (tickerMatches.length === 0) return null;

  return (
    <div className="border-b border-neutral-800 bg-[#0D131F] text-neutral-100">
      <div className="mx-auto flex max-w-[1380px] items-stretch px-4 sm:px-6 lg:px-8">
        <Link
          to="/live-scores"
          className="flex shrink-0 items-center gap-1.5 py-2.5 pr-4 border-r border-neutral-800 text-xs font-semibold tracking-wide text-red-400 hover:text-red-300 transition-colors whitespace-nowrap"
        >
          <span>Live Scores</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        <div className="flex flex-1 items-stretch divide-x divide-neutral-800/90 overflow-x-auto no-scrollbar">
          {tickerMatches.map((match) => {
            const isLive = match.status === 'LIVE';
            const justScored = recentlyChangedMatchIds.includes(match.id);
            return (
              <Link
                key={match.id}
                to="/live-scores"
                className={`group flex shrink-0 items-center gap-2.5 px-4 py-2.5 text-xs transition-colors whitespace-nowrap ${
                  justScored
                    ? 'bg-red-950/60 text-white'
                    : 'hover:bg-white/[0.04] text-neutral-200'
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    isLive
                      ? 'text-red-400'
                      : match.status === 'HT'
                        ? 'text-amber-400'
                        : 'text-neutral-400'
                  }`}
                >
                  {formatMatchClock(match)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  {match.homeLogo && (
                    <TeamLogo
                      src={match.homeLogo}
                      alt={match.homeTeam}
                      fallbackCode={match.homeShort}
                      size="xs"
                    />
                  )}
                  <span>{match.homeShort}</span>
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
                  {match.status === 'Scheduled'
                    ? 'vs'
                    : `${match.homeScore} – ${match.awayScore}`}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  {match.awayLogo && (
                    <TeamLogo
                      src={match.awayLogo}
                      alt={match.awayTeam}
                      fallbackCode={match.awayShort}
                      size="xs"
                    />
                  )}
                  <span>{match.awayShort}</span>
                </span>
                <span className="hidden 2xl:inline text-[11px] text-neutral-400">
                  {match.leagueDisplayName || match.league}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
