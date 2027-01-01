import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileText,
  Film,
  FolderArchive,
  Heart,
  Image,
  Moon,
  Palette,
  Search,
  Share2,
  ShieldCheck,
  Sun,
  Type,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES } from './data/categories';
import { TOOLS_REGISTRY } from './data/toolsRegistry';

const ICON_MAP = {
  Code2,
  Image,
  Wrench,
  Type,
  FileText,
  Palette,
  Film,
  Database,
  ShieldCheck,
  Share2,
  Briefcase,
  FolderArchive,
};

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedSlug, setCopiedSlug] = useState(null);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('toolbox_theme');
    if (saved) return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('toolbox_favorites'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const searchRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('toolbox_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === '/' && document.activeElement?.tagName !== 'INPUT') || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearch('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleFavorite = (slug) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      localStorage.setItem('toolbox_favorites', JSON.stringify(next));
      return next;
    });
  };

  const copyLink = async (slug, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      if (activeCategory === 'saved' && !favorites.includes(tool.slug)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'saved' && !tool.categories.includes(activeCategory)) return false;
      if (!q) return true;
      return `${tool.title} ${tool.desc} ${tool.slug} ${tool.categories.join(' ')}`.toLowerCase().includes(q);
    });
  }, [activeCategory, search, favorites]);

  const activeCatMeta = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearch('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Wrench className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-base sm:text-lg tracking-tight">
              ToolBox <span className="text-indigo-600 dark:text-indigo-400">Suite</span>
            </span>
          </button>

          {/* Header Search (Desktop/Tablet) */}
          <div className="hidden sm:block relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 552 tools (press / or Ctrl+K)..."
              className="w-full h-9 pl-10 pr-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveCategory(activeCategory === 'saved' ? 'all' : 'saved')}
              className={`h-9 px-3 rounded-lg border text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeCategory === 'saved'
                  ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/50 dark:border-rose-900 dark:text-rose-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${activeCategory === 'saved' ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">Saved</span>
              <span>{favorites.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 552 tools..."
              className="w-full h-10 pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Compact Hero */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 mb-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 mb-3">
                12 Categories · {TOOLS_REGISTRY.length} Tools
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                All-in-One Tool Link Directory
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
                Every tool organized cleanly by category. Click any tool card to open it directly on{' '}
                <a
                  href="https://jellykit.site/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                >
                  jellykit.site
                </a>
                .
              </p>
            </div>
            <a
              href="https://jellykit.site/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shrink-0 transition"
            >
              Visit Jellykit <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* Category Overview Cards (when viewing All with no search) */}
        {activeCategory === 'all' && !search.trim() && (
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-7">
            {CATEGORIES.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Wrench;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition flex flex-col gap-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cat.color} text-white flex items-center justify-center shadow-xs`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {cat.count}
                    </span>
                  </div>
                  <div className="font-bold text-sm sm:text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {cat.name}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </section>
        )}

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
            }`}
          >
            All ({TOOLS_REGISTRY.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Result Header */}
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">
              {activeCategory === 'all'
                ? 'All Tools'
                : activeCategory === 'saved'
                  ? 'Saved Tools'
                  : `${activeCatMeta?.name} Tools`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Showing {filteredTools.length} tool{filteredTools.length === 1 ? '' : 's'}
            </p>
          </div>
          {(activeCategory !== 'all' || search) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearch('');
              }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* Tools Grid */}
        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No matching tools found. Try another keyword or switch category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredTools.map((tool) => {
              const isFav = favorites.includes(tool.slug);
              const isCopied = copiedSlug === tool.slug;
              return (
                <div
                  key={tool.slug}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-2.5 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-sm sm:text-[15px] leading-snug text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex-1"
                    >
                      {tool.title}
                    </a>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyLink(tool.slug, tool.url)}
                        aria-label={`Copy link for ${tool.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(tool.slug)}
                        aria-label={`Save ${tool.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">
                    {tool.desc}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap gap-1">
                      {tool.categories.slice(0, 2).map((cid) => (
                        <span
                          key={cid}
                          className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize"
                        >
                          {cid}
                        </span>
                      ))}
                    </div>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        ToolBox Suite by Khushal Jangid · Curated link directory pointing to{' '}
        <a
          href="https://jellykit.site/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
        >
          jellykit.site
        </a>{' '}
        (by @AbhinavXJ). All tools open externally on Jellykit.
      </footer>
    </div>
  );
}
