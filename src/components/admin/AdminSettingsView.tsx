import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { useSportWorld } from '../../context/SportWorldContext';

interface AdminSettingsViewProps {
  authToken: string;
}

interface ContactRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ authToken }) => {
  const { settings, updateSettings, publishedArticles, resetDemoData } = useSportWorld();
  const [ga4Id, setGa4Id] = useState(settings.ga4MeasurementId);
  const [adsenseId, setAdsenseId] = useState(settings.adsensePublisherId);
  const [headerBanner, setHeaderBanner] = useState(settings.adSlots.headerBanner);
  const [inArticle, setInArticle] = useState(settings.adSlots.inArticle);
  const [sidebar, setSidebar] = useState(settings.adSlots.sidebar);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);

  useEffect(() => {
    fetch('/api/admin/contacts', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : { submissions: [] }))
      .then((data) => {
        if (Array.isArray(data.submissions)) {
          setContacts(data.submissions);
        }
      })
      .catch(() => {});
  }, [authToken]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      ga4MeasurementId: ga4Id.trim(),
      adsensePublisherId: adsenseId.trim(),
      adSlots: { headerBanner, inArticle, sidebar },
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://sportworld.example';
  const generatedSitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>${origin}/</loc><priority>1.0</priority></url>`,
    `  <url><loc>${origin}/live-scores</loc><priority>0.95</priority></url>`,
    `  <url><loc>${origin}/category/premier-league</loc><priority>0.85</priority></url>`,
    `  <url><loc>${origin}/category/la-liga</loc><priority>0.85</priority></url>`,
    `  <url><loc>${origin}/category/champions-league</loc><priority>0.85</priority></url>`,
    `  <url><loc>${origin}/category/nfl</loc><priority>0.90</priority></url>`,
    `  <url><loc>${origin}/category/rugby</loc><priority>0.90</priority></url>`,
    ...publishedArticles.map(
      (a) =>
        `  <url><loc>${origin}/news/${a.slug}</loc><lastmod>${a.updatedAt.slice(0, 10)}</lastmod></url>`
    ),
    '</urlset>',
  ].join('\n');

  const handleCopySitemap = async () => {
    try {
      await navigator.clipboard.writeText(generatedSitemapXml);
      setCopiedSitemap(true);
      window.setTimeout(() => setCopiedSitemap(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-8">
      {/* GA4 & AdSense Configuration */}
      <form
        onSubmit={handleSaveSettings}
        className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6 space-y-6"
      >
        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            Google Analytics 4 (GA4) &amp; Google AdSense
          </h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Plug in your GA4 Measurement ID and AdSense Publisher ID to activate monetization slot identifiers across the portal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="ga4-input"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Google Analytics 4 Measurement ID
            </label>
            <input
              id="ga4-input"
              type="text"
              value={ga4Id}
              onChange={(e) => setGa4Id(e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2 font-mono text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="adsense-input"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Google AdSense Publisher ID
            </label>
            <input
              id="adsense-input"
              type="text"
              value={adsenseId}
              onChange={(e) => setAdsenseId(e.target.value)}
              placeholder="ca-pub-XXXXXXXXXXXXXXXX"
              className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2 font-mono text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Active Non-Intrusive Ad Slot Placements
          </p>
          <div className="flex flex-wrap gap-6 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={headerBanner}
                onChange={(e) => setHeaderBanner(e.target.checked)}
              />
              <span>Header Leaderboard (728×90)</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={inArticle}
                onChange={(e) => setInArticle(e.target.checked)}
              />
              <span>In-Article Fluid Unit</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={sidebar}
                onChange={(e) => setSidebar(e.target.checked)}
              />
              <span>Sidebar Medium Rectangle (300×250)</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="rounded-md bg-red-700 px-5 py-2 text-xs font-semibold text-white hover:bg-red-800 transition-colors"
          >
            Save Monetization &amp; Analytics Settings
          </button>
          {savedNotice && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Settings saved and applied live.
            </span>
          )}
        </div>
      </form>

      {/* Technical SEO: Sitemap & Robots Inspector */}
      <section className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              Dynamic Sitemap &amp; Robots.txt
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Live XML sitemap and crawler directives served directly by SPORT WORLD.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-neutral-300 dark:border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <span>Open /sitemap.xml</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-neutral-300 dark:border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <span>Open /robots.txt</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopySitemap}
              className="inline-flex items-center gap-1 rounded-md bg-neutral-950 dark:bg-white px-3 py-1.5 text-xs font-semibold text-white dark:text-neutral-950"
            >
              {copiedSitemap ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedSitemap ? 'Copied XML' : 'Copy Sitemap XML'}</span>
            </button>
          </div>
        </div>

        <pre className="max-h-56 overflow-auto rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0F17] p-4 font-mono text-[11px] leading-relaxed text-neutral-700 dark:text-neutral-300">
          {generatedSitemapXml}
        </pre>
      </section>

      {/* Contact Inbox Preview */}
      <section className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              Recent Contact Us Inquiries
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Messages submitted via the public Contact Us page.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {contacts.length} total
          </span>
        </div>

        {contacts.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            No reader inquiries submitted during this session yet.
          </p>
        ) : (
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {contacts.map((item) => (
              <div key={item.id} className="py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-neutral-950 dark:text-white">
                    {item.subject}
                  </span>
                  <span className="text-neutral-500">{item.department}</span>
                </div>
                <p className="mt-1 text-neutral-600 dark:text-neutral-300">{item.message}</p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  From {item.name} ({item.email})
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Data Layer Info */}
      <section className="flex flex-wrap items-center justify-between gap-4 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5 text-xs">
        <div>
          <p className="font-semibold text-neutral-950 dark:text-white">
            Modular Data Service Layer (LocalStorage Adapter Active)
          </p>
          <p className="mt-0.5 text-neutral-500 dark:text-neutral-400">
            Abstracted via ISportWorldRepository so you can connect directly to Firebase Firestore or Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 px-3.5 py-2 font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Seed Data</span>
        </button>
      </section>
    </div>
  );
};
