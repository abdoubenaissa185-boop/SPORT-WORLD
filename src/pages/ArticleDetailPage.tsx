import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Copy, Share2 } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard, formatShortDate } from '../components/ArticleCard';
import { LiveScoreBoard } from '../components/LiveScoreBoard';
import { MediaFrame } from '../components/MediaFrame';
import { MarkdownArticleBody } from '../utils/markdown';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { publishedArticles, articles, getAuthor, recordArticleRead } = useSportWorld();
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const countedSlugRef = useRef<string | null>(null);

  const article = useMemo(
    () => articles.find((a) => a.slug === slug),
    [articles, slug]
  );

  const author = article ? getAuthor(article.authorId) : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (article && countedSlugRef.current !== article.slug) {
      countedSlugRef.current = article.slug;
      recordArticleRead(article.slug);
    }
  }, [article, recordArticleRead]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const jsonLd = useMemo(() => {
    if (!article || !author) return undefined;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.metaDescription,
      image: article.featuredImage.startsWith('http')
        ? article.featuredImage
        : `${origin}${article.featuredImage}`,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      articleSection: article.category,
      keywords: article.tags.join(', '),
      author: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.role,
      },
      publisher: {
        '@type': 'Organization',
        name: 'SPORT WORLD',
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${origin}/news/${article.slug}`,
      },
    };
  }, [article, author]);

  usePageMeta({
    title: article ? `${article.title} | SPORT WORLD` : 'Article Not Found | SPORT WORLD',
    description: article
      ? article.metaDescription
      : 'Read the latest international sports journalism on SPORT WORLD.',
    ogType: article ? 'article' : 'website',
    ogImage: article?.featuredImage,
    jsonLd,
  });

  if (!article || !author) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-neutral-950 dark:text-white">
          Article Not Found
        </h1>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
          The story you requested may have been moved or is still in draft review.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-md bg-neutral-950 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-neutral-950"
        >
          Return to Front Page
        </Link>
      </main>
    );
  }

  const relatedArticles = publishedArticles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => {
      const aSame = a.category === article.category ? 1 : 0;
      const bSame = b.category === article.category ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, 3);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored cleanly
    }
  };

  return (
    <>
      {/* Subtle Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-16 z-30 h-0.5 w-full bg-neutral-200/50 dark:bg-neutral-800/50"
      >
        <div
          className="h-full bg-red-700 dark:bg-red-500 transition-[width] duration-100"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
        <AdSlot variant="header-banner" className="mb-8" />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {/* Breadcrumb & Category Kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <Link to="/" className="hover:text-neutral-950 dark:hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-red-700 dark:text-red-400">
                {article.category}
              </span>
              {article.status === 'draft' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700 dark:text-amber-400">
                    Draft Preview
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12] tracking-tight text-neutral-950 dark:text-white">
              {article.title}
            </h1>

            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
              {article.excerpt}
            </p>

            {/* Byline, Timestamps & Social Share */}
            <div className="mt-6 flex flex-col gap-4 border-y border-neutral-200 dark:border-neutral-800 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-neutral-600 dark:text-neutral-400">
                <p className="font-semibold text-neutral-950 dark:text-white">
                  By {author.name}{' '}
                  <span className="font-normal text-neutral-500 dark:text-neutral-400">
                    · {author.role}
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span>
                    Published{' '}
                    <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated{' '}
                    <time dateTime={article.updatedAt}>{formatShortDate(article.updatedAt)}</time>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTimeMinutes} min read</span>
                </div>
              </div>

              <div className="flex items-center gap-2" aria-label="Share this article">
                <span className="mr-1 inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Share</span>
                </span>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-neutral-200 dark:border-neutral-700 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  X
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-neutral-200 dark:border-neutral-700 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-neutral-200 dark:border-neutral-700 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  LinkedIn
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 rounded-md border border-neutral-200 dark:border-neutral-700 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Lead Photo Figure */}
            <figure className="my-7">
              <MediaFrame
                src={article.featuredImage}
                alt={article.title}
                categoryLabel={article.category}
                aspectClass="aspect-[16/9]"
                priority
              />
              {article.imageCaption && (
                <figcaption className="mt-2.5 font-serif text-xs italic text-neutral-500 dark:text-neutral-400">
                  {article.imageCaption} — SPORT WORLD Photo Desk
                </figcaption>
              )}
            </figure>

            {/* Long-Form Editorial Body (65-75ch optimal measure) */}
            <div className="max-w-[68ch]">
              <MarkdownArticleBody
                content={article.content}
                inArticleSlot={<AdSlot variant="in-article" />}
              />
            </div>

            {/* Topics / Tags as clean unboxed typographic links */}
            {article.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-5 text-xs">
                <span className="font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Topics:
                </span>
                {article.tags.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-neutral-400">
                        ·
                      </span>
                    )}
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Author Bio Box */}
            <section
              aria-label="About the author"
              className="mt-10 flex flex-col gap-4 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6 sm:flex-row sm:items-start"
            >
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-900 dark:bg-neutral-800 font-serif text-base font-bold text-white"
              >
                {author.initials}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
                  {author.desk}
                </p>
                <h2 className="mt-0.5 font-serif text-lg font-semibold text-neutral-950 dark:text-white">
                  {author.name}
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{author.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {author.bio}
                </p>
              </div>
            </section>
          </article>

          {/* Right Reading Rail */}
          <aside className="lg:col-span-4 space-y-8">
            <LiveScoreBoard compact />
            <AdSlot variant="sidebar" />
          </aside>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mt-14 border-t border-neutral-200 dark:border-neutral-800 pt-10"
          >
            <h2
              id="related-heading"
              className="mb-6 font-serif text-2xl font-bold text-neutral-950 dark:text-white"
            >
              Related Stories
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {relatedArticles.map((rel) => (
                <ArticleCard key={rel.id} article={rel} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
};
