import { initializeApp, getApps } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'newsfiledigitalworld@gmail.com';
export const ADMIN_EMAILS: ReadonlyArray<string> = [
  'newsfiledigitalworld@gmail.com',
  'rivautomation@gmail.com',
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function isVerifiedAdmin(user: User | null): boolean {
  if (!user) return false;
  return Boolean(
    user.emailVerified &&
      user.email &&
      ADMIN_EMAILS.includes(user.email.toLowerCase())
  );
}

export async function signInEditor(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutEditor(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged, type User };

export interface StoredEpaperDoc {
  dateKey: string;
  language: 'en' | 'hi' | 'gu';
  editionTitle: string;
  leadHeadline: string;
  leadSummary: string;
  leadImage: string;
  volumeLabel: string;
  topHeadlines: string[];
  briefs: string[];
  schemeSpotlight: string;
  examSpotlight: string;
  status: 'published' | 'draft';
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoredAiBlogDoc {
  dateKey: string;
  language: 'en' | 'hi' | 'gu';
  title: string;
  toolName: string;
  category: string;
  pricing: string;
  bestFor: string;
  officialUrl: string;
  summary: string;
  paragraphs: string[];
  keyFeatures: string[];
  proTip: string;
  readTime: string;
  status: 'published' | 'draft';
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AdminNewsCategory =
  | 'National'
  | 'State'
  | 'World'
  | 'Business'
  | 'Sports'
  | 'Technology'
  | 'Health';

export interface StoredAdminNewsDoc {
  articleId: string;
  dateKey: string;
  language: 'en' | 'hi' | 'gu';
  title: string;
  category: AdminNewsCategory;
  summary: string;
  content: string[];
  image: string;
  source: string;
  officialUrl: string;
  isBreaking: boolean;
  readTime: string;
  status: 'published' | 'draft';
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const VALID_NEWS_CATEGORIES: ReadonlyArray<AdminNewsCategory> = [
  'National',
  'State',
  'World',
  'Business',
  'Sports',
  'Technology',
  'Health',
];
const ARTICLE_ID_PATTERN = /^[a-zA-Z0-9_-]{4,100}$/;

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function clampStr(val: string, max: number): string {
  return String(val || '').trim().slice(0, max);
}

function clampList(list: string[], maxItems: number, maxLen: number): string[] {
  return list
    .map((item) => clampStr(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

const DEFAULT_EDITORIAL_IMAGE = '/src/assets/images/hero_parliament_india_1796724572409.jpg';

function sanitizeHttpsUrl(raw: string, maxLen: number): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return '';
  const candidate = /^https:\/\//i.test(trimmed)
    ? trimmed
    : /^http:\/\//i.test(trimmed)
    ? trimmed.replace(/^http:\/\//i, 'https://')
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return '';
    return clampStr(parsed.toString(), maxLen);
  } catch {
    return '';
  }
}

function sanitizeSafeImageUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return DEFAULT_EDITORIAL_IMAGE;
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed === '/og-newsfile.jpg'
  ) {
    return clampStr(trimmed, 500);
  }
  const safeHttps = sanitizeHttpsUrl(trimmed, 500);
  return safeHttps || DEFAULT_EDITORIAL_IMAGE;
}

export async function fetchPublishedEpaperEditions(
  lang: 'en' | 'hi' | 'gu'
): Promise<StoredEpaperDoc[]> {
  const colPath = 'epaperEditions';
  try {
    const q = query(
      collection(db, colPath),
      where('status', '==', 'published'),
      where('language', '==', lang),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as StoredEpaperDoc)
      .filter((item) => DATE_KEY_PATTERN.test(item.dateKey))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveEpaperEdition(
  edition: Omit<StoredEpaperDoc, 'authorUid' | 'createdAt' | 'updatedAt' | 'status'>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in as editor first.');
  if (!DATE_KEY_PATTERN.test(edition.dateKey)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD.');
  }

  const docId = `${edition.dateKey}_${edition.language}`;
  const docPath = `epaperEditions/${docId}`;
  const ref = doc(db, 'epaperEditions', docId);

  try {
    const existingSnap = await getDoc(ref);
    const basePayload = {
      dateKey: edition.dateKey,
      language: edition.language,
      editionTitle: clampStr(edition.editionTitle, 140),
      leadHeadline: clampStr(edition.leadHeadline, 240),
      leadSummary: clampStr(edition.leadSummary, 1200),
      leadImage: sanitizeSafeImageUrl(edition.leadImage),
      volumeLabel: clampStr(edition.volumeLabel, 60),
      topHeadlines: clampList(edition.topHeadlines, 10, 260),
      briefs: clampList(edition.briefs, 10, 240),
      schemeSpotlight: clampStr(edition.schemeSpotlight, 360),
      examSpotlight: clampStr(edition.examSpotlight, 360),
      status: 'published' as const,
      authorUid: existingSnap.exists()
        ? (existingSnap.data() as StoredEpaperDoc).authorUid || uid
        : uid,
      authorName: clampStr(edition.authorName || 'NEWS FILE Editorial Desk', 80),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await setDoc(ref, { ...basePayload, createdAt: existingSnap.data().createdAt }, { merge: false });
    } else {
      await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function fetchPublishedAiBlogs(
  lang: 'en' | 'hi' | 'gu'
): Promise<StoredAiBlogDoc[]> {
  const colPath = 'aiBlogs';
  try {
    const q = query(
      collection(db, colPath),
      where('status', '==', 'published'),
      where('language', '==', lang),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as StoredAiBlogDoc)
      .filter((item) => DATE_KEY_PATTERN.test(item.dateKey))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveAiBlogPost(
  post: Omit<StoredAiBlogDoc, 'authorUid' | 'createdAt' | 'updatedAt' | 'status'>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in as editor first.');
  if (!DATE_KEY_PATTERN.test(post.dateKey)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD.');
  }

  const docId = `${post.dateKey}_${post.language}`;
  const docPath = `aiBlogs/${docId}`;
  const ref = doc(db, 'aiBlogs', docId);

  const safeUrl = sanitizeHttpsUrl(post.officialUrl, 300);

  try {
    const existingSnap = await getDoc(ref);
    const basePayload = {
      dateKey: post.dateKey,
      language: post.language,
      title: clampStr(post.title, 200),
      toolName: clampStr(post.toolName, 80),
      category: clampStr(post.category, 50),
      pricing: clampStr(post.pricing, 50),
      bestFor: clampStr(post.bestFor, 140),
      officialUrl: safeUrl,
      summary: clampStr(post.summary, 600),
      paragraphs: clampList(post.paragraphs, 12, 1000),
      keyFeatures: clampList(post.keyFeatures, 8, 220),
      proTip: clampStr(post.proTip, 400),
      readTime: clampStr(post.readTime || '4 min read', 30),
      status: 'published' as const,
      authorUid: existingSnap.exists()
        ? (existingSnap.data() as StoredAiBlogDoc).authorUid || uid
        : uid,
      authorName: clampStr(post.authorName || 'NEWS FILE AI Desk', 80),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await setDoc(ref, { ...basePayload, createdAt: existingSnap.data().createdAt }, { merge: false });
    } else {
      await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function fetchPublishedAdminNews(
  lang: 'en' | 'hi' | 'gu'
): Promise<StoredAdminNewsDoc[]> {
  const colPath = 'adminNews';
  try {
    const q = query(
      collection(db, colPath),
      where('status', '==', 'published'),
      where('language', '==', lang),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as StoredAdminNewsDoc)
      .filter((item) => DATE_KEY_PATTERN.test(item.dateKey))
      .sort((a, b) => {
        const dateCmp = b.dateKey.localeCompare(a.dateKey);
        if (dateCmp !== 0) return dateCmp;
        if (a.isBreaking !== b.isBreaking) return a.isBreaking ? -1 : 1;
        return b.articleId.localeCompare(a.articleId);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function fetchAllAdminNewsForAdmin(): Promise<StoredAdminNewsDoc[]> {
  const colPath = 'adminNews';
  try {
    const q = query(collection(db, colPath), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as StoredAdminNewsDoc)
      .sort((a, b) => {
        const dateCmp = b.dateKey.localeCompare(a.dateKey);
        if (dateCmp !== 0) return dateCmp;
        return b.articleId.localeCompare(a.articleId);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveAdminNews(
  input: Omit<StoredAdminNewsDoc, 'authorUid' | 'createdAt' | 'updatedAt' | 'articleId'> & {
    articleId?: string;
  }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in as admin first.');
  if (!DATE_KEY_PATTERN.test(input.dateKey)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD.');
  }

  const rawId = input.articleId?.trim() || '';
  const generatedId = `news_${input.dateKey.replace(/-/g, '')}_${Date.now()}`;
  const articleId = ARTICLE_ID_PATTERN.test(rawId) ? rawId : generatedId;
  const docPath = `adminNews/${articleId}`;
  const ref = doc(db, 'adminNews', articleId);

  const safeCategory: AdminNewsCategory = VALID_NEWS_CATEGORIES.includes(input.category)
    ? input.category
    : 'National';
  const safeOfficialUrl = sanitizeHttpsUrl(input.officialUrl, 400);

  const cleanContent = clampList(input.content, 20, 1800);
  const safeContent =
    cleanContent.length > 0 ? cleanContent : [clampStr(input.summary, 600)];

  try {
    const existingSnap = await getDoc(ref);
    const basePayload = {
      articleId,
      dateKey: input.dateKey,
      language: input.language,
      title: clampStr(input.title, 220),
      category: safeCategory,
      summary: clampStr(input.summary, 600),
      content: safeContent,
      image: sanitizeSafeImageUrl(input.image),
      source: clampStr(input.source || 'NEWS FILE Desk', 80),
      officialUrl: safeOfficialUrl,
      isBreaking: Boolean(input.isBreaking),
      readTime: clampStr(input.readTime || '2 min read', 30),
      status: (input.status === 'draft' ? 'draft' : 'published') as 'published' | 'draft',
      authorUid: existingSnap.exists()
        ? (existingSnap.data() as StoredAdminNewsDoc).authorUid || uid
        : uid,
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await setDoc(
        ref,
        { ...basePayload, createdAt: existingSnap.data().createdAt },
        { merge: false }
      );
    } else {
      await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
    }
    return articleId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteAdminNews(articleId: string): Promise<void> {
  if (!auth.currentUser?.uid) throw new Error('Please sign in as admin first.');
  if (!ARTICLE_ID_PATTERN.test(articleId)) throw new Error('Invalid article ID.');
  const docPath = `adminNews/${articleId}`;
  try {
    await deleteDoc(doc(db, 'adminNews', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

