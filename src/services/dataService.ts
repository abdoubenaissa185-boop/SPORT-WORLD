import {
  DEFAULT_SITE_SETTINGS,
  SEED_ANALYTICS,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_MATCHES,
} from '../data/seedData';
import {
  AnalyticsSnapshot,
  Article,
  AuthorProfile,
  Match,
  SiteSettings,
} from '../types/sports';

/**
 * Clean repository abstraction for SPORT WORLD.
 * Defaults to LocalStorageRepository for immediate persistence;
 * implement ISportWorldRepository with Firebase Firestore or Supabase
 * and swap the exported `dataService` instance without touching UI code.
 */
export interface ISportWorldRepository {
  getArticles(): Article[];
  getArticleBySlug(slug: string): Article | undefined;
  saveArticle(article: Article): Article[];
  deleteArticle(id: string): Article[];
  incrementArticleViews(slug: string): void;

  getAuthors(): AuthorProfile[];
  getAuthorById(id: string): AuthorProfile | undefined;

  getMatches(): Match[];
  saveMatches(matches: Match[]): Match[];
  upsertMatch(match: Match): Match[];
  deleteMatch(id: string): Match[];

  getSettings(): SiteSettings;
  saveSettings(settings: SiteSettings): SiteSettings;

  getAnalytics(): AnalyticsSnapshot;
  recordPageView(): AnalyticsSnapshot;

  resetToSeed(): void;
}

const STORAGE_KEYS = {
  articles: 'sport_world_v3_articles',
  matches: 'sport_world_v1_matches',
  settings: 'sport_world_v1_settings',
  analytics: 'sport_world_v1_analytics',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private browsing errors gracefully
  }
}

class LocalStorageRepository implements ISportWorldRepository {
  getArticles(): Article[] {
    const stored = safeRead<Article[] | null>(STORAGE_KEYS.articles, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWrite(STORAGE_KEYS.articles, SEED_ARTICLES);
      return SEED_ARTICLES;
    }
    return stored;
  }

  getArticleBySlug(slug: string): Article | undefined {
    return this.getArticles().find((a) => a.slug === slug);
  }

  saveArticle(article: Article): Article[] {
    const articles = this.getArticles();
    const existsIndex = articles.findIndex((a) => a.id === article.id);
    const updated =
      existsIndex >= 0
        ? articles.map((a, idx) => (idx === existsIndex ? article : a))
        : [article, ...articles];
    safeWrite(STORAGE_KEYS.articles, updated);
    return updated;
  }

  deleteArticle(id: string): Article[] {
    const updated = this.getArticles().filter((a) => a.id !== id);
    safeWrite(STORAGE_KEYS.articles, updated);
    return updated;
  }

  incrementArticleViews(slug: string): void {
    const articles = this.getArticles();
    const updated = articles.map((a) => (a.slug === slug ? { ...a, views: a.views + 1 } : a));
    safeWrite(STORAGE_KEYS.articles, updated);
    this.recordPageView();
  }

  getAuthors(): AuthorProfile[] {
    return SEED_AUTHORS;
  }

  getAuthorById(id: string): AuthorProfile | undefined {
    return SEED_AUTHORS.find((author) => author.id === id) || SEED_AUTHORS[0];
  }

  getMatches(): Match[] {
    const stored = safeRead<Match[] | null>(STORAGE_KEYS.matches, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWrite(STORAGE_KEYS.matches, SEED_MATCHES);
      return SEED_MATCHES;
    }
    return stored;
  }

  saveMatches(matches: Match[]): Match[] {
    safeWrite(STORAGE_KEYS.matches, matches);
    return matches;
  }

  upsertMatch(match: Match): Match[] {
    const matches = this.getMatches();
    const idx = matches.findIndex((m) => m.id === match.id);
    const updated = idx >= 0 ? matches.map((m, i) => (i === idx ? match : m)) : [match, ...matches];
    safeWrite(STORAGE_KEYS.matches, updated);
    return updated;
  }

  deleteMatch(id: string): Match[] {
    const updated = this.getMatches().filter((m) => m.id !== id);
    safeWrite(STORAGE_KEYS.matches, updated);
    return updated;
  }

  getSettings(): SiteSettings {
    const stored = safeRead<SiteSettings | null>(STORAGE_KEYS.settings, null);
    if (!stored) {
      safeWrite(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS);
      return DEFAULT_SITE_SETTINGS;
    }
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...stored,
      adSlots: { ...DEFAULT_SITE_SETTINGS.adSlots, ...(stored.adSlots || {}) },
      liveFeed: { ...DEFAULT_SITE_SETTINGS.liveFeed, ...(stored.liveFeed || {}) },
    };
  }

  saveSettings(settings: SiteSettings): SiteSettings {
    safeWrite(STORAGE_KEYS.settings, settings);
    return settings;
  }

  getAnalytics(): AnalyticsSnapshot {
    const stored = safeRead<AnalyticsSnapshot | null>(STORAGE_KEYS.analytics, null);
    if (!stored) {
      safeWrite(STORAGE_KEYS.analytics, SEED_ANALYTICS);
      return SEED_ANALYTICS;
    }
    return stored;
  }

  recordPageView(): AnalyticsSnapshot {
    const current = this.getAnalytics();
    const dailySeries = current.dailySeries.map((pt, idx) =>
      idx === current.dailySeries.length - 1
        ? { ...pt, pageViews: pt.pageViews + 1 }
        : pt
    );
    const updated: AnalyticsSnapshot = {
      ...current,
      totalPageViews: current.totalPageViews + 1,
      dailySeries,
    };
    safeWrite(STORAGE_KEYS.analytics, updated);
    return updated;
  }

  resetToSeed(): void {
    safeWrite(STORAGE_KEYS.articles, SEED_ARTICLES);
    safeWrite(STORAGE_KEYS.matches, SEED_MATCHES);
    safeWrite(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS);
    safeWrite(STORAGE_KEYS.analytics, SEED_ANALYTICS);
  }
}

export const dataService: ISportWorldRepository = new LocalStorageRepository();
