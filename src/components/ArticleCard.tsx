import React from 'react';
import { Link } from 'react-router-dom';
import { Article } from '../types/sports';
import { useSportWorld } from '../context/SportWorldContext';
import { MediaFrame } from './MediaFrame';

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface ArticleCardProps {
  article: Article;
  variant?: 'standard' | 'compact' | 'horizontal' | 'numbered';
  indexNumber?: number;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = 'standard',
  indexNumber,
}) => {
  const { getAuthor } = useSportWorld();
  const author = getAuthor(article.authorId);

  if (variant === 'numbered') {
    const formattedIndex = String(indexNumber ?? 1).padStart(2, '0');
    return (
      <article className="group flex items-start gap-4 border-b border-neutral-200/80 dark:border-neutral-800/80 py-4 first:pt-0 last:border-b-0 last:pb-0">
        <span className="font-mono text-sm font-semibold tabular-nums text-neutral-300 dark:text-neutral-600 pt-0.5 shrink-0">
          {formattedIndex}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
            <span className="font-semibold text-red-700 dark:text-red-400">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>
          <h3 className="mt-1 font-serif text-[17px] font-semibold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
            <Link to={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            By {author.name}
          </p>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group border-b border-neutral-200/80 dark:border-neutral-800/80 py-4 first:pt-0 last:border-b-0">
        <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-semibold text-red-700 dark:text-red-400">{article.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>
        <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
          <Link to={`/news/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {article.excerpt}
        </p>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group grid grid-cols-1 gap-5 rounded-xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-[#101624] p-4 sm:grid-cols-12 sm:items-center transition-colors hover:border-neutral-300 dark:hover:border-neutral-700">
        <Link to={`/news/${article.slug}`} className="sm:col-span-5 block">
          <MediaFrame
            src={article.featuredImage}
            alt={article.title}
            categoryLabel={article.category}
            aspectClass="aspect-[16/10]"
          />
        </Link>
        <div className="sm:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-red-700 dark:text-red-400">{article.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{article.readingTimeMinutes} min read</span>
            </div>
            <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
              <Link to={`/news/${article.slug}`}>{article.title}</Link>
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {article.excerpt}
            </p>
          </div>
          <p className="mt-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            By <span className="text-neutral-800 dark:text-neutral-200">{author.name}</span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-[#101624] transition-colors hover:border-neutral-300 dark:hover:border-neutral-700">
      <Link to={`/news/${article.slug}`} className="block p-3 pb-0">
        <MediaFrame
          src={article.featuredImage}
          alt={article.title}
          categoryLabel={article.category}
          aspectClass="aspect-[4/3]"
        />
      </Link>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-semibold text-red-700 dark:text-red-400">{article.category}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>
          <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
            <Link to={`/news/${article.slug}`}>{article.title}</Link>
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {article.excerpt}
          </p>
        </div>
        <p className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          By <span className="text-neutral-800 dark:text-neutral-200">{author.name}</span>
        </p>
      </div>
    </article>
  );
};
