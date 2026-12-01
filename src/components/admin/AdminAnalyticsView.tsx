import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExternalLink } from 'lucide-react';
import { useSportWorld } from '../../context/SportWorldContext';

export const AdminAnalyticsView: React.FC = () => {
  const { analytics, articles, settings } = useSportWorld();

  const categoryBreakdown = useMemo(() => {
    const totals = { Football: 0, NFL: 0, Rugby: 0, Other: 0 };
    for (const a of articles) {
      if (a.category === 'American Football') {
        totals.NFL += a.views;
      } else if (a.category === 'Rugby') {
        totals.Rugby += a.views;
      } else if (
        a.category === 'Premier League' ||
        a.category === 'La Liga' ||
        a.category === 'Champions League' ||
        a.category === 'Football'
      ) {
        totals.Football += a.views;
      } else {
        totals.Other += a.views;
      }
    }
    return [
      { category: 'Football', views: totals.Football },
      { category: 'NFL', views: totals.NFL },
      { category: 'Rugby', views: totals.Rugby },
      ...(totals.Other > 0 ? [{ category: 'Other', views: totals.Other }] : []),
    ];
  }, [articles]);

  const topArticles = useMemo(
    () => [...articles].sort((a, b) => b.views - a.views).slice(0, 6),
    [articles]
  );

  const publishedCount = articles.filter((a) => a.status === 'published').length;
  const draftCount = articles.filter((a) => a.status === 'draft').length;

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Total Page Views (7d)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-neutral-950 dark:text-white">
            {analytics.totalPageViews.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
            +12.4% vs previous 7 days
          </p>
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Unique Visitors (7d)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-neutral-950 dark:text-white">
            {analytics.uniqueVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Bounce rate {analytics.bounceRatePercent}%
          </p>
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Published / Draft Stories
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-neutral-950 dark:text-white">
            {publishedCount}{' '}
            <span className="text-base font-normal text-neutral-400">/ {draftCount} drafts</span>
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Avg. read time {analytics.avgReadDuration}
          </p>
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            GA4 &amp; AdSense Status
          </p>
          <p className="mt-2 font-mono text-sm font-semibold text-neutral-950 dark:text-white truncate">
            {settings.ga4MeasurementId || 'GA4 Not Set'}
          </p>
          <p className="mt-1 font-mono text-xs text-neutral-500 dark:text-neutral-400 truncate">
            {settings.adsensePublisherId || 'AdSense Publisher ID Not Set'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Daily Traffic &amp; Unique Visitors
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                7-day rolling editorial readership
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
              <span>Page Views (Crimson)</span>
              <span>·</span>
              <span>Unique Visitors (Slate)</span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.18} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6B7280" />
                <YAxis tick={{ fontSize: 12 }} stroke="#6B7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    color: '#F9FAFB',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pageViews"
                  name="Page Views"
                  stroke="#C81E1E"
                  fill="#C81E1E"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="uniqueVisitors"
                  name="Unique Visitors"
                  stroke="#475569"
                  fill="#475569"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-4 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Category Readership Breakdown
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Football vs. NFL vs. Rugby views
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.18} />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} stroke="#6B7280" />
                <YAxis tick={{ fontSize: 11 }} stroke="#6B7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    color: '#F9FAFB',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" name="Article Views" fill="#C81E1E" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Tables: Top Articles & Traffic Sources */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-7 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827]">
          <div className="border-b border-neutral-200 dark:border-neutral-800 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Top Performing Articles
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E1420] text-xs text-neutral-500 dark:text-neutral-400">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Headline</th>
                  <th className="px-4 py-2.5 font-medium">Desk</th>
                  <th className="px-5 py-2.5 text-right font-medium">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {topArticles.map((art) => (
                  <tr
                    key={art.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <Link
                        to={`/news/${art.slug}`}
                        className="inline-flex items-center gap-1.5 font-medium text-neutral-900 dark:text-neutral-100 hover:text-red-700 dark:hover:text-red-400"
                      >
                        <span className="line-clamp-1">{art.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-neutral-400" aria-hidden="true" />
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                      {art.category}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                      {art.views.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-5 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827]">
          <div className="border-b border-neutral-200 dark:border-neutral-800 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Traffic Sources
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E1420] text-xs text-neutral-500 dark:text-neutral-400">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Channel</th>
                  <th className="px-4 py-2.5 text-right font-medium">Share</th>
                  <th className="px-5 py-2.5 text-right font-medium">Visitors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {analytics.trafficSources.map((src) => (
                  <tr key={src.source}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-neutral-900 dark:text-neutral-100 text-xs">
                        {src.source}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Avg. session {src.avgDuration}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                      {src.sharePercent}%
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                      {src.visitors.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
