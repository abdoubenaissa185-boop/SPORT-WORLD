import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Pin, RefreshCw } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { ALL_LEAGUES } from '../data/seedData';
import { toClubSlug, toMatchSlug } from '../data/clubsDirectory';
import { DayBucket, LeagueName, Match } from '../types/sports';
import { TeamLogo } from './TeamLogo';

interface LiveScoreBoardProps {
  compact?: boolean;
}

const DAY_TABS: Array<{ id: DayBucket; label: string }> = [
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
];

function StatusDisplay({ match }: { match: Match }) {
  if (match.status === 'LIVE') {
    const code = match.statusShort && match.statusShort !== 'NS' ? match.statusShort : 'LIVE';
    return (
      <span className="font-mono text-xs font-semibold tabular-nums text-red-600 dark:text-red-400">
        {code} {match.minute ? `${match.minute}'` : ''}
      </span>
    );
  }
  if (match.status === 'HT') {
    return (
      <span className="font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
        HT
      </span>
    );
  }
  if (match.status === 'FT') {
    return (
      <span className="font-mono text-xs font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
        {match.statusShort || 'FT'}
      </span>
    );
  }
  return (
    <span className="font-mono text-xs font-medium tabular-nums text-neutral-600 dark:text-neutral-300">
      {match.statusShort || 'NS'} · {match.kickoffTime}
    </span>
  );
}

export const LiveScoreBoard: React.FC<LiveScoreBoardProps> = ({ compact = false }) => {
  const {
    matches,
    settings,
    lastSyncedAt,
    recentlyChangedMatchIds,
    liveFeedLoading,
    triggerLiveSync,
    syncDayFromApi,
  } = useSportWorld();
  const [selectedDay, setSelectedDay] = useState<DayBucket>('today');
  const [selectedLeague, setSelectedLeague] = useState<LeagueName | 'ALL'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleLeagues = ALL_LEAGUES.filter((l) => settings.liveFeed.enabledLeagues.includes(l));

  const handleSelectDay = (day: DayBucket) => {
    setSelectedDay(day);
    syncDayFromApi(day).catch(() => {});
  };

  const filteredMatches = useMemo(() => {
    return matches
      .filter((m) => settings.liveFeed.enabledLeagues.includes(m.league))
      .filter((m) => m.dayBucket === selectedDay)
      .filter((m) => selectedLeague === 'ALL' || m.league === selectedLeague)
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        const order = { LIVE: 0, HT: 1, Scheduled: 2, FT: 3 };
        return order[a.status] - order[b.status];
      });
  }, [matches, settings.liveFeed.enabledLeagues, selectedDay, selectedLeague]);

  const groupedByLeague = useMemo(() => {
    const groups = new Map<string, { leagueName: string; leagueLogo?: string; matches: Match[] }>();
    for (const m of filteredMatches) {
      const label = m.leagueDisplayName || m.league;
      const existing = groups.get(label) || {
        leagueName: label,
        leagueLogo: m.leagueLogo,
        matches: [],
      };
      existing.matches.push(m);
      if (!existing.leagueLogo && m.leagueLogo) existing.leagueLogo = m.leagueLogo;
      groups.set(label, existing);
    }
    return Array.from(groups.values());
  }, [filteredMatches]);

  if (compact) {
    const topMatches = filteredMatches.slice(0, 6);
    return (
      <section
        aria-label="Matchday Live Scores"
        className="overflow-hidden rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624]"
      >
        <div className="flex items-center justify-between gap-2 bg-[#0D131F] px-5 py-4 text-white">
          <div>
            <h2 className="font-serif text-lg font-semibold">Matchday Scores</h2>
            <p className="text-[11px] text-neutral-400">
              Synced <span className="font-mono tabular-nums text-neutral-300">{lastSyncedAt}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={liveFeedLoading}
            aria-label="Sync live scores"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-neutral-200 hover:bg-white/10 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${liveFeedLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-[#0B0F17] p-1">
            {DAY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectDay(tab.id)}
                className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedDay === tab.id
                    ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4 divide-y divide-neutral-200/80 dark:divide-neutral-800">
            {topMatches.length === 0 ? (
              <p className="py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                No fixtures scheduled for this day.
              </p>
            ) : (
              topMatches.map((match) => {
                const changed = recentlyChangedMatchIds.includes(match.id);
                return (
                  <div
                    key={match.id}
                    className={`py-3 transition-colors ${
                      changed ? 'bg-red-50/70 dark:bg-red-950/25 -mx-2 px-2 rounded-lg' : ''
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="flex items-center gap-1.5 font-medium truncate">
                        {match.leagueLogo && (
                          <TeamLogo
                            src={match.leagueLogo}
                            alt={match.leagueDisplayName || match.league}
                            fallbackCode={match.league.slice(0, 2)}
                            size="xs"
                          />
                        )}
                        <span className="truncate">{match.leagueDisplayName || match.league}</span>
                      </span>
                      <StatusDisplay match={match} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100 truncate pr-2">
                        <TeamLogo
                          src={match.homeLogo}
                          alt={match.homeTeam}
                          fallbackCode={match.homeShort}
                          size="xs"
                        />
                        <span className="truncate">{match.homeTeam}</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-neutral-950 dark:text-white">
                        {match.status === 'Scheduled' ? '–' : match.homeScore}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100 truncate pr-2">
                        <TeamLogo
                          src={match.awayLogo}
                          alt={match.awayTeam}
                          fallbackCode={match.awayShort}
                          size="xs"
                        />
                        <span className="truncate">{match.awayTeam}</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-neutral-950 dark:text-white">
                        {match.status === 'Scheduled' ? '–' : match.awayScore}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Link
            to="/live-scores"
            className="mt-5 flex w-full items-center justify-center rounded-lg bg-neutral-950 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-neutral-950 hover:bg-red-700 dark:hover:bg-red-500 dark:hover:text-white transition-colors"
          >
            Open Full Live Scores Hub
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Global Football Live Scores & Fixtures" className="space-y-6">
      {/* Control Bar: Date Filter + Sync */}
      <div className="flex flex-col gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-neutral-200/70 dark:bg-[#131A26] p-1 self-start">
          {DAY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectDay(tab.id)}
              className={`rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedDay === tab.id
                  ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            Smart cache: <strong className="font-mono tabular-nums text-neutral-900 dark:text-neutral-100">10 min</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Last update:{' '}
            <strong className="font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
              {lastSyncedAt}
            </strong>
          </span>
          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={liveFeedLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 hover:bg-red-700 dark:hover:bg-red-500 dark:hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${liveFeedLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh Scores</span>
          </button>
        </div>
      </div>

      {/* League Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedLeague('ALL')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            selectedLeague === 'ALL'
              ? 'bg-red-700 text-white'
              : 'bg-white dark:bg-[#101624] border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600'
          }`}
        >
          All Leagues
        </button>
        {visibleLeagues.map((league) => (
          <button
            key={league}
            type="button"
            onClick={() => setSelectedLeague(league)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedLeague === league
                ? 'bg-red-700 text-white'
                : 'bg-white dark:bg-[#101624] border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600'
            }`}
          >
            {league}
          </button>
        ))}
      </div>

      {/* Grouped Fixtures */}
      {groupedByLeague.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101624] px-6 py-12 text-center">
          <p className="font-serif text-lg font-medium text-neutral-900 dark:text-white">
            No matches match your current filter
          </p>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Select another date or switch back to All Leagues to view scheduled global fixtures.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLeague('ALL');
              handleSelectDay('today');
            }}
            className="mt-4 rounded-lg bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950"
          >
            View Today’s Full Schedule
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByLeague.map((group) => (
            <div
              key={group.leagueName}
              className="overflow-hidden rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624]"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0D131F] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  {group.leagueLogo && (
                    <TeamLogo
                      src={group.leagueLogo}
                      alt={group.leagueName}
                      fallbackCode={group.leagueName.slice(0, 2)}
                      size="sm"
                    />
                  )}
                  <h2 className="text-sm font-bold text-neutral-950 dark:text-white">
                    {group.leagueName}
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  {group.matches.length} {group.matches.length === 1 ? 'fixture' : 'fixtures'}
                </span>
              </div>

              <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
                {group.matches.map((match) => {
                  const isExpanded = expandedId === match.id;
                  const changed = recentlyChangedMatchIds.includes(match.id);
                  return (
                    <div
                      key={match.id}
                      className={`transition-colors ${changed ? 'bg-red-50/70 dark:bg-red-950/20' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : match.id)}
                        className="grid w-full grid-cols-12 items-center gap-2 px-5 py-4 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                      >
                        <div className="col-span-3 sm:col-span-2 flex items-center gap-1.5">
                          <StatusDisplay match={match} />
                          {match.pinned && (
                            <Pin
                              className="h-3 w-3 text-red-700 dark:text-red-400 shrink-0"
                              aria-label="Featured match"
                            />
                          )}
                        </div>

                        <div className="col-span-8 sm:col-span-9 grid grid-cols-11 items-center gap-2">
                          <div className="col-span-4 flex items-center justify-end gap-2 min-w-0">
                            <span className="text-right text-sm font-semibold text-neutral-950 dark:text-white truncate">
                              {match.homeTeam}
                            </span>
                            <TeamLogo
                              src={match.homeLogo}
                              alt={match.homeTeam}
                              fallbackCode={match.homeShort}
                              size="sm"
                            />
                          </div>
                          <div className="col-span-3 flex items-center justify-center">
                            {match.status === 'Scheduled' ? (
                              <span className="font-mono text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                vs
                              </span>
                            ) : (
                              <span className="rounded-md bg-neutral-100 dark:bg-[#0B0F17] px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-neutral-950 dark:text-white">
                                {match.homeScore} – {match.awayScore}
                              </span>
                            )}
                          </div>
                          <div className="col-span-4 flex items-center justify-start gap-2 min-w-0">
                            <TeamLogo
                              src={match.awayLogo}
                              alt={match.awayTeam}
                              fallbackCode={match.awayShort}
                              size="sm"
                            />
                            <span className="text-left text-sm font-semibold text-neutral-950 dark:text-white truncate">
                              {match.awayTeam}
                            </span>
                          </div>
                        </div>

                        <div className="col-span-1 flex justify-end text-neutral-400">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/70 dark:bg-[#0B0F17]/60 px-5 py-4 text-xs text-neutral-600 dark:text-neutral-300">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-200/70 dark:border-neutral-800">
                            <span>Venue: {match.venue}</span>
                            <span>Referee: {match.referee}</span>
                          </div>

                          {match.events.length > 0 && (
                            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <div>
                                <p className="mb-1.5 font-semibold text-neutral-900 dark:text-white">
                                  {match.homeTeam} Scorers
                                </p>
                                {match.events.filter((e) => e.team === 'home').length === 0 ? (
                                  <p className="text-neutral-500">None</p>
                                ) : (
                                  <ul className="space-y-1">
                                    {match.events
                                      .filter((e) => e.team === 'home')
                                      .map((e, i) => (
                                        <li key={i} className="font-mono tabular-nums">
                                          {e.minute}&apos; {e.player}
                                        </li>
                                      ))}
                                  </ul>
                                )}
                              </div>
                              <div>
                                <p className="mb-1.5 font-semibold text-neutral-900 dark:text-white">
                                  {match.awayTeam} Scorers
                                </p>
                                {match.events.filter((e) => e.team === 'away').length === 0 ? (
                                  <p className="text-neutral-500">None</p>
                                ) : (
                                  <ul className="space-y-1">
                                    {match.events
                                      .filter((e) => e.team === 'away')
                                      .map((e, i) => (
                                        <li key={i} className="font-mono tabular-nums">
                                          {e.minute}&apos; {e.player}
                                        </li>
                                      ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          )}

                          {typeof match.possessionHome === 'number' && (
                            <div className="mt-4 space-y-1.5">
                              <div className="flex justify-between font-mono tabular-nums text-[11px]">
                                <span>Possession {match.possessionHome}%</span>
                                <span>{100 - match.possessionHome}%</span>
                              </div>
                              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                                <div
                                  className="bg-red-700 dark:bg-red-500"
                                  style={{ width: `${match.possessionHome}%` }}
                                />
                              </div>
                              <div className="flex justify-between pt-1 font-mono tabular-nums text-[11px] text-neutral-500 dark:text-neutral-400">
                                <span>Shots on target: {match.shotsOnTargetHome ?? 0}</span>
                                <span>Shots on target: {match.shotsOnTargetAway ?? 0}</span>
                              </div>
                            </div>
                          )}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/70 dark:border-neutral-800 pt-3">
                            <div className="flex items-center gap-2.5">
                              <Link
                                to={`/club/${toClubSlug(match.homeTeam)}`}
                                className="font-semibold text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                              >
                                {match.homeTeam} Hub
                              </Link>
                              <span aria-hidden="true" className="text-neutral-400">
                                ·
                              </span>
                              <Link
                                to={`/club/${toClubSlug(match.awayTeam)}`}
                                className="font-semibold text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                              >
                                {match.awayTeam} Hub
                              </Link>
                            </div>
                            <Link
                              to={`/match/${toMatchSlug(match.homeTeam, match.awayTeam)}`}
                              className="font-semibold text-red-700 dark:text-red-400 hover:underline"
                            >
                              Full Match Centre &amp; Stats →
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
