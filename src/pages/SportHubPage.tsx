import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, Globe2, Trophy } from 'lucide-react';
import { useSportWorld } from '../context/SportWorldContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { SUPPORTED_LANGUAGES } from '../data/i18nConfig';
import { resolveWorldSport, WORLD_SPORTS_DIRECTORY } from '../data/sportsDirectory';
import { AdSlot } from '../components/AdSlot';
import { ArticleCard } from '../components/ArticleCard';

export const SportHubPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { publishedArticles, langConfig } = useSportWorld();

  const sport = useMemo(() => resolveWorldSport(slug), [slug]);
  const localizedHeading =
    langConfig.code !== 'en' && sport.localizedNames[langConfig.code]
      ? `${sport.localizedNames[langConfig.code]} (${sport.name})`
      : sport.name;

  const relatedArticles = useMemo(() => {
    const terms = [sport.name.toLowerCase(), ...sport.keywords.map((k) => k.toLowerCase())];
    const direct = publishedArticles.filter((a) => {
      const hay = `${a.title} ${a.excerpt} ${a.category} ${a.tags.join(' ')}`.toLowerCase();
      return terms.some((t) => t.length >= 2 && hay.includes(t));
    });
    return (direct.length > 0 ? direct : publishedArticles).slice(0, 6);
  }, [sport, publishedArticles]);

  const otherSports = useMemo(
    () => WORLD_SPORTS_DIRECTORY.filter((s) => s.slug !== sport.slug).slice(0, 10),
    [sport]
  );

  const faqs = useMemo(
    () => [
      {
        q: `What are the major global competitions in ${sport.name}?`,
        a: `Flagship ${sport.name} competitions covered on SPORT WORLD include ${sport.majorCompetitions.join(', ')}.`,
      },
      {
        q: `Which international body governs ${sport.name}?`,
        a: `${sport.name} is governed internationally by ${sport.governingBody}.`,
      },
      {
        q: `Can I follow ${sport.name} news and schedules in multiple languages on SPORT WORLD?`,
        a: `Yes. SPORT WORLD provides global sports indexing and multilingual discovery across 14 major languages including English, Arabic, Spanish, French, Portuguese, German, Italian, Turkish, Chinese, Japanese, Hindi, Russian, Indonesian, and Korean.`,
      },
    ],
    [sport]
  );

  const jsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pageUrl = `${origin}/sport/${sport.slug}`;
    const alternateNames = Object.values(sport.localizedNames).filter(Boolean);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `${sport.name} Global News, Scores & Competitions | SPORT WORLD`,
          description: sport.summary,
          url: pageUrl,
          inLanguage: SUPPORTED_LANGUAGES.map((l) => l.code),
          about: {
            '@type': 'Thing',
            name: sport.name,
            alternateName: alternateNames,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'All Sports', item: `${origin}/sports` },
            { '@type': 'ListItem', position: 3, name: sport.name, item: pageUrl },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    };
  }, [sport, faqs]);

  usePageMeta({
    title: `${localizedHeading} – News, Live Scores & Global Tournaments | SPORT WORLD`,
    description: `${sport.summary} Follow ${sport.majorCompetitions.slice(0, 3).join(', ')} on SPORT WORLD.`,
    ogType: 'website',
    jsonLd,
  });

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <Link to="/" className="hover:text-neutral-950 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/sports" className="hover:text-neutral-950 dark:hover:text-white">
          All Sports
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-neutral-900 dark:text-neutral-100">{sport.name}</span>
      </nav>

      {/* Sport Hub Header */}
      <header className="rounded-xl border border-neutral-800 bg-[#0D131F] p-6 sm:p-8 text-white">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
              <Trophy className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
              <span className="font-semibold uppercase tracking-wider text-red-400">
                {sport.governingBody}
              </span>
            </div>
            <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {localizedHeading}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-300">
              {sport.summary}
            </p>

            {/* Worldwide Multilingual Names for Global Discovery */}
            {Object.keys(sport.localizedNames).length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                <Globe2 className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />
                {Object.entries(sport.localizedNames).map(([code, label]) => (
                  <span key={code} lang={code} dir={code === 'ar' ? 'rtl' : 'ltr'}>
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/live-scores"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-600 transition-colors whitespace-nowrap"
            >
              <span>Live Scores</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {sport.categoryLink && (
              <Link
                to={sport.categoryLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <span>Dedicated Desk</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <AdSlot variant="header-banner" className="my-8" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {/* Major Competitions */}
          <section className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6">
            <h2 className="font-serif text-xl font-bold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
              Major {sport.name} Competitions &amp; Championships
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {sport.majorCompetitions.map((comp) => (
                <li
                  key={comp}
                  className="flex items-center justify-between rounded-lg bg-neutral-50 dark:bg-[#0B0F17] px-4 py-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100"
                >
                  <span>{comp}</span>
                  <Trophy className="h-3.5 w-3.5 text-red-700 dark:text-red-400 shrink-0" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </section>

          {/* Sport FAQ */}
          <section className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6">
            <h2 className="font-serif text-xl font-bold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-3">
              {sport.name} Quick Facts &amp; FAQ
            </h2>
            <dl className="mt-4 divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
              {faqs.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-sm font-semibold text-neutral-950 dark:text-white">{item.q}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Latest Dispatches */}
          <section>
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h2 className="font-serif text-2xl font-bold text-neutral-950 dark:text-white">
                Latest Global Sports Journalism
              </h2>
              <Link
                to="/news"
                className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
              >
                All News
              </Link>
            </div>
            <div className="space-y-5">
              {relatedArticles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Other World Sports + AdSlot */}
        <aside className="lg:col-span-4 space-y-6">
          <section className="rounded-xl border border-neutral-200/90 dark:border-neutral-800/90 bg-white dark:bg-[#101624] p-6">
            <h2 className="border-b border-neutral-200 dark:border-neutral-800 pb-3 text-xs font-bold uppercase tracking-wider text-neutral-950 dark:text-white">
              Explore More World Sports
            </h2>
            <ul className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {otherSports.map((other) => (
                <li key={other.slug} className="py-2.5 first:pt-0 last:pb-0">
                  <Link
                    to={`/sport/${other.slug}`}
                    className="flex items-center justify-between gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                  >
                    <span className="truncate">{other.name}</span>
                    {other.localizedNames.ar && (
                      <span dir="rtl" className="text-xs text-neutral-400 shrink-0">
                        {other.localizedNames.ar}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/sports"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline"
            >
              <span>View All Sports Directory</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
          <AdSlot variant="sidebar" />
        </aside>
      </div>
    </main>
  );
};
