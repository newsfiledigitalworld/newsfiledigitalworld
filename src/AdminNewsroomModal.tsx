import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Lock,
  LogIn,
  LogOut,
  Newspaper,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  deleteAdminNews,
  fetchAllAdminNewsForAdmin,
  saveAdminNews,
  saveAiBlogPost,
  saveEpaperEdition,
  type AdminNewsCategory,
  type StoredAdminNewsDoc,
  type User,
} from './firebase';
import { getTodayDateKey, isValidDateKey, type EpaperEdition } from './dailyArchiveData';
import type { Language } from './translations';

const EDITORIAL_PRESET_IMAGES = [
  {
    label: 'Parliament',
    url: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
  },
  {
    label: 'Economy',
    url: '/src/assets/images/news_digital_economy_1796724572755.jpg',
  },
  {
    label: 'Education',
    url: '/src/assets/images/news_education_campus_1796724575952.jpg',
  },
  {
    label: 'Health',
    url: '/src/assets/images/news_health_clinic_1796724575969.jpg',
  },
  {
    label: 'Agriculture',
    url: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
  },
  {
    label: 'Technology',
    url: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
  },
];

const NEWS_CATEGORIES: AdminNewsCategory[] = [
  'National',
  'State',
  'World',
  'Business',
  'Sports',
  'Technology',
  'Health',
];

type StudioTab = 'news' | 'epaper' | 'ai-blog';

interface AdminNewsroomModalProps {
  isOpen: boolean;
  initialTab?: StudioTab;
  onClose: () => void;
  language: Language;
  editorUser: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  currentEpaperEdition: EpaperEdition | null;
  onDataChanged: (changed: 'news' | 'epaper' | 'ai-blog') => Promise<void>;
}

function getLabels(lang: Language) {
  if (lang === 'hi') {
    return {
      studioTitle: 'NEWS FILE एडमिन न्यूज़रूम',
      studioSub: 'लाइव न्यूज़, दैनिक ई-पेपर और AI टूल ब्लॉग प्रकाशित करें',
      signInHeading: 'एडमिन लॉगिन आवश्यक है',
      signInDesc: 'समाचार जोड़ने, एडिट करने और ई-पेपर अपडेट करने के लिए अधिकृत Google खाते से साइन इन करें।',
      signInBtn: 'Google से एडमिन लॉगिन करें',
      signOutBtn: 'लॉग आउट',
      notAdminTitle: 'अधिकृत एडमिन खाता नहीं है',
      notAdminDesc: 'सिर्फ़ संपादकीय एडमिन खाता ही समाचार प्रकाशित कर सकता है।',
      tabNews: 'समाचार डालें',
      tabEpaper: 'ई-पेपर संपादित करें',
      tabBlog: 'AI ब्लॉग',
      publishNewsHeading: 'नई खबर प्रकाशित करें',
      editNewsHeading: 'खबर संपादित करें',
      manageNewsHeading: 'प्रकाशित व ड्राफ्ट समाचार',
      noAdminNews: 'अभी कोई एडमिन समाचार नहीं डाला गया है।',
      headlinePlaceholder: 'खबर की मुख्य हेडलाइन लिखें...',
      summaryPlaceholder: 'खबर का संक्षिप्त सारांश (2–3 वाक्य)...',
      contentPlaceholder: 'पूरी खबर लिखें (हर पैराग्राफ नई लाइन में)...',
      sourcePlaceholder: 'स्रोत (उदा. NEWS FILE ब्यूरो)',
      officialUrlPlaceholder: 'आधिकारिक लिंक https://... (वैकल्पिक)',
      imageUrlPlaceholder: 'इमेज URL या नीचे फोटो चुनें',
      quickPhotos: 'तैयार फोटो चुनें:',
      breakingLabel: 'ब्रेकिंग न्यूज़ टिकर में दिखाएं',
      publishBtn: 'खबर लाइव करें',
      updateBtn: 'बदलाव सेव करें',
      saveDraftBtn: 'ड्राफ्ट सेव करें',
      cancelEdit: 'रद्द करें',
      editBtn: 'एडिट',
      deleteBtn: 'हटाएं',
      confirmDeleteBtn: 'पक्का हटाएं?',
      statusPublished: 'लाइव',
      statusDraft: 'ड्राफ्ट',
      epaperSaveBtn: 'ई-पेपर संस्करण सेव करें',
      blogSaveBtn: 'AI टूल ब्लॉग प्रकाशित करें',
    };
  }
  if (lang === 'gu') {
    return {
      studioTitle: 'NEWS FILE એડમિન ન્યૂઝરૂમ',
      studioSub: 'લાઇવ સમાચાર, દૈનિક ઈ-પેપર અને AI ટૂલ બ્લોગ પ્રકાશિત કરો',
      signInHeading: 'એડમિન લોગિન જરૂરી છે',
      signInDesc: 'સમાચાર ઉમેરવા, એડિટ કરવા અને ઈ-પેપર અપડેટ કરવા અધિકૃત Google એકાઉન્ટથી સાઇન ઇન કરો.',
      signInBtn: 'Google થી એડમિન લોગિન કરો',
      signOutBtn: 'લોગ આઉટ',
      notAdminTitle: 'અધિકૃત એડમિન એકાઉન્ટ નથી',
      notAdminDesc: 'માત્ર સંપાદકીય એડમિન એકાઉન્ટ જ સમાચાર પ્રકાશિત કરી શકે છે.',
      tabNews: 'સમાચાર ઉમેરો',
      tabEpaper: 'ઈ-પેપર સંપાદન',
      tabBlog: 'AI બ્લોગ',
      publishNewsHeading: 'નવા સમાચાર પ્રકાશિત કરો',
      editNewsHeading: 'સમાચાર એડિટ કરો',
      manageNewsHeading: 'પ્રકાશિત અને ડ્રાફ્ટ સમાચાર',
      noAdminNews: 'હજી સુધી કોઈ એડમિન સમાચાર ઉમેરાયા નથી.',
      headlinePlaceholder: 'સમાચારની મુખ્ય હેડલાઇન લખો...',
      summaryPlaceholder: 'સમાચારનો ટૂંકો સારાંશ...',
      contentPlaceholder: 'સંપૂર્ણ સમાચાર (દરેક ફકરો નવી લાઇનમાં)...',
      sourcePlaceholder: 'સ્ત્રોત (દા.ત. NEWS FILE બ્યુરો)',
      officialUrlPlaceholder: 'અધિકૃત લિંક https://... (વૈકલ્પિક)',
      imageUrlPlaceholder: 'ઇમેજ URL અથવા નીચે ફોટો પસંદ કરો',
      quickPhotos: 'તૈયાર ફોટો પસંદ કરો:',
      breakingLabel: 'બ્રેકિંગ ન્યૂઝ ટિકરમાં બતાવો',
      publishBtn: 'સમાચાર લાઇવ કરો',
      updateBtn: 'ફેરફાર સાચવો',
      saveDraftBtn: 'ડ્રાફ્ટ સાચવો',
      cancelEdit: 'રદ કરો',
      editBtn: 'એડિટ',
      deleteBtn: 'કાઢી નાખો',
      confirmDeleteBtn: 'ચોક્કસ કાઢો?',
      statusPublished: 'લાઇવ',
      statusDraft: 'ડ્રાફ્ટ',
      epaperSaveBtn: 'ઈ-પેપર આવૃત્તિ સાચવો',
      blogSaveBtn: 'AI ટૂલ બ્લોગ પ્રકાશિત કરો',
    };
  }
  return {
    studioTitle: 'NEWS FILE Admin Newsroom',
    studioSub: 'Publish live news, customize daily E-Paper, and post AI tool blogs',
    signInHeading: 'Admin Login Required',
    signInDesc: 'Sign in with the authorized Google editor account to publish news and update E-Paper editions.',
    signInBtn: 'Sign in with Google (Admin)',
    signOutBtn: 'Sign Out',
    notAdminTitle: 'Access Restricted',
    notAdminDesc: 'Only the authorized editorial admin account can publish or modify content.',
    tabNews: 'Publish News',
    tabEpaper: 'E-Paper Editor',
    tabBlog: 'AI Blog',
    publishNewsHeading: 'Publish New Article',
    editNewsHeading: 'Edit Article',
    manageNewsHeading: 'Published & Draft Articles',
    noAdminNews: 'No admin articles published yet.',
    headlinePlaceholder: 'Write clear news headline...',
    summaryPlaceholder: 'Short 2-3 sentence summary...',
    contentPlaceholder: 'Full news body (one paragraph per line)...',
    sourcePlaceholder: 'Source desk (e.g., NEWS FILE Bureau)',
    officialUrlPlaceholder: 'Official HTTPS source URL (optional)',
    imageUrlPlaceholder: 'Image URL or pick a preset below',
    quickPhotos: 'Quick editorial photos:',
    breakingLabel: 'Show in Breaking News Ticker',
    publishBtn: 'Publish Live',
    updateBtn: 'Update Article',
    saveDraftBtn: 'Save as Draft',
    cancelEdit: 'Cancel Edit',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    confirmDeleteBtn: 'Confirm Delete?',
    statusPublished: 'Live',
    statusDraft: 'Draft',
    epaperSaveBtn: 'Save E-Paper Edition',
    blogSaveBtn: 'Publish AI Tool Blog',
  };
}

export function AdminNewsroomModal({
  isOpen,
  initialTab = 'news',
  onClose,
  language,
  editorUser,
  isAdmin,
  onSignIn,
  onSignOut,
  currentEpaperEdition,
  onDataChanged,
}: AdminNewsroomModalProps) {
  const L = getLabels(language);
  const todayKey = getTodayDateKey();

  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Admin news list state
  const [adminNewsList, setAdminNewsList] = useState<StoredAdminNewsDoc[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // News form state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [newsDate, setNewsDate] = useState(todayKey);
  const [newsLang, setNewsLang] = useState<Language>(language);
  const [newsCategory, setNewsCategory] = useState<AdminNewsCategory>('National');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsSource, setNewsSource] = useState('NEWS FILE Bureau');
  const [newsImage, setNewsImage] = useState(EDITORIAL_PRESET_IMAGES[0].url);
  const [newsOfficialUrl, setNewsOfficialUrl] = useState('');
  const [newsIsBreaking, setNewsIsBreaking] = useState(false);
  const [newsStatus, setNewsStatus] = useState<'published' | 'draft'>('published');

  // E-Paper editor state
  const [epDate, setEpDate] = useState(currentEpaperEdition?.dateKey || todayKey);
  const [epLang, setEpLang] = useState<Language>(currentEpaperEdition?.language || language);
  const [epTitle, setEpTitle] = useState(currentEpaperEdition?.editionTitle || 'NEWS FILE Daily Edition');
  const [epVolume, setEpVolume] = useState(currentEpaperEdition?.volumeLabel || `Edition · ${todayKey}`);
  const [epLeadHeadline, setEpLeadHeadline] = useState(currentEpaperEdition?.leadHeadline || '');
  const [epLeadSummary, setEpLeadSummary] = useState(currentEpaperEdition?.leadSummary || '');
  const [epLeadImage, setEpLeadImage] = useState(
    currentEpaperEdition?.leadImage || EDITORIAL_PRESET_IMAGES[0].url
  );
  const [epTopHeadlines, setEpTopHeadlines] = useState(
    (currentEpaperEdition?.topHeadlines || []).join('\n')
  );
  const [epBriefs, setEpBriefs] = useState((currentEpaperEdition?.briefs || []).join('\n'));
  const [epSchemeSpotlight, setEpSchemeSpotlight] = useState(
    currentEpaperEdition?.schemeSpotlight || ''
  );
  const [epExamSpotlight, setEpExamSpotlight] = useState(
    currentEpaperEdition?.examSpotlight || ''
  );

  // AI Blog form state
  const [blogDate, setBlogDate] = useState(todayKey);
  const [blogLang, setBlogLang] = useState<Language>(language);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogToolName, setBlogToolName] = useState('');
  const [blogCategory, setBlogCategory] = useState('Productivity');
  const [blogPricing, setBlogPricing] = useState('Free + Pro');
  const [blogBestFor, setBlogBestFor] = useState('');
  const [blogOfficialUrl, setBlogOfficialUrl] = useState('https://');
  const [blogSummary, setBlogSummary] = useState('');
  const [blogBody, setBlogBody] = useState('');
  const [blogFeatures, setBlogFeatures] = useState('');
  const [blogProTip, setBlogProTip] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setNotice(null);
    setError(null);
    setNewsLang(language);
    setBlogLang(language);
    if (currentEpaperEdition) {
      setEpDate(currentEpaperEdition.dateKey);
      setEpLang(currentEpaperEdition.language);
      setEpTitle(currentEpaperEdition.editionTitle);
      setEpVolume(currentEpaperEdition.volumeLabel);
      setEpLeadHeadline(currentEpaperEdition.leadHeadline);
      setEpLeadSummary(currentEpaperEdition.leadSummary);
      setEpLeadImage(currentEpaperEdition.leadImage || EDITORIAL_PRESET_IMAGES[0].url);
      setEpTopHeadlines(currentEpaperEdition.topHeadlines.join('\n'));
      setEpBriefs(currentEpaperEdition.briefs.join('\n'));
      setEpSchemeSpotlight(currentEpaperEdition.schemeSpotlight);
      setEpExamSpotlight(currentEpaperEdition.examSpotlight);
    }
  }, [isOpen, language, currentEpaperEdition]);

  const loadAdminNewsList = async () => {
    if (!isAdmin) return;
    setLoadingList(true);
    try {
      const items = await fetchAllAdminNewsForAdmin();
      setAdminNewsList(items);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAdmin) {
      void loadAdminNewsList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isAdmin]);

  if (!isOpen) return null;

  const resetNewsForm = () => {
    setEditingArticleId(null);
    setNewsDate(todayKey);
    setNewsLang(language);
    setNewsCategory('National');
    setNewsTitle('');
    setNewsSummary('');
    setNewsBody('');
    setNewsSource('NEWS FILE Bureau');
    setNewsImage(EDITORIAL_PRESET_IMAGES[0].url);
    setNewsOfficialUrl('');
    setNewsIsBreaking(false);
    setNewsStatus('published');
  };

  const startEditArticle = (item: StoredAdminNewsDoc) => {
    setEditingArticleId(item.articleId);
    setNewsDate(item.dateKey);
    setNewsLang(item.language);
    setNewsCategory(item.category);
    setNewsTitle(item.title);
    setNewsSummary(item.summary);
    setNewsBody(item.content.join('\n\n'));
    setNewsSource(item.source);
    setNewsImage(item.image);
    setNewsOfficialUrl(item.officialUrl);
    setNewsIsBreaking(item.isBreaking);
    setNewsStatus(item.status);
    setActiveTab('news');
    setNotice(null);
    setError(null);
  };

  const handleNewsSubmit = async (e: React.FormEvent, overrideStatus?: 'published' | 'draft') => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isValidDateKey(newsDate)) {
      setError('Invalid date (use YYYY-MM-DD).');
      return;
    }
    if (newsTitle.trim().length < 5) {
      setError('Headline must be at least 5 characters.');
      return;
    }
    if (newsSummary.trim().length < 10) {
      setError('Summary must be at least 10 characters.');
      return;
    }

    const paragraphs = newsBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const statusToSave = overrideStatus || newsStatus;

    setBusy(true);
    try {
      await saveAdminNews({
        articleId: editingArticleId || undefined,
        dateKey: newsDate,
        language: newsLang,
        title: newsTitle.trim(),
        category: newsCategory,
        summary: newsSummary.trim(),
        content: paragraphs.length > 0 ? paragraphs : [newsSummary.trim()],
        image: newsImage.trim() || EDITORIAL_PRESET_IMAGES[0].url,
        source: newsSource.trim() || 'NEWS FILE Bureau',
        officialUrl: newsOfficialUrl.trim(),
        isBreaking: newsIsBreaking,
        readTime:
          newsLang === 'hi'
            ? '2 मिनट पढ़ें'
            : newsLang === 'gu'
            ? '2 મિનિટ વાંચો'
            : '2 min read',
        status: statusToSave,
      });
      setNotice(
        statusToSave === 'published'
          ? 'News article saved and live across portal & E-Paper!'
          : 'Draft saved successfully.'
      );
      resetNewsForm();
      await loadAdminNewsList();
      await onDataChanged('news');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save news article.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminNews(articleId);
      setConfirmDeleteId(null);
      if (editingArticleId === articleId) resetNewsForm();
      setNotice('Article deleted.');
      await loadAdminNewsList();
      await onDataChanged('news');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete article.');
    } finally {
      setBusy(false);
    }
  };

  const handleEpaperSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!isValidDateKey(epDate) || epLeadHeadline.trim().length < 5 || epLeadSummary.trim().length < 10) {
      setError('Please enter a valid date, lead headline (5+ chars), and summary (10+ chars).');
      return;
    }

    setBusy(true);
    try {
      await saveEpaperEdition({
        dateKey: epDate,
        language: epLang,
        editionTitle: epTitle.trim() || 'NEWS FILE Daily Edition',
        volumeLabel: epVolume.trim() || `Edition · ${epDate}`,
        leadHeadline: epLeadHeadline.trim(),
        leadSummary: epLeadSummary.trim(),
        leadImage: epLeadImage.trim() || EDITORIAL_PRESET_IMAGES[0].url,
        topHeadlines: epTopHeadlines
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean),
        briefs: epBriefs
          .split(/\n+/)
          .map((l) => l.replace(/^[-•*]\s*/, '').trim())
          .filter(Boolean),
        schemeSpotlight: epSchemeSpotlight.trim(),
        examSpotlight: epExamSpotlight.trim(),
        authorName:
          epLang === 'hi'
            ? 'NEWS FILE संपादकीय डेस्क'
            : epLang === 'gu'
            ? 'NEWS FILE સંપાદકીય ડેસ્ક'
            : 'NEWS FILE Editorial Desk',
      });
      setNotice(`E-Paper edition saved for ${epDate} (${epLang.toUpperCase()}).`);
      await onDataChanged('epaper');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save E-Paper edition.');
    } finally {
      setBusy(false);
    }
  };

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const paragraphs = blogBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!isValidDateKey(blogDate) || blogTitle.trim().length < 5 || blogToolName.trim().length < 2 || paragraphs.length === 0) {
      setError('Please fill in date, blog headline, AI tool name, and content.');
      return;
    }

    setBusy(true);
    try {
      await saveAiBlogPost({
        dateKey: blogDate,
        language: blogLang,
        title: blogTitle.trim(),
        toolName: blogToolName.trim(),
        category: blogCategory.trim() || 'Productivity',
        pricing: blogPricing.trim() || 'Free + Pro',
        bestFor: blogBestFor.trim() || 'Students, creators & professionals',
        officialUrl: blogOfficialUrl.trim(),
        summary: blogSummary.trim() || paragraphs[0].slice(0, 260),
        paragraphs,
        keyFeatures: blogFeatures
          .split(/\n+/)
          .map((f) => f.replace(/^[-•*]\s*/, '').trim())
          .filter(Boolean),
        proTip: blogProTip.trim(),
        readTime:
          blogLang === 'hi'
            ? '4 मिनट पढ़ें'
            : blogLang === 'gu'
            ? '4 મિનિટ વાંચો'
            : '4 min read',
        authorName:
          blogLang === 'hi'
            ? 'NEWS FILE AI डेस्क'
            : blogLang === 'gu'
            ? 'NEWS FILE AI ડેસ્ક'
            : 'NEWS FILE AI Desk',
      });
      setNotice(`AI Tool Blog published for ${blogDate} (${blogLang.toUpperCase()}).`);
      setBlogTitle('');
      setBlogToolName('');
      setBlogBestFor('');
      setBlogOfficialUrl('https://');
      setBlogSummary('');
      setBlogBody('');
      setBlogFeatures('');
      setBlogProTip('');
      await onDataChanged('ai-blog');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save AI blog post.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={L.studioTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-[#141417] border-2 border-[#111111] dark:border-neutral-700 rounded-[12px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between gap-3 border-b-4 border-[#E10600] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#E10600] inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold leading-tight truncate">
                {L.studioTitle}
              </h2>
              <p className="text-[11px] text-[#D4D4D4] truncate">{L.studioSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {editorUser && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{L.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-lg bg-[#262626] hover:bg-[#E10600] text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!editorUser ? (
            <div className="max-w-md mx-auto text-center py-8 sm:py-12">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 flex items-center justify-center">
                <Lock className="w-7 h-7 text-[#E10600]" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#111111] dark:text-white">
                {L.signInHeading}
              </h3>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {L.signInDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  void onSignIn().catch((err) => {
                    const msg = err instanceof Error ? err.message : '';
                    if (!msg.includes('popup-closed-by-user')) {
                      setError('Sign-in could not be completed. Please try again.');
                    }
                  });
                }}
                className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {L.signInBtn}
              </button>
              {error && (
                <p className="mt-3 text-xs font-semibold text-[#E10600]">{error}</p>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto text-center py-8 sm:py-12">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
                <Lock className="w-7 h-7 text-amber-800 dark:text-amber-300" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#111111] dark:text-white">
                {L.notAdminTitle}
              </h3>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {L.notAdminDesc}
              </p>
              <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                Signed in as: <strong>{editorUser.email}</strong> (Admin: {ADMIN_EMAIL})
              </p>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-bold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {L.signOutBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Studio Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                {[
                  { id: 'news' as StudioTab, label: L.tabNews, icon: Plus },
                  { id: 'epaper' as StudioTab, label: L.tabEpaper, icon: Newspaper },
                  { id: 'ai-blog' as StudioTab, label: L.tabBlog, icon: Sparkles },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setNotice(null);
                        setError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E10600] text-white'
                          : 'bg-[#F5F5F5] dark:bg-[#1E1E24] text-[#111111] dark:text-[#E5E5E5] hover:text-[#E10600]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}

                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {editorUser.email}
                </span>
              </div>

              {notice && (
                <div className="px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
                  {notice}
                </div>
              )}
              {error && (
                <div className="px-4 py-2.5 rounded-lg border border-red-200 bg-red-50 text-[#E10600] text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* TAB 1: PUBLISH / MANAGE NEWS */}
              {activeTab === 'news' && (
                <div className="space-y-6">
                  <form
                    onSubmit={(e) => void handleNewsSubmit(e, 'published')}
                    className="bg-[#F5F5F5] dark:bg-[#1C1C21] border border-neutral-200 dark:border-neutral-800 rounded-[10px] p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#111111] dark:text-white">
                        {editingArticleId ? L.editNewsHeading : L.publishNewsHeading}
                      </h3>
                      {editingArticleId && (
                        <button
                          type="button"
                          onClick={resetNewsForm}
                          className="text-xs font-semibold text-[#E10600] hover:underline cursor-pointer"
                        >
                          {L.cancelEdit}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="date"
                        value={newsDate}
                        onChange={(e) => setNewsDate(e.target.value)}
                        required
                        className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                      />
                      <select
                        value={newsLang}
                        onChange={(e) => setNewsLang(e.target.value as Language)}
                        className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                      >
                        <option value="hi">हिन्दी (Hindi)</option>
                        <option value="en">English</option>
                        <option value="gu">ગુજરાતી (Gujarati)</option>
                      </select>
                      <select
                        value={newsCategory}
                        onChange={(e) => setNewsCategory(e.target.value as AdminNewsCategory)}
                        className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                      >
                        {NEWS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder={L.headlinePlaceholder}
                      required
                      maxLength={220}
                      className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#111111] dark:text-white placeholder:text-neutral-500"
                    />

                    <textarea
                      value={newsSummary}
                      onChange={(e) => setNewsSummary(e.target.value)}
                      placeholder={L.summaryPlaceholder}
                      required
                      rows={2}
                      maxLength={600}
                      className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[#111111] dark:text-white placeholder:text-neutral-500"
                    />

                    <textarea
                      value={newsBody}
                      onChange={(e) => setNewsBody(e.target.value)}
                      placeholder={L.contentPlaceholder}
                      rows={4}
                      className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[#111111] dark:text-white placeholder:text-neutral-500"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newsSource}
                        onChange={(e) => setNewsSource(e.target.value)}
                        placeholder={L.sourcePlaceholder}
                        maxLength={80}
                        className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                      />
                      <input
                        type="url"
                        value={newsOfficialUrl}
                        onChange={(e) => setNewsOfficialUrl(e.target.value)}
                        placeholder={L.officialUrlPlaceholder}
                        maxLength={400}
                        className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={newsImage}
                        onChange={(e) => setNewsImage(e.target.value)}
                        placeholder={L.imageUrlPlaceholder}
                        maxLength={500}
                        className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 mr-1">
                          {L.quickPhotos}
                        </span>
                        {EDITORIAL_PRESET_IMAGES.map((img) => (
                          <button
                            key={img.url}
                            type="button"
                            onClick={() => setNewsImage(img.url)}
                            className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                              newsImage === img.url
                                ? 'bg-[#111111] text-white border-[#111111] dark:bg-[#E10600] dark:border-[#E10600]'
                                : 'bg-white dark:bg-[#25252B] text-neutral-700 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:border-[#E10600]'
                            }`}
                          >
                            {img.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] dark:text-neutral-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newsIsBreaking}
                          onChange={(e) => setNewsIsBreaking(e.target.checked)}
                          className="w-4 h-4 accent-[#E10600]"
                        />
                        <Zap className="w-3.5 h-3.5 text-[#E10600]" />
                        {L.breakingLabel}
                      </label>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => void handleNewsSubmit(e, 'draft')}
                          className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#25252B] text-xs font-bold text-neutral-700 dark:text-neutral-200 hover:border-[#E10600] cursor-pointer disabled:opacity-60"
                        >
                          {L.saveDraftBtn}
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                          <Save className="w-3.5 h-3.5" />
                          {editingArticleId ? L.updateBtn : L.publishBtn}
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Existing Admin Articles List */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-600 dark:text-neutral-400 mb-3">
                      {L.manageNewsHeading} ({adminNewsList.length})
                    </h4>
                    {loadingList ? (
                      <p className="text-xs text-neutral-500">Loading...</p>
                    ) : adminNewsList.length === 0 ? (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {L.noAdminNews}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {adminNewsList.map((item) => (
                          <div
                            key={item.articleId}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1C1C21]"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                <span
                                  className={`px-1.5 py-0.5 rounded-[3px] uppercase ${
                                    item.status === 'published'
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {item.status === 'published' ? L.statusPublished : L.statusDraft}
                                </span>
                                <span className="text-[#E10600] uppercase">{item.language}</span>
                                <span className="text-neutral-500">{item.category}</span>
                                <span className="text-neutral-500">{item.dateKey}</span>
                                {item.isBreaking && (
                                  <span className="text-[#E10600] inline-flex items-center gap-0.5">
                                    <Zap className="w-3 h-3" /> Breaking
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-sm font-bold text-[#111111] dark:text-white truncate">
                                {item.title}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditArticle(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-[#111111] dark:text-white hover:border-[#E10600] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                {L.editBtn}
                              </button>
                              {confirmDeleteId === item.articleId ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleDeleteArticle(item.articleId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#E10600] text-white text-xs font-bold cursor-pointer"
                                >
                                  {L.confirmDeleteBtn}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.articleId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 dark:border-red-900 text-xs font-semibold text-[#E10600] hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  {L.deleteBtn}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: CUSTOMIZE E-PAPER */}
              {activeTab === 'epaper' && (
                <form
                  onSubmit={(e) => void handleEpaperSubmit(e)}
                  className="bg-[#F5F5F5] dark:bg-[#1C1C21] border border-neutral-200 dark:border-neutral-800 rounded-[10px] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="date"
                      value={epDate}
                      onChange={(e) => setEpDate(e.target.value)}
                      required
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                    />
                    <select
                      value={epLang}
                      onChange={(e) => setEpLang(e.target.value as Language)}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                    >
                      <option value="hi">हिन्दी (Hindi)</option>
                      <option value="en">English</option>
                      <option value="gu">ગુજરાતી (Gujarati)</option>
                    </select>
                    <input
                      type="text"
                      value={epTitle}
                      onChange={(e) => setEpTitle(e.target.value)}
                      placeholder="Edition Title"
                      maxLength={140}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <input
                      type="text"
                      value={epVolume}
                      onChange={(e) => setEpVolume(e.target.value)}
                      placeholder="Volume / Issue"
                      maxLength={60}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={epLeadHeadline}
                    onChange={(e) => setEpLeadHeadline(e.target.value)}
                    placeholder="Front Page Main Lead Headline"
                    required
                    maxLength={240}
                    className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2.5 text-sm font-bold text-[#111111] dark:text-white"
                  />
                  <textarea
                    value={epLeadSummary}
                    onChange={(e) => setEpLeadSummary(e.target.value)}
                    placeholder="Front Page Lead Story Summary"
                    required
                    rows={3}
                    maxLength={1200}
                    className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[#111111] dark:text-white"
                  />
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={epLeadImage}
                      onChange={(e) => setEpLeadImage(e.target.value)}
                      placeholder="Lead photo URL"
                      maxLength={500}
                      className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {EDITORIAL_PRESET_IMAGES.map((img) => (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => setEpLeadImage(img.url)}
                          className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#25252B] text-[11px] font-semibold cursor-pointer hover:border-[#E10600]"
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      value={epTopHeadlines}
                      onChange={(e) => setEpTopHeadlines(e.target.value)}
                      placeholder="Top Headlines (one per line: Headline — Summary)"
                      rows={4}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <textarea
                      value={epBriefs}
                      onChange={(e) => setEpBriefs(e.target.value)}
                      placeholder="News Briefs (one per line)"
                      rows={4}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={epSchemeSpotlight}
                      onChange={(e) => setEpSchemeSpotlight(e.target.value)}
                      placeholder="Govt Scheme Spotlight"
                      maxLength={360}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <input
                      type="text"
                      value={epExamSpotlight}
                      onChange={(e) => setEpExamSpotlight(e.target.value)}
                      placeholder="Govt Exam Spotlight"
                      maxLength={360}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {L.epaperSaveBtn}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: DAILY AI TOOL BLOG */}
              {activeTab === 'ai-blog' && (
                <form
                  onSubmit={(e) => void handleBlogSubmit(e)}
                  className="bg-[#F5F5F5] dark:bg-[#1C1C21] border border-neutral-200 dark:border-neutral-800 rounded-[10px] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="date"
                      value={blogDate}
                      onChange={(e) => setBlogDate(e.target.value)}
                      required
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                    />
                    <select
                      value={blogLang}
                      onChange={(e) => setBlogLang(e.target.value as Language)}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                    >
                      <option value="hi">हिन्दी (Hindi)</option>
                      <option value="en">English</option>
                      <option value="gu">ગુજરાતી (Gujarati)</option>
                    </select>
                    <input
                      type="text"
                      value={blogToolName}
                      onChange={(e) => setBlogToolName(e.target.value)}
                      placeholder="AI Tool Name"
                      required
                      maxLength={80}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <input
                      type="text"
                      value={blogCategory}
                      onChange={(e) => setBlogCategory(e.target.value)}
                      placeholder="Category"
                      maxLength={50}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={blogTitle}
                      onChange={(e) => setBlogTitle(e.target.value)}
                      placeholder="Blog Headline"
                      required
                      maxLength={200}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-white"
                    />
                    <input
                      type="url"
                      value={blogOfficialUrl}
                      onChange={(e) => setBlogOfficialUrl(e.target.value)}
                      placeholder="https://official-tool-url.com"
                      maxLength={300}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={blogPricing}
                      onChange={(e) => setBlogPricing(e.target.value)}
                      placeholder="Pricing (Free + Pro)"
                      maxLength={50}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <input
                      type="text"
                      value={blogBestFor}
                      onChange={(e) => setBlogBestFor(e.target.value)}
                      placeholder="Best for..."
                      maxLength={140}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                    <input
                      type="text"
                      value={blogProTip}
                      onChange={(e) => setBlogProTip(e.target.value)}
                      placeholder="Daily Pro Tip"
                      maxLength={400}
                      className="bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                    />
                  </div>
                  <textarea
                    value={blogSummary}
                    onChange={(e) => setBlogSummary(e.target.value)}
                    placeholder="Short summary..."
                    rows={2}
                    maxLength={600}
                    className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                  />
                  <textarea
                    value={blogBody}
                    onChange={(e) => setBlogBody(e.target.value)}
                    placeholder="Full blog guide paragraphs (one per line)..."
                    rows={4}
                    required
                    className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                  />
                  <textarea
                    value={blogFeatures}
                    onChange={(e) => setBlogFeatures(e.target.value)}
                    placeholder="Key features (one per line)..."
                    rows={3}
                    className="w-full bg-white dark:bg-[#25252B] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {L.blogSaveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
