import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard, formatShortDate } from '../components/ArticleCard';
import { DailyMatchesSection } from '../components/DailyMatchesSection';
import { MediaFrame } from '../components/MediaFrame';

export const HomePage: React.FC = () => {
  const { publishedArticles, matches, getAuthor, langConfig } = useSportWorld();

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'SPORT WORLD',
          url: origin || 'https://sportworld.media',
          inLanguage: ['en', 'ar', 'es', 'fr', 'pt', 'de', 'it', 'tr', 'zh', 'ja', 'hi', 'ru', 'id', 'ko'],
          description: langConfig.seoDescription,
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${origin}/search?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'NewsMediaOrganization',
          name: 'SPORT WORLD',
          url: origin || 'https://sportworld.media',
          logo: `${origin}/src/assets/images/el_clasico_yamal_mbappe_faceoff_1796163641339.jpg`,
          knowsAbout: [
            'Football', 'Soccer', 'Basketball', 'Tennis', 'Formula 1', 'Cricket',
            'American Football', 'NFL', 'Rugby', 'Boxing', 'MMA', 'UFC', 'Olympics',
            'Athletics', 'Volleyball', 'Handball', 'Baseball', 'Ice Hockey', 'Golf', 'Cycling', 'Esports',
          ],
        },
        ...matches.slice(0, 6).map((m) => ({
          '@type': 'SportsEvent',
          name: `${m.homeTeam} vs ${m.awayTeam}`,
          startDate: m.isoDate,
          eventStatus:
            m.status === 'FT'
              ? 'https://schema.org/EventCompleted'
              : 'https://schema.org/EventScheduled',
          location: { '@type': 'Place', name: m.venue },
          competitor: [
            { '@type': 'SportsTeam', name: m.homeTeam },
            { '@type': 'SportsTeam', name: m.awayTeam },
          ],
          organizer: { '@type': 'SportsOrganization', name: m.leagueDisplayName || m.league },
        })),
      ],
    };
  }, [matches, langConfig]);

  usePageMeta({
    title: langConfig.seoTitle,
    description: langConfig.seoDescription,
    ogType: 'website',
    ogImage: '/src/assets/images/el_clasico_yamal_mbappe_faceoff_1796163641339.jpg',
    jsonLd,
  });

  const heroArticle =
    publishedArticles.find((a) => a.featured) || publishedArticles[0];
  const heroAuthor = heroArticle ? getAuthor(heroArticle.authorId) : null;

  const remaining = publishedArticles.filter((a) => a.id !== heroArticle?.id);
  const topWire = remaining.slice(0, 4);

  const nflAndRugbyArticles = remaining
    .filter((a) => a.category === 'American Football' || a.category === 'Rugby')
    .slice(0, 3);

  const leadNflRugby = nflAndRugbyArticles[0];
  const secondaryNflRugby = nflAndRugbyArticles.slice(1, 3);

  const footballArticles = remaining
    .filter(
      (a) =>
        a.category === 'Premier League' ||
        a.category === 'La Liga' ||
        a.category === 'Champions League' ||
        a.category === 'Football'
    )
    .slice(0, 4);

  const mostReadArticles = useMemo(
    () => [...publishedArticles].sort((a, b) => b.views - a.views).slice(0, 5),
    [publishedArticles]
  );

  return (
    <main className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 lg:px-8">
      {/* TIER 1: Above-the-Fold El Clásico Face-Off Hero + Daily Matches & Live Scores */}
      <section
        aria-label="Featured story and daily live scores"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch"
      >
        {heroArticle && (
          <article className="group relative lg:col-span-7 overflow-hidden rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-950 min-h-[440px] sm:min-h-[500px] lg:min-h-[560px] flex flex-col justify-end">
            <Link
              to={`/news/${heroArticle.slug}`}
              aria-label={heroArticle.title}
              className="absolute inset-0 block"
            >
              <img
                src={heroArticle.featuredImage}
                alt={heroArticle.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent"
              />
            </Link>

            <div className="relative z-10 p-6 sm:p-8 lg:p-9">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="font-semibold uppercase tracking-wider text-red-400">
                  {heroArticle.category}
                </span>
                <span aria-hidden="true" className="text-neutral-400">
                  ·
                </span>
                <time dateTime={heroArticle.publishedAt}>
                  {formatShortDate(heroArticle.publishedAt)}
                </time>
                <span aria-hidden="true" className="text-neutral-400">
                  ·
                </span>
                <span>{heroArticle.readingTimeMinutes} min read</span>
              </div>

              <h1 className="mt-2.5 max-w-2xl font-serif text-2xl sm:text-3xl lg:text-[38px] font-bold leading-[1.12] tracking-tight text-white">
                <Link
                  to={`/news/${heroArticle.slug}`}
                  className="hover:text-neutral-200 transition-colors"
                >
                  {heroArticle.title}
                </Link>
              </h1>

              <p className="mt-2.5 max-w-xl text-sm sm:text-[15px] leading-relaxed text-neutral-200/90 line-clamp-2">
                {heroArticle.excerpt}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs text-neutral-300">
                {heroAuthor && (
                  <span>
                    By <strong className="font-semibold text-white">{heroAuthor.name}</strong> ·{' '}
                    {heroAuthor.desk}
                  </span>
                )}
                <Link
                  to={`/news/${heroArticle.slug}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-red-400 transition-colors whitespace-nowrap"
                >
                  <span>Read Full Feature</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        )}

        <div className="lg:col-span-5">
          <DailyMatchesSection variant="hero" />
        </div>
      </section>

      {/* Top Stories Editorial Strip */}
      {topWire.length > 0 && (
        <section
          aria-labelledby="top-stories-heading"
          className="mt-8 rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6"
        >
          <div className="mb-5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <h2
              id="top-stories-heading"
              className="text-xs font-bold tracking-wider uppercase text-neutral-950 dark:text-white"
            >
              Top Stories
            </h2>
            <Link
              to="/news"
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline whitespace-nowrap"
            >
              <span>All News</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topWire.map((article, idx) => {
              const author = getAuthor(article.authorId);
              return (
                <article
                  key={article.id}
                  className="group flex items-start gap-3.5 sm:border-r sm:border-neutral-200/70 sm:dark:border-neutral-800/70 sm:pr-5 last:border-r-0 last:pr-0"
                >
                  <span className="font-mono text-sm font-semibold tabular-nums text-neutral-300 dark:text-neutral-600 pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="font-semibold text-red-700 dark:text-red-400">
                        {article.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTimeMinutes} min read</span>
                    </div>
                    <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
                      <Link to={`/news/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                      By {author.name}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Non-Intrusive Header Leaderboard AdSense Slot */}
      <AdSlot variant="header-banner" className="my-10" />

      {/* TIER 2: Asymmetric Flagship Spotlight — American Football (NFL) & International Rugby */}
      <section aria-labelledby="nfl-rugby-heading" className="pb-12 border-b border-neutral-200 dark:border-neutral-800">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase text-red-700 dark:text-red-400">
              Flagship Coverage
            </p>
            <h2
              id="nfl-rugby-heading"
              className="mt-1 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white"
            >
              American Football &amp; International Rugby
            </h2>
          </div>
          <div className="flex items-center gap-6 text-xs font-semibold">
            <Link
              to="/category/nfl"
              className="inline-flex items-center gap-1 text-neutral-900 dark:text-neutral-100 hover:text-red-700 dark:hover:text-red-400 transition-colors whitespace-nowrap"
            >
              <span>NFL Desk</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/category/rugby"
              className="inline-flex items-center gap-1 text-neutral-900 dark:text-neutral-100 hover:text-red-700 dark:hover:text-red-400 transition-colors whitespace-nowrap"
            >
              <span>Rugby Desk</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {leadNflRugby && (
            <article className="group lg:col-span-6 flex flex-col overflow-hidden rounded-xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-[#101624] transition-colors hover:border-neutral-300 dark:hover:border-neutral-700">
              <Link to={`/news/${leadNflRugby.slug}`} className="block p-3 pb-0">
                <MediaFrame
                  src={leadNflRugby.featuredImage}
                  alt={leadNflRugby.title}
                  categoryLabel={leadNflRugby.category}
                  aspectClass="aspect-[16/10]"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-semibold text-red-700 dark:text-red-400">
                      {leadNflRugby.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={leadNflRugby.publishedAt}>
                      {formatShortDate(leadNflRugby.publishedAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{leadNflRugby.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="mt-2.5 font-serif text-2xl font-bold leading-snug text-neutral-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-400 transition-colors">
                    <Link to={`/news/${leadNflRugby.slug}`}>{leadNflRugby.title}</Link>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {leadNflRugby.excerpt}
                  </p>
                </div>
                <p className="mt-5 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  By{' '}
                  <span className="text-neutral-800 dark:text-neutral-200">
                    {getAuthor(leadNflRugby.authorId).name}
                  </span>
                </p>
              </div>
            </article>
          )}

          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            {secondaryNflRugby.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        </div>
      </section>

      {/* TIER 3: Global Football Desk + Most Read Sidebar & AdSense Unit */}
      <section aria-labelledby="global-football-heading" className="pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase text-red-700 dark:text-red-400">
                  European &amp; World Football
                </p>
                <h2
                  id="global-football-heading"
                  className="mt-1 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white"
                >
                  Premier League, La Liga &amp; Champions League
                </h2>
              </div>
              <Link
                to="/category/premier-league"
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-red-700 dark:hover:text-red-400 whitespace-nowrap"
              >
                <span>Explore Football</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-5">
              {footballArticles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <section
              aria-label="Most Read Stories"
              className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6"
            >
              <div className="mb-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <h2 className="text-xs font-bold tracking-wider uppercase text-neutral-950 dark:text-white">
                  Most Read
                </h2>
                <Link
                  to="/news"
                  className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
                >
                  Archive
                </Link>
              </div>
              <div>
                {mostReadArticles.map((article, idx) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="numbered"
                    indexNumber={idx + 1}
                  />
                ))}
              </div>
            </section>
            <AdSlot variant="sidebar" />
          </aside>
        </div>
      </section>
    </main>
  );
};
