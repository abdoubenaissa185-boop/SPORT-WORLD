import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import {
  advanceLiveMatches,
  clearClientFixturesCache,
  fetchDailyFixturesFromApi,
} from '../services/liveScoreService';
import {
  AnalyticsSnapshot,
  Article,
  AuthorProfile,
  DayBucket,
  LiveFeedMeta,
  Match,
  SiteSettings,
} from '../types/sports';

import {
  getLanguageConfig,
  isSupportedLang,
  LanguageConfig,
  SupportedLangCode,
} from '../data/i18nConfig';

type ThemeMode = 'light' | 'dark';

interface SportWorldContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: SupportedLangCode;
  langConfig: LanguageConfig;
  setLanguage: (code: SupportedLangCode) => void;
  articles: Article[];
  publishedArticles: Article[];
  authors: AuthorProfile[];
  matches: Match[];
  lastSyncedAt: string;
  recentlyChangedMatchIds: string[];
  liveFeedMeta: LiveFeedMeta;
  liveFeedLoading: boolean;
  settings: SiteSettings;
  analytics: AnalyticsSnapshot;
  saveArticle: (article: Article) => void;
  deleteArticle: (id: string) => void;
  recordArticleRead: (slug: string) => void;
  upsertMatch: (match: Match) => void;
  deleteMatch: (id: string) => void;
  triggerLiveSync: () => void;
  syncDayFromApi: (
    dayBucket: DayBucket,
    options?: { force?: boolean; adminToken?: string }
  ) => Promise<LiveFeedMeta>;
  invalidateLiveCache: () => void;
  updateSettings: (settings: SiteSettings) => void;
  getAuthor: (id: string) => AuthorProfile;
  resetDemoData: () => void;
}

const SportWorldContext = createContext<SportWorldContextValue | null>(null);

const THEME_STORAGE_KEY = 'sport_world_theme';
const LANG_STORAGE_KEY = 'sport_world_lang';

const INITIAL_FEED_META: LiveFeedMeta = {
  source: 'fallback',
  reason: 'no_key',
  notice: 'Using built-in live fixtures. Add an API-Football v3 key in Live Score Manager to stream real fixtures.',
  fromCache: false,
  cachedAt: null,
  cacheExpiresAt: null,
  rateLimitRemaining: null,
  requestsUsedToday: 0,
};

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Fallback to light
  }
  return 'light';
}

function getInitialLanguage(): SupportedLangCode {
  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang');
    if (isSupportedLang(queryLang)) return queryLang;

    const firstSegment = window.location.pathname.split('/').filter(Boolean)[0];
    if (isSupportedLang(firstSegment)) return firstSegment;

    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLang(saved)) return saved;
  } catch {
    // Default to English
  }
  return 'en';
}

export const SportWorldProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<SupportedLangCode>(getInitialLanguage);
  const langConfig = getLanguageConfig(lang);
  const [articles, setArticles] = useState<Article[]>(() => dataService.getArticles());
  const [matches, setMatches] = useState<Match[]>(() => dataService.getMatches());
  const [settings, setSettings] = useState<SiteSettings>(() => dataService.getSettings());
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot>(() => dataService.getAnalytics());
  const [liveFeedMeta, setLiveFeedMeta] = useState<LiveFeedMeta>(INITIAL_FEED_META);
  const [liveFeedLoading, setLiveFeedLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [recentlyChangedMatchIds, setRecentlyChangedMatchIds] = useState<string[]>([]);

  const authors = dataService.getAuthors();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = langConfig.code;
    root.dir = langConfig.dir;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, langConfig.code);
    } catch {
      // Ignore storage errors
    }
  }, [langConfig]);

  const setLanguage = useCallback((code: SupportedLangCode) => {
    setLang(code);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const syncDayFromApi = useCallback(
    async (
      dayBucket: DayBucket,
      options?: { force?: boolean; adminToken?: string }
    ): Promise<LiveFeedMeta> => {
      setLiveFeedLoading(true);
      try {
        const result = await fetchDailyFixturesFromApi(dayBucket, options);
        setLiveFeedMeta(result.meta);
        setLastSyncedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );

        if (result.meta.source === 'api-football' && result.matches.length > 0) {
          setMatches((prev) => {
            // Replace non-custom matches for this dayBucket with live API-Football data
            const preserved = prev.filter(
              (m) => m.dayBucket !== dayBucket || m.id.startsWith('m-custom-')
            );
            const merged = [...result.matches, ...preserved];
            dataService.saveMatches(merged);
            return merged;
          });
        } else if (result.meta.source === 'fallback') {
          // Ensure built-in fallback fixtures exist for this dayBucket
          setMatches((prev) => {
            const hasFallbackForDay = prev.some(
              (m) => m.dayBucket === dayBucket && !m.id.startsWith('apifb-')
            );
            if (hasFallbackForDay) {
              return prev.filter((m) => m.dayBucket !== dayBucket || !m.id.startsWith('apifb-'));
            }
            const seedFallback = dataService.getMatches();
            return seedFallback;
          });
        }

        return result.meta;
      } finally {
        setLiveFeedLoading(false);
      }
    },
    []
  );

  // Initial sync for Today's fixtures (served from 10-min cache when fresh)
  useEffect(() => {
    syncDayFromApi('today').catch(() => {});
  }, [syncDayFromApi]);

  const invalidateLiveCache = useCallback(() => {
    clearClientFixturesCache();
  }, []);

  const triggerLiveSync = useCallback(() => {
    if (liveFeedMeta.source === 'api-football') {
      // Respect 10-minute cache automatically so free-tier quota is never exceeded
      syncDayFromApi('today').catch(() => {});
      return;
    }

    setMatches((prev) => {
      const result = advanceLiveMatches(prev);
      dataService.saveMatches(result.matches);
      setLastSyncedAt(result.syncedAt);
      if (result.changedMatchIds.length > 0) {
        setRecentlyChangedMatchIds(result.changedMatchIds);
        window.setTimeout(() => setRecentlyChangedMatchIds([]), 4500);
      }
      return result.matches;
    });
  }, [liveFeedMeta.source, syncDayFromApi]);

  // Auto-refresh interval (for mock ticks or 10-minute-cached API-Football refresh)
  useEffect(() => {
    const intervalSec = settings.liveFeed.refreshIntervalSeconds;
    if (!intervalSec || intervalSec <= 0) return;

    const timer = window.setInterval(() => {
      triggerLiveSync();
    }, intervalSec * 1000);

    return () => window.clearInterval(timer);
  }, [settings.liveFeed.refreshIntervalSeconds, triggerLiveSync]);

  const saveArticle = useCallback((article: Article) => {
    const updated = dataService.saveArticle(article);
    setArticles(updated);
  }, []);

  const deleteArticle = useCallback((id: string) => {
    const updated = dataService.deleteArticle(id);
    setArticles(updated);
  }, []);

  const recordArticleRead = useCallback((slug: string) => {
    dataService.incrementArticleViews(slug);
    setArticles(dataService.getArticles());
    setAnalytics(dataService.getAnalytics());
  }, []);

  const upsertMatch = useCallback((match: Match) => {
    const updated = dataService.upsertMatch(match);
    setMatches(updated);
    setLastSyncedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
  }, []);

  const deleteMatch = useCallback((id: string) => {
    const updated = dataService.deleteMatch(id);
    setMatches(updated);
  }, []);

  const updateSettings = useCallback((nextSettings: SiteSettings) => {
    const saved = dataService.saveSettings(nextSettings);
    setSettings(saved);
  }, []);

  const getAuthor = useCallback(
    (id: string): AuthorProfile => {
      return authors.find((a) => a.id === id) || authors[0];
    },
    [authors]
  );

  const resetDemoData = useCallback(() => {
    clearClientFixturesCache();
    dataService.resetToSeed();
    setArticles(dataService.getArticles());
    setMatches(dataService.getMatches());
    setSettings(dataService.getSettings());
    setAnalytics(dataService.getAnalytics());
  }, []);

  const publishedArticles = articles
    .filter((a) => a.status === 'published')
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return (
    <SportWorldContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        langConfig,
        setLanguage,
        articles,
        publishedArticles,
        authors,
        matches,
        lastSyncedAt,
        recentlyChangedMatchIds,
        liveFeedMeta,
        liveFeedLoading,
        settings,
        analytics,
        saveArticle,
        deleteArticle,
        recordArticleRead,
        upsertMatch,
        deleteMatch,
        triggerLiveSync,
        syncDayFromApi,
        invalidateLiveCache,
        updateSettings,
        getAuthor,
        resetDemoData,
      }}
    >
      {children}
    </SportWorldContext.Provider>
  );
};

export function useSportWorld(): SportWorldContextValue {
  const ctx = useContext(SportWorldContext);
  if (!ctx) {
    throw new Error('useSportWorld must be used within a SportWorldProvider');
  }
  return ctx;
}
