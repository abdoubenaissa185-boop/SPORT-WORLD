export type ArticleCategory =
  | 'Premier League'
  | 'La Liga'
  | 'Champions League'
  | 'American Football'
  | 'Rugby'
  | 'Football'
  | 'Other Sports';

export type ArticleStatus = 'draft' | 'published';

export interface AuthorProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  desk: string;
  initials: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  metaDescription: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  featuredImage: string;
  imageCaption: string;
  tags: string[];
  status: ArticleStatus;
  authorId: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  views: number;
  featured?: boolean;
}

export type LeagueName =
  | 'Premier League'
  | 'La Liga'
  | 'Serie A'
  | 'Bundesliga'
  | 'Ligue 1'
  | 'Champions League'
  | 'International';

export type MatchStatus = 'LIVE' | 'HT' | 'FT' | 'Scheduled';
export type DayBucket = 'yesterday' | 'today' | 'tomorrow';

export interface MatchEvent {
  minute: number;
  team: 'home' | 'away';
  player: string;
  type: 'goal' | 'yellow' | 'red';
}

export interface Match {
  id: string;
  league: LeagueName;
  leagueDisplayName?: string;
  leagueLogo?: string;
  dayBucket: DayBucket;
  kickoffTime: string;
  isoDate: string;
  homeTeam: string;
  homeShort: string;
  homeLogo?: string;
  awayTeam: string;
  awayShort: string;
  awayLogo?: string;
  homeScore: number;
  awayScore: number;
  status: MatchStatus;
  statusShort?: string;
  minute?: number;
  venue: string;
  referee: string;
  possessionHome?: number;
  shotsOnTargetHome?: number;
  shotsOnTargetAway?: number;
  pinned?: boolean;
  events: MatchEvent[];
}

export interface LiveFeedMeta {
  source: 'api-football' | 'fallback';
  reason?: 'ok' | 'no_key' | 'quota_reached' | 'api_error' | 'empty_schedule';
  notice: string;
  fromCache: boolean;
  cachedAt: string | null;
  cacheExpiresAt: string | null;
  rateLimitRemaining: number | null;
  requestsUsedToday: number;
}

export interface SiteSettings {
  ga4MeasurementId: string;
  adsensePublisherId: string;
  adSlots: {
    headerBanner: boolean;
    inArticle: boolean;
    sidebar: boolean;
  };
  liveFeed: {
    provider: 'built-in' | 'api-football' | 'sportmonks';
    refreshIntervalSeconds: number;
    enabledLeagues: LeagueName[];
  };
}

export interface DailyTrafficPoint {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
}

export interface TrafficSourceMetric {
  source: string;
  visitors: number;
  sharePercent: number;
  avgDuration: string;
}

export interface AnalyticsSnapshot {
  totalPageViews: number;
  uniqueVisitors: number;
  avgReadDuration: string;
  bounceRatePercent: number;
  dailySeries: DailyTrafficPoint[];
  trafficSources: TrafficSourceMetric[];
}

export interface CategoryMeta {
  slug: string;
  label: string;
  categories: ArticleCategory[];
  description: string;
}
