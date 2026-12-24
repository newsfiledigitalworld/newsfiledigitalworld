import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogIn,
  Maximize2,
  Minimize2,
  Newspaper,
  PenSquare,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  formatArchiveDate,
  formatShortArchiveDate,
  getTodayDateKey,
  isValidDateKey,
  shiftDateKey,
  type AiToolBlogPost,
  type EpaperEdition,
} from './dailyArchiveData';
import type { Language, NewsArticle, UIStrings } from './translations';
import type { User } from './firebase';

import type { GovExam } from './examsData';
import type { GovScheme } from './translations';

interface EpaperSectionProps {
  language: Language;
  t: UIStrings;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  cloudEditions: EpaperEdition[];
  seedEditions: EpaperEdition[];
  liveArticles: NewsArticle[];
  schemes: GovScheme[];
  exams: GovExam[];
  aiBlogPost: AiToolBlogPost | null;
  schemeSpotlightDefault: string;
  examSpotlightDefault: string;
  editorUser: User | null;
  isEditorAdmin: boolean;
  onOpenAdminStudio: (tab?: 'news' | 'epaper' | 'ai-blog') => void;
  onSaveEdition: (edition: EpaperEdition) => Promise<void>;
  onOpenArticle?: (article: NewsArticle) => void;
  onShare: (payload: { id: string; title: string; text: string; url: string }) => void;
  copiedId: string | null;
}

const ZOOM_STEPS = [85, 100, 115, 130] as const;

function getEpaperPageLabels(lang: Language) {
  if (lang === 'hi') {
    return {
      pages: [
        { num: 1, label: 'फ्रंट पेज', sub: 'मुख्य खबरें' },
        { num: 2, label: 'देश-विदेश', sub: 'ताज़ा समाचार' },
        { num: 3, label: 'योजना व परीक्षा', sub: 'नागरिक विशेष' },
        { num: 4, label: 'AI व तकनीक', sub: 'दैनिक परिशिष्ट' },
      ],
      editionCity: 'राष्ट्रीय डिजिटल संस्करण',
      pageLabel: 'पृष्ठ',
      prevPage: 'पिछला पेज',
      nextPage: 'अगला पेज',
      fullscreen: 'फुल स्क्रीन',
      exitFullscreen: 'सामान्य व्यू',
      openStudio: 'एडमिन न्यूज़रूम',
      editEdition: 'संस्करण एडिट करें',
      schemesPageTitle: 'प्रमुख सरकारी योजनाएं एवं लाभ',
      examsPageTitle: 'आगामी सरकारी भर्तियां व परीक्षाएं',
      aiPageTitle: 'आज का AI टूल गाइड (परिशिष्ट)',
      nationPageTitle: 'देश, राज्य और दुनिया की बड़ी खबरें',
      readStory: 'पूरी खबर पढ़ें',
      thumbBarTitle: 'सभी पृष्ठ (पेज चुनें)',
      footerNote: 'NEWS FILE डिजिटल ई-पेपर · प्रतिदिन तारीख अनुसार सहेजा गया संस्करण',
      breakingBanner: 'मुख्य विशेष',
    };
  }
  if (lang === 'gu') {
    return {
      pages: [
        { num: 1, label: 'ફ્રન્ટ પેજ', sub: 'મુખ્ય સમાચાર' },
        { num: 2, label: 'દેશ-વિદેશ', sub: 'તાજા સમાચાર' },
        { num: 3, label: 'યોજના અને પરીક્ષા', sub: 'નાગરિક વિશેષ' },
        { num: 4, label: 'AI અને ટેક', sub: 'દૈનિક પૂર્તિ' },
      ],
      editionCity: 'રાષ્ટ્રીય ડિજિટલ આવૃત્તિ',
      pageLabel: 'પાનું',
      prevPage: 'પાછલું પેજ',
      nextPage: 'આગલું પેજ',
      fullscreen: 'ફુલ સ્ક્રીન',
      exitFullscreen: 'સામાન્ય વ્યૂ',
      openStudio: 'એડમિન ન્યૂઝરૂમ',
      editEdition: 'આવૃત્તિ એડિટ કરો',
      schemesPageTitle: 'મુખ્ય સરકારી યોજનાઓ અને લાભ',
      examsPageTitle: 'આગામી સરકારી ભરતીઓ અને પરીક્ષાઓ',
      aiPageTitle: 'આજની AI ટૂલ માર્ગદર્શિકા (પૂર્તિ)',
      nationPageTitle: 'દેશ, રાજ્ય અને વિશ્વના મોટા સમાચાર',
      readStory: 'સંપૂર્ણ સમાચાર વાંચો',
      thumbBarTitle: 'બધા પાનાં (પેજ પસંદ કરો)',
      footerNote: 'NEWS FILE ડિજિટલ ઈ-પેપર · દરરોજ તારીખ મુજબ સાચવેલી આવૃત્તિ',
      breakingBanner: 'મુખ્ય વિશેષ',
    };
  }
  return {
    pages: [
      { num: 1, label: 'Front Page', sub: 'Lead Edition' },
      { num: 2, label: 'Nation & World', sub: 'Top Stories' },
      { num: 3, label: 'Schemes & Exams', sub: 'Citizen Digest' },
      { num: 4, label: 'AI & Tech', sub: 'Daily Supplement' },
    ],
    editionCity: 'National Digital Edition',
    pageLabel: 'Page',
    prevPage: 'Prev Page',
    nextPage: 'Next Page',
    fullscreen: 'Full Screen',
    exitFullscreen: 'Exit Full Screen',
    openStudio: 'Admin Newsroom',
    editEdition: 'Edit Edition',
    schemesPageTitle: 'Featured Government Schemes & Benefits',
    examsPageTitle: 'Upcoming Govt Exams & Recruitment Alerts',
    aiPageTitle: "Today's AI Tool Supplement",
    nationPageTitle: 'Nation, State & World Dispatches',
    readStory: 'Read full story',
    thumbBarTitle: 'All Pages (Quick Jump)',
    footerNote: 'NEWS FILE Digital E-Paper · Daily Date-Wise Broadsheet Archive',
    breakingBanner: 'FRONT PAGE SPECIAL',
  };
}

export function EpaperSection({
  language,
  t,
  selectedDate,
  onSelectDate,
  cloudEditions,
  seedEditions,
  liveArticles,
  schemes,
  exams,
  aiBlogPost,
  schemeSpotlightDefault,
  examSpotlightDefault,
  isEditorAdmin,
  onOpenAdminStudio,
  onSaveEdition,
  onOpenArticle,
  onShare,
  copiedId,
}: EpaperSectionProps) {
  const [activePage, setActivePage] = useState<1 | 2 | 3 | 4>(1);
  const [zoomIndex, setZoomIndex] = useState<number>(1); // 100%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayKey = getTodayDateKey();
  const P = getEpaperPageLabels(language);
  const zoomPct = ZOOM_STEPS[zoomIndex];

  // Merge cloud-saved editions over built-in archive by dateKey
  const mergedByDate = useMemo(() => {
    const map = new Map<string, EpaperEdition>();
    for (const item of seedEditions) {
      map.set(item.dateKey, { ...item, sourceType: 'archive' });
    }
    for (const item of cloudEditions) {
      map.set(item.dateKey, { ...item, sourceType: 'cloud' });
    }
    return map;
  }, [seedEditions, cloudEditions]);

  const savedDates = useMemo(() => {
    const set = new Set<string>(Array.from(mergedByDate.keys()));
    set.add(todayKey);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [mergedByDate, todayKey]);

  const activeEdition: EpaperEdition = useMemo(() => {
    const saved = mergedByDate.get(selectedDate);
    if (saved) return saved;

    const lead = liveArticles[0];
    const rest = liveArticles.slice(1, 5);
    const briefs = liveArticles.slice(5, 10);

    return {
      dateKey: selectedDate,
      language,
      editionTitle:
        language === 'hi'
          ? 'NEWS FILE दैनिक संस्करण'
          : language === 'gu'
          ? 'NEWS FILE દૈનિક આવૃત્તિ'
          : 'NEWS FILE Daily Edition',
      volumeLabel:
        language === 'hi'
          ? `संस्करण · ${selectedDate}`
          : language === 'gu'
          ? `આવૃત્તિ · ${selectedDate}`
          : `Edition · ${selectedDate}`,
      leadHeadline:
        lead?.title ||
        (language === 'hi'
          ? 'आज के प्रमुख राष्ट्रीय और राज्य समाचार'
          : language === 'gu'
          ? 'આજના મુખ્ય રાષ્ટ્રીય અને રાજ્ય સમાચાર'
          : "Today's Top National & State Headlines"),
      leadSummary:
        lead?.summary ||
        (language === 'hi'
          ? 'दैनिक लाइव समाचार, सरकारी योजनाओं और परीक्षाओं का संक्षिप्त ई-पेपर संस्करण।'
          : language === 'gu'
          ? 'દૈનિક લાઇવ સમાચાર, સરકારી યોજનાઓ અને પરીક્ષાઓની સંક્ષિપ્ત ઈ-પેપર આવૃત્તિ.'
          : 'Daily live broadsheet digest covering headlines, government schemes, and exam alerts.'),
      leadImage: lead?.image || '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      topHeadlines:
        rest.length > 0
          ? rest.map((a) => `${a.title} — ${a.summary.slice(0, 145)}`)
          : seedEditions[0]?.topHeadlines || [],
      briefs:
        briefs.length > 0
          ? briefs.map((a) => a.title)
          : seedEditions[0]?.briefs || [],
      schemeSpotlight: schemeSpotlightDefault,
      examSpotlight: examSpotlightDefault,
      authorName:
        language === 'hi'
          ? 'NEWS FILE संपादकीय डेस्क'
          : language === 'gu'
          ? 'NEWS FILE સંપાદકીય ડેસ્ક'
          : 'NEWS FILE Editorial Desk',
      sourceType: 'live',
    };
  }, [
    mergedByDate,
    selectedDate,
    language,
    liveArticles,
    seedEditions,
    schemeSpotlightDefault,
    examSpotlightDefault,
  ]);

  const handlePrint = () => {
    document.body.classList.add('printing-epaper');
    const cleanup = () => {
      document.body.classList.remove('printing-epaper');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setIsSaving(true);
    try {
      await onSaveEdition(activeEdition);
      setStatusMsg(t.epaper.savedSuccess);
      window.setTimeout(() => setStatusMsg(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save edition.');
    } finally {
      setIsSaving(false);
    }
  };

  const goPrevPage = () => setActivePage((p) => (p > 1 ? ((p - 1) as 1 | 2 | 3 | 4) : 1));
  const goNextPage = () => setActivePage((p) => (p < 4 ? ((p + 1) as 1 | 2 | 3 | 4) : 4));

  const shareId = `epaper-${activeEdition.dateKey}-${language}`;
  const sharePath = `/?epaper=${encodeURIComponent(activeEdition.dateKey)}&lang=${language}`;

  const page2Articles = liveArticles.slice(0, 7);
  const page3Schemes = schemes.slice(0, 6);
  const page3Exams = exams.slice(0, 5);

  const renderMasthead = (pageNumber: number) => (
    <div className="border-b-4 border-double border-[#111111] dark:border-neutral-500 px-4 sm:px-7 pt-4 pb-3 bg-[#FFFDF7] dark:bg-[#18181B]">
      {/* Dainik Bhaskar-style Top Utility Band */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#111111] dark:border-neutral-600 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#262626] dark:text-neutral-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#E10600]" />
          {P.editionCity}
        </span>
        <span className="text-[#E10600]">
          {activeEdition.sourceType === 'cloud'
            ? t.epaper.savedCloudLabel
            : activeEdition.sourceType === 'live'
            ? t.epaper.liveSnapshotLabel
            : t.epaper.archiveEditionLabel}
        </span>
        <span>
          {formatArchiveDate(activeEdition.dateKey, language)} · {P.pageLabel} {pageNumber}/4
        </span>
      </div>

      {/* Commanding Broadsheet Nameplate */}
      <div className="pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="hidden md:block w-36 text-[10px] leading-snug font-semibold text-neutral-600 dark:text-neutral-400 border-r border-neutral-300 dark:border-neutral-700 pr-3">
          {activeEdition.volumeLabel}
          <br />
          {activeEdition.authorName}
        </div>

        <div className="text-center flex-1">
          <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-[#111111] dark:text-[#F5F5F5]">
            NEWS <span className="text-[#E10600]">FILE</span>
          </h3>
          <p className="mt-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#404040] dark:text-neutral-300">
            {activeEdition.editionTitle}
          </p>
        </div>

        <div className="hidden md:flex w-36 flex-col items-end justify-center text-right border-l border-neutral-300 dark:border-neutral-700 pl-3">
          <span className="bg-[#E10600] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-[2px]">
            {language === 'hi' ? 'हिन्दी' : language === 'gu' ? 'ગુજરાતી' : 'ENGLISH'}
          </span>
          <span className="mt-1 text-[10px] font-semibold text-neutral-600 dark:text-neutral-400">
            {P.pages[pageNumber - 1]?.label}
          </span>
        </div>
      </div>

      {/* Bold Red/Black Edition Strip */}
      <div className="mt-3 flex items-center justify-between gap-2 bg-[#111111] text-white px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
        <span className="text-[#FF6B66]">{P.breakingBanner}</span>
        <span className="truncate">{P.pages[pageNumber - 1]?.sub}</span>
        <span>newsfile.digital</span>
      </div>
    </div>
  );

  const renderBroadsheetContent = () => {
    if (activePage === 1) {
      // PAGE 1: FRONT PAGE (Dainik Bhaskar classic layout)
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-300 dark:divide-neutral-700">
          {/* Left Main Lead Column */}
          <div className="lg:col-span-7 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#E10600] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[2px]">
                {t.epaper.leadStoryLabel}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {formatShortArchiveDate(activeEdition.dateKey, language)}
              </span>
            </div>

            <h4 className="font-editorial text-2xl sm:text-4xl font-extrabold leading-[1.16] text-[#111111] dark:text-[#F5F5F5]">
              {activeEdition.leadHeadline}
            </h4>

            <div className="mt-3.5 overflow-hidden border-2 border-[#111111] dark:border-neutral-600 aspect-[16/9] bg-neutral-200 dark:bg-neutral-900">
              <img
                src={activeEdition.leadImage}
                alt={activeEdition.leadHeadline}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-4 font-editorial text-[15px] sm:text-base leading-[1.7] text-[#171717] dark:text-neutral-200 sm:columns-2 sm:gap-5 first-letter:text-4xl first-letter:font-black first-letter:float-left first-letter:mr-2 first-letter:leading-none first-letter:text-[#E10600]">
              {activeEdition.leadSummary}
            </p>

            {/* Bottom Front-Page Highlights Strip */}
            <div className="mt-6 pt-4 border-t-2 border-[#111111] dark:border-neutral-600 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3 bg-red-50 dark:bg-red-950 border-l-4 border-[#E10600]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#E10600]">
                  {t.epaper.schemeSpotlightLabel}
                </div>
                <p className="mt-1 text-xs leading-relaxed font-semibold text-[#111111] dark:text-neutral-100">
                  {activeEdition.schemeSpotlight}
                </p>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950 border-l-4 border-blue-800 dark:border-blue-300">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                  {t.epaper.examSpotlightLabel}
                </div>
                <p className="mt-1 text-xs leading-relaxed font-semibold text-[#111111] dark:text-neutral-100">
                  {activeEdition.examSpotlight}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side Columns: Top Stories + News Briefs */}
          <div className="lg:col-span-5 divide-y divide-neutral-300 dark:divide-neutral-700 flex flex-col">
            <div className="p-4 sm:p-5 flex-1">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-white bg-[#E10600] px-2.5 py-1 inline-block mb-3">
                {t.epaper.topStoriesLabel}
              </h4>
              <ul className="divide-y divide-neutral-300 dark:divide-neutral-700">
                {activeEdition.topHeadlines.map((entry, idx) => {
                  const [head, ...rest] = entry.split(' — ');
                  const detail = rest.join(' — ');
                  return (
                    <li key={idx} className="py-3 first:pt-1 last:pb-0">
                      <p className="font-editorial text-[15px] font-bold leading-snug text-[#111111] dark:text-[#F5F5F5]">
                        <span className="text-[#E10600] mr-1.5">●</span>
                        {head}
                      </p>
                      {detail && (
                        <p className="mt-1 text-xs leading-relaxed text-[#404040] dark:text-neutral-300">
                          {detail}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="p-4 sm:p-5 bg-[#F5F2EA] dark:bg-[#1E1E24]">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#111111] dark:text-white pb-1.5 border-b-2 border-[#111111] dark:border-neutral-500">
                {t.epaper.briefsLabel}
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#262626] dark:text-neutral-200 list-disc pl-4">
                {activeEdition.briefs.map((brief, idx) => (
                  <li key={idx} className="font-medium">
                    {brief}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
    }

    if (activePage === 2) {
      // PAGE 2: NATION, STATE & WORLD DISPATCHES
      return (
        <div className="p-4 sm:p-6">
          <div className="border-b-2 border-[#111111] dark:border-neutral-600 pb-2 mb-5 flex items-center justify-between gap-2">
            <h4 className="font-editorial text-xl sm:text-2xl font-extrabold text-[#111111] dark:text-white">
              {P.nationPageTitle}
            </h4>
            <span className="bg-[#E10600] text-white text-[10px] font-bold uppercase px-2 py-0.5">
              {P.pageLabel} 2
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-neutral-300 dark:divide-neutral-700">
            {page2Articles.map((art, idx) => (
              <div
                key={art.id}
                className={`${idx === 0 ? 'md:col-span-2' : ''} ${
                  idx > 0 ? 'pt-4 md:pt-0 md:pl-5' : ''
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E10600]">
                  {t.newsCategories[art.category]} · {art.source}
                </span>
                <h5
                  className={`mt-1 font-editorial font-bold leading-snug text-[#111111] dark:text-white ${
                    idx === 0 ? 'text-xl sm:text-2xl' : 'text-base'
                  }`}
                >
                  {art.title}
                </h5>
                {idx === 0 && art.image && (
                  <div className="mt-3 border border-[#111111] dark:border-neutral-600 aspect-[16/9] overflow-hidden">
                    <img src={art.image} alt={art.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="mt-2 font-editorial text-xs sm:text-sm leading-relaxed text-[#404040] dark:text-neutral-300">
                  {art.summary}
                </p>
                {onOpenArticle && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsFullscreen(false);
                      onOpenArticle(art);
                    }}
                    className="mt-2 text-[11px] font-bold text-[#E10600] hover:underline cursor-pointer no-print"
                  >
                    {P.readStory} →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activePage === 3) {
      // PAGE 3: SCHEMES & GOVT EXAMS DIGEST
      return (
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-neutral-300 dark:divide-neutral-700">
          <div className="lg:col-span-6">
            <div className="border-b-2 border-[#E10600] pb-2 mb-4">
              <h4 className="font-editorial text-xl font-extrabold text-[#111111] dark:text-white">
                {P.schemesPageTitle}
              </h4>
            </div>
            <div className="space-y-4">
              {page3Schemes.map((sch) => (
                <div
                  key={sch.id}
                  className="pb-3 border-b border-neutral-300 dark:border-neutral-700 last:border-b-0"
                >
                  <div className="text-[10px] font-bold uppercase text-[#E10600]">
                    {t.schemeCategories[sch.category]} · {sch.ministry}
                  </div>
                  <h5 className="font-editorial text-base font-bold text-[#111111] dark:text-white">
                    {sch.name}
                  </h5>
                  <p className="mt-1 text-xs leading-relaxed text-[#404040] dark:text-neutral-300">
                    {sch.benefits}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 pt-5 lg:pt-0 lg:pl-6">
            <div className="border-b-2 border-[#111111] dark:border-neutral-500 pb-2 mb-4">
              <h4 className="font-editorial text-xl font-extrabold text-[#111111] dark:text-white">
                {P.examsPageTitle}
              </h4>
            </div>
            <div className="space-y-4">
              {page3Exams.map((ex) => (
                <div
                  key={ex.id}
                  className="p-3 bg-[#F5F2EA] dark:bg-[#1E1E24] border-l-4 border-[#111111] dark:border-[#E10600]"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-[#E10600]">
                    <span>{ex.conductingBody}</span>
                    <span>{t.govtExams.statuses[ex.status]}</span>
                  </div>
                  <h5 className="mt-0.5 font-editorial text-sm sm:text-base font-bold text-[#111111] dark:text-white">
                    {ex.title}
                  </h5>
                  <p className="mt-1 text-xs text-[#404040] dark:text-neutral-300">
                    {ex.posts} · {ex.timeline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // PAGE 4: DAILY AI TOOL SUPPLEMENT
    return (
      <div className="p-4 sm:p-6">
        <div className="border-b-2 border-[#111111] dark:border-neutral-600 pb-2 mb-5 flex items-center justify-between gap-2">
          <h4 className="font-editorial text-xl sm:text-2xl font-extrabold text-[#111111] dark:text-white">
            {P.aiPageTitle}
          </h4>
          <span className="bg-[#111111] text-white text-[10px] font-bold uppercase px-2 py-0.5">
            {aiBlogPost?.toolName || 'AI Desk'}
          </span>
        </div>

        {aiBlogPost ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#E10600]">
                {aiBlogPost.category} · {aiBlogPost.pricing} · {formatArchiveDate(aiBlogPost.dateKey, language)}
              </div>
              <h5 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-extrabold leading-tight text-[#111111] dark:text-white">
                {aiBlogPost.title}
              </h5>
              <p className="mt-3 text-sm font-semibold text-[#404040] dark:text-neutral-300 border-l-4 border-[#E10600] pl-3">
                {aiBlogPost.summary}
              </p>
              <div className="mt-4 space-y-3 font-editorial text-sm sm:text-[15px] leading-[1.8] text-[#171717] dark:text-neutral-200">
                {aiBlogPost.paragraphs.slice(0, 4).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-[#F5F2EA] dark:bg-[#1E1E24] border border-[#111111] dark:border-neutral-600">
                <h6 className="text-xs font-extrabold uppercase tracking-wider text-[#111111] dark:text-white pb-1.5 border-b border-neutral-400">
                  {t.aiBlog.keyFeaturesTitle}
                </h6>
                <ul className="mt-2.5 space-y-1.5 list-disc pl-4 text-xs text-[#262626] dark:text-neutral-200">
                  {aiBlogPost.keyFeatures.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              {aiBlogPost.proTip && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950 border-l-4 border-amber-800 dark:border-amber-300">
                  <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                    {t.aiBlog.proTipTitle}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#111111] dark:text-neutral-100">
                    {aiBlogPost.proTip}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-neutral-500">{t.aiBlog.emptyDateNote}</p>
        )}
      </div>
    );
  };

  const renderNewspaperSheet = (fullscreenMode = false) => (
    <article
      id={fullscreenMode ? undefined : 'epaper-printable-sheet'}
      style={{ fontSize: `${zoomPct}%` }}
      className="bg-[#FFFDF7] dark:bg-[#18181B] border-2 border-[#111111] dark:border-neutral-600 shadow-lg overflow-hidden transition-all"
    >
      {renderMasthead(activePage)}
      {renderBroadsheetContent()}
      <footer className="border-t-2 border-[#111111] dark:border-neutral-600 bg-[#F5F2EA] dark:bg-[#1E1E24] px-4 sm:px-7 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-[#404040] dark:text-neutral-300">
        <span>{P.footerNote}</span>
        <span>
          {formatArchiveDate(activeEdition.dateKey, language)} · {P.pageLabel} {activePage} / 4
        </span>
      </footer>
    </article>
  );

  return (
    <section
      id="epaper"
      aria-labelledby="epaper-heading"
      className="bg-[#ECE9E1] dark:bg-[#121215] border-y-2 border-[#111111] dark:border-neutral-800 py-10 sm:py-14"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-neutral-400 dark:border-neutral-800 no-print">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E10600]">
              <Newspaper className="w-3.5 h-3.5" />
              {t.epaper.kicker}
            </span>
            <h2
              id="epaper-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] dark:text-[#F5F5F5]"
            >
              {t.epaper.heading}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#404040] dark:text-neutral-400 max-w-2xl">
              {t.epaper.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEditorAdmin ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? t.epaper.savingBtn : t.epaper.saveTodayBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAdminStudio('epaper')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#111111] dark:border-neutral-600 bg-white dark:bg-[#1C1C1F] text-[#111111] dark:text-white text-xs font-bold hover:border-[#E10600] hover:text-[#E10600] cursor-pointer"
                >
                  <PenSquare className="w-3.5 h-3.5" />
                  {P.editEdition}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAdminStudio('news')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#111111] dark:border-neutral-600 bg-white dark:bg-[#1C1C1F] text-[#111111] dark:text-white text-xs font-bold hover:border-[#E10600] hover:text-[#E10600] cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {P.openStudio}
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-bold hover:bg-[#E10600] dark:hover:bg-[#E10600] dark:hover:text-white cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.epaper.printPdf}
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  window.history.replaceState(null, '', sharePath);
                } catch {
                  // ignore history errors
                }
                onShare({
                  id: shareId,
                  title: `${activeEdition.editionTitle} — ${formatShortArchiveDate(
                    activeEdition.dateKey,
                    language
                  )}`,
                  text: `${activeEdition.leadHeadline} | NEWS FILE E-Paper`,
                  url: `${window.location.origin}${sharePath}`,
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-400 dark:border-neutral-700 bg-white dark:bg-[#1C1C1F] text-[#111111] dark:text-neutral-200 text-xs font-bold hover:border-[#E10600] hover:text-[#E10600] cursor-pointer"
            >
              {copiedId === shareId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#E10600]" />
                  {t.copied}
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  {t.epaper.shareEdition}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dainik Bhaskar-Style Viewer Toolbar (Date + Pages + Zoom + Fullscreen) */}
        <div className="mt-4 bg-[#111111] text-white rounded-[8px] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
          {/* Date Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#FF6B66]" />
            <input
              id="epaper-date-picker"
              type="date"
              value={selectedDate}
              max={todayKey}
              onChange={(e) => {
                if (isValidDateKey(e.target.value)) onSelectDate(e.target.value);
              }}
              className="bg-[#262626] border border-[#404040] rounded px-2 py-1 text-xs font-semibold text-white focus:outline-none focus:border-[#E10600]"
            />
            <button
              type="button"
              onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
              aria-label={t.epaper.prevDay}
              className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = shiftDateKey(selectedDate, 1);
                if (next <= todayKey) onSelectDate(next);
              }}
              disabled={selectedDate >= todayKey}
              aria-label={t.epaper.nextDay}
              className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="px-2.5 py-1 rounded bg-[#E10600] hover:bg-[#c20500] text-[11px] font-bold cursor-pointer"
            >
              {t.epaper.today}
            </button>
          </div>

          {/* Zoom + Fullscreen Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
              disabled={zoomIndex === 0}
              aria-label="Zoom out"
              className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold tabular-nums w-10 text-center">
              {zoomPct}%
            </span>
            <button
              type="button"
              onClick={() => setZoomIndex((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
              disabled={zoomIndex === ZOOM_STEPS.length - 1}
              aria-label="Zoom in"
              className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomIndex(1)}
              aria-label="Reset zoom"
              className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white text-[#111111] hover:bg-[#E10600] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{P.fullscreen}</span>
            </button>
          </div>
        </div>

        {/* Saved Date Strip */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 no-print">
          <span className="text-[11px] font-bold text-[#404040] dark:text-neutral-400 whitespace-nowrap mr-1">
            {t.epaper.archiveTitle}:
          </span>
          {savedDates.slice(0, 7).map((dKey) => (
            <button
              key={dKey}
              type="button"
              onClick={() => onSelectDate(dKey)}
              className={`whitespace-nowrap shrink-0 px-2.5 py-1 rounded-[4px] border text-[11px] font-bold transition-colors cursor-pointer ${
                dKey === selectedDate
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-white dark:bg-[#1C1C1F] text-[#111111] dark:text-neutral-300 border-neutral-400 dark:border-neutral-700 hover:border-[#E10600]'
              }`}
            >
              {formatShortArchiveDate(dKey, language)}
            </button>
          ))}
        </div>

        {/* Page Selector Tabs (Top) */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 no-print">
          {P.pages.map((pg) => {
            const active = activePage === pg.num;
            return (
              <button
                key={pg.num}
                type="button"
                onClick={() => setActivePage(pg.num as 1 | 2 | 3 | 4)}
                className={`text-left px-3 py-2 rounded-[6px] border-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFFDF7] dark:bg-[#18181B] border-[#E10600] text-[#111111] dark:text-white shadow-sm'
                    : 'bg-white/80 dark:bg-[#1A1A1E] border-neutral-300 dark:border-neutral-700 text-[#404040] dark:text-neutral-300 hover:border-[#111111]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase">
                  <span className={active ? 'text-[#E10600]' : 'text-neutral-500'}>
                    {P.pageLabel} {pg.num}
                  </span>
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-[#E10600]" />}
                </div>
                <div className="text-xs font-bold leading-snug truncate">{pg.label}</div>
              </button>
            );
          })}
        </div>

        {(statusMsg || errorMsg) && (
          <div className="mt-3 no-print">
            {statusMsg && (
              <div className="px-4 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold">
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div className="px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-[#E10600] text-xs font-bold">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {/* Newspaper Broadsheet Frame with Prev/Next Controls */}
        <div className="mt-4 relative">
          {renderNewspaperSheet(false)}

          {/* Bottom Prev / Next Bar */}
          <div className="mt-3 flex items-center justify-between gap-2 no-print">
            <button
              type="button"
              onClick={goPrevPage}
              disabled={activePage === 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111111] text-white text-xs font-bold hover:bg-[#E10600] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {P.prevPage}
            </button>
            <span className="text-xs font-bold text-[#111111] dark:text-neutral-200">
              {P.pageLabel} {activePage} / 4 · {P.pages[activePage - 1]?.label}
            </span>
            <button
              type="button"
              onClick={goNextPage}
              disabled={activePage === 4}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111111] text-white text-xs font-bold hover:bg-[#E10600] disabled:opacity-40 cursor-pointer"
            >
              {P.nextPage}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Dainik Bhaskar-Style Bottom Thumbnail Strip */}
          <div className="mt-4 p-3 rounded-[8px] bg-white dark:bg-[#18181B] border border-neutral-300 dark:border-neutral-700 no-print">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
              {P.thumbBarTitle}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {P.pages.map((pg) => {
                const isSelected = activePage === pg.num;
                return (
                  <button
                    key={pg.num}
                    type="button"
                    onClick={() => setActivePage(pg.num as 1 | 2 | 3 | 4)}
                    className={`group text-left p-2 rounded-[6px] border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#E10600] bg-[#FFFDF7] dark:bg-[#232328]'
                        : 'border-neutral-300 dark:border-neutral-700 bg-[#F5F5F5] dark:bg-[#1D1D22] hover:border-[#111111]'
                    }`}
                  >
                    <div className="h-12 border border-neutral-400 dark:border-neutral-600 bg-[#FFFDF7] dark:bg-[#141417] p-1 flex flex-col gap-1 overflow-hidden">
                      <div className="h-1.5 bg-[#111111] dark:bg-neutral-400 w-2/3 mx-auto" />
                      <div className="flex-1 grid grid-cols-3 gap-1">
                        <div className="col-span-2 bg-[#E10600]/20" />
                        <div className="space-y-0.5">
                          <div className="h-1 bg-neutral-400" />
                          <div className="h-1 bg-neutral-300" />
                          <div className="h-1 bg-neutral-400" />
                        </div>
                      </div>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold">
                      <span className={isSelected ? 'text-[#E10600]' : 'text-[#111111] dark:text-white'}>
                        {pg.num}. {pg.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen E-Paper Reader Overlay */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#1A1A1D] overflow-y-auto flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Full Screen E-Paper Reader"
        >
          <div className="sticky top-0 z-10 bg-[#111111] text-white border-b-2 border-[#E10600] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-[#E10600]" />
              <span className="text-xs sm:text-sm font-bold">
                NEWS FILE E-Paper · {formatShortArchiveDate(activeEdition.dateKey, language)} ·{' '}
                {P.pageLabel} {activePage}/4
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevPage}
                disabled={activePage === 1}
                className="px-2.5 py-1 rounded bg-[#262626] hover:bg-[#E10600] text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextPage}
                disabled={activePage === 4}
                className="px-2.5 py-1 rounded bg-[#262626] hover:bg-[#E10600] text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
                disabled={zoomIndex === 0}
                className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomIndex((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
                disabled={zoomIndex === ZOOM_STEPS.length - 1}
                className="w-7 h-7 rounded bg-[#262626] hover:bg-[#E10600] inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="ml-1 inline-flex items-center gap-1 px-3 py-1 rounded bg-[#E10600] hover:bg-[#c20500] text-xs font-bold cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                {P.exitFullscreen}
              </button>
            </div>
          </div>
          <div className="max-w-6xl w-full mx-auto p-3 sm:p-6 flex-1">
            {renderNewspaperSheet(true)}
          </div>
        </div>
      )}
    </section>
  );
}

interface AiToolsBlogSectionProps {
  language: Language;
  t: UIStrings;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  cloudBlogs: AiToolBlogPost[];
  seedBlogs: AiToolBlogPost[];
  editorUser: User | null;
  isEditorAdmin: boolean;
  onEditorSignIn: () => void;
  onSaveBlog: (post: AiToolBlogPost) => Promise<void>;
  onShare: (payload: { id: string; title: string; text: string; url: string }) => void;
  copiedId: string | null;
}

export function AiToolsBlogSection({
  language,
  t,
  selectedDate,
  onSelectDate,
  cloudBlogs,
  seedBlogs,
  editorUser,
  isEditorAdmin,
  onEditorSignIn,
  onSaveBlog,
  onShare,
  copiedId,
}: AiToolsBlogSectionProps) {
  const [expandedPostKey, setExpandedPostKey] = useState<string | null>(null);
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayKey = getTodayDateKey();

  const [formDate, setFormDate] = useState(todayKey);
  const [formTitle, setFormTitle] = useState('');
  const [formToolName, setFormToolName] = useState('');
  const [formCategory, setFormCategory] = useState('Productivity');
  const [formPricing, setFormPricing] = useState('Free + Pro');
  const [formBestFor, setFormBestFor] = useState('');
  const [formOfficialUrl, setFormOfficialUrl] = useState('https://');
  const [formSummary, setFormSummary] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formFeatures, setFormFeatures] = useState('');
  const [formProTip, setFormProTip] = useState('');

  const allPosts = useMemo(() => {
    const map = new Map<string, AiToolBlogPost>();
    for (const item of seedBlogs) {
      map.set(item.dateKey, { ...item, sourceType: 'archive' });
    }
    for (const item of cloudBlogs) {
      map.set(item.dateKey, { ...item, sourceType: 'cloud' });
    }
    return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [seedBlogs, cloudBlogs]);

  const activePost = useMemo(() => {
    return allPosts.find((p) => p.dateKey === selectedDate) || allPosts[0];
  }, [allPosts, selectedDate]);

  const isExactDateMatch = activePost?.dateKey === selectedDate;
  const archivePosts = allPosts.filter((p) => p.dateKey !== activePost?.dateKey);

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (!isValidDateKey(formDate)) {
      setErrorMsg('Please select a valid date (YYYY-MM-DD).');
      return;
    }

    const paragraphs = formBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const keyFeatures = formFeatures
      .split(/\n+/)
      .map((f) => f.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    if (formTitle.trim().length < 5 || formToolName.trim().length < 2 || paragraphs.length === 0) {
      setErrorMsg('Please fill in the title, AI tool name, and blog content.');
      return;
    }

    setIsSaving(true);
    try {
      await onSaveBlog({
        dateKey: formDate,
        language,
        title: formTitle.trim(),
        toolName: formToolName.trim(),
        category: formCategory.trim() || 'Productivity',
        pricing: formPricing.trim() || 'Free + Paid',
        bestFor: formBestFor.trim() || 'Students, creators & professionals',
        officialUrl: formOfficialUrl.trim(),
        summary: formSummary.trim() || paragraphs[0].slice(0, 260),
        paragraphs,
        keyFeatures: keyFeatures.length > 0 ? keyFeatures : [formSummary.trim() || formTitle.trim()],
        proTip: formProTip.trim(),
        readTime:
          language === 'hi'
            ? '4 मिनट पढ़ें'
            : language === 'gu'
            ? '4 મિનિટ વાંચો'
            : '4 min read',
        authorName:
          language === 'hi'
            ? 'NEWS FILE AI डेस्क'
            : language === 'gu'
            ? 'NEWS FILE AI ડેસ્ક'
            : 'NEWS FILE AI Desk',
      });
      onSelectDate(formDate);
      setShowPublishForm(false);
      setFormTitle('');
      setFormToolName('');
      setFormBestFor('');
      setFormOfficialUrl('https://');
      setFormSummary('');
      setFormBody('');
      setFormFeatures('');
      setFormProTip('');
      setStatusMsg(t.aiBlog.savedSuccess);
      window.setTimeout(() => setStatusMsg(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save blog post.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!activePost) return null;

  const isExpanded = expandedPostKey === activePost.dateKey;
  const shareId = `blog-${activePost.dateKey}-${language}`;
  const sharePath = `/?blog=${encodeURIComponent(activePost.dateKey)}&lang=${language}`;

  return (
    <section
      id="ai-blog"
      aria-labelledby="ai-blog-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E10600]">
            <Sparkles className="w-3.5 h-3.5" />
            {t.aiBlog.kicker}
          </span>
          <h2
            id="ai-blog-heading"
            className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F5F5F5]"
          >
            {t.aiBlog.heading}
          </h2>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl">
            {t.aiBlog.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            aria-label={t.epaper.selectDateLabel}
            value={selectedDate}
            max={todayKey}
            onChange={(e) => {
              if (isValidDateKey(e.target.value)) onSelectDate(e.target.value);
            }}
            className="bg-[#F5F5F5] dark:bg-[#1C1C1F] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs font-semibold text-[#111111] dark:text-[#F5F5F5] focus:outline-none focus:border-[#E10600]"
          />

          {isEditorAdmin ? (
            <button
              type="button"
              onClick={() => setShowPublishForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-semibold cursor-pointer"
            >
              {showPublishForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {showPublishForm ? t.aiBlog.cancel : t.aiBlog.addNewPostBtn}
            </button>
          ) : (
            !editorUser && (
              <button
                type="button"
                onClick={onEditorSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1C1C1F] text-neutral-700 dark:text-neutral-200 text-xs font-semibold hover:border-[#E10600] hover:text-[#E10600] cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t.epaper.editorSignIn}
              </button>
            )
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mt-4 px-4 py-2.5 rounded-lg border border-red-200 bg-red-50 text-[#E10600] text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Editor Publish Form */}
      {isEditorAdmin && showPublishForm && (
        <form
          onSubmit={handlePublishSubmit}
          className="mt-6 bg-[#F5F5F5] dark:bg-[#17171A] border border-neutral-300 dark:border-neutral-700 rounded-[12px] p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#111111] dark:text-[#F5F5F5]">
            {t.aiBlog.formTitle} ({language.toUpperCase()})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              required
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
            <input
              type="text"
              value={formToolName}
              onChange={(e) => setFormToolName(e.target.value)}
              placeholder={t.aiBlog.toolLabel}
              required
              maxLength={80}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
            <input
              type="text"
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              placeholder={t.aiBlog.categoryLabel}
              maxLength={50}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
            <input
              type="text"
              value={formPricing}
              onChange={(e) => setFormPricing(e.target.value)}
              placeholder={t.aiBlog.pricingLabel}
              maxLength={50}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Blog Headline"
              required
              maxLength={200}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
            <input
              type="url"
              value={formOfficialUrl}
              onChange={(e) => setFormOfficialUrl(e.target.value)}
              placeholder="https://official-tool-site.com"
              maxLength={300}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={formBestFor}
              onChange={(e) => setFormBestFor(e.target.value)}
              placeholder={t.aiBlog.bestForLabel}
              maxLength={140}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
            <input
              type="text"
              value={formProTip}
              onChange={(e) => setFormProTip(e.target.value)}
              placeholder={t.aiBlog.proTipTitle}
              maxLength={400}
              className="bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
            />
          </div>
          <textarea
            value={formSummary}
            onChange={(e) => setFormSummary(e.target.value)}
            placeholder="Short summary..."
            rows={2}
            maxLength={600}
            className="w-full bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
          />
          <textarea
            value={formBody}
            onChange={(e) => setFormBody(e.target.value)}
            placeholder="Blog paragraphs (one per line)..."
            rows={4}
            required
            className="w-full bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
          />
          <textarea
            value={formFeatures}
            onChange={(e) => setFormFeatures(e.target.value)}
            placeholder="Key uses (one per line)..."
            rows={3}
            className="w-full bg-white dark:bg-[#232327] border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-[#111111] dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPublishForm(false)}
              className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer"
            >
              {t.aiBlog.cancel}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#E10600] text-white text-xs font-semibold hover:bg-[#c20500] cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? t.epaper.savingBtn : t.aiBlog.saveBlogBtn}
            </button>
          </div>
        </form>
      )}

      {!isExactDateMatch && (
        <p className="mt-4 text-xs text-neutral-600 dark:text-neutral-400">
          {t.aiBlog.emptyDateNote}
        </p>
      )}

      {/* Main 2-Column Layout: Featured Daily AI Blog + Date-Wise Archive */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Featured Daily AI Tool Post */}
        <article className="lg:col-span-8 bg-white dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] p-5 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#E10600] text-white font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-[4px] text-[10px]">
                {t.aiBlog.dailyBadge}
              </span>
              <span className="font-semibold text-neutral-600 dark:text-neutral-300">
                {formatArchiveDate(activePost.dateKey, language)}
              </span>
            </div>
            <span className="text-neutral-500 dark:text-neutral-400 font-medium">
              {activePost.readTime}
            </span>
          </div>

          <h3 className="mt-4 text-2xl sm:text-3xl font-bold leading-snug text-[#111111] dark:text-[#F5F5F5]">
            {activePost.title}
          </h3>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
            {activePost.summary}
          </p>

          {/* Tool Fact Strip */}
          <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-lg bg-[#F5F5F5] dark:bg-[#202025] border border-neutral-200 dark:border-neutral-800 text-xs">
            <div>
              <dt className="font-bold uppercase tracking-wider text-[10px] text-[#E10600]">
                {t.aiBlog.toolLabel}
              </dt>
              <dd className="mt-1 font-bold text-[#111111] dark:text-white">
                {activePost.toolName}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wider text-[10px] text-neutral-500">
                {t.aiBlog.categoryLabel}
              </dt>
              <dd className="mt-1 font-semibold text-neutral-800 dark:text-neutral-200">
                {activePost.category}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wider text-[10px] text-neutral-500">
                {t.aiBlog.pricingLabel}
              </dt>
              <dd className="mt-1 font-semibold text-neutral-800 dark:text-neutral-200">
                {activePost.pricing}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-wider text-[10px] text-neutral-500">
                {t.aiBlog.bestForLabel}
              </dt>
              <dd className="mt-1 font-medium text-neutral-700 dark:text-neutral-300 line-clamp-2">
                {activePost.bestFor}
              </dd>
            </div>
          </dl>

          {/* Body Paragraphs */}
          <div className="mt-6 space-y-4 font-editorial text-[16px] leading-[1.8] text-neutral-800 dark:text-neutral-200">
            {(isExpanded ? activePost.paragraphs : activePost.paragraphs.slice(0, 2)).map(
              (para, i) => (
                <p key={i}>{para}</p>
              )
            )}
          </div>

          {/* Key Features & Pro Tip when expanded (or always neatly shown) */}
          {isExpanded && (
            <div className="mt-6 space-y-4">
              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] dark:text-white mb-2.5">
                  {t.aiBlog.keyFeaturesTitle}
                </h4>
                <ul className="space-y-1.5 list-disc pl-5 text-sm text-neutral-700 dark:text-neutral-300">
                  {activePost.keyFeatures.map((feat, i) => (
                    <li key={i}>{feat}</li>
                  ))}
                </ul>
              </div>

              {activePost.proTip && (
                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    {t.aiBlog.proTipTitle}
                  </div>
                  <p className="mt-1 text-sm text-[#111111] dark:text-neutral-200 leading-relaxed">
                    {activePost.proTip}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setExpandedPostKey((prev) =>
                  prev === activePost.dateKey ? null : activePost.dateKey
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold hover:bg-[#E10600] dark:hover:bg-[#E10600] dark:hover:text-white transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {isExpanded ? t.aiBlog.closeBlog : t.aiBlog.readFullBlog}
            </button>

            {activePost.officialUrl && /^https:\/\//i.test(activePost.officialUrl) && (
              <a
                href={activePost.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-semibold transition-colors"
              >
                {t.aiBlog.visitOfficial}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                try {
                  window.history.replaceState(null, '', sharePath);
                } catch {
                  // ignore history errors
                }
                onShare({
                  id: shareId,
                  title: `${activePost.title} — NEWS FILE AI Blog`,
                  text: `${activePost.toolName} (${formatShortArchiveDate(
                    activePost.dateKey,
                    language
                  )}) — ${activePost.summary}`,
                  url: `${window.location.origin}${sharePath}`,
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#232327] text-neutral-800 dark:text-neutral-200 text-xs font-semibold hover:border-[#E10600] hover:text-[#E10600] transition-colors cursor-pointer"
            >
              {copiedId === shareId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#E10600]" />
                  {t.copied}
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  {t.aiBlog.shareBlog}
                </>
              )}
            </button>
          </div>
        </article>

        {/* Right Column: Date-Wise Blog Archive */}
        <aside className="lg:col-span-4 bg-[#F5F5F5] dark:bg-[#17171A] border border-neutral-200 dark:border-neutral-800 rounded-[12px] p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] dark:text-white pb-3 border-b border-neutral-300 dark:border-neutral-700 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#E10600]" />
            {t.aiBlog.archiveTitle}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {archivePosts.map((post) => (
              <li key={post.dateKey}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate(post.dateKey);
                    setExpandedPostKey(post.dateKey);
                  }}
                  className="w-full text-left p-3.5 rounded-lg bg-white dark:bg-[#1E1E22] border border-neutral-200 dark:border-neutral-800 hover:border-[#E10600] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="text-[#E10600]">{post.toolName}</span>
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {formatShortArchiveDate(post.dateKey, language)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold leading-snug text-[#111111] dark:text-[#F5F5F5] line-clamp-2">
                    {post.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span>{post.category}</span>
                    <span>{post.pricing}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
