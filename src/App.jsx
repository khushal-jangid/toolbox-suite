import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Clock,
  Code2,
  Copy,
  Database,
  FileText,
  Film,
  FolderArchive,
  Heart,
  Home,
  Image,
  LayoutGrid,
  List,
  Menu,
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

const CAT_BADGE_DOT = {
  developer: 'bg-indigo-500',
  images: 'bg-sky-500',
  utilities: 'bg-teal-500',
  text: 'bg-purple-500',
  pdf: 'bg-rose-500',
  design: 'bg-pink-500',
  media: 'bg-orange-500',
  data: 'bg-blue-500',
  security: 'bg-emerald-500',
  social: 'bg-violet-500',
  business: 'bg-amber-500',
  files: 'bg-slate-500',
};

export default function App() {
  const [view, setView] = useState('home'); // home | all | recent | saved | <category-id>
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState(null);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('toolbox_theme');
    if (saved) return saved;
    return 'dark';
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('toolbox_favorites'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [recent, setRecent] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('toolbox_recent'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const cmdInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('toolbox_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setCmdOpen(true);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 20);
    } else {
      setCmdQuery('');
    }
  }, [cmdOpen]);

  const selectView = (nextView) => {
    setView(nextView);
    setSidebarOpen(false);
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (slug) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      localStorage.setItem('toolbox_favorites', JSON.stringify(next));
      return next;
    });
  };

  const recordRecent = (slug) => {
    setRecent((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 12);
      localStorage.setItem('toolbox_recent', JSON.stringify(next));
      return next;
    });
  };

  const copyLink = async (slug, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const activeCategory = CATEGORIES.find((c) => c.id === view);

  const visibleTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = TOOLS_REGISTRY;

    if (view === 'saved') {
      list = list.filter((t) => favorites.includes(t.slug));
    } else if (view === 'recent') {
      const bySlug = new Map(TOOLS_REGISTRY.map((t) => [t.slug, t]));
      list = recent.map((s) => bySlug.get(s)).filter(Boolean);
    } else if (activeCategory) {
      list = list.filter((t) => t.categories.includes(activeCategory.id));
    }

    if (q) {
      list = list.filter((t) =>
        `${t.title} ${t.desc} ${t.slug} ${t.categories.join(' ')}`.toLowerCase().includes(q)
      );
    }
    return list;
  }, [view, activeCategory, search, favorites, recent]);

  const recentTools = useMemo(() => {
    const bySlug = new Map(TOOLS_REGISTRY.map((t) => [t.slug, t]));
    return recent.slice(0, 6).map((s) => bySlug.get(s)).filter(Boolean);
  }, [recent]);

  const cmdResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return TOOLS_REGISTRY.slice(0, 12);
    return TOOLS_REGISTRY.filter((t) =>
      `${t.title} ${t.desc} ${t.slug} ${t.categories.join(' ')}`.toLowerCase().includes(q)
    ).slice(0, 20);
  }, [cmdQuery]);

  const pageLabel =
    view === 'home'
      ? 'Dashboard'
      : view === 'all'
        ? 'All Tools'
        : view === 'recent'
          ? 'Recent'
          : view === 'saved'
            ? 'Saved'
            : activeCategory?.name || 'Tools';

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 shrink-0">
        <button
          type="button"
          onClick={() => selectView('home')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center shadow-xs">
            <Wrench className="w-3.5 h-3.5" />
          </span>
          <span className="font-bold text-[15px] tracking-tight text-zinc-900 dark:text-zinc-100">
            ToolBox Suite
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Command Search Trigger */}
      <div className="p-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setCmdOpen(true);
          }}
          className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs flex items-center justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Search everything
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-500">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Nav Scroll Area */}
      <nav className="flex-1 overflow-y-auto slim-scroll px-2.5 pb-4 space-y-5">
        <div className="space-y-0.5">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'all', label: 'All tools', icon: LayoutGrid, count: TOOLS_REGISTRY.length },
            { id: 'recent', label: 'Recent', icon: Clock, count: recent.length || null },
            { id: 'saved', label: 'Favorites', icon: Heart, count: favorites.length || null },
          ].map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectView(item.id)}
                className={`w-full px-2.5 py-2 rounded-lg text-[13px] font-medium flex items-center justify-between transition cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-zinc-800 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 opacity-85" />
                  {item.label}
                </span>
                {item.count !== null && item.count !== undefined && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-zinc-300' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div>
          <div className="px-2.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Tools
          </div>
          <div className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Wrench;
              const active = view === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectView(cat.id)}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-[13px] font-medium flex items-center justify-between transition cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-800 dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-3.5 h-3.5 opacity-85" />
                    {cat.name}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-zinc-300' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom Bar */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between shrink-0">
        <span className="text-[11px] text-zinc-500 dark:text-zinc-500 font-mono">
          {TOOLS_REGISTRY.length} links indexed
        </span>
        <button
          type="button"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label="Toggle theme"
          className="h-7 px-2.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-medium flex items-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </div>
  );

  const renderToolCard = (tool) => {
    const isFav = favorites.includes(tool.slug);
    const isCopied = copiedSlug === tool.slug;
    const primaryCat = tool.categories[0] || 'utilities';
    return (
      <div
        key={tool.slug}
        className="group rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 p-4 flex flex-col gap-2.5 hover:border-zinc-400 dark:hover:border-zinc-600 transition"
      >
        <div className="flex items-start justify-between gap-2">
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordRecent(tool.slug)}
            className="flex items-center gap-2 font-semibold text-[14px] text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug min-w-0"
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${CAT_BADGE_DOT[primaryCat] || 'bg-zinc-400'}`} />
            <span className="truncate">{tool.title}</span>
          </a>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => copyLink(tool.slug, tool.url)}
              aria-label={`Copy ${tool.title} link`}
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(tool.slug)}
              aria-label={`Favorite ${tool.title}`}
              className="p-1.5 rounded-md text-zinc-400 hover:text-rose-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 flex-1 leading-relaxed">
          {tool.desc}
        </p>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <div className="flex flex-wrap gap-1">
            {tool.categories.slice(0, 2).map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => selectView(cid)}
                className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white capitalize cursor-pointer"
              >
                {cid}
              </button>
            ))}
          </div>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordRecent(tool.slug)}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-zinc-600 dark:text-zinc-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0"
          >
            Open <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 transition-colors">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0d0d10] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] h-full bg-white dark:bg-[#0d0d10] border-r border-zinc-200 dark:border-zinc-800 shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <button
                type="button"
                onClick={() => selectView('home')}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                ToolBox
              </button>
              <span className="text-zinc-300 dark:text-zinc-700">/</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {pageLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="h-8 px-2.5 sm:px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs flex items-center gap-2 hover:border-zinc-300 dark:hover:border-zinc-700 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline font-mono text-[10px] px-1 py-0.5 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              className="lg:hidden w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-300"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {view === 'home' && !search.trim() ? (
            <>
              {/* Sleek Workbench Hero */}
              <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#0d0d10] p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {TOOLS_REGISTRY.length} tools ready
                  </span>
                  <span className="inline-flex items-center text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400">
                    12 categories
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  One fast workspace for every web tool.
                </h1>
                <p className="text-sm sm:text-[15px] text-zinc-500 dark:text-zinc-400 mt-2 max-w-2xl">
                  Browse by category or press <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">⌘K</kbd> to jump straight to any tool. Save favorites locally for quick access.
                </p>

                <div className="mt-5 relative max-w-xl">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Find PDF merge, JSON formatter, QR generator..."
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </section>

              {/* Recent Tools Row */}
              {recentTools.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-zinc-400" /> Recently opened
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectView('recent')}
                      className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {recentTools.map(renderToolCard)}
                  </div>
                </section>
              )}

              {/* 12 Categories Workbench Grid */}
              <section>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    Browse categories
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectView('all')}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    See all {TOOLS_REGISTRY.length} tools →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CATEGORIES.map((cat) => {
                    const Icon = ICON_MAP[cat.icon] || Wrench;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => selectView(cat.id)}
                        className="group text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#0d0d10] hover:border-zinc-400 dark:hover:border-zinc-600 transition flex items-start gap-3.5 cursor-pointer"
                      >
                        <span className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat.color} text-white flex items-center justify-center shrink-0 shadow-xs`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                              {cat.name}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                              {cat.count}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Quick Preview of Tools */}
              <section>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    Popular picks
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectView('all')}
                    className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    Browse all →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TOOLS_REGISTRY.slice(0, 12).map(renderToolCard)}
                </div>
              </section>
            </>
          ) : (
            /* Filtered Tool View */
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">
                    {search.trim() ? `Search results` : pageLabel}
                  </h1>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {activeCategory?.description || `${visibleTools.length} tool${visibleTools.length === 1 ? '' : 's'} available`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filter this list..."
                      className="w-full h-9 pl-8 pr-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-none focus:border-indigo-500"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      className={`p-1.5 rounded-md cursor-pointer ${viewMode === 'grid' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white' : 'text-zinc-400'}`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      className={`p-1.5 rounded-md cursor-pointer ${viewMode === 'list' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white' : 'text-zinc-400'}`}
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {visibleTools.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-12 text-center">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
                    No tools match this view yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectView('all')}
                    className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                  >
                    Show all tools
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visibleTools.map(renderToolCard)}
                </div>
              ) : (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
                  {visibleTools.map((tool) => {
                    const isFav = favorites.includes(tool.slug);
                    return (
                      <div key={tool.slug} className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition">
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => recordRecent(tool.slug)}
                          className="min-w-0 flex-1 flex items-center gap-3"
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${CAT_BADGE_DOT[tool.categories[0]] || 'bg-zinc-400'}`} />
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">{tool.title}</div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{tool.desc}</div>
                          </div>
                        </a>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(tool.slug)}
                            className="p-1.5 rounded-md text-zinc-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>
                          <a
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => recordRecent(tool.slug)}
                            className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            Open <ArrowUpRight className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>

        <footer className="border-t border-zinc-200 dark:border-zinc-800/80 py-5 px-6 text-center text-xs text-zinc-500">
          ToolBox Suite by Khushal Jangid · Curated external links directory — tools open in a new tab.
        </footer>
      </div>

      {/* ⌘K Command Palette Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 h-12 border-b border-zinc-200 dark:border-zinc-800">
              <Search className="w-4 h-4 text-zinc-400" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Type a tool name, category, or task..."
                className="flex-1 bg-transparent text-sm outline-none text-zinc-900 dark:text-white"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-400">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto slim-scroll p-2 space-y-0.5">
              {cmdResults.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">No tools found</div>
              ) : (
                cmdResults.map((t) => (
                  <a
                    key={t.slug}
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      recordRecent(t.slug);
                      setCmdOpen(false);
                    }}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{t.title}</div>
                      <div className="text-xs text-zinc-500 truncate">{t.desc}</div>
                    </div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 capitalize shrink-0">
                      {t.categories[0]}
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
