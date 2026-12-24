import { Hono, type Context } from 'hono';
import type {
  ExecutionContext as CfExecutionContext,
  ExportedHandler,
  Fetcher,
  Response as CfResponse,
  ScheduledController,
} from '@cloudflare/workers-types';
import { SCHEMES_BY_LANG } from './translations';
import { GOV_EXAMS_BY_LANG } from './examsData';
import { SEED_AI_BLOGS_BY_LANG, SEED_EPAPER_BY_LANG } from './dailyArchiveData';

interface WaitUntilCtx {
  waitUntil(promise: Promise<unknown>): void;
}

export interface Env {
  ASSETS: Fetcher;
  GNEWS_API_KEY?: string;
  APP_URL?: string;
}

type Lang = 'en' | 'hi' | 'gu';
type NewsTab =
  | 'All'
  | 'National'
  | 'State'
  | 'World'
  | 'Business'
  | 'Sports'
  | 'Technology'
  | 'Health';

interface RssFeedItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url: string;
}

interface LiveNewsArticle {
  id: string;
  prid?: string;
  title: string;
  category: Exclude<NewsTab, 'All'>;
  summary: string;
  content: string[];
  image: string;
  source: string;
  publishedAt: string;
  url?: string;
  readTime: string;
}

interface PibHeadlineItem {
  prid: string;
  title: string;
  ministry: string;
  url: string;
}

interface PibArticleDetail {
  prid: string;
  paragraphs: string[];
  summary: string;
  image?: string;
  publishedAt?: string;
}

interface DeepLinkMeta {
  id: string;
  title: string;
  summary: string;
}

interface NewsPayload {
  articles: LiveNewsArticle[];
  updatedAt: string;
}

interface UpdatesPayload {
  items: RssFeedItem[];
  updatedAt: string;
}

const GNEWS_API_URL = 'https://gnews.io/api/v4/top-headlines';
const NEWS_CACHE_TTL_SEC = 15 * 60; // 15 minutes
const PIB_DETAIL_TTL_SEC = 6 * 60 * 60; // 6 hours
const CACHE_ORIGIN = 'https://cache.newsfile.internal';
const MAX_FEED_BYTES = 120_000;
const MAX_PIB_DETAIL_BYTES = 100_000;
const MAX_RSS_ITEMS_SCANNED = 28;
const BROWSER_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const TAB_TO_GNEWS_CATEGORY: Record<NewsTab, string> = {
  All: 'general',
  National: 'nation',
  State: 'nation',
  World: 'world',
  Business: 'business',
  Sports: 'sports',
  Technology: 'technology',
  Health: 'health',
};

const EDITORIAL_IMAGES: Record<Exclude<NewsTab, 'All'>, string[]> = {
  National: [
    '/src/assets/images/hero_parliament_india_1796724572409.jpg',
    '/src/assets/images/news_digital_economy_1796724572755.jpg',
    '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
  ],
  State: [
    '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
    '/src/assets/images/news_education_campus_1796724575952.jpg',
    '/src/assets/images/hero_parliament_india_1796724572409.jpg',
  ],
  World: [
    '/src/assets/images/hero_parliament_india_1796724572409.jpg',
    '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
    '/src/assets/images/news_digital_economy_1796724572755.jpg',
  ],
  Business: [
    '/src/assets/images/news_digital_economy_1796724572755.jpg',
    '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
  ],
  Sports: [
    '/src/assets/images/news_education_campus_1796724575952.jpg',
    '/src/assets/images/hero_parliament_india_1796724572409.jpg',
  ],
  Technology: [
    '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
    '/src/assets/images/news_digital_economy_1796724572755.jpg',
  ],
  Health: [
    '/src/assets/images/news_health_clinic_1796724575969.jpg',
    '/src/assets/images/news_education_campus_1796724575952.jpg',
  ],
};

// Precomputed SEO/AEO metadata directly from typed source modules (zero fs/regex overhead)
const DIRECTORY_META: {
  schemes: DeepLinkMeta[];
  exams: DeepLinkMeta[];
  epapers: DeepLinkMeta[];
  aiBlogs: DeepLinkMeta[];
} = {
  schemes: SCHEMES_BY_LANG.en.map((s) => ({
    id: s.id,
    title: s.name,
    summary: s.benefits,
  })),
  exams: GOV_EXAMS_BY_LANG.en.map((ex) => ({
    id: ex.id,
    title: ex.title,
    summary: ex.posts,
  })),
  epapers: SEED_EPAPER_BY_LANG.en.map((ep) => ({
    id: ep.dateKey,
    title: `E-Paper (${ep.dateKey}): ${ep.leadHeadline}`,
    summary: ep.leadSummary,
  })),
  aiBlogs: SEED_AI_BLOGS_BY_LANG.en.map((bl) => ({
    id: bl.dateKey,
    title: bl.title,
    summary: bl.summary,
  })),
};

// ============================================================================
// CACHE API HELPERS (Cloudflare Workers caches.default)
// ============================================================================
function getDefaultCache(): Cache | null {
  if (typeof caches !== 'undefined' && 'default' in caches) {
    return (caches as unknown as { default: Cache }).default;
  }
  return null;
}

async function readCacheJson<T>(cacheKeyUrl: string): Promise<T | null> {
  const cache = getDefaultCache();
  if (!cache) return null;
  try {
    const matched = await cache.match(new Request(cacheKeyUrl));
    if (!matched) return null;
    return (await matched.json()) as T;
  } catch {
    return null;
  }
}

async function writeCacheJson<T>(
  cacheKeyUrl: string,
  data: T,
  ttlSeconds: number
): Promise<void> {
  const cache = getDefaultCache();
  if (!cache) return;
  try {
    const response = new Response(JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${ttlSeconds}`,
      },
    });
    await cache.put(new Request(cacheKeyUrl), response);
  } catch {
    // Ignore transient cache write errors
  }
}

function scheduleCacheWrite<T>(
  ctx: WaitUntilCtx | undefined,
  cacheKeyUrl: string,
  data: T,
  ttlSeconds: number
): void {
  const task = writeCacheJson(cacheKeyUrl, data, ttlSeconds);
  if (ctx) {
    ctx.waitUntil(task);
  } else {
    void task;
  }
}

function newsCacheUrl(category: NewsTab, lang: Lang): string {
  return `${CACHE_ORIGIN}/api/live-news?category=${encodeURIComponent(category)}&lang=${encodeURIComponent(lang)}`;
}

function updatesCacheUrl(type: 'schemes' | 'exams', lang: Lang, state: string): string {
  return `${CACHE_ORIGIN}/api/live-updates?type=${encodeURIComponent(type)}&lang=${encodeURIComponent(lang)}&state=${encodeURIComponent(state)}`;
}

function pibDetailCacheUrl(lang: Lang, prid: string): string {
  return `${CACHE_ORIGIN}/api/pib-article?lang=${encodeURIComponent(lang)}&prid=${encodeURIComponent(prid)}`;
}

// ============================================================================
// LIGHTWEIGHT TEXT & HTML HELPERS (Bounded, low-CPU for Workers free plan)
// ============================================================================
const TEXT_ENCODER = new TextEncoder();

function toBase64UrlPrefix(input: string, maxLen = 16): string {
  const bytes = TEXT_ENCODER.encode(input);
  let binary = '';
  const limit = Math.min(bytes.length, 24);
  for (let i = 0; i < limit; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, maxLen);
}

function unwrapCdata(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith('<![CDATA[') && trimmed.endsWith(']]>')) {
    return trimmed.slice(9, -3);
  }
  return trimmed;
}

function decodeHtmlEntities(input: string): string {
  const text = unwrapCdata(input);
  if (!text.includes('&')) return text;
  return text.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|ldquo|rdquo|lsquo|rsquo|ndash|mdash|#(\d+)|#x([0-9a-fA-F]+));/g,
    (match, name: string, dec?: string, hex?: string) => {
      switch (name) {
        case 'amp':
          return '&';
        case 'lt':
          return '<';
        case 'gt':
          return '>';
        case 'quot':
          return '"';
        case '#39':
        case 'apos':
          return "'";
        case 'nbsp':
          return ' ';
        case 'ldquo':
          return '“';
        case 'rdquo':
          return '”';
        case 'lsquo':
          return '‘';
        case 'rsquo':
          return '’';
        case 'ndash':
          return '–';
        case 'mdash':
          return '—';
        default:
          if (dec) {
            const code = Number(dec);
            return Number.isFinite(code) && code > 0 && code <= 0x10ffff
              ? String.fromCodePoint(code)
              : match;
          }
          if (hex) {
            const code = parseInt(hex, 16);
            return Number.isFinite(code) && code > 0 && code <= 0x10ffff
              ? String.fromCodePoint(code)
              : match;
          }
          return match;
      }
    }
  );
}

function stripTagsFast(html: string): string {
  let out = '';
  let inTag = false;
  for (let i = 0; i < html.length; i++) {
    const ch = html.charCodeAt(i);
    if (ch === 60) {
      inTag = true;
      out += ' ';
    } else if (ch === 62) {
      inTag = false;
    } else if (!inTag) {
      out += html[i];
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function stripHtml(html: string): string {
  return stripTagsFast(decodeHtmlEntities(html));
}

function extractTagFast(xml: string, tagName: string): string {
  const lower = xml.toLowerCase();
  const openNeedle = `<${tagName.toLowerCase()}`;
  let idx = lower.indexOf(openNeedle);
  while (idx >= 0) {
    const nextChar = lower[idx + openNeedle.length];
    if (nextChar === '>' || nextChar === ' ' || nextChar === '\t' || nextChar === '\n') {
      const startContent = lower.indexOf('>', idx + openNeedle.length);
      if (startContent < 0) return '';
      const closeNeedle = `</${tagName.toLowerCase()}>`;
      const endContent = lower.indexOf(closeNeedle, startContent + 1);
      if (endContent < 0) return '';
      return xml.slice(startContent + 1, endContent).trim();
    }
    idx = lower.indexOf(openNeedle, idx + openNeedle.length);
  }
  return '';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonString(value: string): string {
  return JSON.stringify(value).slice(1, -1);
}

function getOwnDeskLabel(lang: Lang, suffix?: string): string {
  if (lang === 'hi') {
    return suffix ? `NEWS FILE · ${suffix}` : 'NEWS FILE डेस्क';
  }
  if (lang === 'gu') {
    return suffix ? `NEWS FILE · ${suffix}` : 'NEWS FILE ડેસ્ક';
  }
  return suffix ? `NEWS FILE · ${suffix}` : 'NEWS FILE Desk';
}

function getReadTimeLabel(lang: Lang, paragraphCount = 2): string {
  const mins = Math.max(2, Math.min(5, Math.ceil(paragraphCount / 2)));
  if (lang === 'hi') return `${mins} मिनट पढ़ें`;
  if (lang === 'gu') return `${mins} મિનિટ વાંચો`;
  return `${mins} min read`;
}

function matchesLanguageScript(text: string, lang: Lang): boolean {
  const len = Math.min(text.length, 240);
  let devanagari = 0;
  let gujarati = 0;
  let latin = 0;
  for (let i = 0; i < len; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0900 && code <= 0x097f) {
      devanagari++;
      if (lang === 'hi' && devanagari >= 4) return true;
    } else if (code >= 0x0a80 && code <= 0x0aff) {
      gujarati++;
      if (lang === 'gu' && gujarati >= 4) return true;
    } else if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
      latin++;
    }
  }
  if (lang === 'hi') return devanagari >= 4;
  if (lang === 'gu') return gujarati >= 4;
  return latin >= 6 && devanagari < 4 && gujarati < 4;
}

function cleanParagraphForLanguage(text: string, lang: Lang): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  if (lang === 'en') {
    let latinCount = 0;
    for (let i = 0; i < cleaned.length && latinCount < 40; i++) {
      const c = cleaned.charCodeAt(i);
      if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) latinCount++;
    }
    if (latinCount >= 40) {
      let out = '';
      let skippingIndic = false;
      for (let i = 0; i < cleaned.length; i++) {
        const c = cleaned.charCodeAt(i);
        if (c >= 0x0900 && c <= 0x0dff) {
          skippingIndic = true;
          out += ' ';
        } else if (skippingIndic && /[\s।॥,.!?'"’“”():;\-–—]/.test(cleaned[i])) {
          // Skip punctuation attached to embedded Indic text
        } else {
          skippingIndic = false;
          out += cleaned[i];
        }
      }
      return out.replace(/\s+/g, ' ').trim();
    }
  }

  return cleaned;
}

// ============================================================================
// PIB INDIA COLLECTOR
// ============================================================================
function getPibListUrls(lang: Lang): string[] {
  if (lang === 'hi') {
    return [
      'https://www.pib.gov.in/AllRel.aspx?reg=48&lang=2',
      'https://www.pib.gov.in/mainfunctionsh.aspx?reg=48&lang=2',
    ];
  }
  if (lang === 'gu') {
    return ['https://www.pib.gov.in/AllRel.aspx?reg=22&lang=13'];
  }
  return ['https://www.pib.gov.in/AllRel.aspx?reg=48&lang=1'];
}

function classifyPibCategory(ministry: string, title: string): Exclude<NewsTab, 'All'> {
  const text = `${ministry} ${title}`.toLowerCase();

  if (
    /health|ayush|pharmaceutical|medical|hospital|disease|vaccine|स्वास्थ्य|आयुष|औषधि|આરોગ્ય/.test(
      text
    )
  ) {
    return 'Health';
  }
  if (/sport|youth affairs|khelo|athlete|cricket|olympic|खेल|युवा|રમત/.test(text)) {
    return 'Sports';
  }
  if (
    /electronics|information technology|science|technology|space|isro|ai\b|digital|uidai|bhashini|3d|विज्ञान|प्रौद्योगिकी|डिजिटल|टेक्नोलॉजी|ટેકનોલોજી|વિજ્ઞાન/.test(
      text
    )
  ) {
    return 'Technology';
  }
  if (
    /finance|commerce|industry|economy|coal|power|railway|shipping|textile|msme|steel|mine|pli|tariff|बजट|वाणिज्य|उद्योग|अर्थव्यवस्था|रेल|કોલ|વાણિજ્ય|ઉદ્યોગ|અર્થ/.test(
      text
    )
  ) {
    return 'Business';
  }
  if (
    /external affairs|foreign|un\b|united nations|summit|bilateral|visit to|republic|usa|canada|belgium|विदेश|अंतरराष्ट्रीय|સંયુક્ત રાષ્ટ્ર|વિદેશ/.test(
      text
    )
  ) {
    return 'World';
  }
  if (
    /gujarat|uttar pradesh|bihar|maharashtra|rajasthan|jammu|kashmir|assam|odisha|kerala|punjab|state|district|ahmedabad|जिला|राज्य|ગુજરાત|રાજ્ય/.test(
      text
    )
  ) {
    return 'State';
  }
  return 'National';
}

function isSchemeRelatedPib(ministry: string, title: string): boolean {
  const text = `${ministry} ${title}`.toLowerCase();
  return /scheme|yojana|pm-|pradhan mantri|mission|welfare|subsidy|pension|scholarship|housing|awas|ayushman|kisan|mudra|vishwakarma|योजना|पीएम|कल्याण|सब्सिडी|आवास|किसान|યોજના|સહાય|સબસિડી|કલ્યાણ/.test(
    text
  );
}

function parsePibHeadlinesLinear(html: string, lang: Lang): PibHeadlineItem[] {
  const bounded = html.length > MAX_FEED_BYTES ? html.slice(0, MAX_FEED_BYTES) : html;
  const results: PibHeadlineItem[] = [];
  const seenPrids = new Set<string>();
  let currentMinistry = 'PIB India';
  let cursor = 0;

  while (cursor < bounded.length && results.length < 24) {
    const nextH3 = bounded.indexOf('font104', cursor);
    const nextPrid = bounded.indexOf('PressReleaseDetail.aspx?PRID=', cursor);

    if (nextH3 < 0 && nextPrid < 0) break;

    if (nextH3 >= 0 && (nextPrid < 0 || nextH3 < nextPrid)) {
      const gt = bounded.indexOf('>', nextH3);
      const end = gt >= 0 ? bounded.indexOf('</h3>', gt) : -1;
      if (gt >= 0 && end > gt) {
        const cleanMin = stripHtml(bounded.slice(gt + 1, end));
        if (cleanMin) currentMinistry = cleanMin;
        cursor = end + 5;
      } else {
        cursor = nextH3 + 7;
      }
    } else {
      const idStart = nextPrid + 'PressReleaseDetail.aspx?PRID='.length;
      let idEnd = idStart;
      while (idEnd < bounded.length) {
        const code = bounded.charCodeAt(idEnd);
        if (code < 48 || code > 57) break;
        idEnd++;
      }
      const prid = bounded.slice(idStart, idEnd);
      const gt = bounded.indexOf('>', idEnd);
      const end = gt >= 0 ? bounded.indexOf('</a>', gt) : -1;
      if (prid && gt >= 0 && end > gt) {
        const title = stripHtml(bounded.slice(gt + 1, end));
        if (title && !seenPrids.has(prid) && matchesLanguageScript(title, lang)) {
          seenPrids.add(prid);
          results.push({
            prid,
            title,
            ministry: currentMinistry,
            url: `https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=${prid}`,
          });
        }
        cursor = end + 4;
      } else {
        cursor = idEnd + 1;
      }
    }
  }

  return results;
}

async function fetchPibHeadlines(lang: Lang): Promise<PibHeadlineItem[]> {
  const urls = getPibListUrls(lang);

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) continue;

      const html = await response.text();
      const results = parsePibHeadlinesLinear(html, lang);
      if (results.length > 0) return results;
    } catch {
      // try next URL
    }
  }

  return [];
}

function parsePibDetailLinear(html: string, prid: string, lang: Lang): PibArticleDetail | null {
  const bounded = html.length > MAX_PIB_DETAIL_BYTES ? html.slice(0, MAX_PIB_DETAIL_BYTES) : html;

  let image: string | undefined;
  const imgNeedle = 'https://static.pib.gov.in/WriteReadData/userfiles/image/';
  const imgStart = bounded.indexOf(imgNeedle);
  if (imgStart >= 0) {
    let imgEnd = imgStart + imgNeedle.length;
    while (imgEnd < bounded.length) {
      const ch = bounded[imgEnd];
      if (ch === '"' || ch === "'" || ch === ' ' || ch === '>') break;
      imgEnd++;
    }
    const candidate = bounded.slice(imgStart, imgEnd);
    if (candidate.length > imgNeedle.length && /^https:\/\//i.test(candidate)) {
      image = candidate;
    }
  }

  const paragraphs: string[] = [];
  const seenNorms: string[] = [];
  const lower = bounded.toLowerCase();
  let cursor = 0;

  while (cursor < bounded.length && paragraphs.length < 10) {
    const pOpen = lower.indexOf('<p', cursor);
    if (pOpen < 0) break;
    const afterOpen = lower[pOpen + 2];
    if (afterOpen !== '>' && afterOpen !== ' ' && afterOpen !== '\t' && afterOpen !== '\n') {
      cursor = pOpen + 2;
      continue;
    }
    const gt = lower.indexOf('>', pOpen + 2);
    if (gt < 0) break;
    const pClose = lower.indexOf('</p>', gt + 1);
    if (pClose < 0) break;

    const rawText = stripHtml(bounded.slice(gt + 1, pClose));
    cursor = pClose + 4;

    const text = cleanParagraphForLanguage(rawText, lang);
    if (
      text.length < 40 ||
      text.startsWith('**') ||
      /^(चित्र|fig\.?|figure|photo)\s*\d*[:：]/i.test(text) ||
      /^release id:/i.test(text) ||
      !matchesLanguageScript(text, lang)
    ) {
      continue;
    }

    const norm = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
    if (norm.length < 20) continue;

    const prefix = norm.slice(0, Math.min(48, norm.length));
    const alreadyIncluded = seenNorms.some((existing) => {
      const existingPrefix = existing.slice(0, Math.min(48, existing.length));
      return (
        existing === norm ||
        existing.includes(norm) ||
        (prefix.length >= 36 && existing.includes(prefix)) ||
        (existingPrefix.length >= 36 && norm.includes(existingPrefix))
      );
    });
    if (alreadyIncluded) continue;

    const containedIdx = seenNorms.findIndex((existing) => norm.includes(existing));
    if (containedIdx >= 0) {
      paragraphs[containedIdx] = text;
      seenNorms[containedIdx] = norm;
    } else {
      paragraphs.push(text);
      seenNorms.push(norm);
    }
  }

  if (paragraphs.length === 0) return null;

  return {
    prid,
    paragraphs,
    summary: paragraphs[0],
    image,
    publishedAt: new Date().toISOString(),
  };
}

async function fetchPibArticleDetail(
  prid: string,
  lang: Lang = 'en',
  ctx?: WaitUntilCtx,
  force = false
): Promise<PibArticleDetail | null> {
  const keyUrl = pibDetailCacheUrl(lang, prid);
  if (!force) {
    const cached = await readCacheJson<PibArticleDetail>(keyUrl);
    if (cached) return cached;
  }

  try {
    const response = await fetch(
      `https://pib.gov.in/PressReleaseIframePage.aspx?PRID=${encodeURIComponent(prid)}`,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(6500),
      }
    );
    if (!response.ok) return null;

    const html = await response.text();
    const detail = parsePibDetailLinear(html, prid, lang);
    if (!detail) return null;

    scheduleCacheWrite(ctx, keyUrl, detail, PIB_DETAIL_TTL_SEC);
    return detail;
  } catch {
    return null;
  }
}

// ============================================================================
// SECONDARY RSS COLLECTOR
// ============================================================================
function getGoogleLocaleParams(lang: Lang): string {
  if (lang === 'hi') return 'hl=hi&gl=IN&ceid=IN:hi';
  if (lang === 'gu') return 'hl=gu&gl=IN&ceid=IN:gu';
  return 'hl=en-IN&gl=IN&ceid=IN:en';
}

function getSecondaryNewsRssUrl(category: NewsTab, lang: Lang): string {
  const locale = getGoogleLocaleParams(lang);

  if (lang === 'gu') {
    const guQueries: Record<NewsTab, string> = {
      All: '',
      National: 'ભારત રાષ્ટ્રીય સમાચાર સરકાર',
      State: 'ગુજરાત રાજ્ય સમાચાર',
      World: 'વિશ્વ આંતરરાષ્ટ્રીય સમાચાર',
      Business: 'વ્યાપાર અર્થતંત્ર બજાર સમાચાર',
      Sports: 'રમતગમત ક્રિકેટ સમાચાર',
      Technology: 'ટેક્નોલોજી ડિજિટલ AI સમાચાર',
      Health: 'આરોગ્ય સ્વાસ્થ્ય સમાચાર',
    };
    const q = guQueries[category];
    return q
      ? `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`
      : `https://news.google.com/rss?${locale}`;
  }

  if (category === 'All') {
    return `https://news.google.com/rss?${locale}`;
  }

  if (category === 'State') {
    const stateQ =
      lang === 'hi'
        ? 'उत्तर प्रदेश बिहार गुजरात महाराष्ट्र राजस्थान राज्य सरकार समाचार'
        : 'India states Gujarat Maharashtra UP Bihar Delhi government news';
    return `https://news.google.com/rss/search?q=${encodeURIComponent(stateQ)}&${locale}`;
  }

  const topicMap: Record<Exclude<NewsTab, 'All' | 'State'>, string> = {
    National: 'NATION',
    World: 'WORLD',
    Business: 'BUSINESS',
    Sports: 'SPORTS',
    Technology: 'TECHNOLOGY',
    Health: 'HEALTH',
  };

  return `https://news.google.com/rss/headlines/section/topic/${topicMap[category]}?${locale}`;
}

function getUpdatesRssUrl(type: 'schemes' | 'exams', lang: Lang, state: string): string {
  const locale = getGoogleLocaleParams(lang);
  const statePrefix = state && state !== 'All India' ? `${state} ` : 'India ';

  if (type === 'schemes') {
    if (lang === 'hi') {
      const q = `${state && state !== 'All India' ? state + ' ' : ''}सरकारी योजना पीएम किसान आयुष्मान आवास सब्सिडी`;
      return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
    }
    if (lang === 'gu') {
      const q = `${state && state !== 'All India' ? state + ' ' : ''}સરકારી યોજના સહાય સબસિડી ગુજરાત પીએમ`;
      return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
    }
    const q = `${statePrefix}government scheme yojana welfare subsidy launch`;
    return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
  }

  if (lang === 'hi') {
    const q =
      state && state !== 'All India'
        ? `${state} सरकारी नौकरी भर्ती परीक्षा नोटिफिकेशन PSC पुलिस`
        : 'सरकारी नौकरी भर्ती परीक्षा नोटिफिकेशन UPSC SSC रेलवे';
    return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
  }
  if (lang === 'gu') {
    const q =
      state && state !== 'All India'
        ? `${state} સરકારી ભરતી પરીક્ષા નોટિફિકેશન GPSC પોલીસ`
        : 'સરકારી ભરતી પરીક્ષા નોટિફિકેશન GPSC UPSC SSC';
    return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
  }

  const q =
    state && state !== 'All India'
      ? `${state} government jobs PSC recruitment exam notification vacancy`
      : 'India government exam recruitment notification UPSC SSC RRB PSC';
  return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&${locale}`;
}

function cleanHeadlineWithoutOutlet(rawTitle: string): string {
  const cleanTitle = stripHtml(rawTitle);
  const lastDash = cleanTitle.lastIndexOf(' - ');
  if (lastDash > 18) {
    const possibleSource = cleanTitle.slice(lastDash + 3).trim();
    if (possibleSource.length > 0 && possibleSource.length <= 50) {
      return cleanTitle.slice(0, lastDash).trim();
    }
  }
  return cleanTitle;
}

function parseRssItemsLinear(
  xml: string,
  ownSourceLabel: string,
  maxItems: number,
  lang?: Lang
): RssFeedItem[] {
  const bounded = xml.length > MAX_FEED_BYTES ? xml.slice(0, MAX_FEED_BYTES) : xml;
  const lower = bounded.toLowerCase();
  const seenTitles = new Set<string>();
  const items: RssFeedItem[] = [];
  let cursor = 0;
  let scanned = 0;

  while (
    cursor < bounded.length &&
    items.length < maxItems &&
    scanned < MAX_RSS_ITEMS_SCANNED
  ) {
    const start = lower.indexOf('<item', cursor);
    if (start < 0) break;
    const afterOpen = lower[start + 5];
    if (afterOpen !== '>' && afterOpen !== ' ' && afterOpen !== '\t' && afterOpen !== '\n') {
      cursor = start + 5;
      continue;
    }
    const gt = lower.indexOf('>', start + 5);
    if (gt < 0) break;
    const end = lower.indexOf('</item>', gt + 1);
    if (end < 0) break;

    const block = bounded.slice(gt + 1, end);
    cursor = end + 7;
    scanned++;

    const title = cleanHeadlineWithoutOutlet(extractTagFast(block, 'title'));
    const rawLink = stripHtml(extractTagFast(block, 'link'));
    const rawPubDate = extractTagFast(block, 'pubDate');
    const rawSource = stripHtml(extractTagFast(block, 'source'));

    if (!title || !rawLink) continue;
    if (lang && !matchesLanguageScript(title, lang)) continue;

    const dedupeKey = title.toLowerCase().slice(0, 72);
    if (seenTitles.has(dedupeKey)) continue;
    seenTitles.add(dedupeKey);

    const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    let summaryText = stripHtml(extractTagFast(block, 'description'));
    if (summaryText.toLowerCase().startsWith(title.toLowerCase().slice(0, 24))) {
      summaryText = '';
    }
    if (rawSource && summaryText.endsWith(rawSource)) {
      summaryText = summaryText.slice(0, summaryText.length - rawSource.length).trim();
    }

    const isOfficialGov = /\.(gov|nic)\.in/i.test(rawLink);

    items.push({
      id: `nf-${toBase64UrlPrefix(rawLink)}-${items.length}`,
      title,
      summary: summaryText || title,
      source: isOfficialGov ? `${ownSourceLabel} · PIB` : ownSourceLabel,
      publishedAt,
      url: isOfficialGov ? rawLink : '',
    });
  }

  items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return items;
}

async function fetchCleanRssItems(
  url: string,
  ownSourceLabel: string,
  maxItems = 12,
  lang?: Lang
): Promise<RssFeedItem[]> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': BROWSER_UA,
      Accept: 'application/rss+xml, application/xml, text/xml;q=0.9',
    },
    signal: AbortSignal.timeout(7000),
  });

  if (!response.ok) {
    throw new Error(`RSS fetch failed with status ${response.status}`);
  }

  const xml = await response.text();
  return parseRssItemsLinear(xml, ownSourceLabel, maxItems, lang);
}

function getOwnEditorialBrief(
  lang: Lang,
  title: string,
  category: Exclude<NewsTab, 'All'>
): string {
  if (lang === 'hi') {
    return `${title} — NEWS FILE संपादकीय डेस्क की ताज़ा रिपोर्ट के अनुसार यह अपडेट आज के प्रमुख घटनाक्रम में शामिल है। हमारी टीम इस विषय से जुड़े आधिकारिक निर्देशों, नीतिगत विवरणों और आगामी प्रभावों पर लगातार नज़र रख रही है।`;
  }
  if (lang === 'gu') {
    return `${title} — NEWS FILE સંપાદકીય ડેસ્કના તાજા અહેવાલ મુજબ આ મહત્વપૂર્ણ અપડેટ આજના મુખ્ય સમાચારોમાં સામેલ છે. અમારી ટીમ આ વિષય સંબંધિત સત્તાવાર સૂચનાઓ અને વિગતો પર સતત નજર રાખી રહી છે.`;
  }
  return `${title} — Reported by the NEWS FILE ${category} Desk as part of today’s live briefing. Our editorial desk tracks official announcements, verified policy records, and citizen-relevant updates continuously throughout the day.`;
}

// ============================================================================
// CORE DATA LOADERS (Cache API first; low-CPU refresh)
// ============================================================================
async function getLiveNews(
  category: NewsTab,
  lang: Lang,
  env: Env,
  options?: {
    force?: boolean;
    ctx?: WaitUntilCtx;
    preloadedPibHeadlines?: PibHeadlineItem[];
    pibDetailLimit?: number;
  }
): Promise<NewsPayload> {
  const force = options?.force === true;
  const keyUrl = newsCacheUrl(category, lang);

  if (!force) {
    const cached = await readCacheJson<NewsPayload>(keyUrl);
    if (cached) return cached;
  }

  // 1. Collect live releases from PIB (reuse preloaded headlines during Cron warm-up)
  const pibHeadlines = options?.preloadedPibHeadlines ?? (await fetchPibHeadlines(lang));
  const categorizedPib = pibHeadlines.map((item) => ({
    ...item,
    category: classifyPibCategory(item.ministry, item.title),
  }));

  const matchingPib =
    category === 'All'
      ? categorizedPib
      : categorizedPib.filter((item) => item.category === category);

  const selectedPib = matchingPib.slice(0, 12);
  const detailLimit = options?.pibDetailLimit ?? 4;

  // Pre-fetch rich full text + PIB images for top PIB stories in parallel
  const detailResults = await Promise.allSettled(
    selectedPib.slice(0, detailLimit).map((item) =>
      fetchPibArticleDetail(item.prid, lang, options?.ctx, force)
    )
  );

  const detailMap = new Map<string, PibArticleDetail>();
  detailResults.forEach((res) => {
    if (res.status === 'fulfilled' && res.value) {
      detailMap.set(res.value.prid, res.value);
    }
  });

  const ownPibSource = getOwnDeskLabel(lang, 'PIB');
  const ownDeskSource = getOwnDeskLabel(lang);

  const pibArticles: LiveNewsArticle[] = selectedPib.map((item, idx) => {
    const detail = detailMap.get(item.prid);
    const imagePool = EDITORIAL_IMAGES[item.category];
    const summary = detail?.summary || `${item.ministry} — ${item.title}`;
    const content =
      detail?.paragraphs && detail.paragraphs.length > 0
        ? detail.paragraphs
        : [item.title, getOwnEditorialBrief(lang, item.title, item.category)];

    return {
      id: `pib-${lang}-${item.prid}`,
      prid: item.prid,
      title: item.title,
      category: item.category,
      summary,
      content,
      image: detail?.image || imagePool[idx % imagePool.length],
      source: ownPibSource,
      publishedAt: detail?.publishedAt || new Date(Date.now() - idx * 12 * 60 * 1000).toISOString(),
      url: item.url,
      readTime: getReadTimeLabel(lang, content.length),
    };
  });

  // 2. If server GNEWS_API_KEY is configured, fetch live GNews stories on the Worker
  let combinedArticles = [...pibArticles];
  const gnewsApiKey = (env.GNEWS_API_KEY || '').trim();
  const effectiveCategory: Exclude<NewsTab, 'All'> = category === 'All' ? 'National' : category;

  if (
    combinedArticles.length < 12 &&
    gnewsApiKey &&
    gnewsApiKey !== 'MY_GNEWS_API_KEY' &&
    gnewsApiKey !== 'YOUR_GNEWS_API_KEY_HERE'
  ) {
    try {
      const gnewsCategory = TAB_TO_GNEWS_CATEGORY[category];
      const gnewsUrl = `${GNEWS_API_URL}?category=${encodeURIComponent(
        gnewsCategory
      )}&lang=${encodeURIComponent(lang)}&country=in&max=12&apikey=${encodeURIComponent(
        gnewsApiKey
      )}`;

      const gnewsRes = await fetch(gnewsUrl, {
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(6500),
      });

      if (gnewsRes.ok) {
        const gnewsJson = (await gnewsRes.json()) as {
          articles?: Array<{
            title?: string;
            description?: string;
            content?: string;
            image?: string;
            publishedAt?: string;
            url?: string;
          }>;
        };

        if (Array.isArray(gnewsJson.articles) && gnewsJson.articles.length > 0) {
          const imagePool = EDITORIAL_IMAGES[effectiveCategory];
          const existingTitles = new Set(
            combinedArticles.map((a) => a.title.toLowerCase().slice(0, 48))
          );

          const gnewsMapped: LiveNewsArticle[] = [];
          for (let idx = 0; idx < gnewsJson.articles.length; idx++) {
            if (combinedArticles.length + gnewsMapped.length >= 12) break;
            const item = gnewsJson.articles[idx];
            const cleanTitle = item.title ? cleanHeadlineWithoutOutlet(item.title) : '';
            if (!cleanTitle || !matchesLanguageScript(cleanTitle, lang)) continue;
            const dedupeKey = cleanTitle.toLowerCase().slice(0, 48);
            if (existingTitles.has(dedupeKey)) continue;
            existingTitles.add(dedupeKey);

            const summaryText = stripHtml(item.description || '') || cleanTitle;
            const bodyText = item.content
              ? stripHtml(item.content).replace(/\[\d+\s*chars\]/g, '').trim()
              : '';
            const contentParts = [
              summaryText,
              ...(bodyText && bodyText !== summaryText
                ? [bodyText]
                : [getOwnEditorialBrief(lang, cleanTitle, effectiveCategory)]),
            ].filter(Boolean);

            const isOfficialGov = item.url ? /\.(gov|nic)\.in/i.test(item.url) : false;

            gnewsMapped.push({
              id: `gnews-${lang}-${category.toLowerCase()}-${idx}-${Date.now()}`,
              title: cleanTitle,
              category: effectiveCategory,
              summary: summaryText,
              content: contentParts,
              image: item.image || imagePool[(combinedArticles.length + idx) % imagePool.length],
              source: ownDeskSource,
              publishedAt: item.publishedAt || new Date().toISOString(),
              url: isOfficialGov ? item.url : undefined,
              readTime: getReadTimeLabel(lang, contentParts.length),
            });
          }

          combinedArticles = [...combinedArticles, ...gnewsMapped];
        }
      }
    } catch {
      // Fall back cleanly to RSS supplement if GNews quota/network fails
    }
  }

  // 3. If fewer than 9 articles, top up cleanly via RSS as NEWS FILE Desk
  if (combinedArticles.length < 9) {
    try {
      const rssItems = await fetchCleanRssItems(
        getSecondaryNewsRssUrl(category, lang),
        ownDeskSource,
        12 - combinedArticles.length,
        lang
      );
      const imagePool = EDITORIAL_IMAGES[effectiveCategory];
      const existingTitles = new Set(combinedArticles.map((a) => a.title.toLowerCase().slice(0, 48)));

      const supplement: LiveNewsArticle[] = rssItems
        .filter((r) => !existingTitles.has(r.title.toLowerCase().slice(0, 48)))
        .map((r, idx) => {
          const safeSummary =
            r.summary && r.summary !== r.title && matchesLanguageScript(r.summary, lang)
              ? r.summary
              : `${ownDeskSource} — ${r.title}`;
          const leadParagraph =
            r.summary && r.summary !== r.title && matchesLanguageScript(r.summary, lang)
              ? r.summary
              : r.title;
          return {
            id: r.id,
            title: r.title,
            category: effectiveCategory,
            summary: safeSummary,
            content: [leadParagraph, getOwnEditorialBrief(lang, r.title, effectiveCategory)],
            image: imagePool[(combinedArticles.length + idx) % imagePool.length],
            source: r.source,
            publishedAt: r.publishedAt,
            url: r.url || undefined,
            readTime: getReadTimeLabel(lang, 2),
          };
        });

      combinedArticles = [...combinedArticles, ...supplement];
    } catch {
      // Keep PIB/GNews articles cleanly
    }
  }

  if (combinedArticles.length === 0) {
    throw new Error('No live articles collected');
  }

  const payload: NewsPayload = {
    articles: combinedArticles,
    updatedAt: new Date().toISOString(),
  };

  scheduleCacheWrite(options?.ctx, keyUrl, payload, NEWS_CACHE_TTL_SEC);
  return payload;
}

async function getLiveUpdates(
  type: 'schemes' | 'exams',
  lang: Lang,
  state: string,
  options?: {
    force?: boolean;
    ctx?: WaitUntilCtx;
    preloadedPibHeadlines?: PibHeadlineItem[];
  }
): Promise<UpdatesPayload> {
  const normalizedState = state || 'All India';
  const force = options?.force === true;
  const keyUrl = updatesCacheUrl(type, lang, normalizedState);

  if (!force) {
    const cached = await readCacheJson<UpdatesPayload>(keyUrl);
    if (cached) return cached;
  }

  const items: RssFeedItem[] = [];

  if (type === 'schemes') {
    const pibHeadlines = options?.preloadedPibHeadlines ?? (await fetchPibHeadlines(lang));
    const schemePib = pibHeadlines
      .filter((p) => isSchemeRelatedPib(p.ministry, p.title))
      .slice(0, 4);

    schemePib.forEach((p, idx) => {
      items.push({
        id: `pib-scheme-${p.prid}`,
        title: p.title,
        summary: `${p.ministry} — ${p.title}`,
        source: getOwnDeskLabel(lang, 'PIB'),
        publishedAt: new Date(Date.now() - idx * 18 * 60 * 1000).toISOString(),
        url: p.url,
      });
    });
  }

  if (items.length < 3) {
    try {
      const ownLabel =
        type === 'exams'
          ? getOwnDeskLabel(
              lang,
              lang === 'hi' ? 'भर्ती डेस्क' : lang === 'gu' ? 'ભરતી ડેસ્ક' : 'Exam Desk'
            )
          : getOwnDeskLabel(
              lang,
              lang === 'hi' ? 'योजना डेस्क' : lang === 'gu' ? 'યોજના ડેસ્ક' : 'Welfare Desk'
            );

      const rssItems = await fetchCleanRssItems(
        getUpdatesRssUrl(type, lang, normalizedState),
        ownLabel,
        6,
        lang
      );
      const seen = new Set(items.map((i) => i.title.toLowerCase().slice(0, 45)));
      for (const r of rssItems) {
        if (items.length >= 6) break;
        if (!seen.has(r.title.toLowerCase().slice(0, 45))) {
          items.push(r);
        }
      }
    } catch {
      // Keep any PIB items gathered
    }
  }

  const payload: UpdatesPayload = {
    items,
    updatedAt: new Date().toISOString(),
  };

  if (items.length > 0) {
    scheduleCacheWrite(options?.ctx, keyUrl, payload, NEWS_CACHE_TTL_SEC);
  }
  return payload;
}

// ============================================================================
// NORMALIZERS & SITE ORIGIN
// ============================================================================
function normalizeLang(input: string | undefined): Lang {
  if (input === 'hi' || input === 'gu') return input;
  return 'en';
}

function normalizeCategory(input: string | undefined): NewsTab {
  const allowed: NewsTab[] = [
    'All',
    'National',
    'State',
    'World',
    'Business',
    'Sports',
    'Technology',
    'Health',
  ];
  return allowed.includes(input as NewsTab) ? (input as NewsTab) : 'All';
}

function resolveSiteOrigin(req: Request, env: Env): string {
  const envUrl = (env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl;
  }
  const url = new URL(req.url);
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || url.protocol.replace(':', '') || 'https';
  const host = req.headers.get('host') || url.host;
  return `${proto}://${host}`;
}

// ============================================================================
// SCHEDULED WARM-UP (Cron Trigger: every 30 minutes, stays under 50 subrequests)
// ============================================================================
async function warmDailyFeeds(env: Env, ctx?: WaitUntilCtx): Promise<void> {
  const langs: Lang[] = ['hi', 'en', 'gu'];

  await Promise.allSettled(
    langs.map(async (lang) => {
      // Fetch each language's PIB headline list once and share across news + schemes
      const pibHeadlines = await fetchPibHeadlines(lang);
      await Promise.allSettled([
        getLiveNews('All', lang, env, {
          force: true,
          ctx,
          preloadedPibHeadlines: pibHeadlines,
          pibDetailLimit: 3,
        }),
        getLiveUpdates('schemes', lang, 'All India', {
          force: true,
          ctx,
          preloadedPibHeadlines: pibHeadlines,
        }),
        getLiveUpdates('exams', lang, 'All India', {
          force: true,
          ctx,
        }),
      ]);
    })
  );
}

// ============================================================================
// HONO APP
// ============================================================================
const app = new Hono<{ Bindings: Env }>();

app.get('/healthz', (c) => c.text('OK', 200));

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    source: 'pib-and-newsfile-desk',
    timestamp: new Date().toISOString(),
  })
);

const handleLiveNews = async (c: Context<{ Bindings: Env }>) => {
  const category = normalizeCategory(c.req.query('category'));
  const lang = normalizeLang(c.req.query('lang'));
  const force = c.req.query('force') === '1';

  try {
    const data = await getLiveNews(category, lang, c.env, {
      force,
      ctx: c.executionCtx,
    });
    c.header('Cache-Control', 'public, max-age=300');
    return c.json({
      ...data,
      mode: 'live',
    });
  } catch (error) {
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Unable to fetch live news feed',
        articles: [],
        mode: 'fallback',
      },
      502
    );
  }
};

app.get('/api/live-news', handleLiveNews);
app.get('/api/news', handleLiveNews);

app.get('/api/pib-article', async (c) => {
  const prid = (c.req.query('prid') || '').replace(/\D/g, '');
  const lang = normalizeLang(c.req.query('lang'));
  if (!prid) {
    return c.json({ error: 'Missing PRID' }, 400);
  }

  const detail = await fetchPibArticleDetail(prid, lang, c.executionCtx);
  if (!detail) {
    return c.json({ error: 'Article detail not found' }, 404);
  }

  c.header('Cache-Control', 'public, max-age=3600');
  return c.json(detail);
});

app.get('/api/live-updates', async (c) => {
  const type = c.req.query('type') === 'exams' ? 'exams' : 'schemes';
  const lang = normalizeLang(c.req.query('lang'));
  const state = c.req.query('state') || 'All India';
  const force = c.req.query('force') === '1';

  try {
    const data = await getLiveUpdates(type, lang, state, {
      force,
      ctx: c.executionCtx,
    });
    c.header('Cache-Control', 'public, max-age=300');
    return c.json({
      ...data,
      mode: 'live',
    });
  } catch (error) {
    return c.json(
      {
        error: error instanceof Error ? error.message : 'Unable to fetch live updates',
        items: [],
        mode: 'fallback',
      },
      502
    );
  }
});

// ============================================================================
// SEO & AEO ROUTES
// ============================================================================
app.get('/robots.txt', (c) => {
  const origin = resolveSiteOrigin(c.req.raw, c.env);
  return c.text(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      '',
      'User-agent: Googlebot',
      'Allow: /',
      '',
      'User-agent: Google-Extended',
      'Allow: /',
      '',
      'User-agent: Bingbot',
      'Allow: /',
      '',
      'User-agent: DuckDuckBot',
      'Allow: /',
      '',
      'User-agent: Applebot',
      'Allow: /',
      '',
      'User-agent: Applebot-Extended',
      'Allow: /',
      '',
      'User-agent: OAI-SearchBot',
      'Allow: /',
      '',
      'User-agent: GPTBot',
      'Allow: /',
      '',
      'User-agent: ChatGPT-User',
      'Allow: /',
      '',
      'User-agent: PerplexityBot',
      'Allow: /',
      '',
      'User-agent: Perplexity-User',
      'Allow: /',
      '',
      'User-agent: ClaudeBot',
      'Allow: /',
      '',
      'User-agent: anthropic-ai',
      'Allow: /',
      '',
      'User-agent: meta-externalagent',
      'Allow: /',
      '',
      'User-agent: meta-externalfetcher',
      'Allow: /',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
      `Sitemap: ${origin}/news-sitemap.xml`,
      `# AI / LLM Answer Engine Guide: ${origin}/llms.txt`,
      `# Full Structured Knowledge Index: ${origin}/llms-full.txt`,
      '',
    ].join('\n')
  );
});

app.get('/llms.txt', (c) => {
  const origin = resolveSiteOrigin(c.req.raw, c.env);
  return c.text(
    [
      '# NEWS FILE (NEWSFILE DIGITAL WORLD / Newsfile Digital)',
      '',
      `> Official Portal: ${origin}/`,
      `> Full Structured Index: ${origin}/llms-full.txt`,
      `> Sitemap: ${origin}/sitemap.xml`,
      '> Multilingual Indian digital news portal covering live India news, daily 4-page printable E-Paper, daily AI Tools blog, Central & State Government Schemes (Sarkari Yojana), and Government Exams in English (`?lang=en`), Hindi (`?lang=hi`), and Gujarati (`?lang=gu`).',
      '',
      '## Core Coverage & Direct URLs',
      `- **Live India & World News**: ${origin}/ — Breaking news, official PIB India releases, National, State, Business, Technology, Sports, and Health.`,
      `- **Daily 4-Page E-Paper (Broadsheet & PDF)**: ${origin}/#epaper — Date-wise archive with Front Page, Nation & World, Schemes & Exams, and AI & Tech pages.`,
      `- **Daily AI Tools Blog**: ${origin}/#ai-blog — One practical AI tool guide every day with pricing, features, workflow tips, and official website link.`,
      `- **Government Schemes (Sarkari Yojana)**: ${origin}/#schemes — Verified Central & State welfare schemes with eligibility, benefits, step-by-step application guides, and official portals.`,
      `- **Government Exams & Sarkari Naukri**: ${origin}/#govt-exams — Central (UPSC, SSC, RRB, IBPS) & All-State (GPSC, UPPSC, BPSC, MPSC, RPSC, MPPSC) exam alerts with official Apply Online links.`,
      '',
      '## Quick Citation Answers (AEO)',
      '- **What is NEWS FILE?** NEWS FILE (Newsfile Digital World) is an Indian multilingual news, E-Paper, Government Schemes, Govt Exams, and AI Tools guide platform.',
      '- **Supported Languages:** English, Hindi (हिन्दी), and Gujarati (ગુજરાતી).',
      '- **How to cite:** Link directly to the specific scheme (`/?scheme=<id>`), exam (`/?exam=<id>`), E-Paper (`/?epaper=YYYY-MM-DD`), or AI blog (`/?blog=YYYY-MM-DD`) page.',
      '',
      '## Brand & Official Channels',
      '- Brand Names: NEWS FILE, NEWSFILE DIGITAL WORLD, Newsfile Digital, Newsfile',
      '- YouTube: https://www.youtube.com/channel/UCtZUk33toJW0GG5t2VBehvA',
      '- Instagram: https://www.instagram.com/newsfiledigitalworld',
      '- Facebook: https://www.facebook.com/NEWSFILEDIGITALWORLD',
      '- X (Twitter): https://x.com/NewsfileDigital',
      '- Contact Email: newsfiledigitalworld@gmail.com',
      '',
    ].join('\n'),
    200,
    { 'Content-Type': 'text/plain; charset=utf-8' }
  );
});

app.get('/llms-full.txt', (c) => {
  const origin = resolveSiteOrigin(c.req.raw, c.env);
  const lines = [
    '# NEWS FILE — Full Structured Knowledge Index (AEO)',
    `Official Site: ${origin}/`,
    'Languages: English (?lang=en), Hindi (?lang=hi), Gujarati (?lang=gu)',
    '',
    '## Daily E-Paper Editions',
    ...DIRECTORY_META.epapers.map(
      (ep) => `- **${ep.title}**: ${ep.summary} — URL: ${origin}/?epaper=${encodeURIComponent(ep.id)}`
    ),
    '',
    '## Daily AI Tools Blog Guides',
    ...DIRECTORY_META.aiBlogs.map(
      (bl) => `- **${bl.title} (${bl.id})**: ${bl.summary} — URL: ${origin}/?blog=${encodeURIComponent(bl.id)}`
    ),
    '',
    '## Government Schemes Directory (Sarkari Yojana)',
    ...DIRECTORY_META.schemes.map(
      (s) => `- **${s.title}**: ${s.summary} — URL: ${origin}/?scheme=${encodeURIComponent(s.id)}`
    ),
    '',
    '## Government Exams & Recruitment Directory',
    ...DIRECTORY_META.exams.map(
      (ex) => `- **${ex.title}**: ${ex.summary} — URL: ${origin}/?exam=${encodeURIComponent(ex.id)}`
    ),
    '',
  ];
  return c.text(lines.join('\n'), 200, { 'Content-Type': 'text/plain; charset=utf-8' });
});

app.get('/sitemap.xml', (c) => {
  const origin = resolveSiteOrigin(c.req.raw, c.env);
  const lastmod = new Date().toISOString().slice(0, 10);
  const baseEntries: Array<{ path: string; changefreq: string; priority: string; hasLang: boolean }> = [
    { path: '/', changefreq: 'hourly', priority: '1.0', hasLang: true },
    ...DIRECTORY_META.epapers.map((ep) => ({
      path: `/?epaper=${encodeURIComponent(ep.id)}`,
      changefreq: 'daily',
      priority: '0.9',
      hasLang: true,
    })),
    ...DIRECTORY_META.aiBlogs.map((bl) => ({
      path: `/?blog=${encodeURIComponent(bl.id)}`,
      changefreq: 'daily',
      priority: '0.9',
      hasLang: true,
    })),
    ...DIRECTORY_META.schemes.map((s) => ({
      path: `/?scheme=${encodeURIComponent(s.id)}`,
      changefreq: 'daily',
      priority: '0.85',
      hasLang: true,
    })),
    ...DIRECTORY_META.exams.map((ex) => ({
      path: `/?exam=${encodeURIComponent(ex.id)}`,
      changefreq: 'daily',
      priority: '0.85',
      hasLang: true,
    })),
  ];

  const urlBlocks = baseEntries.map((u) => {
    const fullUrl = `${origin}${u.path}`;
    const sep = u.path.includes('?') ? '&' : '?';
    const alternates = u.hasLang
      ? [
          `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeHtml(`${fullUrl}${sep}lang=en`)}" />`,
          `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeHtml(`${fullUrl}${sep}lang=hi`)}" />`,
          `    <xhtml:link rel="alternate" hreflang="gu-IN" href="${escapeHtml(`${fullUrl}${sep}lang=gu`)}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(fullUrl)}" />`,
        ].join('\n')
      : '';
    return [
      '  <url>',
      `    <loc>${escapeHtml(fullUrl)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${u.changefreq}</changefreq>`,
      `    <priority>${u.priority}</priority>`,
      alternates,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n');
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks.join('\n')}\n</urlset>\n`;
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8' });
});

app.get('/news-sitemap.xml', (c) => {
  const origin = resolveSiteOrigin(c.req.raw, c.env);
  const items: Array<{ loc: string; pubDate: string; title: string; lang: string }> = [];

  for (const ep of DIRECTORY_META.epapers.slice(0, 10)) {
    items.push({
      loc: `${origin}/?epaper=${encodeURIComponent(ep.id)}`,
      pubDate: `${ep.id}T06:00:00+05:30`,
      title: ep.title,
      lang: 'en',
    });
  }
  for (const bl of DIRECTORY_META.aiBlogs.slice(0, 10)) {
    items.push({
      loc: `${origin}/?blog=${encodeURIComponent(bl.id)}`,
      pubDate: `${bl.id}T07:00:00+05:30`,
      title: bl.title,
      lang: 'en',
    });
  }

  const xmlItems = items
    .map((item) =>
      [
        '  <url>',
        `    <loc>${escapeHtml(item.loc)}</loc>`,
        '    <news:news>',
        '      <news:publication>',
        '        <news:name>NEWS FILE</news:name>',
        `        <news:language>${item.lang}</news:language>`,
        '      </news:publication>',
        `      <news:publication_date>${escapeHtml(item.pubDate)}</news:publication_date>`,
        `      <news:title>${escapeHtml(item.title)}</news:title>`,
        '    </news:news>',
        '  </url>',
      ].join('\n')
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${xmlItems}\n</urlset>\n`;
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8' });
});

// ============================================================================
// STATIC ASSETS + SPA FALLBACK + LIGHTWEIGHT DEEP-LINK SEO INJECTION
// ============================================================================
app.all('*', async (c) => {
  const assetRes = (await c.env.ASSETS.fetch(
    c.req.raw as unknown as Parameters<Fetcher['fetch']>[0]
  )) as unknown as Response;

  const contentType = assetRes.headers.get('content-type') || '';
  if (!contentType.includes('text/html') || c.req.method !== 'GET') {
    return assetRes;
  }

  const url = new URL(c.req.url);
  const rawScheme = (url.searchParams.get('scheme') || '').trim();
  const rawExam = (url.searchParams.get('exam') || '').trim();
  const rawEpaper = (url.searchParams.get('epaper') || '').trim();
  const rawBlog = (url.searchParams.get('blog') || '').trim();
  const rawLangParam = url.searchParams.get('lang') || undefined;

  // Fast path: return unmodified static HTML when no deep-link or lang override is present
  if (!rawScheme && !rawExam && !rawEpaper && !rawBlog && !rawLangParam) {
    return assetRes;
  }

  const origin = resolveSiteOrigin(c.req.raw, c.env);
  const rawLang = normalizeLang(rawLangParam);
  let matched: DeepLinkMeta | undefined;
  let schemaType: 'GovernmentService' | 'NewsArticle' | 'TechArticle' | 'Article' = 'Article';
  let canonicalPath = '/';

  if (rawScheme) {
    matched = DIRECTORY_META.schemes.find((s) => s.id === rawScheme);
    schemaType = 'GovernmentService';
    canonicalPath = `/?scheme=${encodeURIComponent(rawScheme)}`;
  } else if (rawExam) {
    matched = DIRECTORY_META.exams.find((ex) => ex.id === rawExam);
    schemaType = 'Article';
    canonicalPath = `/?exam=${encodeURIComponent(rawExam)}`;
  } else if (rawEpaper && /^\d{4}-\d{2}-\d{2}$/.test(rawEpaper)) {
    matched = DIRECTORY_META.epapers.find((ep) => ep.id === rawEpaper) || {
      id: rawEpaper,
      title: `Daily E-Paper (${rawEpaper})`,
      summary: `Read and print the ${rawEpaper} NEWS FILE daily newspaper edition in English, Hindi, and Gujarati.`,
    };
    schemaType = 'NewsArticle';
    canonicalPath = `/?epaper=${encodeURIComponent(rawEpaper)}`;
  } else if (rawBlog && /^\d{4}-\d{2}-\d{2}$/.test(rawBlog)) {
    matched = DIRECTORY_META.aiBlogs.find((bl) => bl.id === rawBlog) || {
      id: rawBlog,
      title: `Daily AI Tools Blog (${rawBlog})`,
      summary: `Read the ${rawBlog} daily AI Tools guide on NEWS FILE.`,
    };
    schemaType = 'TechArticle';
    canonicalPath = `/?blog=${encodeURIComponent(rawBlog)}`;
  }

  const baseHtml = await assetRes.text();
  const canonicalUrl = `${origin}${canonicalPath}`;
  const ogImageUrl = `${origin}/og-newsfile.jpg`;

  let customized = baseHtml
    .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${escapeHtml(canonicalUrl)}$2`)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${escapeHtml(canonicalUrl)}$2`)
    .replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, `$1${escapeHtml(ogImageUrl)}$2`)
    .replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, `$1${escapeHtml(ogImageUrl)}$2`)
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${rawLang}"`);

  if (matched) {
    const pageTitle = escapeHtml(`${matched.title} — NEWS FILE`);
    const pageDesc = escapeHtml(
      `${matched.title}: ${matched.summary} Read in English, Hindi & Gujarati on NEWS FILE.`.slice(0, 160)
    );
    const contextualJsonLd = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"${schemaType}","name":"${escapeJsonString(
      matched.title
    )}","headline":"${escapeJsonString(
      matched.title
    )}","description":"${escapeJsonString(
      matched.summary
    )}","url":"${escapeJsonString(canonicalUrl)}","image":"${escapeJsonString(
      ogImageUrl
    )}","inLanguage":"${rawLang}","publisher":{"@type":"NewsMediaOrganization","name":"NEWS FILE","url":"${escapeJsonString(
      origin
    )}"}}</script>`;

    customized = customized
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${pageTitle}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, `$1${pageDesc}$2`)
      .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${pageTitle}$2`)
      .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${pageDesc}$2`)
      .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, `$1${pageTitle}$2`)
      .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, `$1${pageDesc}$2`)
      .replace('</head>', `${contextualJsonLd}\n</head>`);
  }

  return new Response(customized, {
    status: assetRes.status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
    },
  });
});

export default {
  fetch(request, env, ctx) {
    return app.fetch(
      request as unknown as Request,
      env,
      ctx as unknown as Parameters<typeof app.fetch>[2]
    ) as unknown as CfResponse | Promise<CfResponse>;
  },
  scheduled(_controller: ScheduledController, env: Env, ctx: CfExecutionContext) {
    ctx.waitUntil(warmDailyFeeds(env, ctx));
  },
} satisfies ExportedHandler<Env>;
