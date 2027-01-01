import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Database,
  Download,
  FileText,
  Film,
  FolderArchive,
  Heart,
  Home,
  Image,
  LayoutGrid,
  List,
  Megaphone,
  Menu,
  Moon,
  Palette,
  RefreshCw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES } from './data/categories';
import { TOOLS_REGISTRY } from './data/toolsRegistry';
import { APP_VERSION, APP_VERSION_CODE, LATEST_APK_URL, LATEST_RELEASE_PAGE, REMOTE_CATALOG_URL, REMOTE_CONFIG_URL } from './config/appInfo';
import ImageToPdfTool from './components/ImageToPdfTool';

const BUILTIN_TOOLS = new Set(['images-to-pdf']);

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

const CAT_ACCENT = {
  developer: { dot: 'bg-indigo-500', soft: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20', bar: 'from-indigo-500 to-violet-500', title: 'Developer tools' },
  images: { dot: 'bg-sky-500', soft: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20', bar: 'from-sky-500 to-blue-500', title: 'Image tools' },
  utilities: { dot: 'bg-teal-500', soft: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20', bar: 'from-teal-500 to-emerald-500', title: 'Utilities' },
  text: { dot: 'bg-purple-500', soft: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20', bar: 'from-purple-500 to-fuchsia-500', title: 'Text tools' },
  pdf: { dot: 'bg-rose-500', soft: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20', bar: 'from-rose-500 to-red-500', title: 'PDF tools' },
  design: { dot: 'bg-pink-500', soft: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20', bar: 'from-pink-500 to-rose-500', title: 'Design tools' },
  media: { dot: 'bg-orange-500', soft: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20', bar: 'from-orange-500 to-amber-500', title: 'Media tools' },
  data: { dot: 'bg-blue-500', soft: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20', bar: 'from-blue-500 to-cyan-500', title: 'Data tools' },
  security: { dot: 'bg-emerald-500', soft: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', bar: 'from-emerald-500 to-teal-500', title: 'Privacy & security' },
  social: { dot: 'bg-violet-500', soft: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20', bar: 'from-violet-500 to-purple-500', title: 'Social media tools' },
  business: { dot: 'bg-amber-500', soft: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', bar: 'from-amber-500 to-orange-500', title: 'Business tools' },
  files: { dot: 'bg-slate-500', soft: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20', bar: 'from-slate-500 to-zinc-600', title: 'File tools' },
};

const FEATURED_BY_CAT = {
  developer: ['regex-tester', 'diff-checker', 'jwt-decoder'],
  images: ['photo-editor', 'screenshot-studio', 'image-compress'],
  utilities: ['scientific-calculator-pro', 'unit-converter', 'compound-interest'],
  text: ['markdown-editor', 'latex-editor', 'text-cleaner'],
  pdf: ['pdf-editor', 'pdf-studio', 'pdf-compress'],
  design: ['color-tools', 'gradient-generator', 'svg-viewer'],
  media: ['audio-inspector', 'audio-trimmer', 'video-frames'],
  data: ['csv-studio', 'json-studio'],
  security: ['password-generator', 'text-redactor'],
  social: ['social-image-maker', 'social-character-counter', 'caption-formatter'],
  business: ['invoice-generator', 'receipt-generator', 'quote-generator'],
  files: ['file-inspector', 'zip-tool'],
};

const POPULAR_BY_CAT = {
  developer: ['base64', 'url-encoder', 'json-formatter', 'hash-generator', 'uuid-generator', 'cron-generator', 'sql-formatter', 'http-status'],
  images: ['image-convert', 'image-resize', 'image-crop', 'image-rotate', 'remove-metadata', 'image-metadata', 'image-watermark', 'batch-resize'],
  utilities: ['timestamp-converter', 'aspect-ratio', 'length-converter', 'weight-converter', 'temperature-converter', 'bytes-converter', 'area-converter', 'qr-generator'],
  text: ['word-counter', 'character-counter', 'reading-time', 'remove-duplicate-lines', 'sort-lines', 'reverse-lines', 'case-converter', 'text-analyzer'],
  pdf: ['images-to-pdf', 'pdf-merge', 'pdf-split', 'pdf-to-images', 'pdf-rotate', 'pdf-redact', 'pdf-unlock', 'pdf-viewer'],
  design: ['palette-generator', 'shadow-generator', 'border-radius', 'contrast-checker', 'type-scale', 'font-pairing', 'svg-optimizer', 'css-grid'],
  media: ['waveform-viewer', 'video-metadata', 'video-thumbnails', 'video-to-gif', 'gif-frames', 'audio-spectrogram', 'extract-audio', 'audio-volume'],
  data: ['csv-analyzer', 'csv-cleaner', 'csv-charts', 'duplicate-rows', 'csv-to-json', 'json-to-csv', 'yaml-json', 'xml-json'],
  security: ['passphrase-generator', 'random-string', 'secret-key', 'exif-viewer', 'exif-remover', 'token-inspector', 'pin-generator', 'file-hash'],
  social: ['social-image-resizer', 'instagram-post', 'instagram-story', 'twitter-post', 'linkedin-post', 'youtube-thumbnail', 'og-image', 'hashtag-formatter'],
  business: ['simple-bill', 'expense-report', 'packing-slip', 'profit-margin', 'markup-calculator', 'break-even', 'revenue-calculator', 'commission-calculator'],
  files: ['zip-creator', 'file-type-detector', 'file-size-analyzer', 'batch-rename', 'duplicate-files', 'file-compare', 'hex-viewer', 'contact-sheet'],
};

const HOME_FEATURED_SLUGS = [
  'pdf-editor',
  'photo-editor',
  'regex-tester',
  'json-studio',
  'markdown-editor',
  'invoice-generator',
];

export default function App() {
  const [view, setView] = useState('home'); // home | all | recent | saved | <category-id>
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState(null);

  // Live OTA catalog state (offline-first from bundle, auto-updates from GitHub Pages catalog.json)
  const [categories, setCategories] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('toolbox_remote_categories'));
      return Array.isArray(cached) && cached.length > 0 ? cached : CATEGORIES;
    } catch {
      return CATEGORIES;
    }
  });
  const [tools, setTools] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('toolbox_remote_tools'));
      return Array.isArray(cached) && cached.length > 0 ? cached : TOOLS_REGISTRY;
    } catch {
      return TOOLS_REGISTRY;
    }
  });
  const [remoteConfig, setRemoteConfig] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(() => localStorage.getItem('toolbox_last_sync') || '');
  const [viewHistory, setViewHistory] = useState([]);
  const [apkUpdateState, setApkUpdateState] = useState({ status: 'idle', percent: 0, message: '' });
  const [pullDist, setPullDist] = useState(0);
  const pullStartRef = useRef(null);

  const nativeBridge = typeof window !== 'undefined' ? window.ToolBoxNative : null;
  const installedVersionCode = useMemo(() => {
    try {
      const code = nativeBridge?.getVersionCode?.();
      if (typeof code === 'number' && code > 0) return code;
    } catch {
      // ignore
    }
    return APP_VERSION_CODE;
  }, [nativeBridge]);
  const installedVersionName = useMemo(() => {
    try {
      const name = nativeBridge?.getVersionName?.();
      if (typeof name === 'string' && name.trim()) return name.trim();
    } catch {
      // ignore
    }
    return APP_VERSION;
  }, [nativeBridge]);

  useEffect(() => {
    window.__onApkUpdateProgress = (evt) => {
      if (!evt || typeof evt !== 'object') return;
      setApkUpdateState({
        status: evt.status || 'idle',
        percent: Number(evt.percent || 0),
        message: evt.message || '',
      });
    };
    return () => {
      delete window.__onApkUpdateProgress;
    };
  }, []);

  const [theme, setTheme] = useState(() => localStorage.getItem('toolbox_theme') || 'dark');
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
  const toolBySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);

  const checkRemoteUpdates = async (manual = false) => {
    setSyncing(true);
    if (manual) setSyncMsg('Checking...');
    try {
      const [cfgRes, catRes] = await Promise.all([
        fetch(`${REMOTE_CONFIG_URL}?t=${Date.now()}`, { cache: 'no-store' }).catch(() => null),
        fetch(`${REMOTE_CATALOG_URL}?t=${Date.now()}`, { cache: 'no-store' }).catch(() => null),
      ]);

      let hasNewApk = false;
      if (cfgRes && cfgRes.ok) {
        const cfg = await cfgRes.json();
        setRemoteConfig(cfg);
        hasNewApk = Number(cfg?.versionCode || 0) > installedVersionCode;
      }
      if (catRes && catRes.ok) {
        const catData = await catRes.json();
        if (Array.isArray(catData?.categories) && catData.categories.length > 0) {
          setCategories(catData.categories);
          localStorage.setItem('toolbox_remote_categories', JSON.stringify(catData.categories));
        }
        if (Array.isArray(catData?.tools) && catData.tools.length > 0) {
          setTools(catData.tools);
          localStorage.setItem('toolbox_remote_tools', JSON.stringify(catData.tools));
        }
        const stamp = new Date().toLocaleString();
        setLastSyncedAt(stamp);
        localStorage.setItem('toolbox_last_sync', stamp);
      }
      if (manual) {
        setSyncMsg(hasNewApk ? 'New update available!' : `You are on latest v${installedVersionName}`);
        setTimeout(() => setSyncMsg(''), 3500);
      }
    } catch {
      if (manual) {
        setSyncMsg('Offline — using saved data');
        setTimeout(() => setSyncMsg(''), 3000);
      }
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    checkRemoteUpdates(false);
  }, []);

  // Touch Pull-to-Refresh gesture (mobile friendly)
  useEffect(() => {
    const onTouchStart = (e) => {
      if (window.scrollY <= 2 && !cmdOpen && !sidebarOpen && view !== 'tool-images-to-pdf') {
        pullStartRef.current = e.touches[0].clientY;
      } else {
        pullStartRef.current = null;
      }
    };
    const onTouchMove = (e) => {
      if (pullStartRef.current === null) return;
      const dy = e.touches[0].clientY - pullStartRef.current;
      if (dy > 0 && window.scrollY <= 2) {
        setPullDist(Math.min(88, Math.round(dy * 0.55)));
      }
    };
    const onTouchEnd = () => {
      if (pullStartRef.current !== null && pullDist >= 56 && !syncing) {
        checkRemoteUpdates(true);
      }
      pullStartRef.current = null;
      setPullDist(0);
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [pullDist, syncing, cmdOpen, sidebarOpen, view]);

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
    if (cmdOpen) setTimeout(() => cmdInputRef.current?.focus(), 20);
    else setCmdQuery('');
  }, [cmdOpen]);

  const selectView = (nextView) => {
    if (nextView !== view) {
      setViewHistory((prev) => [...prev.slice(-15), view]);
      try {
        window.history.pushState({ view: nextView }, '', `#${nextView}`);
      } catch {
        // ignore history errors
      }
    }
    setView(nextView);
    setSidebarOpen(false);
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPopState = (e) => {
      const target = e.state?.view || window.location.hash.replace('#', '') || 'home';
      setView(target);
      setSidebarOpen(false);
      setCmdOpen(false);
      setSearch('');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    window.__toolboxHandleBack = () => {
      if (cmdOpen) {
        setCmdOpen(false);
        return true;
      }
      if (sidebarOpen) {
        setSidebarOpen(false);
        return true;
      }
      if (search.trim()) {
        setSearch('');
        return true;
      }
      if (viewHistory.length > 0) {
        const prev = viewHistory[viewHistory.length - 1];
        setViewHistory((h) => h.slice(0, -1));
        setView(prev);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (view !== 'home') {
        setView('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      return false;
    };
    return () => {
      delete window.__toolboxHandleBack;
    };
  }, [cmdOpen, sidebarOpen, search, viewHistory, view]);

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
      // ignore
    }
  };

  const activeCategory = categories.find((c) => c.id === view);
  const accent = activeCategory ? CAT_ACCENT[activeCategory.id] : null;

  const categoryAllTools = useMemo(() => {
    if (!activeCategory) return [];
    return tools.filter((t) => t.categories.includes(activeCategory.id));
  }, [activeCategory, tools]);

  const categoryFeatured = useMemo(() => {
    if (!activeCategory) return [];
    const wanted = FEATURED_BY_CAT[activeCategory.id] || [];
    const found = wanted.map((s) => toolBySlug.get(s)).filter((t) => t && t.categories.includes(activeCategory.id));
    if (found.length >= 2) return found;
    return categoryAllTools.slice(0, 3);
  }, [activeCategory, toolBySlug, categoryAllTools]);

  const categoryPopular = useMemo(() => {
    if (!activeCategory) return [];
    const featuredSlugs = new Set(categoryFeatured.map((t) => t.slug));
    const wanted = POPULAR_BY_CAT[activeCategory.id] || [];
    const found = wanted
      .map((s) => toolBySlug.get(s))
      .filter((t) => t && t.categories.includes(activeCategory.id) && !featuredSlugs.has(t.slug));
    if (found.length >= 4) return found.slice(0, 10);
    return categoryAllTools.filter((t) => !featuredSlugs.has(t.slug)).slice(0, 10);
  }, [activeCategory, categoryFeatured, categoryAllTools, toolBySlug]);

  const visibleTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = tools;
    if (view === 'saved') list = list.filter((t) => favorites.includes(t.slug));
    else if (view === 'recent') list = recent.map((s) => toolBySlug.get(s)).filter(Boolean);
    else if (activeCategory) list = categoryAllTools;

    if (q) {
      list = list.filter((t) =>
        `${t.title} ${t.desc} ${t.slug} ${t.categories.join(' ')}`.toLowerCase().includes(q)
      );
    }
    return list;
  }, [view, activeCategory, categoryAllTools, search, favorites, recent, toolBySlug, tools]);

  const recentTools = useMemo(() => recent.slice(0, 6).map((s) => toolBySlug.get(s)).filter(Boolean), [recent, toolBySlug]);
  const homeFeatured = useMemo(() => {
    const hits = HOME_FEATURED_SLUGS.map((s) => toolBySlug.get(s)).filter(Boolean);
    return hits.length >= 3 ? hits : tools.slice(0, 6);
  }, [toolBySlug, tools]);

  const cmdResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return homeFeatured;
    return tools.filter((t) =>
      `${t.title} ${t.desc} ${t.slug} ${t.categories.join(' ')}`.toLowerCase().includes(q)
    ).slice(0, 20);
  }, [cmdQuery, homeFeatured, tools]);

  const hasApkUpdate = Number(remoteConfig?.versionCode || 0) > installedVersionCode;
  const isMaintenance = Boolean(remoteConfig?.maintenanceEnabled);
  const apkDownloadUrl = remoteConfig?.apkUrl || LATEST_APK_URL;
  const releasePageUrl = remoteConfig?.releasePageUrl || LATEST_RELEASE_PAGE;
  const isNativeApp = Boolean(typeof window !== 'undefined' && (window.ToolBoxNative || window.Capacitor?.isNativePlatform?.()));

  const triggerInAppUpdate = () => {
    if (window.ToolBoxNative?.downloadAndInstallApk) {
      setApkUpdateState({ status: 'downloading', percent: 0, message: 'Starting download...' });
      window.ToolBoxNative.downloadAndInstallApk(apkDownloadUrl, remoteConfig?.latestVersion || 'latest');
    } else {
      window.location.href = apkDownloadUrl;
    }
  };

  const pageLabel =
    view === 'home'
      ? 'Home'
      : view === 'all'
        ? 'All tools'
        : view === 'recent'
          ? 'Recent'
          : view === 'saved'
            ? 'Favorites'
            : view === 'settings'
              ? 'Settings'
              : view === 'tool-images-to-pdf'
                ? 'Images to PDF'
                : accent?.title || activeCategory?.name || 'Tools';

  const openToolInContext = (e, tool) => {
    recordRecent(tool.slug);
    if (BUILTIN_TOOLS.has(tool.slug)) {
      e.preventDefault();
      selectView(`tool-${tool.slug}`);
      return;
    }
    if (isNativeApp) {
      e.preventDefault();
      window.location.href = tool.url;
    }
  };

  const renderFeaturedCard = (tool, catId) => {
    const ac = CAT_ACCENT[catId || tool.categories[0]] || CAT_ACCENT.developer;
    const CatIcon = ICON_MAP[categories.find((c) => c.id === (catId || tool.categories[0]))?.icon] || Wrench;
    const isFav = favorites.includes(tool.slug);
    return (
      <div
        key={tool.slug}
        className="group relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101014] overflow-hidden flex flex-col hover:border-zinc-400 dark:hover:border-zinc-600 transition shadow-xs"
      >
        <div className={`h-1 w-full bg-gradient-to-r ${ac.bar}`} />
        <div className="p-5 flex flex-col gap-3 flex-1">
          <div className="flex items-start justify-between gap-3">
            <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${ac.soft}`}>
              <CatIcon className="w-[18px] h-[18px]" />
            </span>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                <Sparkles className="w-2.5 h-2.5" /> Featured
              </span>
              <button
                type="button"
                onClick={() => toggleFavorite(tool.slug)}
                aria-label={`Save ${tool.title}`}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>

          <div>
            <a
              href={tool.url}
              target={isNativeApp ? undefined : '_blank'}
              rel={isNativeApp ? undefined : 'noopener noreferrer'}
              onClick={(e) => openToolInContext(e, tool)}
              className="font-bold text-base text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
            >
              {tool.title}
            </a>
            <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
              {tool.desc}
            </p>
          </div>

          <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-zinc-100 dark:border-zinc-800/80">
            <button
              type="button"
              onClick={() => copyLink(tool.slug, tool.url)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedSlug === tool.slug ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy link</>}
            </button>
            <a
              href={tool.url}
              target={isNativeApp ? undefined : '_blank'}
              rel={isNativeApp ? undefined : 'noopener noreferrer'}
              onClick={(e) => openToolInContext(e, tool)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition"
            >
              Open <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  };

  const renderCompactCard = (tool, contextCat) => {
    const primaryCat = contextCat || tool.categories[0] || 'utilities';
    const ac = CAT_ACCENT[primaryCat] || CAT_ACCENT.utilities;
    const CatIcon = ICON_MAP[categories.find((c) => c.id === primaryCat)?.icon] || Wrench;
    const isFav = favorites.includes(tool.slug);
    const isCopied = copiedSlug === tool.slug;

    return (
      <div
        key={tool.slug}
        className="group rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101014] p-3.5 flex items-start gap-3 hover:border-zinc-400 dark:hover:border-zinc-600 transition"
      >
        <span className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${ac.soft}`}>
          <CatIcon className="w-4 h-4" />
        </span>

        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <a
              href={tool.url}
              target={isNativeApp ? undefined : '_blank'}
              rel={isNativeApp ? undefined : 'noopener noreferrer'}
              onClick={(e) => openToolInContext(e, tool)}
              className="font-semibold text-[13.5px] text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug truncate"
            >
              {tool.title}
            </a>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => copyLink(tool.slug, tool.url)}
                aria-label={`Copy ${tool.title}`}
                className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(tool.slug)}
                aria-label={`Favorite ${tool.title}`}
                className="p-1 rounded text-zinc-400 hover:text-rose-500 cursor-pointer"
              >
                <Heart className={`w-3 h-3 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>

          <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {tool.desc}
          </p>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
              {BUILTIN_TOOLS.has(tool.slug) ? 'built-in · offline' : tool.categories.slice(0, 2).join(' · ')}
            </span>
            <a
              href={tool.url}
              target={isNativeApp ? undefined : '_blank'}
              rel={isNativeApp ? undefined : 'noopener noreferrer'}
              onClick={(e) => openToolInContext(e, tool)}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0"
            >
              Open <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    );
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 shrink-0">
        <button type="button" onClick={() => selectView('home')} className="flex items-center gap-2.5 cursor-pointer">
          <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center">
            <Wrench className="w-3.5 h-3.5" />
          </span>
          <span className="font-bold text-[15px] tracking-tight">ToolBox Suite</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setCmdOpen(true);
          }}
          className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs flex items-center justify-between hover:border-zinc-300 dark:hover:border-zinc-700 cursor-pointer"
        >
          <span className="flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Search everything</span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950">⌘K</kbd>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto slim-scroll px-2.5 pb-4 space-y-5">
        <div className="space-y-0.5">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'all', label: 'All tools', icon: LayoutGrid, count: tools.length },
            { id: 'recent', label: 'Recent', icon: Clock, count: recent.length || null },
            { id: 'saved', label: 'Favorites', icon: Heart, count: favorites.length || null },
            { id: 'settings', label: 'Settings & Updates', icon: Settings },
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
                <span className="flex items-center gap-2.5"><Icon className="w-4 h-4 opacity-85" />{item.label}</span>
                {item.count !== null && item.count !== undefined && (
                  <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-zinc-300' : 'text-zinc-400'}`}>{item.count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div>
          <div className="px-2.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Tools</div>
          <div className="space-y-0.5">
            {categories.map((cat) => {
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
                  <span className="flex items-center gap-2.5"><Icon className="w-3.5 h-3.5 opacity-85" />{cat.name}</span>
                  <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-zinc-300' : 'text-zinc-400'}`}>{cat.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 space-y-2 shrink-0">
        {syncMsg && (
          <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 px-1 truncate">
            {syncMsg}
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => selectView('settings')}
            title="Settings & Updates"
            className="h-7 px-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 text-[11px] font-mono flex items-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
            v{installedVersionName}
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="h-7 px-2.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-medium flex items-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 transition-colors">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0d0d10] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full bg-white dark:bg-[#0d0d10] border-r border-zinc-200 dark:border-zinc-800 shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <button type="button" onClick={() => selectView('home')} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer">Home</button>
              {view !== 'home' && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className="font-semibold truncate">{pageLabel}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isNativeApp && (
              <a
                href={apkDownloadUrl}
                download="ToolBox-Suite.apk"
                className="h-8 px-2.5 sm:px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Get App</span>
                <span className="sm:hidden">APK</span>
              </a>
            )}
            {view !== 'tool-images-to-pdf' && (
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="h-8 px-2.5 sm:px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs flex items-center gap-2 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden sm:inline font-mono text-[10px] px-1 py-0.5 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700">⌘K</kbd>
              </button>
            )}
            <button
              type="button"
              disabled={syncing}
              onClick={() => checkRemoteUpdates(true)}
              aria-label="Refresh tools and check updates"
              title="Refresh & check updates"
              className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-300 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => selectView('settings')}
              aria-label="Settings & Updates"
              className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="lg:hidden w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {/* Pull-to-Refresh Indicator */}
          {pullDist > 12 && (
            <div className="flex justify-center -mt-3 -mb-3">
              <div className="px-3 py-1.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 shadow-md">
                <RefreshCw className={`w-3.5 h-3.5 ${pullDist >= 56 ? 'animate-spin' : ''}`} />
                {pullDist >= 56 ? 'Release to refresh' : 'Pull to refresh'}
              </div>
            </div>
          )}

          {/* Global Sync / Refresh Toast */}
          {syncMsg && view !== 'settings' && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold shadow-lg inline-flex items-center gap-2 whitespace-nowrap">
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncMsg}
            </div>
          )}
          {/* Remote Update Banner (ONLY shown when remote versionCode > installed Android versionCode) */}
          {hasApkUpdate && (!updateDismissed || remoteConfig?.forceUpdate) && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Download className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-white">
                      Update available — v{remoteConfig.latestVersion}
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-300">
                      {apkUpdateState.message || remoteConfig.releaseNotes}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={apkUpdateState.status === 'downloading'}
                    onClick={triggerInAppUpdate}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {apkUpdateState.status === 'downloading'
                      ? `${apkUpdateState.percent}%`
                      : 'Update Now'}
                  </button>
                  {!remoteConfig.forceUpdate && apkUpdateState.status !== 'downloading' && (
                    <button type="button" onClick={() => setUpdateDismissed(true)} className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer" aria-label="Dismiss update">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              {apkUpdateState.status === 'downloading' && (
                <div className="h-1.5 w-full rounded-full bg-indigo-500/20 overflow-hidden">
                  <div className="h-full bg-indigo-600 transition-all duration-150" style={{ width: `${apkUpdateState.percent}%` }} />
                </div>
              )}
            </div>
          )}

          {/* Remote Announcement Banner */}
          {remoteConfig?.announcement && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs sm:text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>{remoteConfig.announcement}</span>
            </div>
          )}

          {/* Maintenance Mode Gate */}
          {/* Maintenance Mode Gate */}
          {/* Built-in Native Offline Images to PDF Tool */}
          {view === 'tool-images-to-pdf' ? (
            <ImageToPdfTool
              isNativeApp={isNativeApp}
              onBack={() => {
                if (window.__toolboxHandleBack && window.__toolboxHandleBack()) return;
                selectView('pdf');
              }}
            />
          ) : isMaintenance ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-12 text-center space-y-2">
              <h1 className="text-2xl font-bold">Under Maintenance</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {remoteConfig?.maintenanceMessage || 'Please check back shortly.'}
              </p>
            </div>
          ) : view === 'settings' ? (
            <section className="space-y-5 max-w-3xl">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Settings &amp; Updates</h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Check for new app versions, sync the live tools catalog, and manage local preferences.
                </p>
              </div>

              {/* App Version & Update Card */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">Android App Version</div>
                    <div className="text-2xl font-extrabold mt-0.5 flex items-center gap-2.5 flex-wrap">
                      <span>v{installedVersionName}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                        Build {installedVersionCode}
                      </span>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${hasApkUpdate ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {hasApkUpdate ? `Update v${remoteConfig.latestVersion} available` : 'Up to date'}
                  </span>
                </div>

                {apkUpdateState.status === 'downloading' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      <span>{apkUpdateState.message || 'Downloading update...'}</span>
                      <span className="font-mono">{apkUpdateState.percent}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all duration-150" style={{ width: `${apkUpdateState.percent}%` }} />
                    </div>
                  </div>
                )}

                {apkUpdateState.message && apkUpdateState.status !== 'downloading' && (
                  <div className={`text-xs font-medium ${apkUpdateState.status === 'error' ? 'text-rose-500' : 'text-indigo-600 dark:text-indigo-400'}`}>
                    {apkUpdateState.message}
                  </div>
                )}

                {remoteConfig?.releaseNotes && (
                  <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 p-3.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    <div className="font-semibold text-zinc-900 dark:text-white mb-1">Latest release notes</div>
                    {remoteConfig.releaseNotes}
                  </div>
                )}

                {syncMsg && (
                  <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{syncMsg}</div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={() => checkRemoteUpdates(true)}
                    className="h-10 px-4 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    Check for Updates
                  </button>

                  {hasApkUpdate && (
                    <button
                      type="button"
                      disabled={apkUpdateState.status === 'downloading'}
                      onClick={triggerInAppUpdate}
                      className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {apkUpdateState.status === 'downloading'
                        ? `Downloading ${apkUpdateState.percent}%...`
                        : `Update Now (v${remoteConfig.latestVersion})`}
                    </button>
                  )}

                  {!isNativeApp && !hasApkUpdate && (
                    <a
                      href={apkDownloadUrl}
                      download="ToolBox-Suite.apk"
                      className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition"
                    >
                      <Download className="w-4 h-4" />
                      Download APK (v{remoteConfig?.latestVersion || installedVersionName})
                    </a>
                  )}

                  {!isNativeApp && (
                    <a
                      href={releasePageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200"
                    >
                      Release Page <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Remote Catalog Card */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold">Live Tools Catalog</h2>
                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {tools.length} tools across {categories.length} categories · Auto-syncs without reinstalling APK.
                  </p>
                  {lastSyncedAt && (
                    <div className="text-[11px] font-mono text-zinc-400 mt-1">Last synced: {lastSyncedAt}</div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => checkRemoteUpdates(true)}
                  className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
              </div>

              {/* Preferences & Storage */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold">Appearance &amp; Local Data</h2>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">Theme</div>
                    <div className="text-xs text-zinc-500">Switch between dark and light workspace.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                    className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      setRecent([]);
                      localStorage.removeItem('toolbox_recent');
                      setSyncMsg('Recent history cleared');
                      setTimeout(() => setSyncMsg(''), 2500);
                    }}
                    className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Recent ({recent.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFavorites([]);
                      localStorage.removeItem('toolbox_favorites');
                      setSyncMsg('Favorites cleared');
                      setTimeout(() => setSyncMsg(''), 2500);
                    }}
                    className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Favorites ({favorites.length})
                  </button>
                </div>
              </div>
            </section>
          ) : view === 'home' && !search.trim() ? (
            <>
              <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10] p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {tools.length} free tools
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                    {categories.length} categories
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Everything you need, neatly grouped.</h1>
                <p className="text-sm sm:text-[15px] text-zinc-500 dark:text-zinc-400 mt-2 max-w-2xl">
                  Pick a category to explore Featured spotlights, Popular shortcuts, and the full tool directory.
                </p>
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="relative flex-1 max-w-xl">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search PDF merge, regex tester, photo editor..."
                      className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  {!isNativeApp && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                      <a
                        href={apkDownloadUrl}
                        download="ToolBox-Suite.apk"
                        className="h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
                      >
                        <Download className="w-4 h-4" />
                        Download APK (v{remoteConfig?.latestVersion || APP_VERSION})
                      </a>
                      <a
                        href={releasePageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                      >
                        Release Page <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </section>

              {recentTools.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold flex items-center gap-2"><Clock className="w-4 h-4 text-zinc-400" /> Recent</h2>
                    <button type="button" onClick={() => selectView('recent')} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer">View all →</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {recentTools.map((t) => renderCompactCard(t))}
                  </div>
                </section>
              )}

              <section>
                <h2 className="text-base font-bold mb-3.5">Featured</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {homeFeatured.map((t) => renderFeaturedCard(t))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-base font-bold">Categories</h2>
                  <button type="button" onClick={() => selectView('all')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                    All {tools.length} tools →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {categories.map((cat) => {
                    const Icon = ICON_MAP[cat.icon] || Wrench;
                    const ac = CAT_ACCENT[cat.id];
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => selectView(cat.id)}
                        className="group text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101014] hover:border-zinc-400 dark:hover:border-zinc-600 transition flex flex-col gap-2.5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`w-9 h-9 rounded-lg border flex items-center justify-center ${ac.soft}`}>
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">{cat.count}</span>
                        </div>
                        <div>
                          <div className="font-bold text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{cat.name}</div>
                          <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2">{cat.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          ) : activeCategory && !search.trim() ? (
            /* 3-TIER CATEGORY PAGE (Featured -> Popular Pills -> All Tools) */
            <>
              <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800/80">
                <div className="flex items-start gap-4">
                  <span className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${accent.soft}`}>
                    {React.createElement(ICON_MAP[activeCategory.icon] || Wrench, { className: 'w-6 h-6' })}
                  </span>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{accent.title}</h1>
                      <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {categoryAllTools.length} tools
                      </span>
                    </div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{activeCategory.description}</p>
                  </div>
                </div>

                <div className="relative w-full sm:w-64 shrink-0">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${activeCategory.name.toLowerCase()}...`}
                    className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              </section>

              {/* Tier 1: Featured */}
              <section>
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  Featured
                </h2>
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${categoryFeatured.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-3.5`}>
                  {categoryFeatured.map((t) => renderFeaturedCard(t, activeCategory.id))}
                </div>
              </section>

              {/* Tier 2: Popular quick pills */}
              {categoryPopular.length > 0 && (
                <section>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                    Popular
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {categoryPopular.map((t) => (
                      <a
                        key={t.slug}
                        href={t.url}
                        target={isNativeApp ? undefined : '_blank'}
                        rel={isNativeApp ? undefined : 'noopener noreferrer'}
                        onClick={(e) => openToolInContext(e, t)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101014] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                        {t.title}
                        <ArrowUpRight className="w-3 h-3 opacity-60" />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Tier 3: All Tools in Category */}
              <section>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    All {activeCategory.name} tools ({categoryAllTools.length})
                  </h2>
                  <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0.5">
                    <button type="button" onClick={() => setViewMode('grid')} className={`p-1.5 rounded cursor-pointer ${viewMode === 'grid' ? 'bg-zinc-100 dark:bg-zinc-800' : 'text-zinc-400'}`} aria-label="Grid"><LayoutGrid className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setViewMode('list')} className={`p-1.5 rounded cursor-pointer ${viewMode === 'list' ? 'bg-zinc-100 dark:bg-zinc-800' : 'text-zinc-400'}`} aria-label="List"><List className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categoryAllTools.map((t) => renderCompactCard(t, activeCategory.id))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101014] divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
                    {categoryAllTools.map((tool) => (
                      <div key={tool.slug} className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                        <a href={tool.url} target={isNativeApp ? undefined : '_blank'} rel={isNativeApp ? undefined : 'noopener noreferrer'} onClick={(e) => openToolInContext(e, tool)} className="min-w-0 flex-1 flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${accent.dot}`} />
                          <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">{tool.title}</div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{tool.desc}</div>
                          </div>
                        </a>
                        <a href={tool.url} target={isNativeApp ? undefined : '_blank'} rel={isNativeApp ? undefined : 'noopener noreferrer'} onClick={(e) => openToolInContext(e, tool)} className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium inline-flex items-center gap-1 shrink-0">
                          Open <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : (
            /* ALL / SEARCH / RECENT / FAVORITES VIEW */
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">{search.trim() ? 'Search results' : pageLabel}</h1>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{visibleTools.length} tool{visibleTools.length === 1 ? '' : 's'}</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter tools..." className="w-full h-9 pl-9 pr-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs outline-none focus:border-indigo-500" />
                  {search && <button type="button" onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 cursor-pointer"><X className="w-3.5 h-3.5" /></button>}
                </div>
              </div>
              {visibleTools.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101014] p-12 text-center text-sm text-zinc-500">
                  No matching tools found.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visibleTools.map((t) => renderCompactCard(t, activeCategory?.id))}
                </div>
              )}
            </section>
          )}
        </main>

        <footer className="border-t border-zinc-200 dark:border-zinc-800/80 py-5 px-6 text-center text-xs text-zinc-500">
          ToolBox Suite by Khushal Jangid · Curated external links directory — tools open in a new tab.
        </footer>
      </div>

      {/* ⌘K Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4" onClick={() => setCmdOpen(false)}>
          <div className="w-full max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2.5 px-4 h-12 border-b border-zinc-200 dark:border-zinc-800">
              <Search className="w-4 h-4 text-zinc-400" />
              <input ref={cmdInputRef} type="text" value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder="Jump to any tool..." className="flex-1 bg-transparent text-sm outline-none" />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-400">ESC</kbd>
            </div>
            <div className="max-h-80 overflow-y-auto slim-scroll p-2 space-y-0.5">
              {cmdResults.map((t) => (
                <a
                  key={t.slug}
                  href={t.url}
                  target={isNativeApp ? undefined : '_blank'}
                  rel={isNativeApp ? undefined : 'noopener noreferrer'}
                  onClick={(e) => { setCmdOpen(false); openToolInContext(e, t); }}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{t.title}</div>
                    <div className="text-xs text-zinc-500 truncate">{t.desc}</div>
                  </div>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 capitalize shrink-0">{t.categories[0]}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
