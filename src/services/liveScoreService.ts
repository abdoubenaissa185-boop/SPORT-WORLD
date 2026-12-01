import { DayBucket, LiveFeedMeta, Match } from '../types/sports';

/**
 * Live Sports Feed Client + 10-Minute LocalStorage Cache
 * Connects to /api/live-scores (which proxies https://v3.football.api-sports.io/fixtures
 * with the server-stored x-apisports-key) and caches per dayBucket for 10 minutes
 * so the 100 req/day free tier limit is strictly respected.
 */
export interface LiveFeedTickResult {
  matches: Match[];
  changedMatchIds: string[];
  syncedAt: string;
}

export interface ApiFixturesFetchResult {
  matches: Match[];
  meta: LiveFeedMeta;
}

const CLIENT_CACHE_KEY = 'sport_world_apifootball_cache_v1';
const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface ClientCacheEntry {
  dayBucket: DayBucket;
  matches: Match[];
  meta: LiveFeedMeta;
  savedAt: number;
}

function readClientCache(): Record<string, ClientCacheEntry> {
  try {
    const raw = window.localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ClientCacheEntry>;
  } catch {
    return {};
  }
}

function writeClientCache(cache: Record<string, ClientCacheEntry>): void {
  try {
    window.localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearClientFixturesCache(): void {
  try {
    window.localStorage.removeItem(CLIENT_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchDailyFixturesFromApi(
  dayBucket: DayBucket,
  options?: { force?: boolean; adminToken?: string }
): Promise<ApiFixturesFetchResult> {
  const force = Boolean(options?.force);

  if (!force) {
    const cache = readClientCache();
    const cached = cache[dayBucket];
    if (cached && Date.now() - cached.savedAt < CLIENT_CACHE_TTL_MS) {
      return {
        matches: cached.matches,
        meta: {
          ...cached.meta,
          fromCache: true,
        },
      };
    }
  }

  try {
    const query = new URLSearchParams({ day: dayBucket });
    if (force && options?.adminToken) {
      query.set('force', '1');
    }

    const headers: Record<string, string> = {};
    if (options?.adminToken) {
      headers.Authorization = `Bearer ${options.adminToken}`;
    }

    const res = await fetch(`/api/live-scores?${query.toString()}`, { headers });
    const data = await res.json();

    const meta: LiveFeedMeta = {
      source: data.source === 'api-football' ? 'api-football' : 'fallback',
      reason: data.reason || 'api_error',
      notice:
        typeof data.notice === 'string'
          ? data.notice
          : 'Using fallback fixtures.',
      fromCache: Boolean(data.fromCache),
      cachedAt: data.cachedAt || new Date().toISOString(),
      cacheExpiresAt:
        data.cacheExpiresAt || new Date(Date.now() + CLIENT_CACHE_TTL_MS).toISOString(),
      rateLimitRemaining:
        typeof data.rateLimitRemaining === 'number' ? data.rateLimitRemaining : null,
      requestsUsedToday:
        typeof data.requestsUsedToday === 'number' ? data.requestsUsedToday : 0,
    };

    const matches: Match[] = Array.isArray(data.matches) ? data.matches : [];

    // Persist in 10-minute LocalStorage cache
    const cache = readClientCache();
    cache[dayBucket] = {
      dayBucket,
      matches,
      meta,
      savedAt: Date.now(),
    };
    writeClientCache(cache);

    return { matches, meta };
  } catch {
    return {
      matches: [],
      meta: {
        source: 'fallback',
        reason: 'api_error',
        notice: 'Unable to reach live scores service. Displaying built-in fixtures.',
        fromCache: false,
        cachedAt: null,
        cacheExpiresAt: null,
        rateLimitRemaining: null,
        requestsUsedToday: 0,
      },
    };
  }
}

const SIMULATED_SCORERS: Record<string, string[]> = {
  ARS: ['M. Ødegaard', 'K. Havertz', 'G. Martinelli'],
  LIV: ['L. Díaz', 'D. Jota', 'A. Mac Allister'],
  RMA: ['V. Júnior', 'K. Mbappé', 'F. Valverde'],
  ATH: ['I. Williams', 'O. Sancet', 'G. Guruzeta'],
  INT: ['M. Thuram', 'N. Barella', 'H. Çalhanoğlu'],
  NAP: ['R. Lukaku', 'K. Kvaratskhelia', 'S. McTominay'],
  ESP: ['N. Williams', 'D. Olmo', 'Á. Morata'],
  FRA: ['K. Mbappé', 'A. Griezmann', 'M. Thuram'],
};

export function advanceLiveMatches(currentMatches: Match[]): LiveFeedTickResult {
  const changedMatchIds: string[] = [];

  const nextMatches = currentMatches.map((match) => {
    if (match.status === 'HT') {
      changedMatchIds.push(match.id);
      return {
        ...match,
        status: 'LIVE' as const,
        statusShort: '2H',
        minute: 46,
      };
    }

    if (match.status !== 'LIVE') {
      return match;
    }

    const currentMinute = match.minute ?? 1;
    const nextMinute = currentMinute + 1;

    if (nextMinute >= 90) {
      changedMatchIds.push(match.id);
      return {
        ...match,
        status: 'FT' as const,
        statusShort: 'FT',
        minute: 90,
      };
    }

    const roll = Math.random();
    if (roll < 0.06) {
      const scoringSide: 'home' | 'away' = Math.random() < 0.54 ? 'home' : 'away';
      const shortCode = scoringSide === 'home' ? match.homeShort : match.awayShort;
      const pool = SIMULATED_SCORERS[shortCode] || [`${shortCode} Forward`];
      const player = pool[Math.floor(Math.random() * pool.length)];

      changedMatchIds.push(match.id);
      return {
        ...match,
        minute: nextMinute,
        homeScore: scoringSide === 'home' ? match.homeScore + 1 : match.homeScore,
        awayScore: scoringSide === 'away' ? match.awayScore + 1 : match.awayScore,
        shotsOnTargetHome:
          scoringSide === 'home' ? (match.shotsOnTargetHome ?? 3) + 1 : match.shotsOnTargetHome,
        shotsOnTargetAway:
          scoringSide === 'away' ? (match.shotsOnTargetAway ?? 2) + 1 : match.shotsOnTargetAway,
        events: [
          ...match.events,
          {
            minute: nextMinute,
            team: scoringSide,
            player,
            type: 'goal' as const,
          },
        ],
      };
    }

    return {
      ...match,
      minute: nextMinute,
    };
  });

  return {
    matches: nextMatches,
    changedMatchIds,
    syncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}
