/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  ExternalLink,
  Globe,
  GraduationCap,
  Landmark,
  Mail,
  MapPin,
  Menu,
  Moon,
  Newspaper,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  EXAM_CATEGORIES,
  GOV_EXAMS_BY_LANG,
  type ExamCategory,
} from './examsData';
import {
  INDIAN_STATE_NAMES,
  LANGUAGE_OPTIONS,
  SAMPLE_NEWS_BY_LANG,
  SCHEMES_BY_LANG,
  TRANSLATIONS,
  type Language,
  type NewsArticle,
  type NewsTab,
  type SchemeCategory,
  type UIStrings,
} from './translations';
import {
  SEED_AI_BLOGS_BY_LANG,
  SEED_EPAPER_BY_LANG,
  getTodayDateKey,
  isValidDateKey,
  type AiToolBlogPost,
  type EpaperEdition,
} from './dailyArchiveData';
import { AiToolsBlogSection, EpaperSection } from './DailyArchiveSections';
import { AdminNewsroomModal } from './AdminNewsroomModal';
import { SeoFaqSection } from './SeoFaqSection';
import {
  auth,
  fetchPublishedAdminNews,
  fetchPublishedAiBlogs,
  fetchPublishedEpaperEditions,
  isVerifiedAdmin,
  onAuthStateChanged,
  saveAiBlogPost,
  saveEpaperEdition,
  signInEditor,
  signOutEditor,
  testConnection,
  type StoredAdminNewsDoc,
  type User,
} from './firebase';

// ============================================================================
// CONFIG (Server-side /api/live-news handles GNews, PIB & RSS feeds securely)
// ============================================================================
const LIVE_NEWS_ENDPOINT = '/api/live-news';
const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes localStorage cache
const AUTO_POLL_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes automatic live refresh
const LOGO_PATH = '/assets/aistudio/WhatsApp_Image_2026-11-23_at_2.56.38_PM_8cf88866.jpeg';

interface LiveUpdateItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url: string;
}

const SOCIAL_LINKS = {
  youtube: 'https://www.youtube.com/channel/UCtZUk33toJW0GG5t2VBehvA',
  facebook: 'https://www.facebook.com/NEWSFILEDIGITALWORLD',
  instagram:
    'https://www.instagram.com/newsfiledigitalworld?utm_source=ig_web_button_share_sheet&jplx=ZDNlZDc0MzIxNw==',
  x: 'https://x.com/NewsfileDigital',
};

// ============================================================================
// CATEGORY & STATE LISTS
// ============================================================================
const NEWS_TABS: NewsTab[] = [
  'All',
  'National',
  'State',
  'World',
  'Business',
  'Sports',
  'Technology',
  'Health',
];

const SCHEME_CATEGORIES: SchemeCategory[] = [
  'All',
  'Agriculture',
  'Health',
  'Education',
  'Housing',
  'Women & Child',
  'Employment',
  'Business/Loans',
  'Pension',
];

const INDIAN_STATES = [
  'All India',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const DATE_LOCALE_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
function formatRelativeTime(isoDate: string, lang: Language, t: UIStrings): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return t.time.recently;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return t.time.justNow;
  if (diffMins < 60) return `${diffMins}${t.time.minsAgo}`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}${t.time.hoursAgo}`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}${t.time.daysAgo}`;
  return date.toLocaleDateString(DATE_LOCALE_MAP[lang], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatFullDate(isoDate: string, lang: Language): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(DATE_LOCALE_MAP[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getLocalizedStateLabel(state: string, lang: Language): string {
  return INDIAN_STATE_NAMES[lang]?.[state] || state;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

// ============================================================================
// TRANSPARENT LOGO COMPONENT (Removes white JPEG background cleanly)
// ============================================================================
let cachedTransparentLogoUrl: string | null = null;

function BrandLogo({
  className = '',
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  const [transparentSrc, setTransparentSrc] = useState<string | null>(
    cachedTransparentLogoUrl
  );

  useEffect(() => {
    if (cachedTransparentLogoUrl) {
      setTransparentSrc(cachedTransparentLogoUrl);
      return;
    }

    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Compute whiteness from green/blue channels (red text has very low G & B)
            const whiteness = (g + b) / (2 * 255);

            if (whiteness >= 0.86) {
              data[idx + 3] = 0;
            } else if (whiteness <= 0.18) {
              data[idx] = Math.max(r, 225);
              data[idx + 1] = 6;
              data[idx + 2] = 0;
              data[idx + 3] = 255;
            } else {
              const alphaNorm = (0.86 - whiteness) / (0.86 - 0.18);
              data[idx] = 225;
              data[idx + 1] = 6;
              data[idx + 2] = 0;
              data[idx + 3] = Math.round(alphaNorm * 255);
            }

            if (data[idx + 3] > 12) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Crop tight around the wordmark with a 4px padding
        const pad = 4;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
        const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cropW > 0 ? cropW : w;
        outCanvas.height = cropH > 0 ? cropH : h;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) return;

        if (cropW > 0 && cropH > 0) {
          outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
        } else {
          outCtx.drawImage(canvas, 0, 0);
        }

        const dataUrl = outCanvas.toDataURL('image/png');
        cachedTransparentLogoUrl = dataUrl;
        if (active) {
          setTransparentSrc(dataUrl);
        }
      } catch {
        // Fallback keeps original image
      }
    };
    img.src = LOGO_PATH;

    return () => {
      active = false;
    };
  }, []);

  if (transparentSrc) {
    return <img src={transparentSrc} alt="NEWS FILE" className={className} />;
  }

  if (onDark) {
    return (
      <span className="inline-block bg-white px-2.5 py-1 rounded-md">
        <img src={LOGO_PATH} alt="NEWS FILE" className={className} />
      </span>
    );
  }

  return (
    <img
      src={LOGO_PATH}
      alt="NEWS FILE"
      className={`${className} mix-blend-multiply dark:mix-blend-normal dark:rounded-md dark:bg-white dark:px-1.5 dark:py-0.5`}
    />
  );
}

// ============================================================================
// RESILIENT IMAGE COMPONENT (Zero-Broken-Image Policy)
// ============================================================================
function NewsImage({
  src,
  alt,
  categoryLabel,
  className = '',
}: {
  src: string;
  alt: string;
  categoryLabel: string;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F5F5] dark:bg-[#18181B] text-neutral-500 dark:text-neutral-400 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Newspaper className="w-8 h-8 text-[#E10600] mb-2 opacity-80" strokeWidth={1.75} />
        <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
          {categoryLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  // Language state (English, Hindi, Gujarati) — honors ?lang= query param then localStorage
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      if (urlLang === 'en' || urlLang === 'hi' || urlLang === 'gu') return urlLang;
      const saved = localStorage.getItem('newsfile_lang');
      if (saved === 'en' || saved === 'hi' || saved === 'gu') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('newsfile_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Navigation & Search UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // News state
  const [activeTab, setActiveTab] = useState<NewsTab>('All');
  const [articles, setArticles] = useState<NewsArticle[]>(() => SAMPLE_NEWS_BY_LANG[language]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [apiNoticeKey, setApiNoticeKey] = useState<'none' | 'nokey' | 'error'>('none');
  const [newsSyncedAt, setNewsSyncedAt] = useState<string | null>(null);
  const [newsRefreshTick, setNewsRefreshTick] = useState(0);
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);

  // Government Schemes state + Daily Live Scheme Updates
  const [schemeCategory, setSchemeCategory] = useState<SchemeCategory>('All');
  const [schemeState, setSchemeState] = useState<string>('All India');
  const [schemeSearch, setSchemeSearch] = useState<string>('');
  const [expandedSchemeIds, setExpandedSchemeIds] = useState<Record<string, boolean>>({});
  const [liveSchemeUpdates, setLiveSchemeUpdates] = useState<LiveUpdateItem[]>([]);
  const [isLoadingSchemeUpdates, setIsLoadingSchemeUpdates] = useState(false);
  const [schemesSyncedAt, setSchemesSyncedAt] = useState<string | null>(null);
  const [schemesRefreshTick, setSchemesRefreshTick] = useState(0);

  // Government Exams state + Daily Live Exam Alerts
  const [examCategory, setExamCategory] = useState<ExamCategory>('All');
  const [examState, setExamState] = useState<string>('All India');
  const [examSearch, setExamSearch] = useState<string>('');
  const [includeAllIndiaExams, setIncludeAllIndiaExams] = useState<boolean>(true);
  const [visibleExamsCount, setVisibleExamsCount] = useState<number>(6);
  const [expandedExamIds, setExpandedExamIds] = useState<Record<string, boolean>>({});
  const [liveExamUpdates, setLiveExamUpdates] = useState<LiveUpdateItem[]>([]);
  const [isLoadingExamUpdates, setIsLoadingExamUpdates] = useState(false);
  const [examsSyncedAt, setExamsSyncedAt] = useState<string | null>(null);
  const [examsRefreshTick, setExamsRefreshTick] = useState(0);

  // Daily E-Paper, Daily AI Tools Blog & Admin Newsroom state (Date-wise Firestore archives)
  const [epaperDate, setEpaperDate] = useState<string>(() => getTodayDateKey());
  const [blogDate, setBlogDate] = useState<string>(() => getTodayDateKey());
  const [cloudEpaperEditions, setCloudEpaperEditions] = useState<EpaperEdition[]>([]);
  const [cloudAiBlogs, setCloudAiBlogs] = useState<AiToolBlogPost[]>([]);
  const [cloudAdminNews, setCloudAdminNews] = useState<StoredAdminNewsDoc[]>([]);
  const [adminStudioOpen, setAdminStudioOpen] = useState(false);
  const [adminStudioTab, setAdminStudioTab] = useState<'news' | 'epaper' | 'ai-blog'>('news');
  const [editorUser, setEditorUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const t = TRANSLATIONS[language];
  const localizedSampleNews = SAMPLE_NEWS_BY_LANG[language];
  const localizedSchemes = SCHEMES_BY_LANG[language];
  const localizedExams = GOV_EXAMS_BY_LANG[language];

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('newsfile_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  // Sync language attribute and localStorage
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('newsfile_lang', language);
    } catch {
      // ignore storage errors
    }

    // If user is currently reading a sample article, translate it in place;
    // otherwise close a live article from another language so languages never mix
    setSelectedArticle((prev) => {
      if (!prev) return null;
      const matchingTranslated = SAMPLE_NEWS_BY_LANG[language].find((a) => a.id === prev.id);
      if (matchingTranslated) return matchingTranslated;
      if (prev.id.startsWith(`pib-${language}-`) || prev.id.startsWith(`gnews-${language}-`)) {
        return prev;
      }
      return null;
    });
  }, [language]);

  // Initialize Firebase connection check and editor auth state
  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setEditorUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load published date-wise E-Paper editions, Daily AI Tools blogs, and Admin News from Firestore
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    const loadArchives = async () => {
      try {
        const [editions, blogs, publishedNews] = await Promise.all([
          fetchPublishedEpaperEditions(language),
          fetchPublishedAiBlogs(language),
          fetchPublishedAdminNews(language),
        ]);
        if (!cancelled) {
          setCloudEpaperEditions(editions as EpaperEdition[]);
          setCloudAiBlogs(blogs as AiToolBlogPost[]);
          setCloudAdminNews(publishedNews);
        }
      } catch {
        // Keep built-in curated archive seamlessly if Firestore is empty or offline
      }
    };

    void loadArchives();
    return () => {
      cancelled = true;
    };
  }, [authReady, language]);

  // Deep-link handling for ?scheme=<name>, ?exam=<name>, ?news=<id> (and #scheme-/#exam- hashes)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace(/^#/, '');

    const rawScheme =
      params.get('scheme') || (hash.startsWith('scheme-') ? hash.slice('scheme-'.length) : '');
    const rawExam =
      params.get('exam') || (hash.startsWith('exam-') ? hash.slice('exam-'.length) : '');
    const rawNews = params.get('news') || '';

    if (rawScheme) {
      const normalized = toSlug(decodeURIComponent(rawScheme));
      const enSchemes = SCHEMES_BY_LANG.en;
      const matchedEn =
        enSchemes.find((s) => s.id === rawScheme || toSlug(s.id) === normalized) ||
        enSchemes.find((s) => toSlug(s.name) === normalized) ||
        enSchemes.find(
          (s) =>
            normalized.length >= 4 &&
            (toSlug(s.id).includes(normalized) ||
              normalized.includes(toSlug(s.id)) ||
              toSlug(s.name).includes(normalized))
        );

      setSchemeCategory('All');
      setSchemeState('All India');
      setSchemeSearch('');

      if (matchedEn) {
        const localizedMatch =
          SCHEMES_BY_LANG[language].find((s) => s.id === matchedEn.id) || matchedEn;
        const cardDomId = `scheme-${matchedEn.id}`;
        setExpandedSchemeIds((prev) => ({ ...prev, [matchedEn.id]: true }));
        setHighlightedCardId(cardDomId);
        document.title = `${localizedMatch.name} — NEWS FILE`;
        window.setTimeout(() => {
          const el = document.getElementById(cardDomId) || document.getElementById('schemes');
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 160);
      } else {
        window.setTimeout(() => {
          document.getElementById('schemes')?.scrollIntoView({ behavior: 'smooth' });
        }, 160);
      }
      return;
    }

    if (rawExam) {
      const normalized = toSlug(decodeURIComponent(rawExam));
      const enExams = GOV_EXAMS_BY_LANG.en;
      const matchedEn =
        enExams.find((ex) => ex.id === rawExam || toSlug(ex.id) === normalized) ||
        enExams.find((ex) => toSlug(ex.title) === normalized) ||
        enExams.find(
          (ex) =>
            normalized.length >= 4 &&
            (toSlug(ex.id).includes(normalized) ||
              normalized.includes(toSlug(ex.id)) ||
              toSlug(ex.title).includes(normalized))
        );

      setExamCategory('All');
      setExamState('All India');
      setExamSearch('');
      setIncludeAllIndiaExams(true);
      setVisibleExamsCount(GOV_EXAMS_BY_LANG[language].length);

      if (matchedEn) {
        const localizedMatch =
          GOV_EXAMS_BY_LANG[language].find((ex) => ex.id === matchedEn.id) || matchedEn;
        const cardDomId = `exam-${matchedEn.id}`;
        setExpandedExamIds((prev) => ({ ...prev, [matchedEn.id]: true }));
        setHighlightedCardId(cardDomId);
        document.title = `${localizedMatch.title} — NEWS FILE`;
        window.setTimeout(() => {
          const el = document.getElementById(cardDomId) || document.getElementById('govt-exams');
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 180);
      } else {
        window.setTimeout(() => {
          document.getElementById('govt-exams')?.scrollIntoView({ behavior: 'smooth' });
        }, 180);
      }
      return;
    }

    if (rawNews) {
      const normalized = toSlug(decodeURIComponent(rawNews));
      const match =
        SAMPLE_NEWS_BY_LANG[language].find(
          (a) => a.id === rawNews || toSlug(a.id) === normalized || toSlug(a.title) === normalized
        ) ||
        SAMPLE_NEWS_BY_LANG.en.find(
          (a) => a.id === rawNews || toSlug(a.id) === normalized || toSlug(a.title) === normalized
        );
      if (match) {
        const localized = SAMPLE_NEWS_BY_LANG[language].find((a) => a.id === match.id) || match;
        setSelectedArticle(localized);
        document.title = `${localized.title} — NEWS FILE`;
      }
      return;
    }

    const rawEpaper = params.get('epaper') || '';
    if (rawEpaper && isValidDateKey(rawEpaper)) {
      setEpaperDate(rawEpaper);
      document.title = `E-Paper ${rawEpaper} — NEWS FILE`;
      window.setTimeout(() => {
        document.getElementById('epaper')?.scrollIntoView({ behavior: 'smooth' });
      }, 180);
      return;
    }

    const rawBlog = params.get('blog') || '';
    if (rawBlog && isValidDateKey(rawBlog)) {
      setBlogDate(rawBlog);
      document.title = `AI Tools Blog ${rawBlog} — NEWS FILE`;
      window.setTimeout(() => {
        document.getElementById('ai-blog')?.scrollIntoView({ behavior: 'smooth' });
      }, 180);
      return;
    }

    const rawSearch = params.get('q') || '';
    if (rawSearch.trim()) {
      setGlobalSearchQuery(rawSearch.trim().slice(0, 120));
      setSearchOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep SEO title, description, canonical, and OpenGraph tags synced dynamically
  useEffect(() => {
    const setMeta = (selector: string, attr: 'content' | 'href', val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };

    const pageUrl = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    const defaultTitle =
      language === 'hi'
        ? 'NEWS FILE — समाचार, दैनिक ई-पेपर, सरकारी योजना व परीक्षा'
        : language === 'gu'
        ? 'NEWS FILE — સમાચાર, દૈનિક ઈ-પેપર, યોજના અને પરીક્ષા'
        : 'NEWS FILE — India News, E-Paper, Schemes & Exams';
    const defaultDesc =
      language === 'hi'
        ? 'ताज़ा भारत समाचार, दैनिक 4-पेज ई-पेपर, डेली AI टूल ब्लॉग, सरकारी योजनाएं और सरकारी परीक्षा अलर्ट हिंदी, अंग्रेज़ी व गुजराती में पढ़ें।'
        : language === 'gu'
        ? 'તાજા ભારત સમાચાર, દૈનિક 4-પેજ ઈ-પેપર, AI ટૂલ બ્લોગ, સરકારી યોજનાઓ અને સરકારી પરીક્ષાઓ ગુજરાતી, હિન્દી અને અંગ્રેજીમાં વાંચો.'
        : 'Read live India news, daily 4-page E-Paper, AI tools blog, Sarkari Yojana & Govt Exams in English, Hindi & Gujarati on NEWS FILE.';

    const title = selectedArticle ? `${selectedArticle.title} — NEWS FILE` : defaultTitle;
    const desc = selectedArticle
      ? `${selectedArticle.summary} — NEWS FILE`.slice(0, 160)
      : defaultDesc;

    document.title = title;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', pageUrl);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', desc);
    setMeta('link[rel="canonical"]', 'href', pageUrl);
  }, [language, selectedArticle]);

  // Fetch live news automatically (GNews if key provided, otherwise built-in live RSS auto-feed)
  useEffect(() => {
    let cancelled = false;

    const loadCategoryNews = async (forceRefresh = false) => {
      setVisibleCount(6);
      const cacheKey = `newsfile_live_v4_${language}_${activeTab}`;
      const sampleForLang = SAMPLE_NEWS_BY_LANG[language];
      const fallbackForTab =
        activeTab === 'All'
          ? sampleForLang
          : sampleForLang.filter((item) => item.category === activeTab);

      if (!forceRefresh) {
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as {
              timestamp: number;
              updatedAt?: string;
              articles: NewsArticle[];
            };
            if (
              Date.now() - cached.timestamp < CACHE_DURATION_MS &&
              Array.isArray(cached.articles) &&
              cached.articles.length > 0
            ) {
              if (!cancelled) {
                setArticles(cached.articles);
                setNewsSyncedAt(cached.updatedAt || new Date(cached.timestamp).toISOString());
                setApiNoticeKey('none');
                setIsLoadingNews(false);
              }
              return;
            }
          }
        } catch {
          // Proceed to live fetch
        }
      }

      if (!cancelled) {
        setArticles(fallbackForTab.length > 0 ? fallbackForTab : sampleForLang);
      }
      setIsLoadingNews(true);
      setApiNoticeKey('none');

      try {
        const response = await fetch(
          `${LIVE_NEWS_ENDPOINT}?category=${encodeURIComponent(activeTab)}&lang=${encodeURIComponent(
            language
          )}${forceRefresh ? '&force=1' : ''}`
        );
        if (!response.ok) {
          throw new Error(`Live feed returned status ${response.status}`);
        }
        const data = (await response.json()) as {
          articles?: NewsArticle[];
          updatedAt?: string;
        };
        if (!Array.isArray(data.articles) || data.articles.length === 0) {
          throw new Error('No live articles returned.');
        }
        const mappedArticles = data.articles;
        const updatedAt = data.updatedAt || new Date().toISOString();

        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({
              timestamp: Date.now(),
              updatedAt,
              articles: mappedArticles,
            })
          );
        } catch {
          // ignore cache storage errors
        }

        if (!cancelled) {
          setArticles(mappedArticles);
          setNewsSyncedAt(updatedAt);
          setApiNoticeKey('none');
        }
      } catch {
        if (!cancelled) {
          setArticles(fallbackForTab.length > 0 ? fallbackForTab : sampleForLang);
          setApiNoticeKey('error');
        }
      } finally {
        if (!cancelled) {
          setIsLoadingNews(false);
        }
      }
    };

    void loadCategoryNews(newsRefreshTick > 0);
    const intervalId = window.setInterval(() => {
      void loadCategoryNews(true);
    }, AUTO_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activeTab, language, newsRefreshTick]);

  // Fetch Daily Live Government Scheme Announcements automatically
  useEffect(() => {
    let cancelled = false;

    const loadSchemeUpdates = async (forceRefresh = false) => {
      const cacheKey = `newsfile_updates_v3_schemes_${language}_${schemeState}`;
      if (!forceRefresh) {
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as {
              timestamp: number;
              updatedAt?: string;
              items: LiveUpdateItem[];
            };
            if (
              Date.now() - cached.timestamp < CACHE_DURATION_MS &&
              Array.isArray(cached.items) &&
              cached.items.length > 0
            ) {
              if (!cancelled) {
                setLiveSchemeUpdates(cached.items);
                setSchemesSyncedAt(cached.updatedAt || new Date(cached.timestamp).toISOString());
                setIsLoadingSchemeUpdates(false);
              }
              return;
            }
          }
        } catch {
          // ignore cache error
        }
      }

      if (!cancelled) setLiveSchemeUpdates([]);
      setIsLoadingSchemeUpdates(true);
      try {
        const res = await fetch(
          `/api/live-updates?type=schemes&lang=${encodeURIComponent(
            language
          )}&state=${encodeURIComponent(schemeState)}${forceRefresh ? '&force=1' : ''}`
        );
        if (!res.ok) throw new Error('Failed to fetch live scheme updates');
        const data = (await res.json()) as { items?: LiveUpdateItem[]; updatedAt?: string };
        const items = Array.isArray(data.items) ? data.items : [];
        const updatedAt = data.updatedAt || new Date().toISOString();

        if (items.length > 0) {
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({ timestamp: Date.now(), updatedAt, items })
            );
          } catch {
            // ignore cache error
          }
        }
        if (!cancelled) {
          setLiveSchemeUpdates(items);
          setSchemesSyncedAt(updatedAt);
        }
      } catch {
        // Keep previously loaded live updates if transient failure occurs
      } finally {
        if (!cancelled) {
          setIsLoadingSchemeUpdates(false);
        }
      }
    };

    void loadSchemeUpdates(schemesRefreshTick > 0);
    const intervalId = window.setInterval(() => {
      void loadSchemeUpdates(true);
    }, AUTO_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [language, schemeState, schemesRefreshTick]);

  // Fetch Daily Live Govt Exam & Recruitment Alerts automatically (state-aware)
  useEffect(() => {
    let cancelled = false;

    const loadExamUpdates = async (forceRefresh = false) => {
      const cacheKey = `newsfile_updates_v3_exams_${language}_${examState}`;
      if (!forceRefresh) {
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as {
              timestamp: number;
              updatedAt?: string;
              items: LiveUpdateItem[];
            };
            if (
              Date.now() - cached.timestamp < CACHE_DURATION_MS &&
              Array.isArray(cached.items) &&
              cached.items.length > 0
            ) {
              if (!cancelled) {
                setLiveExamUpdates(cached.items);
                setExamsSyncedAt(cached.updatedAt || new Date(cached.timestamp).toISOString());
                setIsLoadingExamUpdates(false);
              }
              return;
            }
          }
        } catch {
          // ignore cache error
        }
      }

      if (!cancelled) setLiveExamUpdates([]);
      setIsLoadingExamUpdates(true);
      try {
        const res = await fetch(
          `/api/live-updates?type=exams&lang=${encodeURIComponent(
            language
          )}&state=${encodeURIComponent(examState)}${forceRefresh ? '&force=1' : ''}`
        );
        if (!res.ok) throw new Error('Failed to fetch live exam updates');
        const data = (await res.json()) as { items?: LiveUpdateItem[]; updatedAt?: string };
        const items = Array.isArray(data.items) ? data.items : [];
        const updatedAt = data.updatedAt || new Date().toISOString();

        if (items.length > 0) {
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({ timestamp: Date.now(), updatedAt, items })
            );
          } catch {
            // ignore cache error
          }
        }
        if (!cancelled) {
          setLiveExamUpdates(items);
          setExamsSyncedAt(updatedAt);
        }
      } catch {
        // Keep previously loaded live updates if transient failure occurs
      } finally {
        if (!cancelled) {
          setIsLoadingExamUpdates(false);
        }
      }
    };

    void loadExamUpdates(examsRefreshTick > 0);
    const intervalId = window.setInterval(() => {
      void loadExamUpdates(true);
    }, AUTO_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [language, examState, examsRefreshTick]);

  // Universal share handler using Web Share API with clipboard copy fallback
  const handleShareContent = async (
    payload: { id: string; title: string; text: string; url: string },
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();

    if (navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url,
        });
        return;
      } catch {
        // User cancelled or share failed; try clipboard fallback
      }
    }

    try {
      await navigator.clipboard.writeText(`${payload.title}\n${payload.text}\n${payload.url}`);
      setCopiedId(payload.id);
      setTimeout(() => {
        setCopiedId((current) => (current === payload.id ? null : current));
      }, 2200);
    } catch {
      setCopiedId(payload.id);
      setTimeout(() => {
        setCopiedId((current) => (current === payload.id ? null : current));
      }, 2200);
    }
  };

  // News article share handler
  const handleShare = (article: NewsArticle, e?: React.MouseEvent) =>
    handleShareContent(
      {
        id: article.id,
        title: article.title,
        text: article.summary,
        url: article.url || `${window.location.origin}/?news=${encodeURIComponent(toSlug(article.title) || article.id)}`,
      },
      e
    );

  const openArticle = (article: NewsArticle) => {
    setSelectedArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (article.prid && article.content.length <= 2) {
      fetch(
        `/api/pib-article?prid=${encodeURIComponent(article.prid)}&lang=${encodeURIComponent(
          language
        )}`
      )
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            detail: {
              paragraphs?: string[];
              summary?: string;
              image?: string;
            } | null
          ) => {
            if (!detail || !Array.isArray(detail.paragraphs) || detail.paragraphs.length === 0) {
              return;
            }
            setSelectedArticle((current) => {
              if (!current || current.id !== article.id) return current;
              return {
                ...current,
                summary: detail.summary || current.summary,
                content: detail.paragraphs!,
                image: detail.image || current.image,
              };
            });
          }
        )
        .catch(() => {
          // keep initial article content gracefully
        });
    }
  };

  const scrollToSection = (sectionId: string, presetSchemeCat?: SchemeCategory) => {
    setSelectedArticle(null);
    setMobileMenuOpen(false);
    if (presetSchemeCat) {
      setSchemeCategory(presetSchemeCat);
    }
    setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 40);
  };

  const toggleSchemeSteps = (id: string) => {
    setExpandedSchemeIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Convert admin-published Firestore docs to NewsArticle items placed ahead of live/sample news
  const adminNewsArticles = useMemo<NewsArticle[]>(() => {
    return cloudAdminNews.map((item) => ({
      id: item.articleId,
      title: item.title,
      category: item.category,
      summary: item.summary,
      content: item.content.length > 0 ? item.content : [item.summary],
      image: item.image,
      source: item.source,
      publishedAt: `${item.dateKey}T09:00:00+05:30`,
      url: item.officialUrl || undefined,
      readTime: item.readTime || undefined,
    }));
  }, [cloudAdminNews]);

  const mergedPortalArticles = useMemo<NewsArticle[]>(() => {
    const tabFilteredAdmin =
      activeTab === 'All'
        ? adminNewsArticles
        : adminNewsArticles.filter((a) => a.category === activeTab);
    if (tabFilteredAdmin.length === 0) return articles;
    const seen = new Set(tabFilteredAdmin.map((a) => a.id));
    return [...tabFilteredAdmin, ...articles.filter((a) => !seen.has(a.id))];
  }, [adminNewsArticles, articles, activeTab]);

  // Filtered news using global header search query
  const filteredArticles = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return mergedPortalArticles;
    return mergedPortalArticles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        t.newsCategories[a.category].toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
    );
  }, [mergedPortalArticles, globalSearchQuery, t.newsCategories]);

  // Hero stories
  const heroPrimary = filteredArticles[0] || localizedSampleNews[0];
  const heroSecondary = filteredArticles.slice(1, 4);

  // Grid stories
  const gridArticles = filteredArticles.slice(0, visibleCount);
  const hasMoreArticles = visibleCount < filteredArticles.length;

  // Filtered Government Schemes
  const filteredSchemes = useMemo(() => {
    const combinedQuery = (schemeSearch || globalSearchQuery).trim().toLowerCase();
    return localizedSchemes.filter((scheme) => {
      const matchesCat = schemeCategory === 'All' || scheme.category === schemeCategory;
      const matchesState =
        schemeState === 'All India' ||
        scheme.state === 'All India' ||
        scheme.state.toLowerCase() === schemeState.toLowerCase();
      const matchesText =
        !combinedQuery ||
        scheme.name.toLowerCase().includes(combinedQuery) ||
        scheme.ministry.toLowerCase().includes(combinedQuery) ||
        scheme.description.toLowerCase().includes(combinedQuery) ||
        scheme.benefits.toLowerCase().includes(combinedQuery);
      return matchesCat && matchesState && matchesText;
    });
  }, [localizedSchemes, schemeCategory, schemeState, schemeSearch, globalSearchQuery]);

  const toggleExamDetails = (id: string) => {
    setExpandedExamIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered Government Exams (State-specific prioritized first when a state is picked)
  const filteredExams = useMemo(() => {
    const combinedQuery = (examSearch || globalSearchQuery).trim().toLowerCase();
    const matches = localizedExams.filter((exam) => {
      const matchesCat = examCategory === 'All' || exam.category === examCategory;
      const matchesState =
        examState === 'All India' ||
        exam.state.toLowerCase() === examState.toLowerCase() ||
        (includeAllIndiaExams && exam.state === 'All India');
      const matchesText =
        !combinedQuery ||
        exam.title.toLowerCase().includes(combinedQuery) ||
        exam.conductingBody.toLowerCase().includes(combinedQuery) ||
        exam.posts.toLowerCase().includes(combinedQuery) ||
        exam.qualification.toLowerCase().includes(combinedQuery) ||
        exam.state.toLowerCase().includes(combinedQuery) ||
        getLocalizedStateLabel(exam.state, language).toLowerCase().includes(combinedQuery);
      return matchesCat && matchesState && matchesText;
    });

    if (examState !== 'All India') {
      return [...matches].sort((a, b) => {
        const aExact = a.state.toLowerCase() === examState.toLowerCase() ? 0 : 1;
        const bExact = b.state.toLowerCase() === examState.toLowerCase() ? 0 : 1;
        return aExact - bExact;
      });
    }
    return matches;
  }, [localizedExams, examCategory, examState, includeAllIndiaExams, examSearch, globalSearchQuery, language]);

  const visibleExams = filteredExams.slice(0, visibleExamsCount);
  const hasMoreExams = visibleExamsCount < filteredExams.length;

  // Breaking ticker items (prioritizes admin breaking news, then live articles)
  const tickerItems = useMemo(() => {
    const breakingAdminIds = new Set(
      cloudAdminNews.filter((n) => n.isBreaking).map((n) => n.articleId)
    );
    const breakingFirst = adminNewsArticles.filter((a) => breakingAdminIds.has(a.id));
    const pool = mergedPortalArticles.length > 0 ? mergedPortalArticles : localizedSampleNews;
    const seen = new Set(breakingFirst.map((a) => a.id));
    return [...breakingFirst, ...pool.filter((a) => !seen.has(a.id))].slice(0, 7);
  }, [cloudAdminNews, adminNewsArticles, mergedPortalArticles, localizedSampleNews]);

  // Related articles for Article View
  const relatedArticles = useMemo(() => {
    if (!selectedArticle) return [];
    const pool = mergedPortalArticles.length > 3 ? mergedPortalArticles : localizedSampleNews;
    return pool.filter((a) => a.id !== selectedArticle.id).slice(0, 3);
  }, [selectedArticle, mergedPortalArticles, localizedSampleNews]);

  const apiNoticeText =
    apiNoticeKey === 'nokey'
      ? t.fallbackNoticeNoKey
      : apiNoticeKey === 'error'
      ? t.fallbackNoticeError
      : null;

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0D0D0E] text-[#111111] dark:text-[#F5F5F5] transition-colors duration-200">
      {/* ====================================================================
          1. STICKY HEADER
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-white dark:bg-[#0D0D0E] border-t-[3px] border-t-[#E10600] border-b border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top');
            }}
            className="shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600] rounded-md"
            aria-label="NEWS FILE Home"
          >
            <BrandLogo className="w-[106px] sm:w-[130px] md:w-[165px] h-auto max-h-9 sm:max-h-10 object-contain" />
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-3 text-[13px] font-medium text-neutral-700 dark:text-neutral-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('top-news')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.topNews}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('epaper')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer font-semibold text-[#E10600]"
            >
              {t.nav.epaper}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ai-blog')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.aiBlog}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('schemes', 'All')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.schemes}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('govt-exams')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.exams}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="whitespace-nowrap shrink-0 hover:text-[#E10600] transition-colors py-1 cursor-pointer"
            >
              {t.nav.about}
            </button>
          </nav>

          {/* Header Controls: Native 3-Language Segmented Toggle + Search + Theme + Hamburger */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label={t.languageLabel}
              className="inline-flex items-center rounded-lg border border-neutral-300 dark:border-neutral-700 bg-[#F5F5F5] dark:bg-[#1A1A1E] p-0.5 shrink-0"
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const isActive = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setLanguage(opt.code);
                      try {
                        const url = new URL(window.location.href);
                        url.searchParams.set('lang', opt.code);
                        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
                      } catch {
                        // ignore history errors
                      }
                    }}
                    className={`px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-[6px] text-[11px] sm:text-xs font-bold leading-none transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#E10600] text-white shadow-xs'
                        : 'text-[#111111] dark:text-[#E5E5E5] hover:text-[#E10600]'
                    }`}
                  >
                    <span className="sm:hidden">{opt.shortLabel}</span>
                    <span className="hidden sm:inline">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Close search bar' : 'Open search bar'}
              aria-expanded={searchOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-lg text-neutral-700 dark:text-neutral-200 hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 hover:text-[#E10600] transition-colors cursor-pointer"
            >
              {searchOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Search className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-lg text-neutral-700 dark:text-neutral-200 hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 hover:text-[#E10600] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminStudioTab('news');
                setAdminStudioOpen(true);
              }}
              aria-label="Admin Newsroom Login"
              className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isVerifiedAdmin(editorUser)
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#F5F5F5] dark:bg-[#1A1A1E] text-[#111111] dark:text-[#E5E5E5] border-neutral-300 dark:border-neutral-700 hover:border-[#E10600] hover:text-[#E10600]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {isVerifiedAdmin(editorUser)
                  ? language === 'hi'
                    ? 'न्यूज़रूम'
                    : language === 'gu'
                    ? 'ન્યૂઝરૂમ'
                    : 'Newsroom'
                  : language === 'hi'
                  ? 'एडमिन'
                  : language === 'gu'
                  ? 'એડમિન'
                  : 'Admin'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-lg text-neutral-700 dark:text-neutral-200 hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Search Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 bg-[#F5F5F5] dark:bg-[#141416] px-4 py-3">
            <div className="max-w-3xl mx-auto flex items-center gap-3">
              <Search className="w-4 h-4 text-neutral-500 shrink-0" />
              <input
                type="search"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                autoFocus
                className="w-full bg-white dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder:text-neutral-500 focus:outline-none focus:border-[#E10600]"
              />
              {globalSearchQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalSearchQuery('')}
                  className="text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-[#E10600] whitespace-nowrap shrink-0 px-2 py-1 cursor-pointer"
                >
                  {t.clear}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="xl:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0D0D0E] px-4 py-3 space-y-1"
          >
            {/* Quick 3-Language Buttons inside Mobile Drawer */}
            <div className="flex items-center gap-2 pb-3 mb-2 border-b border-neutral-200 dark:border-neutral-800">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    language === opt.code
                      ? 'bg-[#E10600] text-white'
                      : 'bg-[#F5F5F5] dark:bg-[#1A1A1E] text-neutral-700 dark:text-neutral-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {[
              { label: t.nav.home, action: () => scrollToSection('top') },
              { label: t.nav.topNews, action: () => scrollToSection('top-news') },
              { label: t.nav.epaper, action: () => scrollToSection('epaper') },
              { label: t.nav.aiBlog, action: () => scrollToSection('ai-blog') },
              { label: t.nav.schemes, action: () => scrollToSection('schemes', 'All') },
              { label: t.nav.exams, action: () => scrollToSection('govt-exams') },
              { label: t.nav.jobs, action: () => scrollToSection('schemes', 'Employment') },
              { label: t.nav.education, action: () => scrollToSection('schemes', 'Education') },
              { label: t.nav.about, action: () => scrollToSection('about') },
              { label: t.nav.contact, action: () => scrollToSection('contact') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 hover:text-[#E10600] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAdminStudioTab('news');
                setAdminStudioOpen(true);
              }}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#E10600] text-white text-sm font-bold cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {language === 'hi'
                ? 'एडमिन लॉगिन / न्यूज़रूम'
                : language === 'gu'
                ? 'એડમિન લોગિન / ન્યૂઝરૂમ'
                : 'Admin Login / Newsroom'}
            </button>
          </nav>
        )}
      </header>

      {/* ====================================================================
          2. BREAKING NEWS TICKER
      ==================================================================== */}
      <div className="bg-[#E10600] text-white border-b border-[#b90500]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center h-9 sm:h-10 overflow-hidden">
          <span className="shrink-0 bg-[#111111] text-white text-[10px] sm:text-[11px] font-bold tracking-wider uppercase px-2 sm:px-2.5 py-1 rounded-[4px] mr-2.5 sm:mr-4">
            {t.breaking}
          </span>
          <div className="ticker-wrapper relative flex-1 overflow-hidden">
            <div className="ticker-track items-center gap-10 text-xs sm:text-sm font-medium">
              {[...tickerItems, ...tickerItems].map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => openArticle(item)}
                  className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer flex items-center gap-3 text-left"
                >
                  <span>{item.title}</span>
                  <span aria-hidden="true" className="opacity-60">
                    /
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          MAIN CONTENT AREA (Article Page OR Portal Home)
      ==================================================================== */}
      <main id="top" className="flex-1">
        {selectedArticle ? (
          /* ================================================================
             9. ARTICLE DETAIL VIEW
          ================================================================ */
          <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-card-enter">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:text-[#E10600] transition-colors cursor-pointer py-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.backToNews}
              </button>

              <button
                type="button"
                onClick={() => handleShare(selectedArticle)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[#E10600] hover:text-[#E10600] transition-colors cursor-pointer"
              >
                {copiedId === selectedArticle.id ? (
                  <>
                    <Check className="w-4 h-4 text-[#E10600]" />
                    {t.linkCopied}
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    {t.shareStory}
                  </>
                )}
              </button>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <span className="bg-[#E10600] text-white font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-[4px]">
                  {t.newsCategories[selectedArticle.category]}
                </span>
                <span>{selectedArticle.source}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={selectedArticle.publishedAt}>
                  {formatFullDate(selectedArticle.publishedAt, language)}
                </time>
                {selectedArticle.readTime && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedArticle.readTime}</span>
                  </>
                )}
              </div>

              <h1
                className="mt-4 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.2] text-[#111111] dark:text-[#F5F5F5]"
                style={{ textWrap: 'balance' }}
              >
                {selectedArticle.title}
              </h1>

              <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-medium">
                {selectedArticle.summary}
              </p>
            </div>

            <figure className="mt-8">
              <div className="overflow-hidden rounded-[12px] bg-neutral-100 dark:bg-neutral-900 aspect-[16/9]">
                <NewsImage
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  categoryLabel={t.newsCategories[selectedArticle.category]}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-xs text-neutral-500 dark:text-neutral-400 italic">
                {t.reportingArchive} — {selectedArticle.source} (
                {t.newsCategories[selectedArticle.category]})
              </figcaption>
            </figure>

            <div className="mt-10 max-w-prose mx-auto space-y-6 font-editorial text-[18px] leading-[1.85] text-neutral-800 dark:text-neutral-200">
              {selectedArticle.content.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0 && language === 'en'
                      ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#E10600]'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              ))}

              {selectedArticle.url && /\.(gov|nic)\.in/i.test(selectedArticle.url) && (
                <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 font-sans">
                  <a
                    href={selectedArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#E10600] hover:underline"
                  >
                    {t.readOriginalReport}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>

            {/* Related Stories */}
            <section className="mt-16 pt-10 border-t border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-[#111111] dark:text-[#F5F5F5] mb-6">
                {t.moreFromNewsFile}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => openArticle(rel)}
                    className="group text-left bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                      <NewsImage
                        src={rel.image}
                        alt={rel.title}
                        categoryLabel={t.newsCategories[rel.category]}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#E10600]">
                        {t.newsCategories[rel.category]}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] group-hover:text-[#E10600] transition-colors line-clamp-2">
                        {rel.title}
                      </h3>
                      <span className="mt-auto pt-3 text-xs text-neutral-500 dark:text-neutral-400">
                        {rel.source} · {formatRelativeTime(rel.publishedAt, language, t)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </article>
        ) : (
          <>
            {/* ================================================================
                3. HERO SECTION
            ================================================================ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-8 sm:pb-10">
              {globalSearchQuery && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-[#F5F5F5] dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 text-sm">
                  <span>
                    {t.searchResultsPrefix}{' '}
                    <strong className="text-[#E10600]">"{globalSearchQuery}"</strong> (
                    {filteredArticles.length} {t.newsCountLabel}, {filteredSchemes.length}{' '}
                    {t.schemesCountLabel}, {filteredExams.length} {t.examsCountLabel})
                  </span>
                  <button
                    type="button"
                    onClick={() => setGlobalSearchQuery('')}
                    className="text-xs font-semibold text-[#E10600] hover:underline cursor-pointer shrink-0"
                  >
                    {t.resetSearch}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                {/* Large Featured Story */}
                <article className="lg:col-span-7 bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
                  <div
                    onClick={() => openArticle(heroPrimary)}
                    className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 cursor-pointer group"
                  >
                    <NewsImage
                      src={heroPrimary.image}
                      alt={heroPrimary.title}
                      categoryLabel={t.newsCategories[heroPrimary.category]}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs text-neutral-600 dark:text-neutral-400">
                        <span className="bg-[#E10600] text-white font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-[4px]">
                          {t.newsCategories[heroPrimary.category]}
                        </span>
                        <span>{heroPrimary.source}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={heroPrimary.publishedAt}>
                          {formatFullDate(heroPrimary.publishedAt, language)}
                        </time>
                      </div>

                      <h1
                        onClick={() => openArticle(heroPrimary)}
                        className="mt-3 text-xl sm:text-3xl font-bold tracking-tight leading-tight text-[#111111] dark:text-[#F5F5F5] hover:text-[#E10600] transition-colors cursor-pointer"
                        style={{ textWrap: 'balance' }}
                      >
                        {heroPrimary.title}
                      </h1>

                      <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-3">
                        {heroPrimary.summary}
                      </p>
                    </div>

                    <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <button
                        type="button"
                        onClick={() => openArticle(heroPrimary)}
                        className="inline-flex items-center gap-2 bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        {t.readMore}
                        <ArrowUpRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleShare(heroPrimary, e)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#E10600] transition-colors py-2 px-3 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        {copiedId === heroPrimary.id ? (
                          <>
                            <Check className="w-4 h-4 text-[#E10600]" />
                            {t.copied}
                          </>
                        ) : (
                          <>
                            <Share2 className="w-4 h-4" />
                            {t.share}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Three Smaller Featured Stories on the Right */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3.5 sm:gap-4">
                  {(heroSecondary.length > 0 ? heroSecondary : localizedSampleNews.slice(1, 4)).map(
                    (story) => (
                      <article
                        key={story.id}
                        onClick={() => openArticle(story)}
                        className="group flex-1 bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] p-3.5 sm:p-4 shadow-sm hover:shadow-md hover:border-[#E10600] transition-all cursor-pointer flex gap-3.5 sm:gap-4 items-center"
                      >
                        <div className="w-24 sm:w-32 aspect-[4/3] shrink-0 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                          <NewsImage
                            src={story.image}
                            alt={story.title}
                            categoryLabel={t.newsCategories[story.category]}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="inline-block bg-[#E10600] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px]">
                            {t.newsCategories[story.category]}
                          </span>
                          <h2 className="mt-1.5 text-sm sm:text-[15px] font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] group-hover:text-[#E10600] transition-colors line-clamp-2">
                            {story.title}
                          </h2>
                          <div className="mt-2 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                            <span className="truncate">{story.source}</span>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap shrink-0">
                              {formatRelativeTime(story.publishedAt, language, t)}
                            </span>
                          </div>
                        </div>
                      </article>
                    )
                  )}
                </div>
              </div>
            </section>

            {/* ================================================================
                4 & 5. CATEGORY TABS + NEWS GRID
            ================================================================ */}
            <section
              id="top-news"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-neutral-200 dark:border-neutral-800"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]">
                    {t.topNewsHeading}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    {t.topNewsSubtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
                  <span className="inline-flex items-center gap-1.5 font-semibold px-2.5 py-1 rounded-[4px] bg-red-50 dark:bg-red-950 text-[#E10600] border border-red-200 dark:border-red-900">
                    {t.liveSync.liveBadge}
                  </span>
                  {newsSyncedAt && (
                    <span className="text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                      {t.liveSync.updatedLabel}: {formatRelativeTime(newsSyncedAt, language, t)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setNewsRefreshTick((n) => n + 1)}
                    disabled={isLoadingNews}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1A1A1E] text-neutral-700 dark:text-neutral-200 font-semibold hover:border-[#E10600] hover:text-[#E10600] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingNews ? 'animate-spin' : ''}`} />
                    {t.liveSync.refreshNow}
                  </button>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="News categories"
                className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-neutral-200 dark:border-neutral-800"
              >
                {NEWS_TABS.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab)}
                      className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#E10600] text-white shadow-sm'
                          : 'bg-[#F5F5F5] dark:bg-[#1A1A1E] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-[#E10600]'
                      }`}
                    >
                      {t.newsCategories[tab]}
                    </button>
                  );
                })}
              </div>

              {/* Friendly Notice when using fallback */}
              {apiNoticeText && (
                <div className="mb-6 px-4 py-3 rounded-[12px] bg-[#F5F5F5] dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 flex items-center justify-between gap-4">
                  <span>{apiNoticeText}</span>
                  <button
                    type="button"
                    onClick={() => setApiNoticeKey('none')}
                    aria-label="Dismiss notice"
                    className="text-neutral-500 hover:text-[#111111] dark:hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Loading Skeleton State */}
              {isLoadingNews ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-neutral-200 dark:bg-neutral-800" />
                      <div className="p-5 space-y-3">
                        <div className="h-4 w-20 bg-neutral-200 dark:bg-neutral-800 rounded" />
                        <div className="h-5 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                        <div className="h-5 w-3/4 bg-neutral-200 dark:bg-neutral-800 rounded" />
                        <div className="h-4 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : gridArticles.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-[12px] bg-[#F5F5F5] dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800">
                  <p className="text-base font-semibold text-neutral-800 dark:text-neutral-200">
                    {t.noNewsMatch}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalSearchQuery('');
                      setActiveTab('All');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-[#E10600] text-white text-sm font-semibold hover:bg-[#c20500] transition-colors cursor-pointer"
                  >
                    {t.showAllHeadlines}
                  </button>
                </div>
              ) : (
                <>
                  {/* 3-Column Responsive News Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridArticles.map((article, idx) => (
                      <article
                        key={article.id}
                        style={{ animationDelay: `${Math.min(idx, 5) * 40}ms` }}
                        className="animate-card-enter group bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] overflow-hidden shadow-sm hover:shadow-md hover:border-[#E10600] transition-all flex flex-col"
                      >
                        <div
                          onClick={() => openArticle(article)}
                          className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 cursor-pointer relative"
                        >
                          <NewsImage
                            src={article.image}
                            alt={article.title}
                            categoryLabel={t.newsCategories[article.category]}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between gap-2">
                            <span className="bg-[#E10600] text-white text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-[4px]">
                              {t.newsCategories[article.category]}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                              <Clock className="w-3.5 h-3.5" />
                              {formatRelativeTime(article.publishedAt, language, t)}
                            </span>
                          </div>

                          <h3
                            onClick={() => openArticle(article)}
                            className="mt-3 text-lg font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] group-hover:text-[#E10600] transition-colors cursor-pointer line-clamp-2"
                          >
                            {article.title}
                          </h3>

                          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-2">
                            {article.summary}
                          </p>

                          <div className="mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
                            <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 truncate">
                              {article.source}
                            </span>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => handleShare(article, e)}
                                aria-label={`${t.share}: ${article.title}`}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#E10600] px-2.5 py-1.5 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                              >
                                {copiedId === article.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#E10600]" />
                                    <span>{t.copied}</span>
                                  </>
                                ) : (
                                  <>
                                    <Share2 className="w-3.5 h-3.5" />
                                    <span>{t.share}</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openArticle(article)}
                                className="text-xs font-semibold text-[#E10600] hover:underline px-2 py-1.5 cursor-pointer"
                              >
                                {t.read}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Load More Button */}
                  {hasMoreArticles && (
                    <div className="mt-10 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 6)}
                        className="inline-flex items-center justify-center px-7 py-3 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-sm font-semibold hover:bg-[#E10600] dark:hover:bg-[#E10600] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {t.loadMoreStories}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* ================================================================
                DAILY E-PAPER COLUMN (Date-wise Printable Broadsheet + Archive)
            ================================================================ */}
            <EpaperSection
              language={language}
              t={t}
              selectedDate={epaperDate}
              onSelectDate={setEpaperDate}
              cloudEditions={cloudEpaperEditions}
              seedEditions={SEED_EPAPER_BY_LANG[language]}
              liveArticles={filteredArticles.length > 0 ? filteredArticles : localizedSampleNews}
              schemes={localizedSchemes}
              exams={localizedExams}
              aiBlogPost={
                cloudAiBlogs.find((b) => b.dateKey === epaperDate) ||
                SEED_AI_BLOGS_BY_LANG[language].find((b) => b.dateKey === epaperDate) ||
                cloudAiBlogs[0] ||
                SEED_AI_BLOGS_BY_LANG[language][0] ||
                null
              }
              schemeSpotlightDefault={
                localizedSchemes[0]
                  ? `${localizedSchemes[0].name}: ${localizedSchemes[0].benefits}`
                  : t.schemesSubtitle
              }
              examSpotlightDefault={
                localizedExams[0]
                  ? `${localizedExams[0].title}: ${localizedExams[0].timeline}`
                  : t.govtExams.subtitle
              }
              editorUser={editorUser}
              isEditorAdmin={isVerifiedAdmin(editorUser)}
              onOpenAdminStudio={(tab = 'news') => {
                setAdminStudioTab(tab);
                setAdminStudioOpen(true);
              }}
              onOpenArticle={openArticle}
              onSaveEdition={async (edition) => {
                await saveEpaperEdition({
                  dateKey: edition.dateKey,
                  language: edition.language,
                  editionTitle: edition.editionTitle,
                  leadHeadline: edition.leadHeadline,
                  leadSummary: edition.leadSummary,
                  leadImage: edition.leadImage,
                  volumeLabel: edition.volumeLabel,
                  topHeadlines: edition.topHeadlines,
                  briefs: edition.briefs,
                  schemeSpotlight: edition.schemeSpotlight,
                  examSpotlight: edition.examSpotlight,
                  authorName: edition.authorName,
                });
                const refreshed = await fetchPublishedEpaperEditions(language);
                setCloudEpaperEditions(refreshed as EpaperEdition[]);
              }}
              onShare={(payload) => void handleShareContent(payload)}
              copiedId={copiedId}
            />

            {/* ================================================================
                DAILY AI TOOLS BLOG (Date-wise Archive, 1 Tool Guide / Day)
            ================================================================ */}
            <AiToolsBlogSection
              language={language}
              t={t}
              selectedDate={blogDate}
              onSelectDate={setBlogDate}
              cloudBlogs={cloudAiBlogs}
              seedBlogs={SEED_AI_BLOGS_BY_LANG[language]}
              editorUser={editorUser}
              isEditorAdmin={isVerifiedAdmin(editorUser)}
              onEditorSignIn={() => {
                void signInEditor().catch(() => {
                  // user closed popup
                });
              }}
              onSaveBlog={async (post) => {
                await saveAiBlogPost({
                  dateKey: post.dateKey,
                  language: post.language,
                  title: post.title,
                  toolName: post.toolName,
                  category: post.category,
                  pricing: post.pricing,
                  bestFor: post.bestFor,
                  officialUrl: post.officialUrl,
                  summary: post.summary,
                  paragraphs: post.paragraphs,
                  keyFeatures: post.keyFeatures,
                  proTip: post.proTip,
                  readTime: post.readTime,
                  authorName: post.authorName,
                });
                const refreshed = await fetchPublishedAiBlogs(language);
                setCloudAiBlogs(refreshed as AiToolBlogPost[]);
              }}
              onShare={(payload) => void handleShareContent(payload)}
              copiedId={copiedId}
            />

            {/* ================================================================
                8. GOVERNMENT SCHEMES SECTION (Important)
            ================================================================ */}
            <section
              id="schemes"
              className="bg-[#F5F5F5] dark:bg-[#141416] border-y border-neutral-200 dark:border-neutral-800 py-14 mt-8"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#E10600]">
                      {t.schemesKicker}
                    </span>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]">
                      {t.schemesHeading}
                    </h2>
                    <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300 max-w-2xl">
                      {t.schemesSubtitle}
                    </p>
                  </div>

                  {/* Scheme Search & State Filter */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={schemeSearch}
                        onChange={(e) => setSchemeSearch(e.target.value)}
                        placeholder={t.searchSchemesPlaceholder}
                        aria-label={t.searchSchemesPlaceholder}
                        className="w-full sm:w-64 bg-white dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder:text-neutral-500 focus:outline-none focus:border-[#E10600]"
                      />
                    </div>

                    <div className="w-full sm:w-56 flex items-center gap-2 bg-white dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2.5 focus-within:border-[#E10600]">
                      <SlidersHorizontal className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                      <select
                        value={schemeState}
                        onChange={(e) => setSchemeState(e.target.value)}
                        aria-label="Filter schemes by state"
                        className="w-full appearance-none bg-transparent text-sm font-medium text-[#111111] dark:text-[#F5F5F5] focus:outline-none cursor-pointer"
                      >
                        {INDIAN_STATES.map((state) => (
                          <option key={state} value={state}>
                            {getLocalizedStateLabel(state, language)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Scheme Category Filter Buttons */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
                  {SCHEME_CATEGORIES.map((cat) => {
                    const isActive = schemeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSchemeCategory(cat)}
                        className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#E10600] text-white shadow-sm'
                            : 'bg-white dark:bg-[#1C1C1F] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-[#E10600] hover:text-[#E10600]'
                        }`}
                      >
                        {t.schemeCategories[cat]}
                      </button>
                    );
                  })}
                </div>

                {/* Daily Live Government Scheme Announcements */}
                {(isLoadingSchemeUpdates || liveSchemeUpdates.length > 0) && (
                  <div className="mb-8 rounded-[12px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1C1C1F] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="bg-[#E10600] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-[4px]">
                          {t.liveSync.liveBadge}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-[#111111] dark:text-[#F5F5F5]">
                          {t.liveSync.schemesLiveHeading}
                        </h3>
                        {schemeState !== 'All India' && (
                          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                            · {getLocalizedStateLabel(schemeState, language)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs shrink-0">
                        {schemesSyncedAt && (
                          <span className="text-neutral-500 dark:text-neutral-400 hidden sm:inline">
                            {t.liveSync.updatedLabel}: {formatRelativeTime(schemesSyncedAt, language, t)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setSchemesRefreshTick((n) => n + 1)}
                          disabled={isLoadingSchemeUpdates}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F5F5] dark:bg-[#242429] text-neutral-700 dark:text-neutral-200 font-semibold hover:border-[#E10600] hover:text-[#E10600] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${isLoadingSchemeUpdates ? 'animate-spin' : ''}`}
                          />
                          {t.liveSync.refreshNow}
                        </button>
                      </div>
                    </div>

                    {isLoadingSchemeUpdates && liveSchemeUpdates.length === 0 ? (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 py-2">
                        {t.liveSync.loadingUpdates}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {liveSchemeUpdates.slice(0, 3).map((item) => {
                          const schemeSlug = toSlug(item.title) || toSlug(item.id) || 'scheme-update';
                          const shareUrl = `${window.location.origin}/?scheme=${encodeURIComponent(schemeSlug)}`;
                          return (
                            <div
                              key={item.id}
                              className="group flex flex-col justify-between p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-[#F9F9FA] dark:bg-[#151518] hover:border-[#E10600] transition-colors"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                                  <span className="font-semibold truncate">{item.source}</span>
                                  <span className="whitespace-nowrap shrink-0">
                                    {formatRelativeTime(item.publishedAt, language, t)}
                                  </span>
                                </div>
                                <h4 className="mt-1.5 text-sm font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] line-clamp-2">
                                  {item.title}
                                </h4>
                              </div>
                              <div className="mt-3 pt-2.5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                                {item.url ? (
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E10600] hover:underline"
                                  >
                                    {t.liveSync.readNotice}
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : (
                                  <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                                    NEWS FILE
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    handleShareContent(
                                      {
                                        id: item.id,
                                        title: item.title,
                                        text: `${item.title} — ${t.schemesHeading} (NEWS FILE)${item.url ? ` | ${item.url}` : ''}`,
                                        url: shareUrl,
                                      },
                                      e
                                    )
                                  }
                                  aria-label={`${t.share}: ${item.title}`}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#E10600] px-2 py-1 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                >
                                  {copiedId === item.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#E10600]" />
                                      <span>{t.copied}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Share2 className="w-3.5 h-3.5" />
                                      <span>{t.share}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Schemes Grid */}
                {filteredSchemes.length === 0 ? (
                  <div className="bg-white dark:bg-[#1C1C1F] border border-neutral-200 dark:border-neutral-800 rounded-[12px] p-10 text-center">
                    <p className="text-base font-semibold text-neutral-800 dark:text-neutral-200">
                      {t.noSchemesMatch}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSchemeCategory('All');
                        setSchemeState('All India');
                        setSchemeSearch('');
                      }}
                      className="mt-4 px-5 py-2.5 rounded-lg bg-[#E10600] text-white text-sm font-semibold hover:bg-[#c20500] transition-colors cursor-pointer"
                    >
                      {t.resetSchemeFilters}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSchemes.map((scheme) => {
                      const isExpanded = !!expandedSchemeIds[scheme.id];
                      const statusStyle =
                        scheme.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                          : scheme.status === 'Upcoming'
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-neutral-100 text-neutral-700 border-neutral-300 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700';

                      return (
                        <article
                          key={scheme.id}
                          id={`scheme-${scheme.id}`}
                          className={`bg-white dark:bg-[#1C1C1F] rounded-[12px] p-4 sm:p-6 transition-shadow flex flex-col justify-between ${
                            highlightedCardId === `scheme-${scheme.id}`
                              ? 'border-2 border-[#E10600] shadow-lg'
                              : 'border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md'
                          }`}
                        >
                          <div>
                            {/* Top Row: Category + State · Status */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                                <span className="text-[#E10600] font-bold uppercase tracking-wide">
                                  {t.schemeCategories[scheme.category]}
                                </span>
                                <span aria-hidden="true" className="mx-1.5">
                                  ·
                                </span>
                                <span>{getLocalizedStateLabel(scheme.state, language)}</span>
                              </div>

                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-[4px] border shrink-0 ${statusStyle}`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {t.schemeStatus[scheme.status]}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#111111] dark:text-[#F5F5F5]">
                              {scheme.name}
                            </h3>

                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                              <Building2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{scheme.ministry}</span>
                            </p>

                            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-3">
                              {scheme.description}
                            </p>

                            {/* Eligibility */}
                            <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                                {t.eligibilityTitle}
                              </h4>
                              <ul className="mt-1.5 space-y-1 text-xs text-neutral-600 dark:text-neutral-300 list-disc pl-4">
                                {scheme.eligibility.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Benefits */}
                            <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                                {t.benefitsTitle}
                              </h4>
                              <p className="mt-1 text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed font-medium">
                                {scheme.benefits}
                              </p>
                            </div>
                          </div>

                          {/* Actions + Expandable How to Apply Steps */}
                          <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <a
                                href={scheme.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-semibold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
                              >
                                {t.officialWebsite}
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              <button
                                type="button"
                                onClick={() => toggleSchemeSteps(scheme.id)}
                                aria-expanded={isExpanded}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#232327] hover:border-[#E10600] hover:text-[#E10600] text-neutral-800 dark:text-neutral-200 text-xs font-semibold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {t.howToApply}
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                const schemePath = `/?scheme=${encodeURIComponent(scheme.id)}`;
                                try {
                                  window.history.replaceState(null, '', schemePath);
                                } catch {
                                  // ignore history errors
                                }
                                setHighlightedCardId(`scheme-${scheme.id}`);
                                void handleShareContent(
                                  {
                                    id: `scheme-${scheme.id}`,
                                    title: scheme.name,
                                    text: `${scheme.name} (${getLocalizedStateLabel(scheme.state, language)}) — ${scheme.benefits} | Official: ${scheme.officialUrl}`,
                                    url: `${window.location.origin}${schemePath}`,
                                  },
                                  e
                                );
                              }}
                              aria-label={`${t.share}: ${scheme.name}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 border border-neutral-200 dark:border-neutral-800 bg-[#F5F5F5] dark:bg-[#232327] hover:border-[#E10600] hover:text-[#E10600] text-neutral-700 dark:text-neutral-200 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {copiedId === `scheme-${scheme.id}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#E10600]" />
                                  <span>{t.copied}</span>
                                </>
                              ) : (
                                <>
                                  <Share2 className="w-3.5 h-3.5" />
                                  <span>{t.share}</span>
                                </>
                              )}
                            </button>

                            {isExpanded && (
                              <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-700">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#E10600] mb-2">
                                  {t.applicationSteps}
                                </h4>
                                <ol className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300 list-decimal pl-4 leading-relaxed">
                                  {scheme.howToApply.map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Required Disclaimer */}
                <p className="mt-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {t.disclaimer}
                </p>
              </div>
            </section>

            {/* ================================================================
                9. GOVERNMENT EXAMS & UPCOMING POSTS SECTION (All States)
            ================================================================ */}
            <section
              id="govt-exams"
              className="bg-white dark:bg-[#0D0D0E] py-14 border-b border-neutral-200 dark:border-neutral-800"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#E10600]">
                      {t.govtExams.kicker}
                    </span>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]">
                      {t.govtExams.heading}
                    </h2>
                    <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300 max-w-2xl">
                      {t.govtExams.subtitle}
                    </p>
                  </div>

                  {/* Exam Search & State Filter */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={examSearch}
                        onChange={(e) => {
                          setExamSearch(e.target.value);
                          setVisibleExamsCount(6);
                        }}
                        placeholder={t.govtExams.searchPlaceholder}
                        aria-label={t.govtExams.searchPlaceholder}
                        className="w-full sm:w-64 bg-[#F5F5F5] dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder:text-neutral-500 focus:outline-none focus:border-[#E10600]"
                      />
                    </div>

                    <div className="w-full sm:w-56 flex items-center gap-2 bg-[#F5F5F5] dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2.5 focus-within:border-[#E10600]">
                      <SlidersHorizontal className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                      <select
                        value={examState}
                        onChange={(e) => {
                          setExamState(e.target.value);
                          setVisibleExamsCount(6);
                        }}
                        aria-label="Filter government exams by state"
                        className="w-full appearance-none bg-transparent text-sm font-medium text-[#111111] dark:text-[#F5F5F5] focus:outline-none cursor-pointer"
                      >
                        {INDIAN_STATES.map((state) => (
                          <option key={state} value={state}>
                            {getLocalizedStateLabel(state, language)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Include All-India Toggle when a specific state is selected */}
                {examState !== 'All India' && (
                  <div className="mb-4 flex items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={includeAllIndiaExams}
                        onChange={(e) => setIncludeAllIndiaExams(e.target.checked)}
                        className="w-4 h-4 accent-[#E10600] rounded cursor-pointer"
                      />
                      <span>{t.govtExams.includeAllIndiaLabel}</span>
                    </label>
                  </div>
                )}

                {/* Exam Category Filter Buttons */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
                  {EXAM_CATEGORIES.map((cat) => {
                    const isActive = examCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setExamCategory(cat);
                          setVisibleExamsCount(6);
                        }}
                        className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#E10600] text-white shadow-sm'
                            : 'bg-[#F5F5F5] dark:bg-[#1C1C1F] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-[#E10600] hover:text-[#E10600]'
                        }`}
                      >
                        {t.govtExams.categories[cat]}
                      </button>
                    );
                  })}
                </div>

                {/* Daily Live Govt Exam & Vacancy Alerts (State-aware) */}
                {(isLoadingExamUpdates || liveExamUpdates.length > 0) && (
                  <div className="mb-8 rounded-[12px] border border-neutral-200 dark:border-neutral-800 bg-[#F5F5F5] dark:bg-[#141417] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="bg-[#E10600] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-[4px]">
                          {t.liveSync.liveBadge}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-[#111111] dark:text-[#F5F5F5]">
                          {t.liveSync.examsLiveHeading}
                        </h3>
                        {examState !== 'All India' && (
                          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                            · {getLocalizedStateLabel(examState, language)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs shrink-0">
                        {examsSyncedAt && (
                          <span className="text-neutral-500 dark:text-neutral-400 hidden sm:inline">
                            {t.liveSync.updatedLabel}: {formatRelativeTime(examsSyncedAt, language, t)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setExamsRefreshTick((n) => n + 1)}
                          disabled={isLoadingExamUpdates}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1F1F24] text-neutral-700 dark:text-neutral-200 font-semibold hover:border-[#E10600] hover:text-[#E10600] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${isLoadingExamUpdates ? 'animate-spin' : ''}`}
                          />
                          {t.liveSync.refreshNow}
                        </button>
                      </div>
                    </div>

                    {isLoadingExamUpdates && liveExamUpdates.length === 0 ? (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 py-2">
                        {t.liveSync.loadingUpdates}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {liveExamUpdates.slice(0, 3).map((item) => {
                          const examSlug = toSlug(item.title) || toSlug(item.id) || 'exam-update';
                          const shareUrl = `${window.location.origin}/?exam=${encodeURIComponent(examSlug)}`;
                          return (
                            <div
                              key={item.id}
                              className="group flex flex-col justify-between p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1B1B1F] hover:border-[#E10600] transition-colors"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                                  <span className="font-semibold truncate">{item.source}</span>
                                  <span className="whitespace-nowrap shrink-0">
                                    {formatRelativeTime(item.publishedAt, language, t)}
                                  </span>
                                </div>
                                <h4 className="mt-1.5 text-sm font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] line-clamp-2">
                                  {item.title}
                                </h4>
                              </div>
                              <div className="mt-3 pt-2.5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                                {item.url ? (
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E10600] hover:underline"
                                  >
                                    {t.liveSync.readNotice}
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : (
                                  <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                                    NEWS FILE
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    handleShareContent(
                                      {
                                        id: item.id,
                                        title: item.title,
                                        text: `${item.title} — ${t.govtExams.heading} (NEWS FILE)${item.url ? ` | ${item.url}` : ''}`,
                                        url: shareUrl,
                                      },
                                      e
                                    )
                                  }
                                  aria-label={`${t.share}: ${item.title}`}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#E10600] px-2 py-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                >
                                  {copiedId === item.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#E10600]" />
                                      <span>{t.copied}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Share2 className="w-3.5 h-3.5" />
                                      <span>{t.share}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Exams Grid */}
                {visibleExams.length === 0 ? (
                  <div className="bg-[#F5F5F5] dark:bg-[#1C1C1F] border border-neutral-200 dark:border-neutral-800 rounded-[12px] p-10 text-center">
                    <p className="text-base font-semibold text-neutral-800 dark:text-neutral-200">
                      {t.govtExams.noMatch}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setExamCategory('All');
                        setExamState('All India');
                        setExamSearch('');
                        setIncludeAllIndiaExams(true);
                      }}
                      className="mt-4 px-5 py-2.5 rounded-lg bg-[#E10600] text-white text-sm font-semibold hover:bg-[#c20500] transition-colors cursor-pointer"
                    >
                      {t.govtExams.resetFilters}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {visibleExams.map((exam) => {
                        const isExpanded = !!expandedExamIds[exam.id];
                        const statusStyle =
                          exam.status === 'Applications Open'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                            : exam.status === 'Exam Soon'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';

                        return (
                          <article
                            key={exam.id}
                            id={`exam-${exam.id}`}
                            className={`bg-white dark:bg-[#17171A] rounded-[12px] p-4 sm:p-6 transition-shadow flex flex-col justify-between ${
                              highlightedCardId === `exam-${exam.id}`
                                ? 'border-2 border-[#E10600] shadow-lg'
                                : 'border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md'
                            }`}
                          >
                            <div>
                              {/* Top Metadata & Status */}
                              <div className="flex items-start justify-between gap-3">
                                <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                                  <span className="text-[#E10600] font-bold uppercase tracking-wide">
                                    {t.govtExams.categories[exam.category]}
                                  </span>
                                  <span aria-hidden="true" className="mx-1.5">
                                    ·
                                  </span>
                                  <span>{getLocalizedStateLabel(exam.state, language)}</span>
                                </div>

                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-[4px] border shrink-0 ${statusStyle}`}
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  {t.govtExams.statuses[exam.status]}
                                </span>
                              </div>

                              <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#111111] dark:text-[#F5F5F5]">
                                {exam.title}
                              </h3>

                              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                                <span>{exam.conductingBody}</span>
                              </p>

                              {/* Upcoming Posts Box */}
                              <div className="mt-4 p-3 rounded-lg bg-[#F5F5F5] dark:bg-[#1F1F24] border border-neutral-200 dark:border-neutral-800">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#E10600] flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5" />
                                  {t.govtExams.postsLabel}
                                </div>
                                <p className="mt-1 text-xs font-semibold text-[#111111] dark:text-[#F5F5F5] tabular-nums leading-relaxed">
                                  {exam.posts}
                                </p>
                              </div>

                              {/* Qualification, Age, Timeline */}
                              <dl className="mt-4 space-y-2.5 text-xs">
                                <div className="flex items-start gap-2">
                                  <GraduationCap className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                                  <div>
                                    <dt className="font-bold text-neutral-700 dark:text-neutral-300">
                                      {t.govtExams.qualificationLabel}
                                    </dt>
                                    <dd className="text-neutral-600 dark:text-neutral-400">
                                      {exam.qualification}
                                    </dd>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2">
                                  <Users className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                                  <div>
                                    <dt className="font-bold text-neutral-700 dark:text-neutral-300">
                                      {t.govtExams.ageLimitLabel}
                                    </dt>
                                    <dd className="text-neutral-600 dark:text-neutral-400 tabular-nums">
                                      {exam.ageLimit}
                                    </dd>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2">
                                  <Calendar className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                                  <div>
                                    <dt className="font-bold text-neutral-700 dark:text-neutral-300">
                                      {t.govtExams.timelineLabel}
                                    </dt>
                                    <dd className="text-neutral-700 dark:text-neutral-200 font-medium">
                                      {exam.timeline}
                                    </dd>
                                  </div>
                                </div>
                              </dl>
                            </div>

                            {/* Actions & Expandable Selection Process */}
                            <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <a
                                  href={exam.applyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-semibold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
                                >
                                  {t.govtExams.applyOnline}
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>

                                <a
                                  href={exam.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#232327] hover:border-[#E10600] hover:text-[#E10600] text-neutral-800 dark:text-neutral-200 text-xs font-semibold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
                                >
                                  {t.govtExams.officialPortal}
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => toggleExamDetails(exam.id)}
                                  aria-expanded={isExpanded}
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 border border-neutral-200 dark:border-neutral-800 bg-[#F5F5F5] dark:bg-[#1D1D21] hover:border-[#E10600] hover:text-[#E10600] text-neutral-700 dark:text-neutral-200 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  {t.govtExams.examDetails}
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    const examPath = `/?exam=${encodeURIComponent(exam.id)}`;
                                    try {
                                      window.history.replaceState(null, '', examPath);
                                    } catch {
                                      // ignore history errors
                                    }
                                    setHighlightedCardId(`exam-${exam.id}`);
                                    void handleShareContent(
                                      {
                                        id: `exam-${exam.id}`,
                                        title: exam.title,
                                        text: `${exam.title} (${getLocalizedStateLabel(exam.state, language)}) — ${exam.posts} | Apply: ${exam.applyUrl}`,
                                        url: `${window.location.origin}${examPath}`,
                                      },
                                      e
                                    );
                                  }}
                                  aria-label={`${t.share}: ${exam.title}`}
                                  className="shrink-0 inline-flex items-center justify-center gap-1.5 border border-neutral-200 dark:border-neutral-800 bg-[#F5F5F5] dark:bg-[#1D1D21] hover:border-[#E10600] hover:text-[#E10600] text-neutral-700 dark:text-neutral-200 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  {copiedId === `exam-${exam.id}` ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-[#E10600]" />
                                      <span>{t.copied}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Share2 className="w-3.5 h-3.5" />
                                      <span>{t.share}</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {isExpanded && (
                                <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-700">
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#E10600] mb-2">
                                    {t.govtExams.selectionStages}
                                  </h4>
                                  <ol className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300 list-decimal pl-4 leading-relaxed">
                                    {exam.selectionSteps.map((step, i) => (
                                      <li key={i}>{step}</li>
                                    ))}
                                  </ol>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {hasMoreExams && (
                      <div className="mt-10 text-center">
                        <button
                          type="button"
                          onClick={() => setVisibleExamsCount((prev) => prev + 6)}
                          className="inline-flex items-center justify-center px-7 py-3 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-sm font-semibold hover:bg-[#E10600] dark:hover:bg-[#E10600] dark:hover:text-white transition-colors cursor-pointer"
                        >
                          {t.govtExams.loadMoreExams}
                        </button>
                      </div>
                    )}
                  </>
                )}

                <p className="mt-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {t.govtExams.disclaimer}
                </p>
              </div>
            </section>

            {/* ================================================================
                ABOUT SECTION
            ================================================================ */}
            <section
              id="about"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="rounded-[12px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#E10600]">
                    {t.aboutKicker}
                  </span>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]">
                    {t.aboutHeading}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-3xl">
                    {t.aboutBody}
                  </p>
                </div>

                <div className="lg:col-span-4 grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-[#F5F5F5] dark:bg-[#1F1F24] border border-neutral-200 dark:border-neutral-800">
                    <div className="text-2xl font-bold tabular-nums text-[#E10600]">
                      {localizedSchemes.length}+
                    </div>
                    <div className="mt-1 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      {t.verifiedSchemesStat}
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#F5F5F5] dark:bg-[#1F1F24] border border-neutral-200 dark:border-neutral-800">
                    <div className="text-2xl font-bold tabular-nums text-[#111111] dark:text-white">
                      {localizedExams.length}+
                    </div>
                    <div className="mt-1 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      {t.nav.exams}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ================================================================
                AEO FAQ SECTION (Matches FAQPage JSON-LD Schema)
            ================================================================ */}
            <SeoFaqSection language={language} />

            {/* ================================================================
                NEWSFILE DIGITAL WORLD — CONNECT & SERVICES BANNER
            ================================================================ */}
            <section
              aria-label="NEWSFILE Digital World Social & Services"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
            >
              <div className="rounded-[12px] bg-[#FF7A00] text-[#111111] p-5 sm:p-8 shadow-md overflow-hidden">
                {/* Top Row: Brand Lockup + Connect With Us Social Buttons */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Left Brand Block */}
                  <div className="lg:col-span-3 text-center lg:text-left">
                    <div className="inline-block lg:block">
                      <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none text-[#111111]">
                        {t.digitalWorld.brandTitle}
                      </h2>
                      <p className="mt-1 text-base sm:text-lg font-bold tracking-wide text-[#111111]">
                        {t.digitalWorld.brandSubtitle}
                      </p>
                      <div className="my-2.5 h-[1.5px] bg-[#222222] w-full" />
                      <p className="text-sm sm:text-base font-bold text-[#111111]">
                        {t.digitalWorld.tagline}
                      </p>
                      <div className="mt-2.5 h-[1.5px] bg-[#222222] w-full" />
                    </div>
                  </div>

                  {/* Right Social Buttons Box */}
                  <div className="lg:col-span-9 relative pt-3">
                    <div className="flex justify-center">
                      <span className="relative z-10 -mb-3.5 bg-white text-[#111111] text-xs sm:text-sm font-bold px-5 py-1 rounded-[6px] shadow-sm">
                        {t.digitalWorld.connectLabel}
                      </span>
                    </div>

                    <div className="border border-[#5A2D00] rounded-[12px] pt-6 pb-4 px-2.5 sm:px-4 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-0 lg:divide-x lg:divide-[#A65300] bg-[#FF8C1A]">
                      {/* YouTube Button */}
                      <a
                        href={SOCIAL_LINKS.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col items-center justify-center text-center px-2 sm:px-3 py-3 rounded-lg hover:bg-[#E87A08] transition-colors"
                      >
                        <span className="w-11 h-11 rounded-[10px] bg-[#FF0000] text-white inline-flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                            <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
                          </svg>
                        </span>
                        <span className="mt-2.5 text-xs font-bold text-[#111111] leading-tight">
                          Newsfile Digitalworld
                        </span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[#1E1E1E] break-all">
                          @Newsfile_Digitalworld
                        </span>
                      </a>

                      {/* Facebook Button */}
                      <a
                        href={SOCIAL_LINKS.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col items-center justify-center text-center px-2 sm:px-3 py-3 rounded-lg hover:bg-[#E87A08] transition-colors"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                            <path d="M13.5 9H16l-.5 3h-2v9h-3v-9H9V9h1.5V7.2c0-1.9 1.1-3.2 3.4-3.2H16v3h-1.6c-.7 0-.9.3-.9 1V9z" />
                          </svg>
                        </span>
                        <span className="mt-2.5 text-xs font-bold text-[#111111] leading-tight">
                          NEWSFILE DIGITALWORLD
                        </span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[#1E1E1E] break-all">
                          @NEWSFILEDIGITALWORLD
                        </span>
                      </a>

                      {/* Instagram Button */}
                      <a
                        href={SOCIAL_LINKS.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col items-center justify-center text-center px-2 sm:px-3 py-3 rounded-lg hover:bg-[#E87A08] transition-colors"
                      >
                        <span className="w-11 h-11 rounded-[10px] bg-[#E1306C] bg-[linear-gradient(45deg,#f09433,#dc2743,#bc1888)] text-white inline-flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-6 h-6 fill-none stroke-current"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                          </svg>
                        </span>
                        <span className="mt-2.5 text-xs font-bold text-[#111111] leading-tight">
                          Instagram
                        </span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[#1E1E1E] break-all">
                          @newsfiledigitalworld
                        </span>
                      </a>

                      {/* X Button */}
                      <a
                        href={SOCIAL_LINKS.x}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col items-center justify-center text-center px-2 sm:px-3 py-3 rounded-lg hover:bg-[#E87A08] transition-colors"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#111111] text-white inline-flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                            <path d="M18.2 3H21l-6.5 7.4L22 21h-5.9l-4.6-6-5.3 6H3.4l6.9-7.9L3 3h6l4.2 5.5L18.2 3zm-1 16h1.6L7.9 4.9H6.2L17.2 19z" />
                          </svg>
                        </span>
                        <span className="mt-2.5 text-xs font-bold text-[#111111] leading-tight">
                          X (Twitter)
                        </span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[#1E1E1E]">
                          @NewsfileDigital
                        </span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Our Services Interactive Dark Bar */}
                <div className="mt-7 relative">
                  <div className="inline-block relative z-10 -mb-3 ml-4 bg-white text-[#111111] text-xs sm:text-sm font-bold px-5 py-1 rounded-[6px] shadow-sm">
                    {t.digitalWorld.servicesLabel}
                  </div>

                  <div className="bg-[#0B0B0D] text-white rounded-[12px] pt-6 pb-4 px-3 sm:px-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 lg:gap-0 lg:divide-x lg:divide-[#2E2E35]">
                    {[
                      {
                        label: t.digitalWorld.services.breaking,
                        icon: Newspaper,
                        onClick: () => {
                          setActiveTab('All');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.national,
                        icon: MapPin,
                        onClick: () => {
                          setActiveTab('National');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.world,
                        icon: Globe,
                        onClick: () => {
                          setActiveTab('World');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.business,
                        icon: BarChart3,
                        onClick: () => {
                          setActiveTab('Business');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.technology,
                        icon: Cpu,
                        onClick: () => {
                          setActiveTab('Technology');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.sports,
                        icon: Trophy,
                        onClick: () => {
                          setActiveTab('Sports');
                          scrollToSection('top-news');
                        },
                      },
                      {
                        label: t.digitalWorld.services.schemes,
                        icon: Landmark,
                        onClick: () => scrollToSection('schemes', 'All'),
                      },
                    ].map((srv) => {
                      const IconComponent = srv.icon;
                      return (
                        <button
                          key={srv.label}
                          type="button"
                          onClick={srv.onClick}
                          className="group last:col-span-2 sm:last:col-span-1 flex flex-col items-center justify-center text-center px-2 py-2.5 rounded-lg hover:bg-[#1E1E24] transition-colors cursor-pointer"
                        >
                          <IconComponent
                            className="w-7 h-7 text-[#F5D0A9] group-hover:text-[#FF7A00] transition-colors"
                            strokeWidth={1.75}
                          />
                          <span className="mt-2 text-[11px] sm:text-xs font-semibold text-white group-hover:text-[#FF9E44] transition-colors leading-snug">
                            {srv.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* ====================================================================
          10. FOOTER
      ==================================================================== */}
      <footer
        id="contact"
        className="bg-[#111111] text-[#E5E5E5] border-t-4 border-[#E10600]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand + Tagline */}
            <div>
              <BrandLogo onDark className="w-[140px] h-auto object-contain" />
              <p className="mt-4 text-sm text-[#D4D4D4] leading-relaxed">
                {t.footerTagline}
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-[#D4D4D4]">
                <Mail className="w-4 h-4 text-[#E10600] shrink-0" />
                <a
                  href="mailto:newsfiledigitalworld@gmail.com"
                  className="text-[#E5E5E5] hover:text-white transition-colors break-all"
                >
                  newsfiledigitalworld@gmail.com
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
                {t.quickLinksTitle}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: t.quickLinks.home, action: () => scrollToSection('top') },
                  { label: t.quickLinks.topNews, action: () => scrollToSection('top-news') },
                  { label: t.nav.epaper, action: () => scrollToSection('epaper') },
                  { label: t.nav.aiBlog, action: () => scrollToSection('ai-blog') },
                  { label: t.quickLinks.schemes, action: () => scrollToSection('schemes', 'All') },
                  { label: t.nav.exams, action: () => scrollToSection('govt-exams') },
                  { label: t.quickLinks.about, action: () => scrollToSection('about') },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={link.action}
                      className="text-[#E5E5E5] hover:text-[#E10600] transition-colors cursor-pointer text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
                {t.categoriesTitle}
              </h3>
              <ul className="grid grid-cols-2 gap-2.5 text-sm">
                {(
                  [
                    'National',
                    'State',
                    'World',
                    'Business',
                    'Sports',
                    'Technology',
                    'Health',
                  ] as NewsTab[]
                ).map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab(cat);
                        scrollToSection('top-news');
                      }}
                      className="text-[#E5E5E5] hover:text-[#E10600] transition-colors cursor-pointer text-left"
                    >
                      {t.newsCategories[cat]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Channels */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
                {t.followUsTitle}
              </h3>
              <p className="text-xs text-[#C4C4CC] leading-relaxed mb-4">{t.followUsDesc}</p>
              <div className="flex flex-wrap items-center gap-3">
                {/* Facebook */}
                <a
                  href={SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NEWS FILE on Facebook"
                  className="w-9 h-9 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M13.5 9H16l-.5 3h-2v9h-3v-9H9V9h1.5V7.2c0-1.9 1.1-3.2 3.4-3.2H16v3h-1.6c-.7 0-.9.3-.9 1V9z" />
                  </svg>
                </a>
                {/* X */}
                <a
                  href={SOCIAL_LINKS.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NEWS FILE on X"
                  className="w-9 h-9 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M18.2 3H21l-6.5 7.4L22 21h-5.9l-4.6-6-5.3 6H3.4l6.9-7.9L3 3h6l4.2 5.5L18.2 3zm-1 16h1.6L7.9 4.9H6.2L17.2 19z" />
                  </svg>
                </a>
                {/* Instagram */}
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NEWS FILE on Instagram"
                  className="w-9 h-9 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-none stroke-current"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                  </svg>
                </a>
                {/* YouTube */}
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NEWS FILE on YouTube"
                  className="w-9 h-9 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
                  </svg>
                </a>
                {/* WhatsApp */}
                <a
                  href="https://whatsapp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="NEWS FILE on WhatsApp"
                  className="w-9 h-9 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.6-1.4 1.2-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.2.6.8 2 .9 2.2.1.2.1.4 0 .6-.1.2-.2.3-.3.5-.2.2-.3.4-.5.6-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.8 1.8.3.1.5.1.7-.1.2-.2.9-1 1.1-1.4.2-.4.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.5.3.6.4.1.2.1.8-.1 1.4z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B5B5BD] text-center sm:text-left">
            <p>{t.copyright}</p>
            <p>{t.footerSubline}</p>
          </div>
        </div>
      </footer>

      <AdminNewsroomModal
        isOpen={adminStudioOpen}
        initialTab={adminStudioTab}
        onClose={() => setAdminStudioOpen(false)}
        language={language}
        editorUser={editorUser}
        isAdmin={isVerifiedAdmin(editorUser)}
        onSignIn={async () => {
          await signInEditor();
        }}
        onSignOut={async () => {
          await signOutEditor();
        }}
        currentEpaperEdition={
          cloudEpaperEditions.find((e) => e.dateKey === epaperDate) ||
          SEED_EPAPER_BY_LANG[language].find((e) => e.dateKey === epaperDate) ||
          null
        }
        onDataChanged={async (changed) => {
          if (changed === 'news') {
            const refreshed = await fetchPublishedAdminNews(language);
            setCloudAdminNews(refreshed);
          } else if (changed === 'epaper') {
            const refreshed = await fetchPublishedEpaperEditions(language);
            setCloudEpaperEditions(refreshed as EpaperEdition[]);
          } else {
            const refreshed = await fetchPublishedAiBlogs(language);
            setCloudAiBlogs(refreshed as AiToolBlogPost[]);
          }
        }}
      />
    </div>
  );
}
