import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, Search, Trash2, Wand2 } from 'lucide-react';
import { EDITORIAL_IMAGE_LIBRARY } from '../../data/seedData';
import { useSportWorld } from '../../context/SportWorldContext';
import { Article, ArticleCategory, ArticleStatus } from '../../types/sports';
import { MarkdownArticleBody } from '../../utils/markdown';

interface AdminArticleEditorProps {
  authToken: string;
}

const CATEGORIES: ArticleCategory[] = [
  'Premier League',
  'La Liga',
  'Champions League',
  'American Football',
  'Rugby',
  'Football',
  'Other Sports',
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

function createEmptyArticle(): Article {
  const now = new Date().toISOString();
  return {
    id: `art-${Date.now()}`,
    title: '',
    slug: '',
    metaDescription: '',
    excerpt: '',
    content: '',
    category: 'American Football',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[0].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[0].caption,
    tags: [],
    status: 'draft',
    authorId: 'marcus-vance',
    publishedAt: now,
    updatedAt: now,
    readingTimeMinutes: 3,
    views: 0,
    featured: false,
  };
}

export const AdminArticleEditor: React.FC<AdminArticleEditorProps> = ({ authToken }) => {
  const { articles, authors, saveArticle, deleteArticle } = useSportWorld();
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [editorView, setEditorView] = useState<'write' | 'preview'>('write');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // AI Content Assistant state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiMode, setAiMode] = useState<'draft' | 'headlines' | 'match-summary'>('draft');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiHeadlines, setAiHeadlines] = useState<string[]>([]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles
      .filter((a) => statusFilter === 'all' || a.status === statusFilter)
      .filter((a) => !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [articles, searchQuery, statusFilter]);

  const openNewArticle = () => {
    const draft = createEmptyArticle();
    setSelectedArticle(draft);
    setTagsInput('');
    setAiHeadlines([]);
    setAiError(null);
    setSaveNotice(null);
    setEditorView('write');
  };

  const openExistingArticle = (article: Article) => {
    setSelectedArticle({ ...article });
    setTagsInput(article.tags.join(', '));
    setAiHeadlines([]);
    setAiError(null);
    setSaveNotice(null);
    setEditorView('write');
  };

  const handleSave = (overrideStatus?: ArticleStatus) => {
    if (!selectedArticle) return;
    if (!selectedArticle.title.trim()) {
      setSaveNotice('Please enter an article title before saving.');
      return;
    }
    const cleanSlug = selectedArticle.slug.trim()
      ? slugify(selectedArticle.slug)
      : slugify(selectedArticle.title);
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const finalStatus = overrideStatus ?? selectedArticle.status;
    const now = new Date().toISOString();

    const toSave: Article = {
      ...selectedArticle,
      slug: cleanSlug || `story-${Date.now()}`,
      tags: parsedTags,
      status: finalStatus,
      updatedAt: now,
      publishedAt: finalStatus === 'published' ? selectedArticle.publishedAt || now : selectedArticle.publishedAt,
      readingTimeMinutes: estimateReadingMinutes(selectedArticle.content),
    };

    saveArticle(toSave);
    setSelectedArticle(toSave);
    setSaveNotice(
      finalStatus === 'published'
        ? 'Article published and live on SPORT WORLD.'
        : 'Saved as Draft for editorial review.'
    );

    // Sync published slugs to dynamic sitemap.xml on backend
    const allPublished = [
      ...articles.filter((a) => a.id !== toSave.id && a.status === 'published'),
      ...(toSave.status === 'published' ? [toSave] : []),
    ];
    fetch('/api/admin/sitemap-sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        slugs: allPublished.map((a) => ({ slug: a.slug, updatedAt: a.updatedAt })),
      }),
    }).catch(() => {});
  };

  const handleAiGenerate = async () => {
    if (!selectedArticle) return;
    if (aiTopic.trim().length < 3) {
      setAiError('Enter a topic, match, or storyline prompt (at least 3 characters).');
      return;
    }
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/admin/ai-assist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          mode: aiMode,
          category: selectedArticle.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'AI Assistant could not generate content.');
        return;
      }

      const d = data.draft;
      const generatedDraft: Article = {
        ...selectedArticle,
        title: d.title || selectedArticle.title,
        slug: slugify(d.slug || d.title || selectedArticle.slug),
        metaDescription: d.metaDescription || selectedArticle.metaDescription,
        excerpt: d.excerpt || selectedArticle.excerpt,
        content: d.contentMarkdown || selectedArticle.content,
        tags: Array.isArray(d.tags) ? d.tags : selectedArticle.tags,
        status: 'draft', // Always save AI outputs as Draft for mandatory human review
        updatedAt: new Date().toISOString(),
        readingTimeMinutes: estimateReadingMinutes(d.contentMarkdown || selectedArticle.content),
      };

      setSelectedArticle(generatedDraft);
      setTagsInput(generatedDraft.tags.join(', '));
      setAiHeadlines(Array.isArray(d.suggestedHeadlines) ? d.suggestedHeadlines : []);
      saveArticle(generatedDraft);
      setSaveNotice('AI draft generated and saved as Draft for human editorial review.');
    } catch {
      setAiError('Could not reach the server AI endpoint. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  if (selectedArticle) {
    const metaLen = selectedArticle.metaDescription.length;
    const metaOptimal = metaLen >= 120 && metaLen <= 160;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              className="rounded-md border border-neutral-300 dark:border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Back to Articles
            </button>
            <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Status:{' '}
              <strong
                className={
                  selectedArticle.status === 'published'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }
              >
                {selectedArticle.status === 'published' ? 'Published' : 'Draft'}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAiOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2 text-xs font-semibold text-red-800 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Content Assistant</span>
            </button>

            <button
              type="button"
              onClick={() => handleSave('draft')}
              className="rounded-md border border-neutral-300 dark:border-neutral-700 px-3.5 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Save Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave('published')}
              className="rounded-md bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 transition-colors"
            >
              Publish Story
            </button>
          </div>
        </div>

        {saveNotice && (
          <div
            role="status"
            className="flex items-center justify-between border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200"
          >
            <span>{saveNotice}</span>
            {selectedArticle.slug && (
              <Link
                to={`/news/${selectedArticle.slug}`}
                className="font-semibold underline whitespace-nowrap"
              >
                View Story
              </Link>
            )}
          </div>
        )}

        {/* Gemini AI Content Assistant Panel */}
        {aiOpen && (
          <section
            aria-label="AI Content Assistant"
            className="border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E1420] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  AI Content Assistant (Gemini)
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Generate SEO-structured drafts, headline variations, or match reports. Outputs always save as Drafts for human review.
                </p>
              </div>
              <div className="inline-flex rounded-md bg-neutral-200/70 dark:bg-[#131A26] p-1">
                {(
                  [
                    { id: 'draft', label: 'SEO Draft' },
                    { id: 'headlines', label: 'Headlines' },
                    { id: 'match-summary', label: 'Match Summary' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAiMode(m.id)}
                    className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                      aiMode === m.id
                        ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="e.g., Tactical preview of Ireland vs France Six Nations clash or NFL AFC Wild Card race..."
                className="flex-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3.5 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAiGenerate}
                disabled={aiLoading}
                className="rounded-md bg-neutral-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-60 whitespace-nowrap"
              >
                {aiLoading ? 'Generating Draft...' : 'Generate Draft'}
              </button>
            </div>

            {aiError && (
              <p role="alert" className="text-xs text-red-700 dark:text-red-400">
                {aiError}
              </p>
            )}

            {aiHeadlines.length > 0 && (
              <div className="space-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-3">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Suggested Alternative Headlines (click to apply):
                </p>
                <div className="flex flex-col gap-1.5">
                  {aiHeadlines.map((hl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setSelectedArticle((prev) =>
                          prev ? { ...prev, title: hl, slug: slugify(hl) } : prev
                        )
                      }
                      className="text-left text-xs text-neutral-700 dark:text-neutral-300 hover:text-red-700 dark:hover:text-red-400 underline-offset-2 hover:underline"
                    >
                      {idx + 1}. {hl}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Editor Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Article Title
              </label>
              <input
                type="text"
                value={selectedArticle.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setSelectedArticle((prev) =>
                    prev
                      ? {
                          ...prev,
                          title: nextTitle,
                          slug: prev.slug ? prev.slug : slugify(nextTitle),
                        }
                      : prev
                  );
                }}
                placeholder="Enter authoritative editorial headline..."
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 font-serif text-lg font-semibold text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Standfirst / Excerpt
              </label>
              <textarea
                rows={2}
                value={selectedArticle.excerpt}
                onChange={(e) =>
                  setSelectedArticle((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                }
                placeholder="Concise 1–2 sentence editorial summary shown on cards and below the headline..."
                className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111827] px-3.5 py-2 text-sm text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Article Body (Markdown)
                </label>
                <div className="inline-flex rounded bg-neutral-200/70 dark:bg-[#131A26] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditorView('write')}
                    className={`rounded px-2.5 py-1 font-medium ${
                      editorView === 'write'
                        ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorView('preview')}
                    className={`rounded px-2.5 py-1 font-medium ${
                      editorView === 'preview'
                        ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {editorView === 'write' ? (
                <textarea
                  rows={16}
                  value={selectedArticle.content}
                  onChange={(e) =>
                    setSelectedArticle((prev) => (prev ? { ...prev, content: e.target.value } : prev))
                  }
                  placeholder="Write using Markdown: ## Subheadings, > Pull quotes, - Bullet points, **bold**..."
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111827] p-4 font-mono text-xs leading-relaxed text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
                />
              ) : (
                <div className="min-h-[380px] rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-6">
                  {selectedArticle.content.trim() ? (
                    <MarkdownArticleBody content={selectedArticle.content} />
                  ) : (
                    <p className="text-sm text-neutral-400">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Metadata & SEO Sidebar */}
          <aside className="lg:col-span-4 space-y-5 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-5 self-start">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-950 dark:text-white">
              Publishing &amp; SEO Metadata
            </h3>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                SEO URL Slug
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="text"
                  value={selectedArticle.slug}
                  onChange={(e) =>
                    setSelectedArticle((prev) =>
                      prev ? { ...prev, slug: e.target.value } : prev
                    )
                  }
                  placeholder="article-url-slug"
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSelectedArticle((prev) =>
                      prev ? { ...prev, slug: slugify(prev.title) } : prev
                    )
                  }
                  className="rounded-md border border-neutral-300 dark:border-neutral-700 px-2.5 py-2 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap"
                >
                  Auto
                </button>
              </div>
              <p className="mt-1 font-mono text-[11px] text-neutral-400 truncate">
                /news/{selectedArticle.slug || 'article-slug'}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-neutral-600 dark:text-neutral-400">
                  Meta Description
                </label>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    metaOptimal
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {metaLen}/160
                </span>
              </div>
              <textarea
                rows={3}
                value={selectedArticle.metaDescription}
                onChange={(e) =>
                  setSelectedArticle((prev) =>
                    prev ? { ...prev, metaDescription: e.target.value } : prev
                  )
                }
                placeholder="Aim for 120–160 characters for optimal Google search snippets."
                className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Category
                </label>
                <select
                  value={selectedArticle.category}
                  onChange={(e) =>
                    setSelectedArticle((prev) =>
                      prev ? { ...prev, category: e.target.value as ArticleCategory } : prev
                    )
                  }
                  className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Author Byline
                </label>
                <select
                  value={selectedArticle.authorId}
                  onChange={(e) =>
                    setSelectedArticle((prev) =>
                      prev ? { ...prev, authorId: e.target.value } : prev
                    )
                  }
                  className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
                >
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Featured Image URL
              </label>
              <input
                type="text"
                value={selectedArticle.featuredImage}
                onChange={(e) =>
                  setSelectedArticle((prev) =>
                    prev ? { ...prev, featuredImage: e.target.value } : prev
                  )
                }
                className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs text-neutral-950 dark:text-white"
              />
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {EDITORIAL_IMAGE_LIBRARY.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() =>
                      setSelectedArticle((prev) =>
                        prev
                          ? { ...prev, featuredImage: img.url, imageCaption: img.caption }
                          : prev
                      )
                    }
                    className={`overflow-hidden border text-[10px] ${
                      selectedArticle.featuredImage === img.url
                        ? 'border-red-700 ring-1 ring-red-700'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    title={img.label}
                  >
                    <img
                      src={img.url}
                      alt={img.label}
                      className="h-12 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="NFL, Playoffs, Quarterbacks"
                className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0F17] px-3 py-2 text-xs text-neutral-950 dark:text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
              <input
                type="checkbox"
                checked={Boolean(selectedArticle.featured)}
                onChange={(e) =>
                  setSelectedArticle((prev) =>
                    prev ? { ...prev, featured: e.target.checked } : prev
                  )
                }
                className="rounded border-neutral-300"
              />
              <span>Feature as Front Page Lead Story</span>
            </label>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
              placeholder="Filter articles..."
              className="h-9 w-56 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111827] pl-9 pr-3 text-xs text-neutral-950 dark:text-white focus:border-red-700 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-md bg-neutral-200/70 dark:bg-[#131A26] p-1 text-xs">
            {(['all', 'published', 'draft'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded px-3 py-1 font-medium capitalize ${
                  statusFilter === s
                    ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openNewArticle}
          className="inline-flex items-center gap-1.5 rounded-md bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Article</span>
        </button>
      </div>

      <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E1420] text-xs text-neutral-500 dark:text-neutral-400">
            <tr>
              <th className="px-5 py-3 font-medium">Article Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Views</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-neutral-500">
                  No articles match this filter. Click &ldquo;New Article&rdquo; to start writing.
                </td>
              </tr>
            ) : (
              filteredList.map((article) => (
                <tr
                  key={article.id}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <td className="px-5 py-3.5 max-w-md">
                    <button
                      type="button"
                      onClick={() => openExistingArticle(article)}
                      className="text-left font-medium text-neutral-950 dark:text-white hover:text-red-700 dark:hover:text-red-400 line-clamp-1"
                    >
                      {article.title}
                    </button>
                    <p className="mt-0.5 font-mono text-[11px] text-neutral-400 truncate">
                      /news/{article.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                    {article.category}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                    <span
                      className={
                        article.status === 'published'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }
                    >
                      {article.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                    {article.views.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openExistingArticle(article)}
                        className="rounded border border-neutral-300 dark:border-neutral-700 px-2.5 py-1 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        Edit
                      </button>
                      <Link
                        to={`/news/${article.slug}`}
                        aria-label="Preview article"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteArticle(article.id)}
                        aria-label="Delete article"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-300 dark:border-neutral-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
