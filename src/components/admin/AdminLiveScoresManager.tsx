import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Pin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { ALL_LEAGUES } from '../../data/seedData';
import { useSportWorld } from '../../context/SportWorldContext';
import { DayBucket, LeagueName, Match, MatchStatus } from '../../types/sports';
import { TeamLogo } from '../TeamLogo';

interface AdminLiveScoresManagerProps {
  authToken: string;
  sportsApiConfigured: boolean;
  sportsApiSource: 'admin' | 'env' | 'none';
  sportsApiPreview: string;
  onSportsKeyUpdated: (status: {
    sportsApiConfigured: boolean;
    sportsApiSource: 'admin' | 'env' | 'none';
    sportsApiPreview: string;
  }) => void;
}

function formatIsoTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export const AdminLiveScoresManager: React.FC<AdminLiveScoresManagerProps> = ({
  authToken,
  sportsApiConfigured,
  sportsApiSource,
  sportsApiPreview,
  onSportsKeyUpdated,
}) => {
  const {
    matches,
    settings,
    liveFeedMeta,
    liveFeedLoading,
    updateSettings,
    upsertMatch,
    deleteMatch,
    syncDayFromApi,
    invalidateLiveCache,
    lastSyncedAt,
  } = useSportWorld();

  const [apiKeyInput, setApiKeyInput] = useState('');
  const [keyBusy, setKeyBusy] = useState(false);
  const [keyMessage, setKeyMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newHome, setNewHome] = useState('');
  const [newAway, setNewAway] = useState('');
  const [newLeague, setNewLeague] = useState<LeagueName>('Premier League');
  const [newDay, setNewDay] = useState<DayBucket>('today');
  const [newKickoff, setNewKickoff] = useState('20:00');

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) return;
    setKeyBusy(true);
    setKeyMessage(null);

    try {
      const res = await fetch('/api/admin/sports-api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setKeyMessage({ type: 'err', text: data.error || 'Could not save API-Football key.' });
        return;
      }

      onSportsKeyUpdated({
        sportsApiConfigured: Boolean(data.sportsApiConfigured),
        sportsApiSource: data.sportsApiSource || 'admin',
        sportsApiPreview: data.sportsApiPreview || '',
      });

      updateSettings({
        ...settings,
        liveFeed: { ...settings.liveFeed, provider: 'api-football' },
      });

      setApiKeyInput('');
      invalidateLiveCache();
      const meta = await syncDayFromApi('today', { force: true, adminToken: authToken });
      setKeyMessage({
        type: meta.source === 'api-football' ? 'ok' : 'err',
        text: meta.notice,
      });
    } catch {
      setKeyMessage({ type: 'err', text: 'Network error while saving API-Football key.' });
    } finally {
      setKeyBusy(false);
    }
  };

  const handleClearApiKey = async () => {
    setKeyBusy(true);
    setKeyMessage(null);
    try {
      const res = await fetch('/api/admin/sports-api-key', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        onSportsKeyUpdated({
          sportsApiConfigured: Boolean(data.sportsApiConfigured),
          sportsApiSource: data.sportsApiSource || 'none',
          sportsApiPreview: data.sportsApiPreview || '',
        });
        invalidateLiveCache();
        await syncDayFromApi('today', { force: true, adminToken: authToken });
        setKeyMessage({
          type: 'ok',
          text: 'API-Football key cleared. Reverted cleanly to fallback live fixtures.',
        });
      }
    } finally {
      setKeyBusy(false);
    }
  };

  const handleForceFetch = async () => {
    setKeyMessage(null);
    invalidateLiveCache();
    const meta = await syncDayFromApi('today', { force: true, adminToken: authToken });
    setKeyMessage({
      type: meta.source === 'api-football' ? 'ok' : 'err',
      text: meta.notice,
    });
  };

  const handleToggleLeague = (league: LeagueName) => {
    const enabled = settings.liveFeed.enabledLeagues;
    const next = enabled.includes(league)
      ? enabled.filter((l) => l !== league)
      : [...enabled, league];
    updateSettings({
      ...settings,
      liveFeed: {
        ...settings.liveFeed,
        enabledLeagues: next.length > 0 ? next : [league],
      },
    });
  };

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHome.trim() || !newAway.trim()) return;
    const homeShort = newHome.trim().slice(0, 3).toUpperCase();
    const awayShort = newAway.trim().slice(0, 3).toUpperCase();
    const created: Match = {
      id: `m-custom-${Date.now()}`,
      league: newLeague,
      dayBucket: newDay,
      kickoffTime: newKickoff,
      isoDate: new Date().toISOString(),
      homeTeam: newHome.trim(),
      homeShort,
      awayTeam: newAway.trim(),
      awayShort,
      homeScore: 0,
      awayScore: 0,
      status: 'Scheduled',
      statusShort: 'NS',
      venue: 'Main Stadium',
      referee: 'TBA',
      pinned: true,
      events: [],
    };
    upsertMatch(created);
    setNewHome('');
    setNewAway('');
  };

  const isFallbackActive = liveFeedMeta.source === 'fallback';

  return (
    <div className="space-y-8">
      {/* Subtle Admin Status / Fallback Notice Banner */}
      <div
        role="status"
        className={`flex flex-col gap-3 rounded-lg border px-5 py-4 text-xs sm:flex-row sm:items-center sm:justify-between ${
          isFallbackActive
            ? 'border-amber-300/80 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/25 text-amber-950 dark:text-amber-200'
            : 'border-emerald-300/80 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-200'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {isFallbackActive ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          )}
          <div>
            <p className="font-semibold">
              {isFallbackActive
                ? 'Fallback Mode Active — Built-In Fixtures Displayed'
                : 'Live API-Football v3 Connected'}
            </p>
            <p className="mt-0.5 opacity-90">{liveFeedMeta.notice}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums shrink-0">
          <span>Cache TTL: 10m</span>
          <span>·</span>
          <span>
            {liveFeedMeta.rateLimitRemaining !== null
              ? `Quota Left: ${liveFeedMeta.rateLimitRemaining}/100`
              : `Calls Today: ${liveFeedMeta.requestsUsedToday}`}
          </span>
        </div>
      </div>

      {/* API-Football v3 Direct Integration Panel */}
      <section className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              API-Football v3 Connection (`v3.football.api-sports.io`)
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Requests are proxied securely from the server using header <code className="font-mono">x-apisports-key</code> and cached for 10 minutes across both server memory and browser LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleForceFetch}
            disabled={liveFeedLoading}
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-950 dark:bg-white px-3.5 py-2 text-xs font-semibold text-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${liveFeedLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Force Live Fetch ({lastSyncedAt})</span>
          </button>
        </div>

        {/* Key Entry Form */}
        <form onSubmit={handleSaveApiKey} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label
              htmlFor="apifootball-key"
              className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <KeyRound className="h-3.5 w-3.5 text-red-700 dark:text-red-400" aria-hidden="true" />
              <span>API-Football v3 Key (`x-apisports-key`)</span>
            </label>
            <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
              {sportsApiConfigured
                ? `Active (${sportsApiSource === 'env' ? 'Server Env' : 'Admin Session'}): ${sportsApiPreview}`
                : 'Not configured'}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="apifootball-key"
              type="password"
              autoComplete="off"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste your API-Football v3 key (stored strictly on server, never in LocalStorage)"
              className="flex-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2 font-mono text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={keyBusy || apiKeyInput.trim().length < 10}
              className="rounded-md bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50 whitespace-nowrap"
            >
              {keyBusy ? 'Connecting...' : 'Save Key & Sync'}
            </button>
            {sportsApiConfigured && sportsApiSource === 'admin' && (
              <button
                type="button"
                onClick={handleClearApiKey}
                disabled={keyBusy}
                className="rounded-md border border-neutral-300 dark:border-neutral-700 px-3.5 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap"
              >
                Clear Key
              </button>
            )}
          </div>

          {keyMessage && (
            <p
              className={`text-xs ${
                keyMessage.type === 'ok'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {keyMessage.text}
            </p>
          )}
        </form>

        {/* Cache Telemetry & Settings Row */}
        <div className="grid grid-cols-1 gap-5 border-t border-neutral-200 dark:border-neutral-800 pt-5 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Auto-Refresh Polling Interval
            </label>
            <select
              value={settings.liveFeed.refreshIntervalSeconds}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  liveFeed: {
                    ...settings.liveFeed,
                    refreshIntervalSeconds: Number(e.target.value),
                  },
                })
              }
              className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
            >
              <option value={600}>Every 10 minutes (Free-Tier Optimal)</option>
              <option value={60}>Every 60 seconds (Served from 10m Cache)</option>
              <option value={30}>Every 30 seconds (Served from 10m Cache)</option>
              <option value={0}>Manual refresh only</option>
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Last API Fetch / Cache Timestamp
            </p>
            <p className="mt-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
              {formatIsoTime(liveFeedMeta.cachedAt)}{' '}
              {liveFeedMeta.fromCache ? '(Cached)' : '(Fresh)'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Next Allowed API Call (10-Min Guard)
            </p>
            <p className="mt-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
              {formatIsoTime(liveFeedMeta.cacheExpiresAt)}
            </p>
          </div>
        </div>

        {/* Enabled Leagues */}
        <div>
          <p className="mb-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Active Competitions on Public Scoreboard
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_LEAGUES.map((league) => {
              const active = settings.liveFeed.enabledLeagues.includes(league);
              return (
                <button
                  key={league}
                  type="button"
                  onClick={() => handleToggleLeague(league)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-red-700 text-white'
                      : 'border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {league}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Add Custom Fixture */}
      <section className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6">
        <h2 className="mb-4 text-sm font-semibold text-neutral-950 dark:text-white">
          Add Featured Fixture Manually
        </h2>
        <form onSubmit={handleAddMatch} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            required
            value={newHome}
            onChange={(e) => setNewHome(e.target.value)}
            placeholder="Home Team"
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
          />
          <input
            type="text"
            required
            value={newAway}
            onChange={(e) => setNewAway(e.target.value)}
            placeholder="Away Team"
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
          />
          <select
            value={newLeague}
            onChange={(e) => setNewLeague(e.target.value as LeagueName)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
          >
            {ALL_LEAGUES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            value={newDay}
            onChange={(e) => setNewDay(e.target.value as DayBucket)}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
          >
            <option value="yesterday">Yesterday</option>
            <option value="today">Today</option>
            <option value="tomorrow">Tomorrow</option>
          </select>
          <input
            type="text"
            value={newKickoff}
            onChange={(e) => setNewKickoff(e.target.value)}
            placeholder="Kickoff (e.g. 20:00)"
            className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs text-neutral-950 dark:text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Match</span>
          </button>
        </form>
      </section>

      {/* Live Match Override & Pinning Table */}
      <section className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] overflow-x-auto">
        <div className="border-b border-neutral-200 dark:border-neutral-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Pin &amp; Manually Update Match Scores
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E1420] text-neutral-500 dark:text-neutral-400">
            <tr>
              <th className="px-4 py-2.5 font-medium">Pin</th>
              <th className="px-4 py-2.5 font-medium">Fixture</th>
              <th className="px-4 py-2.5 font-medium">League / Day</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Score</th>
              <th className="px-4 py-2.5 text-right font-medium">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {matches.map((match) => (
              <tr key={match.id}>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => upsertMatch({ ...match, pinned: !match.pinned })}
                    aria-label={match.pinned ? 'Unpin match' : 'Pin match'}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded border transition-colors ${
                      match.pinned
                        ? 'border-red-700 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                </td>
                <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <TeamLogo src={match.homeLogo} alt={match.homeTeam} fallbackCode={match.homeShort} size="xs" />
                    <span>{match.homeTeam}</span>
                    <span className="text-neutral-400">vs</span>
                    <TeamLogo src={match.awayLogo} alt={match.awayTeam} fallbackCode={match.awayShort} size="xs" />
                    <span>{match.awayTeam}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                  {match.leagueDisplayName || match.league} · <span className="capitalize">{match.dayBucket}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={match.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as MatchStatus;
                      upsertMatch({
                        ...match,
                        status: nextStatus,
                        statusShort: nextStatus === 'Scheduled' ? 'NS' : nextStatus,
                        minute: nextStatus === 'LIVE' ? match.minute || 1 : match.minute,
                      });
                    }}
                    className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-2 py-1 text-xs text-neutral-950 dark:text-white"
                  >
                    <option value="Scheduled">NS (Scheduled)</option>
                    <option value="LIVE">LIVE</option>
                    <option value="HT">HT</option>
                    <option value="FT">FT</option>
                  </select>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      aria-label={`${match.homeTeam} score`}
                      value={match.homeScore}
                      onChange={(e) =>
                        upsertMatch({ ...match, homeScore: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-12 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-2 py-1 text-center text-xs text-neutral-950 dark:text-white"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      aria-label={`${match.awayTeam} score`}
                      value={match.awayScore}
                      onChange={(e) =>
                        upsertMatch({ ...match, awayScore: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-12 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-2 py-1 text-center text-xs text-neutral-950 dark:text-white"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteMatch(match.id)}
                    aria-label="Delete fixture"
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-neutral-300 dark:border-neutral-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
