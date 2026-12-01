import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronDown, ChevronUp, Pin, RefreshCw } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { ALL_LEAGUES } from '../data/seedData';
import { toClubSlug, toMatchSlug } from '../data/clubsDirectory';
import { DayBucket, LeagueName, Match } from '../types/sports';
import { TeamLogo } from './TeamLogo';

const DAY_TABS: Array<{ id: DayBucket; label: string }> = [
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
];

interface DailyMatchesSectionProps {
  variant?: 'hero' | 'full';
}

function MatchStatusLabel({ match }: { match: Match }) {
  if (match.status === 'LIVE') {
    const code = match.statusShort && match.statusShort !== 'NS' ? match.statusShort : 'LIVE';
    return (
      <span className="font-mono text-xs font-bold tabular-nums text-red-600 dark:text-red-400">
        {code} {match.minute ? `${match.minute}'` : ''}
      </span>
    );
  }
  if (match.status === 'HT') {
    return (
      <span className="font-mono text-xs font-bold tabular-nums text-amber-600 dark:text-amber-400">
        HT
      </span>
    );
  }
  if (match.status === 'FT') {
    return (
      <span className="font-mono text-xs font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">
        {match.statusShort || 'FT'}
      </span>
    );
  }
  return (
    <span className="font-mono text-xs font-semibold tabular-nums text-neutral-700 dark:text-neutral-300">
      {match.statusShort || 'NS'} · {match.kickoffTime}
    </span>
  );
}

export const DailyMatchesSection: React.FC<DailyMatchesSectionProps> = ({ variant = 'full' }) => {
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
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const visibleLeagues = ALL_LEAGUES.filter((l) => settings.liveFeed.enabledLeagues.includes(l));

  const handleSelectDay = (day: DayBucket) => {
    setSelectedDay(day);
    syncDayFromApi(day).catch(() => {});
  };

  const dayMatches = useMemo(() => {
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

  const liveCount = useMemo(
    () => matches.filter((m) => m.status === 'LIVE' || m.status === 'HT').length,
    [matches]
  );

  if (variant === 'hero') {
    return (
      <section
        aria-labelledby="daily-matches-heading"
        className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624]"
      >
        {/* Compact Dark Broadcast Header */}
        <div className="border-b border-neutral-800 bg-[#0D131F] px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-300">
              <CalendarDays className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold uppercase tracking-wider text-red-400">
                Matchday Live
              </span>
              <span aria-hidden="true" className="text-neutral-500">
                ·
              </span>
              <span className="font-mono tabular-nums text-neutral-200">{liveCount} Live</span>
              <span aria-hidden="true" className="text-neutral-500">
                ·
              </span>
              <span className="font-mono tabular-nums text-neutral-400">{lastSyncedAt}</span>
            </div>

            <button
              type="button"
              onClick={triggerLiveSync}
              disabled={liveFeedLoading}
              aria-label="Refresh daily matches"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 px-2.5 text-[11px] font-semibold text-neutral-100 hover:bg-white/10 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3 w-3 ${liveFeedLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Sync</span>
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="daily-matches-heading"
              className="font-serif text-xl font-bold tracking-tight text-white"
            >
              Daily Matches &amp; Live Scores
            </h2>
          </div>

          {/* Yesterday / Today / Tomorrow Selector */}
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-white/10 p-1">
            {DAY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectDay(tab.id)}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  selectedDay === tab.id
                    ? 'bg-white text-neutral-950'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact League Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/80 dark:bg-[#0B0F17]/70 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedLeague('ALL')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedLeague === 'ALL'
                ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            All
          </button>
          {visibleLeagues.map((league) => (
            <button
              key={league}
              type="button"
              onClick={() => setSelectedLeague(league)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedLeague === league
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {league}
            </button>
          ))}
        </div>

        {/* Scrollable Daily Fixtures List */}
        <div className="flex-1 overflow-y-auto max-h-[395px] divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
          {dayMatches.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="font-serif text-sm font-semibold text-neutral-900 dark:text-white">
                No fixtures for this selection
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLeague('ALL');
                  handleSelectDay('today');
                }}
                className="mt-3 rounded-lg bg-neutral-950 dark:bg-white px-3.5 py-1.5 text-xs font-semibold text-white dark:text-neutral-950"
              >
                Show Today’s Matches
              </button>
            </div>
          ) : (
            dayMatches.map((match) => {
              const isExpanded = expandedMatchId === match.id;
              const justUpdated = recentlyChangedMatchIds.includes(match.id);

              return (
                <div
                  key={match.id}
                  className={`transition-colors ${
                    justUpdated
                      ? 'bg-red-50/70 dark:bg-red-950/25'
                      : 'hover:bg-neutral-50/90 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedMatchId(isExpanded ? null : match.id)}
                    className="w-full px-4 py-3 text-left"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="flex items-center gap-1.5 font-medium truncate">
                        {match.leagueLogo ? (
                          <TeamLogo
                            src={match.leagueLogo}
                            alt={match.leagueDisplayName || match.league}
                            fallbackCode={match.league.slice(0, 2)}
                            size="xs"
                          />
                        ) : match.pinned ? (
                          <Pin className="h-3 w-3 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span className="truncate">{match.leagueDisplayName || match.league}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <MatchStatusLabel match={match} />
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <TeamLogo
                            src={match.homeLogo}
                            alt={match.homeTeam}
                            fallbackCode={match.homeShort}
                            size="xs"
                          />
                          <span className="text-[13px] font-semibold text-neutral-950 dark:text-white truncate">
                            {match.homeTeam}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums text-neutral-950 dark:text-white">
                          {match.status === 'Scheduled' ? '–' : match.homeScore}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <TeamLogo
                            src={match.awayLogo}
                            alt={match.awayTeam}
                            fallbackCode={match.awayShort}
                            size="xs"
                          />
                          <span className="text-[13px] font-semibold text-neutral-950 dark:text-white truncate">
                            {match.awayTeam}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums text-neutral-950 dark:text-white">
                          {match.status === 'Scheduled' ? '–' : match.awayScore}
                        </span>
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-50/70 dark:bg-[#0B0F17]/60 px-4 py-2.5 text-[11px] text-neutral-600 dark:text-neutral-300 space-y-2">
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                        <span className="truncate">{match.venue}</span>
                        <span className="font-mono tabular-nums shrink-0">KO {match.kickoffTime}</span>
                      </div>
                      {match.events.length > 0 && (
                        <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono tabular-nums">
                          {match.events.map((ev, idx) => (
                            <span key={idx}>
                              {ev.minute}&apos; {ev.player} (
                              {ev.team === 'home' ? match.homeShort : match.awayShort})
                            </span>
                          ))}
                        </div>
                      )}
                      {typeof match.possessionHome === 'number' && (
                        <div className="space-y-1">
                          <div className="flex justify-between font-mono tabular-nums">
                            <span>
                              {match.homeShort} {match.possessionHome}%
                            </span>
                            <span>
                              {100 - match.possessionHome}% {match.awayShort}
                            </span>
                          </div>
                          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                            <div
                              className="bg-red-700 dark:bg-red-500"
                              style={{ width: `${match.possessionHome}%` }}
                            />
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200/70 dark:border-neutral-800/80 pt-2">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/club/${toClubSlug(match.homeTeam)}`}
                            className="font-semibold text-neutral-700 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                          >
                            {match.homeShort} Hub
                          </Link>
                          <span aria-hidden="true" className="text-neutral-400">
                            ·
                          </span>
                          <Link
                            to={`/club/${toClubSlug(match.awayTeam)}`}
                            className="font-semibold text-neutral-700 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                          >
                            {match.awayShort} Hub
                          </Link>
                        </div>
                        <Link
                          to={`/match/${toMatchSlug(match.homeTeam, match.awayTeam)}`}
                          className="font-semibold text-red-700 dark:text-red-400 hover:underline"
                        >
                          Match Page →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between border-t border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/80 dark:bg-[#0B0F17]/70 px-4 py-3 text-xs">
          <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
            {dayMatches.length} fixtures shown
          </span>
          <Link
            to="/live-scores"
            className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
          >
            <span>Full Match Centre</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="daily-matches-heading"
      className="mt-9 rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] overflow-hidden"
    >
      {/* Top Broadcast Header */}
      <div className="flex flex-col gap-4 border-b border-neutral-800 bg-[#0D131F] px-6 py-5 text-white md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
            <CalendarDays className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            <span className="font-semibold uppercase tracking-wider text-red-400">
              Matchday Schedule
            </span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span className="font-mono tabular-nums text-neutral-300">
              {liveCount} Live Now
            </span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span className="text-neutral-400">
              Updated <span className="font-mono tabular-nums text-neutral-200">{lastSyncedAt}</span>
            </span>
          </div>
          <h2
            id="daily-matches-heading"
            className="mt-1 font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-white"
          >
            Daily Matches &amp; Live Scores
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-white/10 p-1">
            {DAY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectDay(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedDay === tab.id
                    ? 'bg-white text-neutral-950'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={liveFeedLoading}
            aria-label="Refresh daily matches"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold text-neutral-100 hover:bg-white/10 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${liveFeedLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Sync</span>
          </button>

          <Link
            to="/live-scores"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-700 px-3.5 text-xs font-semibold text-white hover:bg-red-600 transition-colors whitespace-nowrap"
          >
            <span>Full Match Centre</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* League Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/80 dark:bg-[#0B0F17]/70 px-6 py-3">
        <button
          type="button"
          onClick={() => setSelectedLeague('ALL')}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            selectedLeague === 'ALL'
              ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white'
          }`}
        >
          All Leagues
        </button>
        {visibleLeagues.map((league) => (
          <button
            key={league}
            type="button"
            onClick={() => setSelectedLeague(league)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedLeague === league
                ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            {league}
          </button>
        ))}
      </div>

      {/* Matches Grid */}
      <div className="p-6">
        {dayMatches.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-serif text-base font-semibold text-neutral-900 dark:text-white">
              No fixtures scheduled for this selection
            </p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Switch to All Leagues or another day to view upcoming global fixtures.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLeague('ALL');
                handleSelectDay('today');
              }}
              className="mt-4 rounded-lg bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950"
            >
              Show Today’s Matches
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {dayMatches.map((match) => {
              const isExpanded = expandedMatchId === match.id;
              const justUpdated = recentlyChangedMatchIds.includes(match.id);
              const latestGoal = match.events[match.events.length - 1];

              return (
                <div
                  key={match.id}
                  className={`rounded-lg border transition-colors ${
                    justUpdated
                      ? 'border-red-500/70 bg-red-50/50 dark:bg-red-950/20'
                      : 'border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/50 dark:bg-[#0B0F17]/70 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedMatchId(isExpanded ? null : match.id)}
                    className="w-full p-4 text-left"
                  >
                    {/* League Name & Logo + Status */}
                    <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="flex items-center gap-1.5 font-medium truncate">
                        {match.leagueLogo ? (
                          <TeamLogo
                            src={match.leagueLogo}
                            alt={match.leagueDisplayName || match.league}
                            fallbackCode={match.league.slice(0, 2)}
                            size="xs"
                          />
                        ) : match.pinned ? (
                          <Pin className="h-3 w-3 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span className="truncate">{match.leagueDisplayName || match.league}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <MatchStatusLabel match={match} />
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                        )}
                      </div>
                    </div>

                    {/* Home & Away Teams with Logos & Goals */}
                    <div className="mt-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TeamLogo
                            src={match.homeLogo}
                            alt={match.homeTeam}
                            fallbackCode={match.homeShort}
                            size="sm"
                          />
                          <span className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                            {match.homeTeam}
                          </span>
                        </div>
                        <span className="font-mono text-base font-bold tabular-nums text-neutral-950 dark:text-white">
                          {match.status === 'Scheduled' ? '–' : match.homeScore}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TeamLogo
                            src={match.awayLogo}
                            alt={match.awayTeam}
                            fallbackCode={match.awayShort}
                            size="sm"
                          />
                          <span className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                            {match.awayTeam}
                          </span>
                        </div>
                        <span className="font-mono text-base font-bold tabular-nums text-neutral-950 dark:text-white">
                          {match.status === 'Scheduled' ? '–' : match.awayScore}
                        </span>
                      </div>
                    </div>

                    {/* Quiet Footer Line */}
                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-neutral-200/70 dark:border-neutral-800/80 pt-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="truncate">{match.venue}</span>
                      {latestGoal ? (
                        <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-300 shrink-0">
                          {latestGoal.minute}&apos; {latestGoal.player}
                        </span>
                      ) : (
                        <span className="font-mono tabular-nums text-neutral-500 shrink-0">
                          {match.kickoffTime} UTC
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Expanded Match Details */}
                  {isExpanded && (
                    <div className="border-t border-neutral-200/80 dark:border-neutral-800 px-4 py-3 text-xs text-neutral-600 dark:text-neutral-300 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                        <span>Referee: {match.referee}</span>
                        <span className="font-mono tabular-nums">KO {match.kickoffTime}</span>
                      </div>

                      {match.events.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-neutral-800 dark:text-neutral-200">
                            Goal Scorers
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
                            {match.events.map((ev, idx) => (
                              <span key={idx}>
                                {ev.minute}&apos; {ev.player} (
                                {ev.team === 'home' ? match.homeShort : match.awayShort})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {typeof match.possessionHome === 'number' && (
                        <div className="space-y-1">
                          <div className="flex justify-between font-mono text-[11px] tabular-nums">
                            <span>
                              {match.homeShort} {match.possessionHome}%
                            </span>
                            <span>
                              {100 - match.possessionHome}% {match.awayShort}
                            </span>
                          </div>
                          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                            <div
                              className="bg-red-700 dark:bg-red-500"
                              style={{ width: `${match.possessionHome}%` }}
                            />
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200/70 dark:border-neutral-800/80 pt-2.5">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/club/${toClubSlug(match.homeTeam)}`}
                            className="font-semibold text-neutral-700 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                          >
                            {match.homeTeam} Hub
                          </Link>
                          <span aria-hidden="true" className="text-neutral-400">
                            ·
                          </span>
                          <Link
                            to={`/club/${toClubSlug(match.awayTeam)}`}
                            className="font-semibold text-neutral-700 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 hover:underline"
                          >
                            {match.awayTeam} Hub
                          </Link>
                        </div>
                        <Link
                          to={`/match/${toMatchSlug(match.homeTeam, match.awayTeam)}`}
                          className="font-semibold text-red-700 dark:text-red-400 hover:underline"
                        >
                          Open Match Page →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
