import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CATEGORY_DEFINITIONS } from '../data/seedData';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard } from '../components/ArticleCard';
import { LiveScoreBoard } from '../components/LiveScoreBoard';

export const CategoryPage: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const { slug } = useParams<{ slug: string }>();
  const activeSlug = forcedSlug || slug || 'all-news';
  const { publishedArticles } = useSportWorld();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  const categoryMeta =
    CATEGORY_DEFINITIONS.find((c) => c.slug === activeSlug) ||
    CATEGORY_DEFINITIONS[CATEGORY_DEFINITIONS.length - 1];

  usePageMeta({
    title: `${categoryMeta.label} News & Analysis | SPORT WORLD`,
    description: categoryMeta.description,
    ogType: 'website',
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedArticles
      .filter((a) => categoryMeta.categories.includes(a.category))
      .filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.views - a.views;
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });
  }, [publishedArticles, categoryMeta, searchQuery, sortBy]);

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <AdSlot variant="header-banner" className="mb-8" />

      <div className="mb-8 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <Link to="/" className="hover:text-neutral-950 dark:hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-neutral-900 dark:text-neutral-100">{categoryMeta.label}</span>
        </div>

        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
              {categoryMeta.label}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {categoryMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories or tags..."
                aria-label="Search stories"
                className="h-10 w-56 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111827] pl-9 pr-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:border-red-700 focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-md bg-neutral-200/70 dark:bg-[#131A26] p-1">
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  sortBy === 'latest'
                    ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                className={`rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  sortBy === 'popular'
                    ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                Most Read
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-10 text-center">
              <p className="font-serif text-lg font-semibold text-neutral-950 dark:text-white">
                No matching stories found
              </p>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Try clearing your search filter or browse all sports news.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 rounded-md bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {filtered.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-8">
          <LiveScoreBoard compact />
          <AdSlot variant="sidebar" />
        </aside>
      </div>
    </main>
  );
};
