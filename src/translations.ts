import type { ExamCategory, ExamStatus } from './examsData';

export type Language = 'en' | 'hi' | 'gu';

export type NewsTab =
  | 'All'
  | 'National'
  | 'State'
  | 'World'
  | 'Business'
  | 'Sports'
  | 'Technology'
  | 'Health';

export interface NewsArticle {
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
  readTime?: string;
}

export type SchemeCategory =
  | 'All'
  | 'Agriculture'
  | 'Health'
  | 'Education'
  | 'Housing'
  | 'Women & Child'
  | 'Employment'
  | 'Business/Loans'
  | 'Pension';

export type SchemeStatus = 'Active' | 'Upcoming' | 'Closed';

export interface GovScheme {
  id: string;
  name: string;
  ministry: string;
  category: Exclude<SchemeCategory, 'All'>;
  state: string;
  description: string;
  eligibility: string[];
  benefits: string;
  status: SchemeStatus;
  officialUrl: string;
  howToApply: string[];
}

export const LANGUAGE_OPTIONS: { code: Language; label: string; shortLabel: string }[] = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिं' },
  { code: 'gu', label: 'ગુજરાતી', shortLabel: 'ગુ' },
];

export interface UIStrings {
  languageLabel: string;
  nav: {
    home: string;
    topNews: string;
    schemes: string;
    exams: string;
    jobs: string;
    education: string;
    epaper: string;
    aiBlog: string;
    about: string;
    contact: string;
  };
  searchPlaceholder: string;
  clear: string;
  searchResultsPrefix: string;
  newsCountLabel: string;
  schemesCountLabel: string;
  examsCountLabel: string;
  resetSearch: string;
  breaking: string;
  readMore: string;
  read: string;
  share: string;
  shareStory: string;
  copied: string;
  linkCopied: string;
  backToNews: string;
  reportingArchive: string;
  readOriginalReport: string;
  moreFromNewsFile: string;
  topNewsHeading: string;
  topNewsSubtitle: string;
  fallbackNoticeNoKey: string;
  fallbackNoticeError: string;
  noNewsMatch: string;
  showAllHeadlines: string;
  loadMoreStories: string;
  schemesKicker: string;
  schemesHeading: string;
  schemesSubtitle: string;
  searchSchemesPlaceholder: string;
  noSchemesMatch: string;
  resetSchemeFilters: string;
  eligibilityTitle: string;
  benefitsTitle: string;
  officialWebsite: string;
  howToApply: string;
  applicationSteps: string;
  disclaimer: string;
  aboutKicker: string;
  aboutHeading: string;
  aboutBody: string;
  verifiedSchemesStat: string;
  newsDesksStat: string;
  footerTagline: string;
  quickLinksTitle: string;
  categoriesTitle: string;
  followUsTitle: string;
  followUsDesc: string;
  copyright: string;
  footerSubline: string;
  quickLinks: {
    home: string;
    topNews: string;
    schemes: string;
    jobs: string;
    education: string;
    about: string;
  };
  time: {
    justNow: string;
    recently: string;
    minsAgo: string;
    hoursAgo: string;
    daysAgo: string;
  };
  newsCategories: Record<NewsTab, string>;
  schemeCategories: Record<SchemeCategory, string>;
  schemeStatus: Record<SchemeStatus, string>;
  stateLabels: Record<string, string>;
  digitalWorld: {
    brandTitle: string;
    brandSubtitle: string;
    tagline: string;
    connectLabel: string;
    servicesLabel: string;
    services: {
      breaking: string;
      national: string;
      world: string;
      business: string;
      technology: string;
      sports: string;
      schemes: string;
    };
  };
  govtExams: {
    kicker: string;
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    includeAllIndiaLabel: string;
    noMatch: string;
    resetFilters: string;
    postsLabel: string;
    qualificationLabel: string;
    ageLimitLabel: string;
    timelineLabel: string;
    officialPortal: string;
    applyOnline: string;
    examDetails: string;
    selectionStages: string;
    loadMoreExams: string;
    disclaimer: string;
    categories: Record<ExamCategory, string>;
    statuses: Record<ExamStatus, string>;
  };
  liveSync: {
    liveBadge: string;
    updatedLabel: string;
    refreshNow: string;
    schemesLiveHeading: string;
    examsLiveHeading: string;
    readNotice: string;
    loadingUpdates: string;
  };
  epaper: {
    kicker: string;
    heading: string;
    subtitle: string;
    selectDateLabel: string;
    today: string;
    prevDay: string;
    nextDay: string;
    archiveTitle: string;
    printPdf: string;
    shareEdition: string;
    leadStoryLabel: string;
    topStoriesLabel: string;
    briefsLabel: string;
    schemeSpotlightLabel: string;
    examSpotlightLabel: string;
    liveSnapshotLabel: string;
    savedCloudLabel: string;
    archiveEditionLabel: string;
    saveTodayBtn: string;
    savingBtn: string;
    savedSuccess: string;
    editorSignIn: string;
    editorSignOut: string;
    noSavedDateNote: string;
  };
  aiBlog: {
    kicker: string;
    heading: string;
    subtitle: string;
    dailyBadge: string;
    archiveTitle: string;
    readFullBlog: string;
    closeBlog: string;
    toolLabel: string;
    categoryLabel: string;
    pricingLabel: string;
    bestForLabel: string;
    visitOfficial: string;
    keyFeaturesTitle: string;
    proTipTitle: string;
    shareBlog: string;
    addNewPostBtn: string;
    formTitle: string;
    saveBlogBtn: string;
    savedSuccess: string;
    cancel: string;
    emptyDateNote: string;
  };
}

export const TRANSLATIONS: Record<Language, UIStrings> = {
  en: {
    languageLabel: 'Select language',
    nav: {
      home: 'Home',
      topNews: 'Top News',
      schemes: 'Govt Schemes',
      exams: 'Govt Exams',
      jobs: 'Jobs',
      education: 'Education',
      epaper: 'E-Paper',
      aiBlog: 'AI Tools Blog',
      about: 'About',
      contact: 'Contact',
    },
    searchPlaceholder: 'Search news, schemes, or government exams...',
    clear: 'Clear',
    searchResultsPrefix: 'Showing results matching',
    newsCountLabel: 'news',
    schemesCountLabel: 'schemes',
    examsCountLabel: 'exams',
    resetSearch: 'Reset search',
    breaking: 'BREAKING',
    readMore: 'Read more',
    read: 'Read',
    share: 'Share',
    shareStory: 'Share story',
    copied: 'Copied',
    linkCopied: 'Link copied',
    backToNews: 'Back to News',
    reportingArchive: 'NEWS FILE Editorial Desk',
    readOriginalReport: 'Read Official PIB Release',
    moreFromNewsFile: 'More from NEWS FILE',
    topNewsHeading: 'Top News & Headlines',
    topNewsSubtitle:
      'National affairs, state dispatches, economy, technology, and public health updates.',
    fallbackNoticeNoKey:
      'Displaying curated editorial edition for today.',
    fallbackNoticeError:
      'Live news feed is temporarily unavailable. Showing curated editorial stories instead.',
    noNewsMatch: 'No news articles matched your search.',
    showAllHeadlines: 'Show all headlines',
    loadMoreStories: 'Load more stories',
    schemesKicker: 'Citizen Welfare Directory',
    schemesHeading: 'Government Schemes',
    schemesSubtitle:
      'Explore central and state welfare schemes across agriculture, healthcare, education, housing, employment, and financial inclusion.',
    searchSchemesPlaceholder: 'Search schemes by name...',
    noSchemesMatch: 'No government schemes matched your selected filters.',
    resetSchemeFilters: 'Reset scheme filters',
    eligibilityTitle: 'Eligibility',
    benefitsTitle: 'Key Benefits',
    officialWebsite: 'Official Website',
    howToApply: 'How to Apply',
    applicationSteps: 'Application Steps',
    disclaimer:
      'Information is for guidance only. Please verify details on the official government portal before applying.',
    aboutKicker: 'About NEWS FILE',
    aboutHeading: 'Your Daily Source for News & Government Schemes',
    aboutBody:
      'NEWS FILE brings together real-time Indian and global news headlines alongside a structured, plain-language directory of Central and State Government welfare schemes. Every scheme profile highlights verified eligibility rules, benefits, and step-by-step official portal links so citizens, students, farmers, and entrepreneurs can find reliable information quickly.',
    verifiedSchemesStat: 'Verified Schemes',
    newsDesksStat: 'News Desks',
    footerTagline: 'Your Daily Source for News & Government Schemes',
    quickLinksTitle: 'Quick Links',
    categoriesTitle: 'News Categories',
    followUsTitle: 'Follow Us',
    followUsDesc:
      'Stay updated on breaking alerts, policy briefs, and scheme application deadlines.',
    copyright: '© 2026 NEWS FILE. All rights reserved.',
    footerSubline: 'Independent News & Public Welfare Schemes Portal — India',
    quickLinks: {
      home: 'Home',
      topNews: 'Top News',
      schemes: 'Government Schemes',
      jobs: 'Employment & Jobs',
      education: 'Education & Scholarships',
      about: 'About NEWS FILE',
    },
    time: {
      justNow: 'Just now',
      recently: 'Recently',
      minsAgo: 'm ago',
      hoursAgo: 'h ago',
      daysAgo: 'd ago',
    },
    newsCategories: {
      All: 'All',
      National: 'National',
      State: 'State',
      World: 'World',
      Business: 'Business',
      Sports: 'Sports',
      Technology: 'Technology',
      Health: 'Health',
    },
    schemeCategories: {
      All: 'All',
      Agriculture: 'Agriculture',
      Health: 'Health',
      Education: 'Education',
      Housing: 'Housing',
      'Women & Child': 'Women & Child',
      Employment: 'Employment',
      'Business/Loans': 'Business/Loans',
      Pension: 'Pension',
    },
    schemeStatus: {
      Active: 'Active',
      Upcoming: 'Upcoming',
      Closed: 'Closed',
    },
    stateLabels: {
      'All India': 'All India',
      Maharashtra: 'Maharashtra',
    },
    digitalWorld: {
      brandTitle: 'NEWSFILE',
      brandSubtitle: 'DIGITAL WORLD',
      tagline: 'Every News, First',
      connectLabel: 'Connect With Us',
      servicesLabel: 'Our Services',
      services: {
        breaking: 'Breaking News',
        national: 'National News',
        world: 'World News',
        business: 'Business & Economy',
        technology: 'Technology Updates',
        sports: 'Sports World',
        schemes: 'Govt. Schemes',
      },
    },
    govtExams: {
      kicker: 'All-India & State Recruitment',
      heading: 'Government Exams & Upcoming Posts',
      subtitle:
        'Track Central (UPSC, SSC, RRB, IBPS) and State PSC, Police, Clerk, and Teacher upcoming vacancies across every Indian state.',
      searchPlaceholder: 'Search exam, commission, or post...',
      includeAllIndiaLabel: 'Include All-India Central exams',
      noMatch: 'No government exams matched your selected state or filters.',
      resetFilters: 'Reset exam filters',
      postsLabel: 'Upcoming Posts',
      qualificationLabel: 'Eligibility / Qualification',
      ageLimitLabel: 'Age Limit',
      timelineLabel: 'Exam Schedule',
      officialPortal: 'Official Portal',
      applyOnline: 'Apply Online',
      examDetails: 'Exam & Apply Details',
      selectionStages: 'Selection & Application Process',
      loadMoreExams: 'Load more exams',
      disclaimer:
        'Verify official notification, fee structure, age relaxation, and closing dates on the respective commission portal before applying.',
      categories: {
        All: 'All',
        'Civil Services / PSC': 'Civil Services / PSC',
        'SSC & Central': 'SSC & Central',
        'Banking & Finance': 'Banking & Finance',
        Railways: 'Railways',
        'Defence & Police': 'Defence & Police',
        Teaching: 'Teaching',
        Engineering: 'Engineering',
      },
      statuses: {
        'Applications Open': 'Applications Open',
        Upcoming: 'Upcoming',
        'Exam Soon': 'Exam Soon',
      },
    },
    liveSync: {
      liveBadge: 'Auto-Updated Live',
      updatedLabel: 'Last synced',
      refreshNow: 'Refresh',
      schemesLiveHeading: 'Daily Live Government Scheme Announcements',
      examsLiveHeading: 'Daily Live Govt Exam & Recruitment Alerts',
      readNotice: 'Read Update',
      loadingUpdates: 'Fetching latest daily updates...',
    },
    epaper: {
      kicker: 'Daily Broadsheet Archive',
      heading: 'Daily E-Paper',
      subtitle:
        'Read and print date-wise NEWS FILE newspaper editions in English, Hindi, and Gujarati — all saved date-wise.',
      selectDateLabel: 'Edition Date',
      today: 'Today',
      prevDay: 'Previous Day',
      nextDay: 'Next Day',
      archiveTitle: 'Saved Editions by Date',
      printPdf: 'Print / Save PDF',
      shareEdition: 'Share E-Paper',
      leadStoryLabel: 'Front Page Lead',
      topStoriesLabel: 'Top Headlines',
      briefsLabel: 'News in Brief',
      schemeSpotlightLabel: 'Scheme Spotlight',
      examSpotlightLabel: 'Exam Alert',
      liveSnapshotLabel: 'Live Daily Snapshot',
      savedCloudLabel: 'Saved in Archive',
      archiveEditionLabel: 'Daily Archive',
      saveTodayBtn: 'Save Date Edition',
      savingBtn: 'Saving...',
      savedSuccess: 'E-Paper saved for this date!',
      editorSignIn: 'Editor Sign In',
      editorSignOut: 'Sign Out',
      noSavedDateNote:
        'Showing a live daily broadsheet generated for this date. Editors can save it permanently into the archive.',
    },
    aiBlog: {
      kicker: 'Daily AI Tool Spotlight',
      heading: 'Daily AI Tools Blog',
      subtitle:
        'One practical AI tool guide every day — covering research, design, coding, writing, and productivity, saved date-wise.',
      dailyBadge: 'AI Tool of the Day',
      archiveTitle: 'Previous Daily Blogs (Date-Wise)',
      readFullBlog: 'Read Full Blog',
      closeBlog: 'Close',
      toolLabel: 'AI Tool',
      categoryLabel: 'Category',
      pricingLabel: 'Pricing',
      bestForLabel: 'Best For',
      visitOfficial: 'Open Official Site',
      keyFeaturesTitle: 'Key Uses & Highlights',
      proTipTitle: 'Daily Pro Tip',
      shareBlog: 'Share Blog',
      addNewPostBtn: 'Publish Daily Blog',
      formTitle: 'Save Daily AI Tools Blog (Date-Wise)',
      saveBlogBtn: 'Save Blog Post',
      savedSuccess: 'AI Tools blog saved for this date!',
      cancel: 'Cancel',
      emptyDateNote:
        'Showing the closest saved AI Tools blog for this date. Sign in as editor to publish a post for this exact date.',
    },
  },
  hi: {
    languageLabel: 'भाषा चुनें',
    nav: {
      home: 'होम',
      topNews: 'मुख्य समाचार',
      schemes: 'सरकारी योजनाएं',
      exams: 'सरकारी परीक्षाएं',
      jobs: 'रोजगार',
      education: 'शिक्षा',
      epaper: 'ई-पेपर',
      aiBlog: 'AI टूल्स ब्लॉग',
      about: 'हमारे बारे में',
      contact: 'संपर्क',
    },
    searchPlaceholder: 'समाचार, योजनाएं या सरकारी परीक्षाएं खोजें...',
    clear: 'हटाएं',
    searchResultsPrefix: 'खोज परिणाम:',
    newsCountLabel: 'समाचार',
    schemesCountLabel: 'योजनाएं',
    examsCountLabel: 'परीक्षाएं',
    resetSearch: 'खोज रीसेट करें',
    breaking: 'ब्रेकिंग',
    readMore: 'पूरी खबर पढ़ें',
    read: 'पढ़ें',
    share: 'शेयर करें',
    shareStory: 'खबर शेयर करें',
    copied: 'कॉपी हुआ',
    linkCopied: 'लिंक कॉपी हुआ',
    backToNews: 'समाचार पर वापस जाएं',
    reportingArchive: 'NEWS FILE संपादकीय डेस्क',
    readOriginalReport: 'आधिकारिक PIB विज्ञप्ति पढ़ें',
    moreFromNewsFile: 'NEWS FILE से अन्य समाचार',
    topNewsHeading: 'मुख्य समाचार एवं सुर्खियां',
    topNewsSubtitle:
      'राष्ट्रीय मामले, राज्य समाचार, अर्थव्यवस्था, तकनीक और जन-स्वास्थ्य से जुड़ी ताज़ा खबरें।',
    fallbackNoticeNoKey:
      'आज का संपादकीय संस्करण दिखाया जा रहा है।',
    fallbackNoticeError:
      'लाइव समाचार सेवा अस्थायी रूप से उपलब्ध नहीं है। संपादकीय समाचार दिखाए जा रहे हैं।',
    noNewsMatch: 'आपकी खोज से मेल खाने वाला कोई समाचार नहीं मिला।',
    showAllHeadlines: 'सभी समाचार दिखाएं',
    loadMoreStories: 'और समाचार लोड करें',
    schemesKicker: 'नागरिक कल्याण निर्देशिका',
    schemesHeading: 'सरकारी योजनाएं',
    schemesSubtitle:
      'कृषि, स्वास्थ्य, शिक्षा, आवास, रोजगार और वित्तीय समावेशन से जुड़ी केंद्र और राज्य की प्रमुख योजनाएं देखें।',
    searchSchemesPlaceholder: 'योजना के नाम से खोजें...',
    noSchemesMatch: 'चुने गए फ़िल्टर के अनुसार कोई सरकारी योजना नहीं मिली।',
    resetSchemeFilters: 'फ़िल्टर रीसेट करें',
    eligibilityTitle: 'पात्रता',
    benefitsTitle: 'प्रमुख लाभ',
    officialWebsite: 'आधिकारिक वेबसाइट',
    howToApply: 'आवेदन कैसे करें',
    applicationSteps: 'आवेदन की प्रक्रिया',
    disclaimer:
      'यह जानकारी केवल मार्गदर्शन के लिए है। आवेदन करने से पहले कृपया आधिकारिक सरकारी पोर्टल पर विवरण सत्यापित करें।',
    aboutKicker: 'NEWS FILE के बारे में',
    aboutHeading: 'समाचार और सरकारी योजनाओं का आपका दैनिक स्रोत',
    aboutBody:
      'NEWS FILE भारत और विश्व की प्रमुख खबरों के साथ-साथ केंद्र एवं राज्य सरकार की जन-कल्याणकारी योजनाओं की सरल, स्पष्ट जानकारी प्रदान करता है। प्रत्येक योजना में पात्रता नियम, मुख्य लाभ और आधिकारिक पोर्टल लिंक दिए गए हैं ताकि नागरिकों, छात्रों, किसानों और उद्यमियों को सही जानकारी तुरंत मिल सके।',
    verifiedSchemesStat: 'सत्यापित योजनाएं',
    newsDesksStat: 'समाचार विभाग',
    footerTagline: 'समाचार और सरकारी योजनाओं का आपका दैनिक स्रोत',
    quickLinksTitle: 'त्वरित लिंक',
    categoriesTitle: 'समाचार श्रेणियां',
    followUsTitle: 'हमसे जुड़ें',
    followUsDesc: 'ब्रेकिंग न्यूज़, नीति अपडेट और योजनाओं की अंतिम तिथियों से जुड़े रहें।',
    copyright: '© 2026 NEWS FILE. सर्वाधिकार सुरक्षित।',
    footerSubline: 'स्वतंत्र समाचार एवं जन-कल्याणकारी योजना पोर्टल — भारत',
    quickLinks: {
      home: 'होम',
      topNews: 'मुख्य समाचार',
      schemes: 'सरकारी योजनाएं',
      jobs: 'रोजगार और कौशल',
      education: 'शिक्षा और छात्रवृत्ति',
      about: 'NEWS FILE के बारे में',
    },
    time: {
      justNow: 'अभी-अभी',
      recently: 'हाल ही में',
      minsAgo: 'मि. पहले',
      hoursAgo: 'घं. पहले',
      daysAgo: 'दि. पहले',
    },
    newsCategories: {
      All: 'सभी',
      National: 'राष्ट्रीय',
      State: 'राज्य',
      World: 'विश्व',
      Business: 'व्यापार',
      Sports: 'खेल',
      Technology: 'तकनीक',
      Health: 'स्वास्थ्य',
    },
    schemeCategories: {
      All: 'सभी',
      Agriculture: 'कृषि',
      Health: 'स्वास्थ्य',
      Education: 'शिक्षा',
      Housing: 'आवास',
      'Women & Child': 'महिला एवं बाल विकास',
      Employment: 'रोजगार',
      'Business/Loans': 'व्यापार / ऋण',
      Pension: 'पेंशन',
    },
    schemeStatus: {
      Active: 'सक्रिय',
      Upcoming: 'आगामी',
      Closed: 'बंद',
    },
    stateLabels: {
      'All India': 'संपूर्ण भारत',
      Maharashtra: 'महाराष्ट्र',
    },
    digitalWorld: {
      brandTitle: 'NEWSFILE',
      brandSubtitle: 'DIGITAL WORLD',
      tagline: 'हर खबर, सबसे पहले',
      connectLabel: 'हमसे जुड़े रहें',
      servicesLabel: 'हमारी सेवाएं',
      services: {
        breaking: 'ब्रेकिंग न्यूज़',
        national: 'राष्ट्रीय खबरें',
        world: 'अंतरराष्ट्रीय खबरें',
        business: 'व्यापार और अर्थव्यवस्था',
        technology: 'टेक्नोलॉजी अपडेट',
        sports: 'खेल जगत',
        schemes: 'सरकारी योजनाएं',
      },
    },
    govtExams: {
      kicker: 'अखिल भारतीय एवं राज्य भर्तियां',
      heading: 'सरकारी परीक्षाएं और आगामी पद',
      subtitle:
        'केंद्रीय (UPSC, SSC, RRB, IBPS) और सभी भारतीय राज्यों के राज्य लोक सेवा आयोग (PSC), पुलिस, क्लर्क एवं शिक्षक आगामी पदों की जानकारी देखें।',
      searchPlaceholder: 'परीक्षा, आयोग या पद से खोजें...',
      includeAllIndiaLabel: 'केंद्रीय (All India) परीक्षाएं भी दिखाएं',
      noMatch: 'चुने गए राज्य या फ़िल्टर के अनुसार कोई सरकारी परीक्षा नहीं मिली।',
      resetFilters: 'फ़िल्टर रीसेट करें',
      postsLabel: 'आगामी पद / रिक्तियां',
      qualificationLabel: 'योग्यता',
      ageLimitLabel: 'आयु सीमा',
      timelineLabel: 'परीक्षा / आवेदन तिथि',
      officialPortal: 'आधिकारिक पोर्टल',
      applyOnline: 'ऑनलाइन आवेदन करें',
      examDetails: 'चयन एवं आवेदन प्रक्रिया',
      selectionStages: 'चयन चरण और आवेदन विधि',
      loadMoreExams: 'और परीक्षाएं देखें',
      disclaimer:
        'आवेदन करने से पहले कृपया संबंधित आयोग के आधिकारिक पोर्टल पर अधिसूचना, आयु छूट और अंतिम तिथि की पुष्टि अवश्य करें।',
      categories: {
        All: 'सभी',
        'Civil Services / PSC': 'सिविल सेवा / राज्य PSC',
        'SSC & Central': 'SSC एवं केंद्रीय',
        'Banking & Finance': 'बैंकिंग एवं वित्त',
        Railways: 'रेलवे',
        'Defence & Police': 'रक्षा एवं पुलिस',
        Teaching: 'शिक्षक भर्ती',
        Engineering: 'इंजीनियरिंग',
      },
      statuses: {
        'Applications Open': 'आवेदन चालू',
        Upcoming: 'आगामी',
        'Exam Soon': 'परीक्षा शीघ्र',
      },
    },
    liveSync: {
      liveBadge: 'दैनिक लाइव अपडेट',
      updatedLabel: 'अंतिम सिंक',
      refreshNow: 'रिफ्रेश करें',
      schemesLiveHeading: 'ताज़ा सरकारी योजना घोषणाएं (दैनिक लाइव)',
      examsLiveHeading: 'ताज़ा सरकारी परीक्षा एवं भर्ती अलर्ट (दैनिक लाइव)',
      readNotice: 'अपडेट पढ़ें',
      loadingUpdates: 'ताज़ा दैनिक अपडेट लोड हो रहे हैं...',
    },
    epaper: {
      kicker: 'दैनिक समाचार पत्र आर्काइव',
      heading: 'दैनिक ई-पेपर (E-Paper)',
      subtitle:
        'तारीख के अनुसार हर दिन का NEWS FILE ई-पेपर हिन्दी, अंग्रेज़ी और गुजराती में पढ़ें और PDF प्रिंट करें — सब तारीख अनुसार सेव।',
      selectDateLabel: 'संस्करण तारीख',
      today: 'आज',
      prevDay: 'पिछला दिन',
      nextDay: 'अगला दिन',
      archiveTitle: 'तारीख अनुसार सेव किए गए ई-पेपर',
      printPdf: 'प्रिंट / PDF सेव करें',
      shareEdition: 'ई-पेपर शेयर करें',
      leadStoryLabel: 'प्रमुख पृष्ठ समाचार',
      topStoriesLabel: 'मुख्य सुर्खियां',
      briefsLabel: 'संक्षिप्त समाचार',
      schemeSpotlightLabel: 'योजना हाइलाइट',
      examSpotlightLabel: 'परीक्षा अलर्ट',
      liveSnapshotLabel: 'लाइव दैनिक संस्करण',
      savedCloudLabel: 'आर्काइव में सेव',
      archiveEditionLabel: 'दैनिक आर्काइव',
      saveTodayBtn: 'इस तारीख का सेव करें',
      savingBtn: 'सेव हो रहा है...',
      savedSuccess: 'इस तारीख का ई-पेपर सेव हो गया!',
      editorSignIn: 'एडिटर लॉगिन',
      editorSignOut: 'लॉग आउट',
      noSavedDateNote:
        'इस तारीख के लिए लाइव दैनिक ई-पेपर दिखाया जा रहा है। एडिटर इसे आर्काइव में स्थायी रूप से सेव कर सकते हैं।',
    },
    aiBlog: {
      kicker: 'दैनिक AI टूल विशेष',
      heading: 'दैनिक AI टूल्स ब्लॉग',
      subtitle:
        'हर दिन एक उपयोगी AI टूल की सरल गाइड — पढ़ाई, डिज़ाइन, कोडिंग, लेखन और उत्पादकता के लिए, तारीख के अनुसार सेव।',
      dailyBadge: 'आज का AI टूल ब्लॉग',
      archiveTitle: 'पिछले दैनिक ब्लॉग (तारीख अनुसार)',
      readFullBlog: 'पूरा ब्लॉग पढ़ें',
      closeBlog: 'बंद करें',
      toolLabel: 'AI टूल',
      categoryLabel: 'श्रेणी',
      pricingLabel: 'कीमत',
      bestForLabel: 'किसके लिए उपयोगी',
      visitOfficial: 'आधिकारिक साइट खोलें',
      keyFeaturesTitle: 'प्रमुख उपयोग और विशेषताएं',
      proTipTitle: 'दैनिक प्रो टिप',
      shareBlog: 'ब्लॉग शेयर करें',
      addNewPostBtn: 'नया दैनिक ब्लॉग लिखें',
      formTitle: 'दैनिक AI टूल्स ब्लॉग सेव करें (तारीख अनुसार)',
      saveBlogBtn: 'ब्लॉग सेव करें',
      savedSuccess: 'इस तारीख का AI टूल्स ब्लॉग सेव हो गया!',
      cancel: 'रद्द करें',
      emptyDateNote:
        'इस तारीख के सबसे करीब सेव किया गया AI टूल्स ब्लॉग दिखाया जा रहा है। एडिटर लॉगिन करके नई तारीख का ब्लॉग जोड़ सकते हैं।',
    },
  },
  gu: {
    languageLabel: 'ભાષા પસંદ કરો',
    nav: {
      home: 'હોમ',
      topNews: 'મુખ્ય સમાચાર',
      schemes: 'સરકારી યોજનાઓ',
      exams: 'સરકારી પરીક્ષાઓ',
      jobs: 'રોજગાર',
      education: 'શિક્ષણ',
      epaper: 'ઈ-પેપર',
      aiBlog: 'AI ટૂલ્સ બ્લોગ',
      about: 'અમારા વિશે',
      contact: 'સંપર્ક',
    },
    searchPlaceholder: 'સમાચાર, યોજનાઓ અથવા સરકારી પરીક્ષાઓ શોધો...',
    clear: 'સાફ કરો',
    searchResultsPrefix: 'શોધ પરિણામો:',
    newsCountLabel: 'સમાચાર',
    schemesCountLabel: 'યોજનાઓ',
    examsCountLabel: 'પરીક્ષાઓ',
    resetSearch: 'શોધ રીસેટ કરો',
    breaking: 'બ્રેકિંગ',
    readMore: 'વધુ વાંચો',
    read: 'વાંચો',
    share: 'શેર કરો',
    shareStory: 'સમાચાર શેર કરો',
    copied: 'કોપી થયું',
    linkCopied: 'લિંક કોપી થઈ',
    backToNews: 'સમાચાર પર પાછા જાઓ',
    reportingArchive: 'NEWS FILE સંપાદકીય ડેસ્ક',
    readOriginalReport: 'સત્તાવાર PIB વિજ્ઞપ્તિ વાંચો',
    moreFromNewsFile: 'NEWS FILE ના અન્ય સમાચાર',
    topNewsHeading: 'મુખ્ય સમાચાર અને હેડલાઇન્સ',
    topNewsSubtitle:
      'રાષ્ટ્રીય બાબતો, રાજ્ય સમાચાર, અર્થતંત્ર, ટેકનોલોજી અને જાહેર આરોગ્યના તાજા અપડેટ્સ.',
    fallbackNoticeNoKey:
      'આજની સંપાદકીય આવૃત્તિ દર્શાવવામાં આવી રહી છે.',
    fallbackNoticeError:
      'લાઇવ ન્યૂઝ ફીડ અસ્થાયી રૂપે ઉપલબ્ધ નથી. સંપાદકીય સમાચાર દર્શાવવામાં આવ્યા છે.',
    noNewsMatch: 'તમારી શોધ સાથે મેળ ખાતા કોઈ સમાચાર મળ્યા નથી.',
    showAllHeadlines: 'બધા સમાચાર બતાવો',
    loadMoreStories: 'વધુ સમાચાર લોડ કરો',
    schemesKicker: 'નાગરિક કલ્યાણ ડિરેક્ટરી',
    schemesHeading: 'સરકારી યોજનાઓ',
    schemesSubtitle:
      'કૃષિ, આરોગ્ય, શિક્ષણ, આવાસ, રોજગાર અને નાણાકીય સમાવેશ માટેની કેન્દ્ર અને રાજ્ય સરકારની યોજનાઓ જુઓ.',
    searchSchemesPlaceholder: 'યોજનાના નામથી શોધો...',
    noSchemesMatch: 'પસંદ કરેલ ફિલ્ટર મુજબ કોઈ સરકારી યોજના મળી નથી.',
    resetSchemeFilters: 'ફિલ્ટર રીસેટ કરો',
    eligibilityTitle: 'પાત્રતા',
    benefitsTitle: 'મુખ્ય લાભો',
    officialWebsite: 'સત્તાવાર વેબસાઇટ',
    howToApply: 'અરજી કેવી રીતે કરવી',
    applicationSteps: 'અરજીના પગલાં',
    disclaimer:
      'આ માહિતી માત્ર માર્ગદર્શન માટે છે. અરજી કરતા પહેલા કૃપા કરીને સત્તાવાર સરકારી પોર્ટલ પર વિગતોની ચકાસણી કરો.',
    aboutKicker: 'NEWS FILE વિશે',
    aboutHeading: 'સમાચાર અને સરકારી યોજનાઓ માટે તમારો દૈનિક સ્ત્રોત',
    aboutBody:
      'NEWS FILE ભારત અને વિશ્વના તાજા સમાચારોની સાથે કેન્દ્ર અને રાજ્ય સરકારની જનકલ્યાણ યોજનાઓની સરળ અને સ્પષ્ટ માહિતી પૂરી પાડે છે. દરેક યોજનામાં પાત્રતાના નિયમો, મળતા લાભો અને સત્તાવાર પોર્ટલની લિંક આપેલી છે જેથી નાગરિકો, વિદ્યાર્થીઓ, ખેડૂતો અને ઉદ્યોગસાહસિકોને વિશ્વસનીય માહિતી ઝડપથી મળી રહે.',
    verifiedSchemesStat: 'ચકાસાયેલ યોજનાઓ',
    newsDesksStat: 'સમાચાર વિભાગો',
    footerTagline: 'સમાચાર અને સરકારી યોજનાઓ માટે તમારો દૈનિક સ્ત્રોત',
    quickLinksTitle: 'ઝડપી લિંક્સ',
    categoriesTitle: 'સમાચાર શ્રેણીઓ',
    followUsTitle: 'અમને ફોલો કરો',
    followUsDesc: 'બ્રેકિંગ એલર્ટ્સ, નીતિ અપડેટ્સ અને યોજનાની અંતિમ તારીખો સાથે જોડાયેલા રહો.',
    copyright: '© 2026 NEWS FILE. સર્વ હક અબાધિત.',
    footerSubline: 'સ્વતંત્ર સમાચાર અને જનકલ્યાણ યોજના પોર્ટલ — ભારત',
    quickLinks: {
      home: 'હોમ',
      topNews: 'મુખ્ય સમાચાર',
      schemes: 'સરકારી યોજનાઓ',
      jobs: 'રોજગાર અને કૌશલ્ય',
      education: 'શિક્ષણ અને શિષ્યવૃત્તિ',
      about: 'NEWS FILE વિશે',
    },
    time: {
      justNow: 'હમણાં જ',
      recently: 'તાજેતરમાં',
      minsAgo: 'મિ. પહેલાં',
      hoursAgo: 'ક. પહેલાં',
      daysAgo: 'દિ. પહેલાં',
    },
    newsCategories: {
      All: 'બધા',
      National: 'રાષ્ટ્રીય',
      State: 'રાજ્ય',
      World: 'વિશ્વ',
      Business: 'વ્યાપાર',
      Sports: 'રમતગમત',
      Technology: 'ટેકનોલોજી',
      Health: 'આરોગ્ય',
    },
    schemeCategories: {
      All: 'બધી',
      Agriculture: 'કૃષિ',
      Health: 'આરોગ્ય',
      Education: 'શિક્ષણ',
      Housing: 'આવાસ',
      'Women & Child': 'મહિલા અને બાળ વિકાસ',
      Employment: 'રોજગાર',
      'Business/Loans': 'વ્યાપાર / લોન',
      Pension: 'પેન્શન',
    },
    schemeStatus: {
      Active: 'સક્રિય',
      Upcoming: 'આગામી',
      Closed: 'બંધ',
    },
    stateLabels: {
      'All India': 'સમગ્ર ભારત',
      Maharashtra: 'મહારાષ્ટ્ર',
    },
    digitalWorld: {
      brandTitle: 'NEWSFILE',
      brandSubtitle: 'DIGITAL WORLD',
      tagline: 'દરેક સમાચાર, સૌથી પહેલાં',
      connectLabel: 'અમારી સાથે જોડાયેલા રહો',
      servicesLabel: 'અમારી સેવાઓ',
      services: {
        breaking: 'બ્રેકિંગ ન્યૂઝ',
        national: 'રાષ્ટ્રીય સમાચાર',
        world: 'આંતરરાષ્ટ્રીય સમાચાર',
        business: 'વ્યાપાર અને અર્થતંત્ર',
        technology: 'ટેકનોલોજી અપડેટ',
        sports: 'રમતગમત',
        schemes: 'સરકારી યોજનાઓ',
      },
    },
    govtExams: {
      kicker: 'અખિલ ભારતીય અને રાજ્ય ભરતી',
      heading: 'સરકારી પરીક્ષાઓ અને આગામી જગ્યાઓ',
      subtitle:
        'કેન્દ્રીય (UPSC, SSC, RRB, IBPS) અને ભારતના તમામ રાજ્યોના રાજ્ય PSC, પોલીસ, ક્લાર્ક અને શિક્ષક આગામી ભરતીની વિગતો જુઓ.',
      searchPlaceholder: 'પરીક્ષા, બોર્ડ અથવા જગ્યા શોધો...',
      includeAllIndiaLabel: 'કેન્દ્રીય (All India) પરીક્ષાઓ પણ બતાવો',
      noMatch: 'પસંદ કરેલ રાજ્ય અથવા ફિલ્ટર મુજબ કોઈ સરકારી પરીક્ષા મળી નથી.',
      resetFilters: 'ફિલ્ટર રીસેટ કરો',
      postsLabel: 'આગામી જગ્યાઓ',
      qualificationLabel: 'શૈક્ષણિક લાયકાત',
      ageLimitLabel: 'વય મર્યાદા',
      timelineLabel: 'પરીક્ષા / અરજી સમય',
      officialPortal: 'સત્તાવાર પોર્ટલ',
      applyOnline: 'ઓનલાઇન અરજી કરો',
      examDetails: 'પસંદગી અને અરજી વિગતો',
      selectionStages: 'પસંદગીના તબક્કા અને અરજી રીત',
      loadMoreExams: 'વધુ પરીક્ષાઓ જુઓ',
      disclaimer:
        'અરજી કરતા પહેલા કૃપા કરીને સંબંધિત બોર્ડ/આયોગના સત્તાવાર પોર્ટલ પર જાહેરાત, વય છૂટછાટ અને અંતિમ તારીખની ચકાસણી કરો.',
      categories: {
        All: 'બધી',
        'Civil Services / PSC': 'સિવિલ સર્વિસ / રાજ્ય PSC',
        'SSC & Central': 'SSC અને કેન્દ્રીય',
        'Banking & Finance': 'બેંકિંગ અને નાણાં',
        Railways: 'રેલવે',
        'Defence & Police': 'સંરક્ષણ અને પોલીસ',
        Teaching: 'શિક્ષક ભરતી',
        Engineering: 'એન્જિનિયરિંગ',
      },
      statuses: {
        'Applications Open': 'અરજી ચાલુ',
        Upcoming: 'આગામી',
        'Exam Soon': 'પરીક્ષા ટૂંક સમયમાં',
      },
    },
    liveSync: {
      liveBadge: 'દૈનિક લાઇવ અપડેટ',
      updatedLabel: 'છેલ્લું સિંક',
      refreshNow: 'રિફ્રેશ કરો',
      schemesLiveHeading: 'તાજા સરકારી યોજના અપડેટ્સ (દૈનિક લાઇવ)',
      examsLiveHeading: 'તાજા સરકારી પરીક્ષા અને ભરતી એલર્ટ (દૈનિક લાઇવ)',
      readNotice: 'અપડેટ વાંચો',
      loadingUpdates: 'તાજા દૈનિક અપડેટ્સ લોડ થઈ રહ્યા છે...',
    },
    epaper: {
      kicker: 'દૈનિક અખબાર આર્કાઇવ',
      heading: 'દૈનિક ઈ-પેપર (E-Paper)',
      subtitle:
        'તારીખ મુજબ દરરોજનું NEWS FILE ઈ-પેપર ગુજરાતી, હિન્દી અને અંગ્રેજીમાં વાંચો અને PDF પ્રિન્ટ કરો — બધું તારીખ મુજબ સેવ.',
      selectDateLabel: 'આવૃત્તિ તારીખ',
      today: 'આજે',
      prevDay: 'પાછલો દિવસ',
      nextDay: 'આગલો દિવસ',
      archiveTitle: 'તારીખ મુજબ સેવ કરેલા ઈ-પેપર',
      printPdf: 'પ્રિન્ટ / PDF સેવ કરો',
      shareEdition: 'ઈ-પેપર શેર કરો',
      leadStoryLabel: 'મુખ્ય પાનાના સમાચાર',
      topStoriesLabel: 'મુખ્ય હેડલાઇન્સ',
      briefsLabel: 'ટૂંકા સમાચાર',
      schemeSpotlightLabel: 'યોજના હાઇલાઇટ',
      examSpotlightLabel: 'પરીક્ષા એલર્ટ',
      liveSnapshotLabel: 'લાઇવ દૈનિક આવૃત્તિ',
      savedCloudLabel: 'આર્કાઇવમાં સેવ',
      archiveEditionLabel: 'દૈનિક આર્કાઇવ',
      saveTodayBtn: 'આ તારીખનું સેવ કરો',
      savingBtn: 'સેવ થઈ રહ્યું છે...',
      savedSuccess: 'આ તારીખનું ઈ-પેપર સેવ થઈ ગયું!',
      editorSignIn: 'એડિટર લોગિન',
      editorSignOut: 'લોગ આઉટ',
      noSavedDateNote:
        'આ તારીખ માટે લાઇવ દૈનિક ઈ-પેપર દર્શાવાયું છે. એડિટર તેને આર્કાઇવમાં કાયમ માટે સેવ કરી શકે છે.',
    },
    aiBlog: {
      kicker: 'દૈનિક AI ટૂલ વિશેષ',
      heading: 'દૈનિક AI ટૂલ્સ બ્લોગ',
      subtitle:
        'દરરોજ એક ઉપયોગી AI ટૂલની સરળ માર્ગદર્શિકા — અભ્યાસ, ડિઝાઇન, કોડિંગ, લેખન અને ઉત્પાદકતા માટે, તારીખ મુજબ સેવ.',
      dailyBadge: 'આજનો AI ટૂલ બ્લોગ',
      archiveTitle: 'પાછલા દૈનિક બ્લોગ (તારીખ મુજબ)',
      readFullBlog: 'પૂરો બ્લોગ વાંચો',
      closeBlog: 'બંધ કરો',
      toolLabel: 'AI ટૂલ',
      categoryLabel: 'શ્રેણી',
      pricingLabel: 'કિંમત',
      bestForLabel: 'કોના માટે ઉપયોગી',
      visitOfficial: 'સત્તાવાર સાઇટ ખોલો',
      keyFeaturesTitle: 'મુખ્ય ઉપયોગ અને વિશેષતાઓ',
      proTipTitle: 'દૈનિક પ્રો ટિપ',
      shareBlog: 'બ્લોગ શેર કરો',
      addNewPostBtn: 'નવો દૈનિક બ્લોગ લખો',
      formTitle: 'દૈનિક AI ટૂલ્સ બ્લોગ સેવ કરો (તારીખ મુજબ)',
      saveBlogBtn: 'બ્લોગ સેવ કરો',
      savedSuccess: 'આ તારીખનો AI ટૂલ્સ બ્લોગ સેવ થઈ ગયો!',
      cancel: 'રદ કરો',
      emptyDateNote:
        'આ તારીખની સૌથી નજીકનો સેવ કરેલો AI ટૂલ્સ બ્લોગ બતાવાયો છે. એડિટર લોગિન કરીને નવી તારીખનો બ્લોગ ઉમેરી શકે છે.',
    },
  },
};

export const INDIAN_STATE_NAMES: Record<Language, Record<string, string>> = {
  en: {},
  hi: {
    'All India': 'संपूर्ण भारत',
    'Andhra Pradesh': 'आंध्र प्रदेश',
    'Arunachal Pradesh': 'अरुणाचल प्रदेश',
    Assam: 'असम',
    Bihar: 'बिहार',
    Chhattisgarh: 'छत्तीसगढ़',
    Delhi: 'दिल्ली',
    Goa: 'गोवा',
    Gujarat: 'गुजरात',
    Haryana: 'हरियाणा',
    'Himachal Pradesh': 'हिमाचल प्रदेश',
    'Jammu & Kashmir': 'जम्मू और कश्मीर',
    Jharkhand: 'झारखंड',
    Karnataka: 'कर्नाटक',
    Kerala: 'केरल',
    'Madhya Pradesh': 'मध्य प्रदेश',
    Maharashtra: 'महाराष्ट्र',
    Manipur: 'मणिपुर',
    Meghalaya: 'मेघालय',
    Mizoram: 'मिजोरम',
    Nagaland: 'नागालैंड',
    Odisha: 'ओडिशा',
    Punjab: 'पंजाब',
    Rajasthan: 'राजस्थान',
    Sikkim: 'सिक्किम',
    'Tamil Nadu': 'तमिलनाडु',
    Telangana: 'तेलंगाना',
    Tripura: 'त्रिपुरा',
    'Uttar Pradesh': 'उत्तर प्रदेश',
    Uttarakhand: 'उत्तराखंड',
    'West Bengal': 'पश्चिम बंगाल',
  },
  gu: {
    'All India': 'સમગ્ર ભારત',
    'Andhra Pradesh': 'આંધ્ર પ્રદેશ',
    'Arunachal Pradesh': 'અરુણાચલ પ્રદેશ',
    Assam: 'આસામ',
    Bihar: 'બિહાર',
    Chhattisgarh: 'છત્તીસગઢ',
    Delhi: 'દિલ્હી',
    Goa: 'ગોવા',
    Gujarat: 'ગુજરાત',
    Haryana: 'હરિયાણા',
    'Himachal Pradesh': 'હિમાચલ પ્રદેશ',
    'Jammu & Kashmir': 'જમ્મુ અને કાશ્મીર',
    Jharkhand: 'ઝારખંડ',
    Karnataka: 'કર્ણાટક',
    Kerala: 'કેરળ',
    'Madhya Pradesh': 'મધ્ય પ્રદેશ',
    Maharashtra: 'મહારાષ્ટ્ર',
    Manipur: 'મણિપુર',
    Meghalaya: 'મેઘાલય',
    Mizoram: 'મિઝોરમ',
    Nagaland: 'નાગાલેન્ડ',
    Odisha: 'ઓડિશા',
    Punjab: 'પંજાબ',
    Rajasthan: 'રાજસ્થાન',
    Sikkim: 'સિક્કિમ',
    'Tamil Nadu': 'તમિલનાડુ',
    Telangana: 'તેલંગાણા',
    Tripura: 'ત્રિપુરા',
    'Uttar Pradesh': 'ઉત્તર પ્રદેશ',
    Uttarakhand: 'ઉત્તરાખંડ',
    'West Bengal': 'પશ્ચિમ બંગાળ',
  },
};

// ============================================================================
// SAMPLE NEWS DATA BY LANGUAGE (Fallback when GNews API is unavailable)
// ============================================================================
export const SAMPLE_NEWS_BY_LANG: Record<Language, NewsArticle[]> = {
  en: [
    {
      id: 'nf-01',
      title: 'Parliament Clears Digital Public Infrastructure Expansion Bill for Rural Panchayats',
      category: 'National',
      summary:
        'New legislation earmarks direct fiber connectivity and unified citizen service kiosks across 1.2 lakh gram panchayats over the next fiscal cycle.',
      content: [
        'New Delhi: Both Houses of Parliament passed the Digital Public Infrastructure Expansion Bill on Monday, clearing a comprehensive framework to bring high-speed broadband and assisted citizen service desks to 1.2 lakh additional gram panchayats.',
        'Under the approved mandate, state nodal agencies will coordinate with common service centres so residents in remote districts can access Aadhaar-linked welfare verification, land records, and tele-medicine consultations without travelling to taluka headquarters.',
        'Officials from the Ministry of Electronics and Information Technology noted that open-protocol APIs will allow state governments to integrate local language portals, scholarship disbursements, and pension life-certificate renewals directly into village terminals.',
        'Implementation begins in priority aspirational districts next quarter, with quarterly public dashboards tracking uptime, grievance resolution timelines, and last-mile bandwidth targets.',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'NEWS FILE Bureau',
      publishedAt: '2026-12-08T07:30:00Z',
      readTime: '4 min read',
    },
    {
      id: 'nf-02',
      title: 'Mumbai & Pune Suburban Rail Corridors Add 40 New Air-Conditioned Metro Rakes',
      category: 'Business',
      summary:
        'Urban transit authorities confirm phased induction of indigenously built trainsets aimed at reducing peak-hour commuter crowding by 22 percent.',
      content: [
        'Mumbai: Commuters across the Mumbai Metropolitan Region and Pune corridor are set to receive major relief as transit authorities approved the phased induction of 40 indigenously manufactured air-conditioned rakes.',
        'Manufactured under domestic rail procurement guidelines, the new coaches incorporate regenerative braking systems that feed up to 30 percent of kinetic energy back into the traction grid.',
        'Transport economists estimate that improved headway intervals during morning and evening rush hours will cut average cross-city travel times by 18 minutes while encouraging private vehicle users to shift to public transit.',
        'Integrated single-card ticketing through the National Common Mobility Card will operate across all newly commissioned stations from day one.',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'Economic Dispatch',
      publishedAt: '2026-12-08T06:15:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-03',
      title: 'PM Surya Ghar Rooftop Installations Cross 18 Lakh Homes Across 24 States',
      category: 'State',
      summary:
        'Subsidy disbursements directly into beneficiary bank accounts accelerate solar adoption in Gujarat, Maharashtra, Uttar Pradesh, and Rajasthan.',
      content: [
        'Jaipur: Adoption of residential solar systems under the PM Surya Ghar: Muft Bijli Yojana has crossed 18 lakh verified rooftop installations nationwide, led by rapid uptake in western and northern states.',
        'Distribution utilities reported that streamlined net-metering approvals now conclude within 15 working days on average, enabling households generating surplus daytime power to offset monthly electricity bills.',
        'In hill states and agricultural belts, micro-grid feeder solarisation has simultaneously lowered daytime irrigation costs for small landholders.',
        'State energy departments are training 45,000 certified solar technicians this winter to sustain installation quality and routine panel maintenance in tier-2 and tier-3 towns.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'State Chronicle',
      publishedAt: '2026-12-08T05:00:00Z',
      readTime: '4 min read',
    },
    {
      id: 'nf-04',
      title: 'Indigenous Semiconductor Packaging Lines Begin Commercial Pilot Runs in Bengaluru & Sanand',
      category: 'Technology',
      summary:
        'Domestic electronics labs validate power-management chips designed for electric two-wheelers, smart meters, and telecom base stations.',
      content: [
        'Bengaluru: Engineers at two newly commissioned OSAT (Outsourced Semiconductor Assembly and Test) pilot lines have begun commercial validation runs for domestically packaged power-management integrated circuits.',
        'Developed through industry-academia consortia, the silicon modules target high-volume Indian demand in smart electricity meters, EV motor controllers, and 5G radio units.',
        'Semiconductor Mission coordinators emphasized that domestic testing and packaging cuts supply-chain lead times for local electronics OEMs by nearly five weeks compared to overseas shipments.',
        'Over 120 engineering colleges have upgraded VLSI curriculum labs to supply design and verification talent to the expanding ecosystem.',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'Tech India Daily',
      publishedAt: '2026-12-08T03:45:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-05',
      title: 'Ayushman Bharat Expands Empanelled District Hospitals for Senior Citizen Cashless Care',
      category: 'Health',
      summary:
        'Over 1,400 additional secondary and tertiary care centres join the unified health network to support citizens aged 70 and above.',
      content: [
        'Hyderabad: The National Health Authority has onboarded more than 1,400 additional district and charitable hospitals to expand cashless treatment coverage for senior citizens aged 70 and older.',
        'Eligible seniors receive dedicated Vaya Vandana health cards regardless of family income bracket, unlocking Rs. 5 lakh in annual coverage for cardiology, orthopaedics, oncology, and cataract procedures.',
        'Hospital helpdesks now feature single-window e-KYC counters so elderly patients can verify eligibility using Aadhaar biometrics in under five minutes.',
        'Public health analysts note that improved pre-authorisation turnaround times have reduced out-of-pocket medical borrowing across rural households.',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'Health Desk India',
      publishedAt: '2026-12-08T02:20:00Z',
      readTime: '4 min read',
    },
    {
      id: 'nf-06',
      title: 'National Scholarship Portal Opens Second Verification Window for Higher Education Grants',
      category: 'National',
      summary:
        'University registrars and state nodal officers receive extended deadlines to clear pending merit-cum-means applications before semester end.',
      content: [
        'New Delhi: Students pursuing undergraduate, technical, and postgraduate degrees have received a crucial extension as the National Scholarship Portal opened a second institutional verification window.',
        'The move ensures that applicants whose biometric authentication or bank-seeding updates were delayed due to academic calendar shifts do not miss annual Direct Benefit Transfer stipends.',
        'Higher education regulators urged college principals to complete Aadhaar-mapped bank account checks promptly via the unified dashboard.',
        'More than 75 central and state scholarship tracks—including post-matric and AICTE Pragati grants—are consolidated under the portal.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'Education Monitor',
      publishedAt: '2026-12-07T18:10:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-07',
      title: 'RBI Maintains Steady Policy Stance as Retail Inflation Eases on Strong Kharif Harvest',
      category: 'Business',
      summary:
        'Central bank highlights resilient domestic manufacturing demand and comfortable foreign exchange buffers heading into the final quarter.',
      content: [
        'Mumbai: The Reserve Bank of India Monetary Policy Committee voted to keep the benchmark repo rate steady while projecting softer food inflation on the back of robust Kharif arrivals and healthy reservoir levels.',
        'Governor remarks underscored steady credit growth to MSMEs and infrastructure borrowers alongside stable commercial bank balance sheets.',
        'MSME associations welcomed continued liquidity support for working-capital loans and Mudra micro-enterprise disbursements across semi-urban markets.',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'Financial Wire',
      publishedAt: '2026-12-07T14:40:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-08',
      title: 'India & ASEAN Finalize Real-Time Cross-Border UPI Merchant Settlement Corridor',
      category: 'World',
      summary:
        'Travellers and small exporters gain instant QR-based rupee settlement across partner Southeast Asian retail networks.',
      content: [
        'Singapore: Financial regulators from India and partner ASEAN nations signed operational protocols to widen real-time QR merchant payments using Unified Payments Interface rails.',
        'Indian tourists and visiting students will be able to pay participating overseas merchants directly from domestic bank accounts with transparent foreign exchange rates displayed prior to confirmation.',
        'Fintech observers describe the agreement as a milestone in lowering remittance friction for small cross-border service providers.',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'World Affairs Desk',
      publishedAt: '2026-12-07T11:25:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-09',
      title: 'Indian Athletics Federation Announces 18 Regional High-Performance Training Hubs',
      category: 'Sports',
      summary:
        'Khelo India talent scouts partner with state sports universities to fund nutrition, biomechanics labs, and coaching fellowships.',
      content: [
        'Patiala: Ahead of the upcoming continental athletics calendar, the federation unveiled 18 upgraded regional centres equipped with sports science, recovery pools, and sprint telemetry tracks.',
        'Junior medallists selected under the Khelo India pathway will receive monthly training stipends alongside accredited academic schooling.',
        'Coaches emphasised early injury prevention and data-led conditioning across middle-distance, javelin, and badminton disciplines.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'Sports Bureau',
      publishedAt: '2026-12-07T09:15:00Z',
      readTime: '2 min read',
    },
    {
      id: 'nf-10',
      title: 'Kisan Drone Cooperatives Expand Precision Crop Spraying in Madhya Pradesh & Punjab',
      category: 'State',
      summary:
        'Women self-help groups trained under Namo Drone Didi report faster foliar application and 35 percent lower water usage.',
      content: [
        'Bhopal: Rural women-led self-help groups operating agricultural drones across Madhya Pradesh and Punjab have completed over 90,000 acres of precision nutrient spraying this season.',
        'Subsidised equipment grants and certified DGCA remote pilot training have transformed village-level service cooperatives into steady income-generating enterprises.',
        'Agronomists note that targeted mist spraying reduces chemical runoff while cutting field turnaround time to under 12 minutes per acre.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'Rural Post',
      publishedAt: '2026-12-06T16:50:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-11',
      title: 'ISRO Prepares Next-Generation Navigation Satellite Payload for Regional Maritime Safety',
      category: 'Technology',
      summary:
        'Upgraded atomic clocks and L1 civilian frequency band aim to enhance smartphone GPS accuracy and fishing vessel alerts.',
      content: [
        'Sriharikota: Engineers at the spaceport have completed thermal-vacuum validation for the next NavIC navigation satellite, featuring domestically developed rubidium atomic clocks.',
        'The new L1 frequency band enables direct compatibility with mass-market smartphones, emergency beacons, and coastal fishing alerts.',
        'Fisheries departments along the eastern and western seaboards plan to distribute upgraded two-way messaging transponders ahead of the monsoon season.',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'Science & Space',
      publishedAt: '2026-12-06T12:00:00Z',
      readTime: '4 min read',
    },
    {
      id: 'nf-12',
      title: 'Tele-MANAS Mental Health Helpline Crosses 18 Lakh Toll-Free Counselling Calls',
      category: 'Health',
      summary:
        '24x7 multilingual support cells expand campus outreach and integrate district hospital psychiatric referrals nationwide.',
      content: [
        'Bengaluru: India’s round-the-clock toll-free mental health helpline Tele-MANAS has crossed 18 lakh counselling sessions across 20 regional languages.',
        'Coordinated by NIMHANS and state medical colleges, the network connects callers experiencing exam stress, workplace anxiety, or family distress with trained clinical psychologists.',
        'Recent updates added video-consultation links so rural patients can follow up seamlessly with district hospital specialists.',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'Public Health Watch',
      publishedAt: '2026-12-06T08:30:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-13',
      title: 'Global Climate Finance Talks Set New Targets for Emerging Grid Storage Projects',
      category: 'World',
      summary:
        'Multilateral development banks commit concessional credit lines for pumped hydro and utility-scale battery parks across South Asia.',
      content: [
        'Geneva: Multilateral climate lenders announced a joint financing facility dedicated to grid-scale battery storage and pumped-hydro corridors in fast-growing renewable markets.',
        'Energy planners say affordable storage debt is essential to balance evening peak demand as solar capacity scales rapidly across India and neighbouring economies.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'Global Wire',
      publishedAt: '2026-12-05T19:00:00Z',
      readTime: '3 min read',
    },
    {
      id: 'nf-14',
      title: 'Domestic Cricket Season Introduces Concussion & Workload Telemetry Protocols',
      category: 'Sports',
      summary:
        'Ranji Trophy and women’s senior inter-zonal squads adopt standardised medical review benches across all host venues.',
      content: [
        'Ahmedabad: State cricket associations have rolled out standardised medical monitoring benches and bowling workload trackers across premier domestic tournaments.',
        'The protocol ensures independent match physicians oversee recovery windows throughout the gruelling multi-day red-ball calendar.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'Sports Bureau',
      publishedAt: '2026-12-05T10:15:00Z',
      readTime: '2 min read',
    },
  ],
  hi: [
    {
      id: 'nf-01',
      title: 'संसद ने ग्रामीण पंचायतों के लिए डिजिटल पब्लिक इन्फ्रास्ट्रक्चर विस्तार विधेयक पारित किया',
      category: 'National',
      summary:
        'नए कानून के तहत अगले वित्तीय चक्र में 1.2 लाख ग्राम पंचायतों को सीधी फाइबर कनेक्टिविटी और एकीकृत नागरिक सेवा केंद्र मिलेंगे।',
      content: [
        'नई दिल्ली: संसद के दोनों सदनों ने सोमवार को डिजिटल पब्लिक इन्फ्रास्ट्रक्चर विस्तार विधेयक को मंजूरी दे दी, जिससे देश की 1.2 लाख अतिरिक्त ग्राम पंचायतों में हाई-स्पीड ब्रॉडबैंड और नागरिक सहायता केंद्र स्थापित करने का मार्ग प्रशस्त हुआ है।',
        'इस निर्णय के तहत राज्य नोडल एजेंसियां कॉमन सर्विस सेंटर के साथ मिलकर काम करेंगी ताकि दूरदराज के गांवों के निवासी तहसील मुख्यालय जाए बिना आधार-आधारित कल्याण सत्यापन, भूमि अभिलेख और टेली-मेडिसिन परामर्श प्राप्त कर सकें।',
        'इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय के अधिकारियों ने बताया कि ओपन-प्रोटोकॉल एपीआई के माध्यम से राज्य सरकारें स्थानीय भाषा के पोर्टल, छात्रवृत्ति और पेंशन जीवन प्रमाणपत्र नवीनीकरण को सीधे ग्राम टर्मिनल से जोड़ सकेंगी।',
        'प्राथमिकता वाले आकांक्षी जिलों में अगले तिमाही से इसका क्रियान्वयन शुरू होगा।',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'NEWS FILE ब्यूरो',
      publishedAt: '2026-12-08T07:30:00Z',
      readTime: '4 मिनट पढ़ें',
    },
    {
      id: 'nf-02',
      title: 'मुंबई और पुणे उपनगरीय रेल कॉरिडोर में जुड़ेंगे 40 नए वातानुकूलित मेट्रो रैक',
      category: 'Business',
      summary:
        'शहरी परिवहन प्राधिकरण ने भीड़भाड़ वाले समय में यात्रियों की सुविधा के लिए स्वदेशी निर्मित ट्रेनसेट शामिल करने की पुष्टि की।',
      content: [
        'मुंबई: मुंबई महानगर क्षेत्र और पुणे कॉरिडोर के दैनिक यात्रियों को बड़ी राहत मिलने जा रही है। परिवहन प्राधिकरण ने 40 स्वदेशी वातानुकूलित रैक चरणबद्ध तरीके से चलाने की मंजूरी दे दी है।',
        'घरेलू रेल निर्माण दिशानिर्देशों के तहत बने इन कोचों में रीजनरेटिव ब्रेकिंग सिस्टम लगा है जो 30 प्रतिशत तक ऊर्जा वापस ग्रिड में भेजता है।',
        'परिवहन विशेषज्ञों का अनुमान है कि व्यस्त समय में फेरे बढ़ने से औसत यात्रा समय में 18 मिनट तक की कमी आएगी।',
        'सभी नए स्टेशनों पर पहले दिन से ही नेशनल कॉमन मोबिलिटी कार्ड से एकल टिकटिंग की सुविधा उपलब्ध रहेगी।',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'आर्थिक संवाद',
      publishedAt: '2026-12-08T06:15:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-03',
      title: 'पीएम सूर्य घर रूफटॉप सोलर इंस्टॉलेशन ने 24 राज्यों में 18 लाख घरों का आंकड़ा पार किया',
      category: 'State',
      summary:
        'लाभार्थियों के बैंक खातों में सीधी सब्सिडी से गुजरात, महाराष्ट्र, उत्तर प्रदेश और राजस्थान में सौर ऊर्जा अपनाने की गति तेज हुई।',
      content: [
        'जयपुर: पीएम सूर्य घर: मुफ्त बिजली योजना के तहत देशभर में 18 लाख से अधिक सत्यापित घरों की छतों पर सौर पैनल लगाए जा चुके हैं। पश्चिमी और उत्तरी राज्यों में इसका सर्वाधिक विस्तार देखा गया है।',
        'बिजली वितरण कंपनियों ने बताया कि नेट-मीटरिंग की मंजूरी अब औसतन 15 कार्यदिवसों में पूरी हो रही है, जिससे परिवार दिन में अतिरिक्त बिजली ग्रिड को देकर मासिक बिल कम कर पा रहे हैं।',
        'राज्य ऊर्जा विभाग छोटे शहरों में रखरखाव गुणवत्ता बनाए रखने के लिए 45,000 प्रमाणित सोलर तकनीशियनों को प्रशिक्षण दे रहे हैं।',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'राज्य क्रॉनिकल',
      publishedAt: '2026-12-08T05:00:00Z',
      readTime: '4 मिनट पढ़ें',
    },
    {
      id: 'nf-04',
      title: 'बेंगलुरु और साणंद में स्वदेशी सेमीकंडक्टर पैकेजिंग लाइनों का व्यावसायिक पायलट परीक्षण शुरू',
      category: 'Technology',
      summary:
        'घरेलू इलेक्ट्रॉनिक्स प्रयोगशालाओं ने इलेक्ट्रिक दोपहिया वाहनों, स्मार्ट मीटर और टेलीकॉम उपकरणों के लिए पावर चिप्स का परीक्षण किया।',
      content: [
        'बेंगलुरु: देश की दो नई ओएसएटी (OSAT) पायलट इकाइयों में स्वदेशी रूप से पैकेज किए गए पावर-मैनेजमेंट चिप्स का व्यावसायिक परीक्षण शुरू हो गया है।',
        'उद्योग और शैक्षणिक संस्थानों के सहयोग से विकसित ये मॉड्यूल स्मार्ट बिजली मीटर, ईवी मोटर कंट्रोलर और 5जी रेडियो इकाइयों की घरेलू मांग को पूरा करेंगे।',
        'सेमीकंडक्टर मिशन के समन्वयकों के अनुसार घरेलू पैकेजिंग से स्थानीय इलेक्ट्रॉनिक्स निर्माताओं का आपूर्ति समय लगभग पांच सप्ताह कम होगा।',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'टेक इंडिया डेली',
      publishedAt: '2026-12-08T03:45:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-05',
      title: 'आयुष्मान भारत ने वरिष्ठ नागरिकों के कैशलेस उपचार के लिए 1,400 और जिला अस्पताल जोड़े',
      category: 'Health',
      summary:
        '70 वर्ष और उससे अधिक आयु के नागरिकों की सुविधा के लिए एकीकृत स्वास्थ्य नेटवर्क का बड़ा विस्तार किया गया।',
      content: [
        'हैदराबाद: राष्ट्रीय स्वास्थ्य प्राधिकरण ने 70 वर्ष और उससे अधिक उम्र के वरिष्ठ नागरिकों को कैशलेस इलाज उपलब्ध कराने के लिए 1,400 से अधिक अतिरिक्त जिला और धर्मार्थ अस्पतालों को सूचीबद्ध किया है।',
        'पात्र बुजुर्गों को पारिवारिक आय की सीमा के बिना वय वंदना स्वास्थ्य कार्ड दिए जा रहे हैं, जिससे कार्डियोलॉजी, ऑर्थोपेडिक्स और मोतियाबिंद जैसे उपचारों के लिए सालाना 5 लाख रुपये तक का कवर मिलता है।',
        'अस्पताल सहायता डेस्क पर आधार बायोमेट्रिक ई-केवाईसी की त्वरित सुविधा शुरू की गई है।',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'हेल्थ डेस्क इंडिया',
      publishedAt: '2026-12-08T02:20:00Z',
      readTime: '4 मिनट पढ़ें',
    },
    {
      id: 'nf-06',
      title: 'राष्ट्रीय छात्रवृत्ति पोर्टल ने उच्च शिक्षा अनुदान के लिए दूसरी सत्यापन विंडो खोली',
      category: 'National',
      summary:
        'सेमेस्टर समाप्ति से पहले लंबित मेरिट-कम-मीन्स आवेदनों को निपटाने के लिए विश्वविद्यालयों और नोडल अधिकारियों को अतिरिक्त समय मिला।',
      content: [
        'नई दिल्ली: स्नातक, तकनीकी और स्नातकोत्तर पाठ्यक्रमों के विद्यार्थियों को बड़ी राहत देते हुए राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) ने संस्थागत सत्यापन की दूसरी विंडो खोल दी है।',
        'इससे उन आवेदकों को लाभ मिलेगा जिनकी बायोमेट्रिक या बैंक-सीडिंग प्रक्रिया शैक्षणिक कैलेंडर में बदलाव के कारण लंबित रह गई थी।',
        'उच्च शिक्षा नियामकों ने कॉलेज प्राचार्यों से आधार-मैप्ड बैंक खातों की जांच समय पर पूरी करने का आग्रह किया है।',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'शिक्षा मॉनिटर',
      publishedAt: '2026-12-07T18:10:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-07',
      title: 'मजबूत खरीफ फसल से खुदरा महंगाई नरम, आरबीआई ने नीतिगत दरें स्थिर रखीं',
      category: 'Business',
      summary:
        'केंद्रीय बैंक ने मजबूत घरेलू विनिर्माण मांग और सुरक्षित विदेशी मुद्रा भंडार का उल्लेख करते हुए स्थिर आर्थिक दृष्टिकोण जताया।',
      content: [
        'मुंबई: भारतीय रिजर्व बैंक की मौद्रिक नीति समिति ने बेंचमार्क रेपो दर को स्थिर रखने का निर्णय लिया है। बेहतर खरीफ आवक और जलाशयों के अच्छे स्तर से खाद्य महंगाई में नरमी का अनुमान जताया गया है।',
        'एमएसएमई और बुनियादी ढांचा क्षेत्र में ऋण वृद्धि निरंतर मजबूत बनी हुई है।',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'फाइनेंशियल वायर',
      publishedAt: '2026-12-07T14:40:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-08',
      title: 'भारत और आसियान देशों ने रीयल-टाइम सीमा पार यूपीआई भुगतान गलियारे को अंतिम रूप दिया',
      category: 'World',
      summary:
        'दक्षिण-पूर्व एशियाई खुदरा नेटवर्क में भारतीय यात्रियों और छोटे निर्यातकों को तुरंत क्यूआर-आधारित रुपये भुगतान की सुविधा मिलेगी।',
      content: [
        'सिंगापुर: भारत और भागीदार आसियान देशों के वित्तीय नियामकों ने यूनिफाइड पेमेंट्स इंटरफेस (UPI) के माध्यम से रीयल-टाइम क्यूआर व्यापारिक भुगतान बढ़ाने के समझौते पर हस्ताक्षर किए।',
        'भारतीय पर्यटक और छात्र अब पारदर्शी विनिमय दर के साथ सीधे अपने भारतीय बैंक खाते से विदेश में भुगतान कर सकेंगे।',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'विश्व समाचार डेस्क',
      publishedAt: '2026-12-07T11:25:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-09',
      title: 'भारतीय एथलेटिक्स महासंघ ने 18 क्षेत्रीय हाई-परफॉर्मेंस प्रशिक्षण केंद्रों की घोषणा की',
      category: 'Sports',
      summary:
        'खेलो इंडिया प्रतिभा खोज के तहत राज्य खेल विश्वविद्यालयों के साथ पोषण, बायोमैकेनिक्स और कोचिंग फेलोशिप पर साझेदारी।',
      content: [
        'पटियाला: आगामी महाद्वीपीय प्रतियोगिताओं से पहले महासंघ ने खेल विज्ञान और रिकवरी सुविधाओं से सुसज्जित 18 उन्नत क्षेत्रीय केंद्रों का अनावरण किया।',
        'चयनित जूनियर पदक विजेताओं को स्कूली शिक्षा के साथ मासिक प्रशिक्षण वजीफा भी दिया जाएगा।',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'खेल ब्यूरो',
      publishedAt: '2026-12-07T09:15:00Z',
      readTime: '2 मिनट पढ़ें',
    },
    {
      id: 'nf-10',
      title: 'मध्य प्रदेश और पंजाब में किसान ड्रोन सहकारी समितियों ने सटीक फसल छिड़काव का विस्तार किया',
      category: 'State',
      summary:
        'नमो ड्रोन दीदी के तहत प्रशिक्षित महिला स्वयं सहायता समूहों ने 35 प्रतिशत कम पानी के उपयोग के साथ तेज छिड़काव की रिपोर्ट दी।',
      content: [
        'भोपाल: मध्य प्रदेश और पंजाब में कृषि ड्रोन संचालित करने वाले ग्रामीण महिला स्वयं सहायता समूहों ने इस सीजन में 90,000 एकड़ से अधिक भूमि पर सटीक पोषक तत्व छिड़काव पूरा किया।',
        'रियायती उपकरण अनुदान और डीजीसीए प्रमाणित रिमोट पायलट प्रशिक्षण से ग्राम स्तर पर स्थायी रोजगार के अवसर बने हैं।',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'ग्रामीण पोस्ट',
      publishedAt: '2026-12-06T16:50:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-11',
      title: 'इसरो ने क्षेत्रीय समुद्री सुरक्षा के लिए अगली पीढ़ी का नेविगेशन सैटेलाइट पेलोड तैयार किया',
      category: 'Technology',
      summary:
        'उन्नत परमाणु घड़ियां और एल1 नागरिक आवृत्ति बैंड स्मार्टफोन जीपीएस सटीकता और मछुआरा अलर्ट को बेहतर बनाएंगे।',
      content: [
        'श्रीहरिकोटा: अंतरिक्ष केंद्र के इंजीनियरों ने स्वदेशी रूबिडियम परमाणु घड़ियों से लैस अगले नेविक (NavIC) उपग्रह का थर्मल-वैक्यूम परीक्षण पूरा कर लिया है।',
        'नया एल1 बैंड आम स्मार्टफोन और तटीय मछली पकड़ने वाले जहाजों के आपातकालीन अलर्ट के सीधे अनुकूल होगा।',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'विज्ञान एवं अंतरिक्ष',
      publishedAt: '2026-12-06T12:00:00Z',
      readTime: '4 मिनट पढ़ें',
    },
    {
      id: 'nf-12',
      title: 'टेली-मानस मानसिक स्वास्थ्य हेल्पलाइन ने 18 लाख टोल-फ्री परामर्श कॉल का आंकड़ा पार किया',
      category: 'Health',
      summary:
        '24x7 बहुभाषी सहायता केंद्रों ने कॉलेज परिसरों में पहुंच बढ़ाई और जिला अस्पतालों से रेफरल जोड़े।',
      content: [
        'बेंगलुरु: भारत की चौबीसों घंटे चलने वाली टोल-फ्री मानसिक स्वास्थ्य हेल्पलाइन टेली-मानस ने 20 क्षेत्रीय भाषाओं में 18 लाख से अधिक परामर्श सत्र पूरे किए हैं।',
        'निमहंस और राज्य मेडिकल कॉलेजों के समन्वय से यह नेटवर्क परीक्षा तनाव, कार्यस्थल चिंता और पारिवारिक समस्याओं में विशेषज्ञ सहायता देता है।',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'जन स्वास्थ्य वॉच',
      publishedAt: '2026-12-06T08:30:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-13',
      title: 'वैश्विक जलवायु वित्त वार्ता में ग्रिड स्टोरेज परियोजनाओं के लिए नए लक्ष्य निर्धारित',
      category: 'World',
      summary:
        'बहुपक्षीय विकास बैंकों ने दक्षिण एशिया में पंप-हाइड्रो और बैटरी पार्क के लिए रियायती ऋण देने की प्रतिबद्धता जताई।',
      content: [
        'जिनेवा: बहुपक्षीय जलवायु ऋणदाताओं ने तेजी से बढ़ते नवीकरणीय ऊर्जा बाजारों में ग्रिड-स्तरीय बैटरी स्टोरेज के लिए संयुक्त वित्तपोषण सुविधा की घोषणा की।',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'ग्लोबल वायर',
      publishedAt: '2026-12-05T19:00:00Z',
      readTime: '3 मिनट पढ़ें',
    },
    {
      id: 'nf-14',
      title: 'घरेलू क्रिकेट सत्र में कन्कशन और वर्कलोड टेलीमेट्री प्रोटोकॉल लागू',
      category: 'Sports',
      summary:
        'रणजी ट्रॉफी और महिला सीनियर इंटर-जोनल टीमों के लिए सभी प्रमुख मैदानों पर मानकीकृत मेडिकल रिव्यू बेंच तैनात।',
      content: [
        'अहमदाबाद: राज्य क्रिकेट संघों ने प्रमुख घरेलू टूर्नामेंटों में खिलाड़ियों की सुरक्षा और रिकवरी के लिए मानकीकृत मेडिकल निगरानी प्रणाली लागू की है।',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'खेल ब्यूरो',
      publishedAt: '2026-12-05T10:15:00Z',
      readTime: '2 मिनट पढ़ें',
    },
  ],
  gu: [
    {
      id: 'nf-01',
      title: 'સંસદે ગ્રામીણ પંચાયતો માટે ડિજિટલ પબ્લિક ઇન્ફ્રાસ્ટ્રક્ચર વિસ્તરણ બિલ પસાર કર્યું',
      category: 'National',
      summary:
        'નવા કાયદા હેઠળ આગામી નાણાકીય વર્ષમાં 1.2 લાખ ગ્રામ પંચાયતોમાં સીધી ફાઇબર કનેક્ટિવિટી અને નાગરિક સેવા કેન્દ્રો સ્થપાશે.',
      content: [
        'નવી દિલ્હી: સંસદના બંને ગૃહોએ સોમવારે ડિજિટલ પબ્લિક ઇન્ફ્રાસ્ટ્રક્ચર વિસ્તરણ બિલ પસાર કર્યું છે, જેનાથી 1.2 લાખ વધુ ગ્રામ પંચાયતોમાં હાઇ-સ્પીડ બ્રોડબેન્ડ અને સહાયિત નાગરિક સેવા ડેસ્ક શરૂ થશે.',
        'આ નિર્ણય હેઠળ રાજ્ય નોડલ એજન્સીઓ કોમન સર્વિસ સેન્ટર્સ સાથે સંકલન કરશે જેથી દૂરના ગામડાના રહેવાસીઓ તાલુકા મથકે ગયા વિના આધાર-આધારિત કલ્યાણ ચકાસણી, જમીન રેકોર્ડ અને ટેલિ-મેડિસિન પરામર્શ મેળવી શકે.',
        'ઇલેક્ટ્રોનિક્સ અને માહિતી ટેકનોલોજી મંત્રાલયના અધિકારીઓએ જણાવ્યું કે ઓપન-પ્રોટોકોલ API દ્વારા સ્થાનિક ભાષાના પોર્ટલ, શિષ્યવૃત્તિ વિતરણ અને પેન્શન લાઇફ-સર્ટિફિકેટ નવીકરણ સીધા ગામના ટર્મિનલ પર ઉપલબ્ધ થશે.',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'NEWS FILE બ્યુરો',
      publishedAt: '2026-12-08T07:30:00Z',
      readTime: '4 મિનિટ વાંચો',
    },
    {
      id: 'nf-02',
      title: 'મુંબઈ અને પૂણે ઉપનગરીય રેલ કોરિડોરમાં 40 નવા એસી મેટ્રો રેક ઉમેરાશે',
      category: 'Business',
      summary:
        'શહેરી પરિવહન સત્તામંડળે પીક-અવર્સમાં મુસાફરોની ભીડ ઘટાડવા સ્વદેશી બનાવટના ટ્રેનસેટ સામેલ કરવાની પુષ્ટિ કરી.',
      content: [
        'મુંબઈ: મુંબઈ મેટ્રોપોલિટન રિજન અને પૂણે કોરિડોરના મુસાફરોને મોટી રાહત મળશે કારણ કે પરિવહન સત્તામંડળે 40 સ્વદેશી એર-કન્ડિશન્ડ રેક તબક્કાવાર શરૂ કરવાની મંજૂરી આપી છે.',
        'નવા કોચમાં રીજનરેટિવ બ્રેકિંગ સિસ્ટમ છે જે 30 ટકા સુધીની ઊર્જા ફરી ગ્રીડમાં મોકલે છે.',
        'તમામ નવા સ્ટેશનો પર પ્રથમ દિવસથી જ નેશનલ કોમન મોબિલિટી કાર્ડ દ્વારા સિંગલ-કાર્ડ ટિકિટિંગ કાર્યરત રહેશે.',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'આર્થિક સંવાદ',
      publishedAt: '2026-12-08T06:15:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-03',
      title: 'પીએમ સૂર્ય ઘર રૂફટોપ સોલાર ઇન્સ્ટોલેશન 24 રાજ્યોમાં 18 લાખ ઘરોને પાર',
      category: 'State',
      summary:
        'લાભાર્થીઓના બેંક ખાતામાં સીધી સબસિડીથી ગુજરાત, મહારાષ્ટ્ર, ઉત્તર પ્રદેશ અને રાજસ્થાનમાં સોલાર ઊર્જાનો વેગ વધ્યો.',
      content: [
        'જયપુર: પીએમ સૂર્ય ઘર: મફત વીજળી યોજના હેઠળ દેશભરમાં 18 લાખથી વધુ ચકાસાયેલા ઘરોની છત પર સોલાર સિસ્ટમ લગાવવામાં આવી છે, જેમાં પશ્ચિમ અને ઉત્તર ભારતના રાજ્યો અગ્રેસર છે.',
        'વીજ વિતરણ કંપનીઓએ જણાવ્યું કે નેટ-મીટરિંગ મંજૂરીઓ હવે સરેરાશ 15 કાર્યકારી દિવસોમાં પૂર્ણ થાય છે.',
        'રાજ્ય ઊર્જા વિભાગો દ્વારા ટિઅર-2 અને ટિઅર-3 શહેરોમાં ગુણવત્તા જાળવવા 45,000 પ્રમાણિત સોલાર ટેકનિશિયનોને તાલીમ આપવામાં આવી રહી છે.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'રાજ્ય ક્રોનિકલ',
      publishedAt: '2026-12-08T05:00:00Z',
      readTime: '4 મિનિટ વાંચો',
    },
    {
      id: 'nf-04',
      title: 'બેંગલુરુ અને સાણંદમાં સ્વદેશી સેમિકન્ડક્ટર પેકેજિંગ લાઇનના વ્યાપારી પાયલટ રન શરૂ',
      category: 'Technology',
      summary:
        'ઘરેલુ ઇલેક્ટ્રોનિક્સ લેબમાં ઇલેક્ટ્રિક ટુ-વ્હીલર, સ્માર્ટ મીટર અને ટેલિકોમ બેઝ સ્ટેશન માટે પાવર-મેનેજમેન્ટ ચિપ્સનું પરીક્ષણ.',
      content: [
        'બેંગલુરુ: નવી શરૂ થયેલી બે OSAT પાયલટ લાઇન્સમાં સ્થાનિક સ્તરે પેકેજ કરાયેલી પાવર-મેનેજમેન્ટ ચિપ્સનું વ્યાપારી પરીક્ષણ શરૂ થયું છે.',
        'સેમિકન્ડક્ટર મિશનના સંયોજકોએ જણાવ્યું કે ઘરેલુ પરીક્ષણ અને પેકેજિંગથી સ્થાનિક ઇલેક્ટ્રોનિક્સ કંપનીઓનો સપ્લાય સમય લગભગ પાંચ અઠવાડિયા ઘટશે.',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'ટેક ઇન્ડિયા ડેઇલી',
      publishedAt: '2026-12-08T03:45:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-05',
      title: 'આયુષ્માન ભારતમાં વરિષ્ઠ નાગરિકોની કેશલેસ સારવાર માટે 1,400 વધુ જિલ્લા હોસ્પિટલો જોડાઈ',
      category: 'Health',
      summary:
        '70 વર્ષ અને તેથી વધુ વયના નાગરિકોને સહાય માટે એકીકૃત આરોગ્ય નેટવર્કમાં વધુ સેકન્ડરી અને ટર્શરી કેન્દ્રો સામેલ.',
      content: [
        'હૈદરાબાદ: નેશનલ હેલ્થ ઓથોરિટીએ 70 વર્ષ કે તેથી વધુ વયના વરિષ્ઠ નાગરિકોને કેશલેસ સારવાર આપવા માટે 1,400થી વધુ વધારાની જિલ્લા અને ચેરીટેબલ હોસ્પિટલોને જોડી છે.',
        'પાત્ર વડીલોને પરિવારની આવક મર્યાદા વિના વય વંદના હેલ્થ કાર્ડ આપવામાં આવી રહ્યા છે, જેનાથી વાર્ષિક રૂ. 5 લાખ સુધીની સારવાર મફત મળે છે.',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'હેલ્થ ડેસ્ક ઇન્ડિયા',
      publishedAt: '2026-12-08T02:20:00Z',
      readTime: '4 મિનિટ વાંચો',
    },
    {
      id: 'nf-06',
      title: 'નેશનલ સ્કોલરશિપ પોર્ટલ પર ઉચ્ચ શિક્ષણ ગ્રાન્ટ માટે બીજી વેરિફિકેશન વિન્ડો ખુલી',
      category: 'National',
      summary:
        'સેમેસ્ટર પૂર્ણ થતા પહેલાં બાકી રહેલી મેરિટ-કમ-મીન્સ અરજીઓ મંજૂર કરવા યુનિવર્સિટીઓને વધારાનો સમય અપાયો.',
      content: [
        'નવી દિલ્હી: સ્નાતક, ટેકનિકલ અને અનુસ્નાતક અભ્યાસ કરતા વિદ્યાર્થીઓ માટે નેશનલ સ્કોલરશિપ પોર્ટલ પર સંસ્થાકીય ચકાસણીની બીજી વિન્ડો ખોલવામાં આવી છે.',
        'આનાથી જે વિદ્યાર્થીઓની બાયોમેટ્રિક કે બેંક-સીડિંગ પ્રક્રિયા બાકી હતી તેમને વાર્ષિક DBT સહાય ગુમાવવી નહીં પડે.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'એજ્યુકેશન મોનિટર',
      publishedAt: '2026-12-07T18:10:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-07',
      title: 'મજબૂત ખરીફ પાકથી છૂટક મોંઘવારી હળવી, આરબીઆઈએ નીતિગત દરો સ્થિર રાખ્યા',
      category: 'Business',
      summary:
        'કેન્દ્રીય બેંકે મજબૂત ઘરેલુ ઉત્પાદન માંગ અને સંતોષકારક વિદેશી હૂંડિયામણ અનામતનો ઉલ્લેખ કર્યો.',
      content: [
        'મુંબઈ: ભારતીય રિઝર્વ બેંકની મોનેટરી પોલિસી કમિટીએ બેન્ચમાર્ક રેપો રેટ સ્થિર રાખવાનો નિર્ણય લીધો છે. સારા ખરીફ પાકને કારણે ખાદ્ય મોંઘવારીમાં ઘટાડાનો અંદાજ વ્યક્ત કરાયો છે.',
      ],
      image: '/src/assets/images/news_digital_economy_1796724572755.jpg',
      source: 'ફાઇનાન્સિયલ વાયર',
      publishedAt: '2026-12-07T14:40:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-08',
      title: 'ભારત અને આસિયાન દેશોએ રિયલ-ટાઇમ ક્રોસ-બોર્ડર UPI ચુકવણી કોરિડોરને અંતિમ સ્વરૂપ આપ્યું',
      category: 'World',
      summary:
        'દક્ષિણ-પૂર્વ એશિયાના રિટેલ નેટવર્કમાં પ્રવાસીઓ અને નાના નિકાસકારોને તરત જ QR-આધારિત રૂપિયામાં ચુકવણીની સુવિધા.',
      content: [
        'સિંગાપોર: ભારત અને ભાગીદાર આસિયાન દેશોના નાણાકીય નિયમનકારોએ UPI દ્વારા રિયલ-ટાઇમ QR મર્ચન્ટ પેમેન્ટ્સ વધારવાના પ્રોટોકોલ પર હસ્તાક્ષર કર્યા.',
      ],
      image: '/src/assets/images/hero_parliament_india_1796724572409.jpg',
      source: 'વર્લ્ડ અફેર્સ ડેસ્ક',
      publishedAt: '2026-12-07T11:25:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-09',
      title: 'ભારતીય એથ્લેટિક્સ ફેડરેશને 18 પ્રાદેશિક હાઇ-પર્ફોર્મન્સ ટ્રેનિંગ હબની જાહેરાત કરી',
      category: 'Sports',
      summary:
        'ખેલો ઇન્ડિયા પ્રતિભા શોધ હેઠળ રાજ્ય સ્પોર્ટ્સ યુનિવર્સિટીઓ સાથે પોષણ, બાયોમિકેનિક્સ અને કોચિંગ ફેલોશિપની ભાગીદારી.',
      content: [
        'પટિયાલા: આગામી આંતરરાષ્ટ્રીય સ્પર્ધાઓ પહેલાં ફેડરેશને સ્પોર્ટ્સ સાયન્સ અને રિકવરી સુવિધાઓથી સજ્જ 18 અદ્યતન પ્રાદેશિક કેન્દ્રોનું અનાવરણ કર્યું.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'સ્પોર્ટ્સ બ્યુરો',
      publishedAt: '2026-12-07T09:15:00Z',
      readTime: '2 મિનિટ વાંચો',
    },
    {
      id: 'nf-10',
      title: 'મધ્ય પ્રદેશ અને પંજાબમાં કિસાન ડ્રોન સહકારી મંડળીઓએ ચોક્કસ પાક છંટકાવનો વ્યાપ વધાર્યો',
      category: 'State',
      summary:
        'નમો ડ્રોન દીદી હેઠળ તાલીમ પામેલા મહિલા સ્વ-સહાય જૂથોએ 35 ટકા ઓછા પાણીના ઉપયોગ સાથે ઝડપી છંટકાવ નોંધાવ્યો.',
      content: [
        'ભોપાલ: મધ્ય પ્રદેશ અને પંજાબમાં કૃષિ ડ્રોન ચલાવતા ગ્રામીણ મહિલા સ્વ-સહાય જૂથોએ આ સિઝનમાં 90,000 એકરથી વધુ વિસ્તારમાં પોષક તત્વોનો છંટકાવ પૂર્ણ કર્યો.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'રૂરલ પોસ્ટ',
      publishedAt: '2026-12-06T16:50:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-11',
      title: 'ઇસરોએ પ્રાદેશિક દરિયાઈ સુરક્ષા માટે નેક્સ્ટ-જનરેશન નેવિગેશન સેટેલાઇટ પેલોડ તૈયાર કર્યો',
      category: 'Technology',
      summary:
        'અદ્યતન પરમાણુ ઘડિયાળો અને L1 નાગરિક ફ્રીક્વન્સી બેન્ડ સ્માર્ટફોન GPS ચોકસાઈ અને માછીમારી બોટ એલર્ટ્સ સુધારશે.',
      content: [
        'શ્રીહરિકોટા: સ્પેસપોર્ટના ઇજનેરોએ સ્વદેશી રૂબિડિયમ એટોમિક ક્લોક ધરાવતા આગામી NavIC નેવિગેશન સેટેલાઇટનું પરીક્ષણ પૂર્ણ કર્યું છે.',
      ],
      image: '/src/assets/images/news_tech_semiconductor_1796724574744.jpg',
      source: 'સાયન્સ એન્ડ સ્પેસ',
      publishedAt: '2026-12-06T12:00:00Z',
      readTime: '4 મિનિટ વાંચો',
    },
    {
      id: 'nf-12',
      title: 'ટેલિ-માનસ માનસિક સ્વાસ્થ્ય હેલ્પલાઇને 18 લાખ ટોલ-ફ્રી કાઉન્સેલિંગ કોલ્સ પાર કર્યા',
      category: 'Health',
      summary:
        '24x7 બહુભાષી સહાય કેન્દ્રોએ કેમ્પસ સુધી પહોંચ વધારી અને જિલ્લા હોસ્પિટલના મનોચિકિત્સક રેફરલ્સ જોડ્યા.',
      content: [
        'બેંગલુરુ: ભારતની ચોવીસ કલાકની ટોલ-ફ્રી માનસિક આરોગ્ય હેલ્પલાઇન ટેલિ-માનસે 20 પ્રાદેશિક ભાષાઓમાં 18 લાખથી વધુ કાઉન્સેલિંગ સત્રો પૂર્ણ કર્યા છે.',
      ],
      image: '/src/assets/images/news_health_clinic_1796724575969.jpg',
      source: 'પબ્લિક હેલ્થ વોચ',
      publishedAt: '2026-12-06T08:30:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-13',
      title: 'વૈશ્વિક ક્લાઇમેટ ફાઇનાન્સ વાટાઘાટોમાં ગ્રીડ સ્ટોરેજ પ્રોજેક્ટ્સ માટે નવા લક્ષ્યો નિર્ધારિત',
      category: 'World',
      summary:
        'બહુપક્ષીય વિકાસ બેંકોએ દક્ષિણ એશિયામાં પમ્પ્ડ હાઇડ્રો અને બેટરી પાર્ક માટે રાહત દરે ધિરાણની ખાતરી આપી.',
      content: [
        'જિનીવા: બહુપક્ષીય ક્લાઇમેટ ધિરાણકર્તાઓએ ઝડપથી વિકસતા રિન્યુએબલ બજારોમાં ગ્રીડ-સ્કેલ બેટરી સ્ટોરેજ માટે સંયુક્ત ધિરાણ સુવિધાની જાહેરાત કરી.',
      ],
      image: '/src/assets/images/news_agriculture_solar_1796724575259.jpg',
      source: 'ગ્લોબલ વાયર',
      publishedAt: '2026-12-05T19:00:00Z',
      readTime: '3 મિનિટ વાંચો',
    },
    {
      id: 'nf-14',
      title: 'ઘરેલુ ક્રિકેટ સિઝનમાં કન્કશન અને વર્કલોડ ટેલિમેટ્રી પ્રોટોકોલ લાગુ',
      category: 'Sports',
      summary:
        'રણજી ટ્રોફી અને મહિલા સિનિયર ઇન્ટર-ઝોનલ ટીમો માટે તમામ મુખ્ય મેદાનો પર માનકીકૃત મેડિકલ રિવ્યુ બેન્ચ તૈનાત.',
      content: [
        'અમદાવાદ: રાજ્ય ક્રિકેટ એસોસિએશનોએ મુખ્ય ઘરેલુ ટુર્નામેન્ટમાં ખેલાડીઓની સુરક્ષા અને રિકવરી માટે માનકીકૃત મેડિકલ મોનિટરિંગ સિસ્ટમ લાગુ કરી છે.',
      ],
      image: '/src/assets/images/news_education_campus_1796724575952.jpg',
      source: 'સ્પોર્ટ્સ બ્યુરો',
      publishedAt: '2026-12-05T10:15:00Z',
      readTime: '2 મિનિટ વાંચો',
    },
  ],
};

// ============================================================================
// GOVERNMENT SCHEMES DATA BY LANGUAGE
// ============================================================================
export const SCHEMES_BY_LANG: Record<Language, GovScheme[]> = {
  en: [
    {
      id: 'pm-kisan',
      name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
      ministry: 'Ministry of Agriculture & Farmers Welfare',
      category: 'Agriculture',
      state: 'All India',
      description:
        'Provides direct income support to landholding farmer families across India to supplement financial needs for procuring inputs and ensuring timely crop health.',
      eligibility: [
        'All landholding farmer families with cultivable land in their name',
        'Aadhaar-linked active bank account with e-KYC completed',
        'Excludes institutional landholders and income-tax payers',
      ],
      benefits: 'Rs. 6,000 per year transferred directly in 3 equal instalments of Rs. 2,000 every 4 months.',
      status: 'Active',
      officialUrl: 'https://pmkisan.gov.in/',
      howToApply: [
        'Visit pmkisan.gov.in and select "New Farmer Registration" under Farmers Corner.',
        'Enter your Aadhaar number, mobile number, and select your state.',
        'Verify OTP and submit land record (Khata/Khasra) and bank IFSC details.',
        'Complete e-KYC online via Aadhaar OTP or at your nearest Common Service Centre (CSC).',
      ],
    },
    {
      id: 'ayushman-bharat',
      name: 'Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
      ministry: 'Ministry of Health & Family Welfare',
      category: 'Health',
      state: 'All India',
      description:
        'World’s largest publicly funded health assurance scheme offering cashless secondary and tertiary hospitalisation across empanelled public and private hospitals.',
      eligibility: [
        'Families identified under SECC 2011 rural & urban deprivation criteria',
        'All senior citizens aged 70 years and above (irrespective of income)',
        'Valid Aadhaar card or ration card for identity verification',
      ],
      benefits: 'Cashless health cover of up to Rs. 5 lakh per family per year covering 1,900+ medical procedures.',
      status: 'Active',
      officialUrl: 'https://beneficiary.nha.gov.in/',
      howToApply: [
        'Go to beneficiary.nha.gov.in or open the Ayushman App.',
        'Verify your mobile number via OTP and search eligibility by Aadhaar, Ration Card, or name.',
        'Complete Aadhaar e-KYC and upload a live photograph to generate your Ayushman Card.',
        'Present the downloaded card at any empanelled hospital Ayushman Mitra desk for cashless care.',
      ],
    },
    {
      id: 'pm-awas-yojana',
      name: 'Pradhan Mantri Awas Yojana (PMAY — Urban & Gramin)',
      ministry: 'Ministry of Housing & Urban Affairs / Rural Development',
      category: 'Housing',
      state: 'All India',
      description:
        'Flagship housing mission supporting Economically Weaker Sections (EWS), Low Income Groups (LIG), and rural houseless families to build or purchase pucca homes.',
      eligibility: [
        'Applicant or family must not own a pucca house anywhere in India',
        'EWS annual household income up to Rs. 3 lakh (LIG up to Rs. 6 lakh)',
        'Priority to women co-owners, SC/ST households, and persons with disabilities',
      ],
      benefits: 'Central construction assistance up to Rs. 1.20–1.50 lakh (Gramin) or interest subsidy / financial aid under PMAY-U 2.0.',
      status: 'Active',
      officialUrl: 'https://pmaymis.gov.in/',
      howToApply: [
        'Visit pmaymis.gov.in (Urban) or contact your Gram Panchayat (Gramin).',
        'Click "Apply for PMAY-U 2.0" and validate Aadhaar and annual income details.',
        'Upload bank account passbook, land/allotment documents, and family member IDs.',
        'Track verification and geotagged construction stage updates on the portal.',
      ],
    },
    {
      id: 'pm-ujjwala',
      name: 'Pradhan Mantri Ujjwala Yojana (PMUY 2.0)',
      ministry: 'Ministry of Petroleum & Natural Gas',
      category: 'Women & Child',
      state: 'All India',
      description:
        'Provides deposit-free clean LPG cooking gas connections to adult women from economically disadvantaged households to safeguard health and reduce indoor smoke.',
      eligibility: [
        'Adult woman (18+ years) belonging to an eligible BPL, SC/ST, PMAY, or Antyodaya household',
        'No existing LPG connection in the same household',
        'Migrant families can apply with self-declaration as address proof under Ujjwala 2.0',
      ],
      benefits: 'Deposit-free LPG cylinder, pressure regulator, suraksha hose, and first refill/stove support plus targeted refill subsidy.',
      status: 'Active',
      officialUrl: 'https://www.pmuy.gov.in/',
      howToApply: [
        'Visit pmuy.gov.in and choose "Apply for New Ujjwala 2.0 Connection".',
        'Select your preferred distributor (Indane, Bharatgas, or HP Gas).',
        'Complete e-KYC, upload Aadhaar and ration card / family self-declaration.',
        'Collect the connection kit after distributor verification.',
      ],
    },
    {
      id: 'sukanya-samriddhi',
      name: 'Sukanya Samriddhi Yojana (SSY)',
      ministry: 'Ministry of Finance',
      category: 'Women & Child',
      state: 'All India',
      description:
        'Government-backed small savings scheme designed to build a dedicated education and marriage corpus for the girl child with sovereign-guaranteed returns.',
      eligibility: [
        'Parents or legal guardians of a girl child below 10 years of age',
        'Maximum two accounts per family (exceptions for twin/triplet girls)',
        'Indian resident status required at account opening',
      ],
      benefits: 'High fixed interest rate (tax-free under EEE status) with minimum deposit of Rs. 250 per year up to Rs. 1.5 lakh.',
      status: 'Active',
      officialUrl: 'https://www.nsiindia.gov.in/',
      howToApply: [
        'Visit your nearest India Post Office or authorised public/private sector bank branch.',
        'Submit the SSY account opening form along with the girl child’s birth certificate.',
        'Provide parent/guardian Aadhaar, PAN, and passport-size photographs.',
        'Deposit an initial amount between Rs. 250 and Rs. 1.5 lakh to activate the passbook.',
      ],
    },
    {
      id: 'pm-mudra',
      name: 'Pradhan Mantri Mudra Yojana (PMMY)',
      ministry: 'Ministry of Finance',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'Offers collateral-free institutional micro-credit to non-corporate, non-farm small and micro enterprises across trading, manufacturing, and services.',
      eligibility: [
        'Any Indian citizen with a viable non-farm micro-business or self-employment plan',
        'No history of loan default with any bank or financial institution',
        'Covers shopkeepers, artisans, food processors, and service providers',
      ],
      benefits: 'Collateral-free loans across Shishu (up to Rs. 50,000), Kishore (up to Rs. 5 lakh), Tarun (up to Rs. 10 lakh), and Tarun Plus (up to Rs. 20 lakh).',
      status: 'Active',
      officialUrl: 'https://www.mudra.org.in/',
      howToApply: [
        'Prepare a brief 1-page business plan and cost estimate.',
        'Apply online via the JanSamarth portal (jansamarth.in) or udyamimitra.in, or visit a commercial bank/NBFC.',
        'Submit Aadhaar, PAN, business address proof, and Udyam registration (if available).',
        'Once sanctioned, receive the Mudra Rupay card or direct working capital disbursement.',
      ],
    },
    {
      id: 'atal-pension',
      name: 'Atal Pension Yojana (APY)',
      ministry: 'Ministry of Finance (PFRDA)',
      category: 'Pension',
      state: 'All India',
      description:
        'Guaranteed minimum monthly pension scheme aimed at unorganised-sector workers to ensure financial dignity after retirement.',
      eligibility: [
        'Indian citizens aged between 18 and 40 years',
        'Must hold an active savings bank or post office account',
        'Non-income-taxpayers are eligible to enrol',
      ],
      benefits: 'Guaranteed monthly pension of Rs. 1,000 to Rs. 5,000 from age 60, plus spouse pension and nominee corpus return.',
      status: 'Active',
      officialUrl: 'https://www.npscra.nsdl.co.in/scheme-details.php',
      howToApply: [
        'Visit your savings bank branch or log in to net-banking/mobile banking under Social Security Schemes.',
        'Select your desired monthly pension tier (Rs. 1,000 to Rs. 5,000).',
        'Link Aadhaar and nominate a beneficiary for auto-debit monthly/quarterly contributions.',
        'Receive your PRAN (Permanent Retirement Account Number) confirmation SMS.',
      ],
    },
    {
      id: 'pm-vishwakarma',
      name: 'PM Vishwakarma Yojana',
      ministry: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
      category: 'Employment',
      state: 'All India',
      description:
        'End-to-end recognition, modern toolkit support, skill training, and low-interest credit for traditional artisans and craftspeople across 18 trades.',
      eligibility: [
        'Self-employed artisans aged 18+ working in 18 notified trades (carpenters, tailors, goldsmiths, potters, barbers, masons, etc.)',
        'One beneficiary per family; not employed in regular government service',
        'Must not have availed similar PMEGP/Mudra loans in the past 5 years for initial credit tranche',
      ],
      benefits: 'Rs. 15,000 toolkit e-voucher, Rs. 500/day skill training stipend, and collateral-free loans up to Rs. 3 lakh at 5% interest.',
      status: 'Active',
      officialUrl: 'https://pmvishwakarma.gov.in/',
      howToApply: [
        'Visit your nearest Common Service Centre (CSC) with Aadhaar, bank passbook, and ration card.',
        'Complete biometric Aadhaar verification and register your artisan trade on pmvishwakarma.gov.in.',
        'Wait for three-stage verification by Gram Panchayat/ULB, District Committee, and Screening Committee.',
        'Download your PM Vishwakarma Certificate and schedule basic skill training.',
      ],
    },
    {
      id: 'beti-bachao-beti-padhao',
      name: 'Beti Bachao Beti Padhao (BBBP)',
      ministry: 'Ministry of Women & Child Development',
      category: 'Women & Child',
      state: 'All India',
      description:
        'National campaign and district-level action programme focused on improving child sex ratio, ensuring girl child survival, and supporting secondary school retention.',
      eligibility: [
        'Implemented across all districts via District Collector / Women & Child Development offices',
        'Supports girls’ enrolment, menstrual hygiene awareness, and STEM career counselling',
        'Links eligible families to Sukanya Samriddhi and state girl-welfare incentives',
      ],
      benefits: 'District-level girl education drives, STEM scholarships, safety awareness, and institutional support for school retention.',
      status: 'Active',
      officialUrl: 'https://wcd.gov.in/',
      howToApply: [
        'Note: BBBP is a community and institutional convergence programme rather than a direct cash-transfer portal.',
        'Contact your District Mission Shakti / District Social Welfare Officer or school principal for local girl-child initiatives.',
        'For direct savings benefits, enrol concurrently in Sukanya Samriddhi Yojana at a bank or post office.',
      ],
    },
    {
      id: 'nsp-scholarships',
      name: 'National Scholarship Portal (NSP) Schemes',
      ministry: 'Ministry of Electronics & IT / Ministry of Education',
      category: 'Education',
      state: 'All India',
      description:
        'Single-window digital platform consolidating Pre-Matric, Post-Matric, Merit-cum-Means, and Central Sector Scholarships for school and college students.',
      eligibility: [
        'Indian students enrolled in recognised schools, polytechnics, or universities',
        'Income and minimum marks criteria vary by specific Central or State scheme',
        'Requires One-Time Registration (OTR) and Aadhaar face-authentication',
      ],
      benefits: 'Annual tuition reimbursement and maintenance stipends ranging from Rs. 3,000 to Rs. 50,000+ via Direct Benefit Transfer.',
      status: 'Active',
      officialUrl: 'https://scholarships.gov.in/',
      howToApply: [
        'Visit scholarships.gov.in and generate your 14-digit OTR (One-Time Registration) using Aadhaar.',
        'Log in with your OTR ID and fill out the academic, family income, and institute details.',
        'Upload scanned bonafide certificate, previous marksheets, and income proof.',
        'Submit and request your school/college Nodal Officer to verify the form online before the deadline.',
      ],
    },
    {
      id: 'pm-surya-ghar',
      name: 'PM Surya Ghar: Muft Bijli Yojana',
      ministry: 'Ministry of New & Renewable Energy',
      category: 'Housing',
      state: 'All India',
      description:
        'Subsidised residential rooftop solar scheme enabling Indian households to generate clean electricity, receive up to 300 free units monthly, and sell surplus power.',
      eligibility: [
        'Indian resident homeowner with a suitable roof and active domestic electricity connection',
        'Must not have previously availed central rooftop solar subsidy on the same meter',
        'Valid residential electricity consumer number and bank account',
      ],
      benefits: 'Central capital subsidy of Rs. 30,000 (1 kW), Rs. 60,000 (2 kW), and Rs. 78,000 (3 kW+) credited straight to bank account.',
      status: 'Active',
      officialUrl: 'https://pmsuryaghar.gov.in/',
      howToApply: [
        'Register on pmsuryaghar.gov.in using your State, Electricity Distribution Company (DISCOM), and Consumer Number.',
        'Apply for rooftop feasibility approval and choose a registered empanelled vendor.',
        'Complete installation and submit plant details for DISCOM net-meter inspection.',
        'Once commissioned, submit cancelled cheque/bank details on the portal to receive the subsidy within 30 days.',
      ],
    },
    {
      id: 'stand-up-india',
      name: 'Stand-Up India Scheme',
      ministry: 'Ministry of Finance',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'Facilitates bank loans between Rs. 10 lakh and Rs. 1 crore to at least one SC/ST borrower and one woman entrepreneur per bank branch for greenfield enterprises.',
      eligibility: [
        'SC/ST and/or Women entrepreneurs aged 18 years or above',
        'Strictly for greenfield (first-time) enterprises in manufacturing, services, agri-allied, or trading',
        'Non-individual enterprises must have at least 51% shareholding by SC/ST or woman entrepreneur',
      ],
      benefits: 'Composite term & working capital loans from Rs. 10 lakh to Rs. 1 crore with repayment up to 7 years and Credit Guarantee coverage.',
      status: 'Active',
      officialUrl: 'https://www.standupmitra.in/',
      howToApply: [
        'Register on standupmitra.in or jansamarth.in and select "Apply for Stand-Up India Loan".',
        'Use the built-in handholding agencies for DPR (Detailed Project Report) preparation if needed.',
        'Submit identity proof, category/gender proof, and project financials to your nearest Scheduled Commercial Bank branch.',
      ],
    },
    {
      id: 'pmkvy-4',
      name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)',
      ministry: 'Ministry of Skill Development & Entrepreneurship',
      category: 'Employment',
      state: 'All India',
      description:
        'Industry-aligned short-term skilling, AI/digital readiness, and Recognition of Prior Learning (RPL) certification for Indian youth seeking job placement.',
      eligibility: [
        'Indian youth aged 15 to 45 years (school/college dropouts or unemployed youth)',
        'Valid Aadhaar and bank account for assessment and certification tracking',
        'Courses offered free of cost at accredited Skill India Centres',
      ],
      benefits: 'Free NSQF-aligned technical certification, on-the-job training exposure, and placement assistance via Skill India Digital Hub.',
      status: 'Active',
      officialUrl: 'https://www.skillindiadigital.gov.in/',
      howToApply: [
        'Create a profile on skillindiadigital.gov.in using Aadhaar mobile OTP.',
        'Browse nearby PMKVY 4.0 training centres by state, district, and job role.',
        'Enrol in your chosen course batch and complete biometric attendance and final assessment.',
      ],
    },
    {
      id: 'maharashtra-ladki-bahin',
      name: 'Mukhyamantri Majhi Ladki Bahin Yojana',
      ministry: 'Women & Child Development Department, Maharashtra',
      category: 'Women & Child',
      state: 'Maharashtra',
      description:
        'State-sponsored financial empowerment allowance providing monthly direct bank support to eligible married, widowed, divorced, and destitute women in Maharashtra.',
      eligibility: [
        'Permanent resident women of Maharashtra aged 21 to 65 years',
        'Annual family income below Rs. 2.50 lakh',
        'Aadhaar-seeded individual bank account',
      ],
      benefits: 'Monthly financial assistance of Rs. 1,500 transferred directly via DBT for health, nutrition, and family autonomy.',
      status: 'Active',
      officialUrl: 'https://ladakibahin.maharashtra.gov.in/',
      howToApply: [
        'Visit ladakibahin.maharashtra.gov.in or apply through the Nari Shakti Doot app / local Anganwadi centre.',
        'Complete Aadhaar e-KYC and upload domicile/ration card and income verification.',
        'Check approval status online before monthly DBT release.',
      ],
    },
  ],
  hi: [
    {
      id: 'pm-kisan',
      name: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
      ministry: 'कृषि एवं किसान कल्याण मंत्रालय',
      category: 'Agriculture',
      state: 'All India',
      description:
        'देश भर के भूमिधारक किसान परिवारों को खेती की जरूरतों और फसल की देखभाल के लिए प्रत्यक्ष आय सहायता प्रदान करती है।',
      eligibility: [
        'अपने नाम पर कृषि योग्य भूमि रखने वाले सभी भूमिधारक किसान परिवार',
        'ई-केवाईसी पूर्ण सक्रिय आधार-लिंक्ड बैंक खाता',
        'संस्थागत भूमिधारक और आयकर दाता इस योजना के पात्र नहीं हैं',
      ],
      benefits: 'हर 4 महीने में 2,000 रुपये की 3 समान किस्तों में प्रति वर्ष 6,000 रुपये सीधे बैंक खाते में।',
      status: 'Active',
      officialUrl: 'https://pmkisan.gov.in/',
      howToApply: [
        'pmkisan.gov.in पर जाएं और "Farmers Corner" के अंतर्गत "New Farmer Registration" चुनें।',
        'अपना आधार नंबर, मोबाइल नंबर दर्ज करें और अपना राज्य चुनें।',
        'ओटीपी सत्यापित करें और भूमि रिकॉर्ड (खाता/खसरा) तथा बैंक IFSC विवरण सबमिट करें।',
        'आधार ओटीपी या नजदीकी कॉमन सर्विस सेंटर (CSC) पर जाकर ई-केवाईसी पूरा करें।',
      ],
    },
    {
      id: 'ayushman-bharat',
      name: 'आयुष्मान भारत — प्रधानमंत्री जन आरोग्य योजना (PM-JAY)',
      ministry: 'स्वास्थ्य एवं परिवार कल्याण मंत्रालय',
      category: 'Health',
      state: 'All India',
      description:
        'सूचीबद्ध सरकारी और निजी अस्पतालों में कैशलेस द्वितीयक एवं तृतीयक उपचार प्रदान करने वाली विश्व की सबसे बड़ी स्वास्थ्य सुरक्षा योजना।',
      eligibility: [
        'SECC 2011 ग्रामीण और शहरी मानदंडों के अंतर्गत चिन्हित परिवार',
        '70 वर्ष और उससे अधिक आयु के सभी वरिष्ठ नागरिक (आय सीमा के बिना)',
        'पहचान सत्यापन के लिए वैध आधार कार्ड या राशन कार्ड',
      ],
      benefits: '1,900 से अधिक चिकित्सा प्रक्रियाओं के लिए प्रति परिवार प्रति वर्ष 5 लाख रुपये तक का कैशलेस स्वास्थ्य कवर।',
      status: 'Active',
      officialUrl: 'https://beneficiary.nha.gov.in/',
      howToApply: [
        'beneficiary.nha.gov.in पर जाएं या आयुष्मान ऐप खोलें।',
        'ओटीपी से मोबाइल नंबर सत्यापित करें और आधार या राशन कार्ड से पात्रता जांचें।',
        'आधार ई-केवाईसी पूरा करें और अपना आयुष्मान कार्ड डाउनलोड करें।',
        'कैशलेस इलाज के लिए किसी भी सूचीबद्ध अस्पताल के आयुष्मान मित्र डेस्क पर कार्ड दिखाएं।',
      ],
    },
    {
      id: 'pm-awas-yojana',
      name: 'प्रधानमंत्री आवास योजना (PMAY — शहरी एवं ग्रामीण)',
      ministry: 'आवासन एवं शहरी कार्य / ग्रामीण विकास मंत्रालय',
      category: 'Housing',
      state: 'All India',
      description:
        'आर्थिक रूप से कमजोर वर्ग (EWS), निम्न आय वर्ग (LIG) और ग्रामीण बेघर परिवारों को पक्का मकान बनाने या खरीदने के लिए सहायता।',
      eligibility: [
        'आवेदक या परिवार के पास भारत में कहीं भी अपना पक्का मकान नहीं होना चाहिए',
        'EWS वार्षिक पारिवारिक आय 3 लाख रुपये तक (LIG 6 लाख रुपये तक)',
        'महिला सह-स्वामी, SC/ST और दिव्यांगजनों को प्राथमिकता',
      ],
      benefits: 'ग्रामीण क्षेत्रों में 1.20–1.50 लाख रुपये तक निर्माण सहायता या PMAY-U 2.0 के अंतर्गत ब्याज सब्सिडी।',
      status: 'Active',
      officialUrl: 'https://pmaymis.gov.in/',
      howToApply: [
        'शहरी क्षेत्र के लिए pmaymis.gov.in पर जाएं या ग्रामीण क्षेत्र के लिए ग्राम पंचायत से संपर्क करें।',
        '"Apply for PMAY-U 2.0" चुनें और आधार तथा आय विवरण सत्यापित करें।',
        'बैंक पासबुक, भूमि/आवंटन दस्तावेज और परिवार के पहचान पत्र अपलोड करें।',
        'पोर्टल पर आवेदन सत्यापन और निर्माण चरण की स्थिति ट्रैक करें।',
      ],
    },
    {
      id: 'pm-ujjwala',
      name: 'प्रधानमंत्री उज्ज्वला योजना (PMUY 2.0)',
      ministry: 'पेट्रोलियम और प्राकृतिक गैस मंत्रालय',
      category: 'Women & Child',
      state: 'All India',
      description:
        'आर्थिक रूप से कमजोर परिवारों की वयस्क महिलाओं को धुआं-रहित स्वच्छ खाना पकाने के लिए बिना जमा राशि के एलपीजी कनेक्शन।',
      eligibility: [
        'BPL, SC/ST, PMAY या अंत्योदय परिवार से संबंधित वयस्क महिला (18+ वर्ष)',
        'एक ही परिवार में पहले से कोई एलपीजी कनेक्शन नहीं होना चाहिए',
        'प्रवासी परिवार उज्ज्वला 2.0 के तहत स्व-घोषणा से आवेदन कर सकते हैं',
      ],
      benefits: 'निःशुल्क एलपीजी सिलेंडर, रेगुलेटर, सुरक्षा पाइप, पहला रिफिल/चूल्हा सहायता और लक्षित रिफिल सब्सिडी।',
      status: 'Active',
      officialUrl: 'https://www.pmuy.gov.in/',
      howToApply: [
        'pmuy.gov.in पर जाएं और "Apply for New Ujjwala 2.0 Connection" चुनें।',
        'अपनी पसंद का वितरक (इंडेन, भारतगैस या एचपी गैस) चुनें।',
        'ई-केवाईसी पूरा करें तथा आधार, राशन कार्ड या स्व-घोषणा अपलोड करें।',
        'सत्यापन के बाद वितरक से कनेक्शन किट प्राप्त करें।',
      ],
    },
    {
      id: 'sukanya-samriddhi',
      name: 'सुकन्या समृद्धि योजना (SSY)',
      ministry: 'वित्त मंत्रालय',
      category: 'Women & Child',
      state: 'All India',
      description:
        'बालिका की उच्च शिक्षा और विवाह के लिए सरकारी गारंटी के साथ सुरक्षित बचत कोष बनाने की लघु बचत योजना।',
      eligibility: [
        '10 वर्ष से कम आयु की बालिका के माता-पिता या कानूनी अभिभावक',
        'प्रति परिवार अधिकतम दो खाते (जुड़वां/तीन बेटियों के लिए विशेष छूट)',
        'खाता खोलते समय भारतीय निवासी होना आवश्यक',
      ],
      benefits: 'उच्च निश्चित ब्याज दर (EEE श्रेणी में पूर्णतः कर-मुक्त), न्यूनतम 250 रुपये से 1.5 लाख रुपये वार्षिक जमा।',
      status: 'Active',
      officialUrl: 'https://www.nsiindia.gov.in/',
      howToApply: [
        'अपने नजदीकी डाकघर या अधिकृत सरकारी/निजी बैंक शाखा में जाएं।',
        'बालिका के जन्म प्रमाणपत्र के साथ SSY खाता खोलने का फॉर्म जमा करें।',
        'माता-पिता/अभिभावक का आधार, पैन और पासपोर्ट फोटो संलग्न करें।',
        'पासबुक सक्रिय करने के लिए 250 रुपये से 1.5 लाख रुपये के बीच प्रारंभिक राशि जमा करें।',
      ],
    },
    {
      id: 'pm-mudra',
      name: 'प्रधानमंत्री मुद्रा योजना (PMMY)',
      ministry: 'वित्त मंत्रालय',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'व्यापार, विनिर्माण और सेवा क्षेत्र के गैर-कॉर्पोरेट सूक्ष्म और लघु उद्यमों को बिना गारंटी संस्थागत ऋण।',
      eligibility: [
        'व्यवहार्य गैर-कृषि लघु व्यवसाय योजना वाला कोई भी भारतीय नागरिक',
        'किसी भी बैंक या वित्तीय संस्थान में ऋण डिफॉल्ट का इतिहास न हो',
        'दुकानदार, कारीगर, खाद्य प्रसंस्करणकर्ता और सेवा प्रदाता शामिल',
      ],
      benefits: 'शिशु (50,000 रुपये तक), किशोर (5 लाख रुपये तक), तरुण (10 लाख रुपये तक) और तरुण प्लस (20 लाख रुपये तक) बिना गारंटी ऋण।',
      status: 'Active',
      officialUrl: 'https://www.mudra.org.in/',
      howToApply: [
        'अपनी व्यवसाय योजना और लागत का संक्षिप्त विवरण तैयार करें।',
        'जनसमर्थ पोर्टल (jansamarth.in) या udyamimitra.in से ऑनलाइन आवेदन करें या नजदीकी बैंक जाएं।',
        'आधार, पैन, व्यवसाय पते का प्रमाण और उद्यम पंजीकरण (यदि हो) जमा करें।',
        'स्वीकृति के बाद मुद्रा रूपे कार्ड या कार्यशील पूंजी प्राप्त करें।',
      ],
    },
    {
      id: 'atal-pension',
      name: 'अटल पेंशन योजना (APY)',
      ministry: 'वित्त मंत्रालय (PFRDA)',
      category: 'Pension',
      state: 'All India',
      description:
        'असंगठित क्षेत्र के श्रमिकों को सेवानिवृत्ति के बाद आर्थिक सुरक्षा देने के लिए गारंटीकृत मासिक पेंशन योजना।',
      eligibility: [
        '18 से 40 वर्ष की आयु के भारतीय नागरिक',
        'सक्रिय बचत बैंक या डाकघर खाता होना अनिवार्य',
        'गैर-आयकरदाता नागरिक नामांकन के पात्र हैं',
      ],
      benefits: '60 वर्ष की आयु के बाद 1,000 से 5,000 रुपये प्रति माह गारंटीकृत पेंशन तथा जीवनसाथी व नॉमिनी सुरक्षा।',
      status: 'Active',
      officialUrl: 'https://www.npscra.nsdl.co.in/scheme-details.php',
      howToApply: [
        'अपनी बैंक शाखा में जाएं या नेट-बैंकिंग/मोबाइल बैंकिंग में सोशल सिक्योरिटी स्कीम्स खोलें।',
        'अपनी पसंदीदा मासिक पेंशन श्रेणी (1,000 से 5,000 रुपये) चुनें।',
        'ऑटो-डेबिट योगदान के लिए आधार लिंक करें और नॉमिनी दर्ज करें।',
        'एसएमएस द्वारा अपना PRAN नंबर प्राप्त करें।',
      ],
    },
    {
      id: 'pm-vishwakarma',
      name: 'पीएम विश्वकर्मा योजना',
      ministry: 'सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय (MSME)',
      category: 'Employment',
      state: 'All India',
      description:
        '18 पारंपरिक व्यवसायों से जुड़े कारीगरों और शिल्पकारों को पहचान, आधुनिक टूलकिट, कौशल प्रशिक्षण और सस्ता ऋण।',
      eligibility: [
        '18 अधिसूचित पारंपरिक ट्रेडों (बढ़ई, दर्जी, सुनार, कुम्हार, नाई, राजमिस्त्री आदि) में कार्यरत 18+ वर्ष के कारीगर',
        'प्रति परिवार एक लाभार्थी; नियमित सरकारी सेवा में कार्यरत न हो',
        'पिछले 5 वर्षों में PMEGP/मुद्रा का समान ऋण न लिया हो',
      ],
      benefits: '15,000 रुपये टूलकिट ई-वाउचर, 500 रुपये प्रतिदिन प्रशिक्षण भत्ता और 5% ब्याज पर 3 लाख रुपये तक बिना गारंटी ऋण।',
      status: 'Active',
      officialUrl: 'https://pmvishwakarma.gov.in/',
      howToApply: [
        'आधार, बैंक पासबुक और राशन कार्ड के साथ नजदीकी कॉमन सर्विस सेंटर (CSC) जाएं।',
        'बायोमेट्रिक सत्यापन के बाद pmvishwakarma.gov.in पर अपना व्यवसाय पंजीकृत करें।',
        'ग्राम पंचायत/ULB और जिला समिति के तीन-चरणीय सत्यापन की प्रतीक्षा करें।',
        'पीएम विश्वकर्मा प्रमाणपत्र डाउनलोड करें और कौशल प्रशिक्षण चुनें।',
      ],
    },
    {
      id: 'beti-bachao-beti-padhao',
      name: 'बेटी बचाओ बेटी पढ़ाओ (BBBP)',
      ministry: 'महिला एवं बाल विकास मंत्रालय',
      category: 'Women & Child',
      state: 'All India',
      description:
        'बाल लिंगानुपात सुधारने, बालिकाओं की सुरक्षा सुनिश्चित करने और माध्यमिक शिक्षा में निरंतरता बढ़ाने का राष्ट्रीय अभियान।',
      eligibility: [
        'जिला कलेक्टर / महिला एवं बाल विकास कार्यालयों के माध्यम से सभी जिलों में लागू',
        'बालिकाओं के नामांकन, स्वच्छता जागरूकता और STEM करियर परामर्श को समर्थन',
        'पात्र परिवारों को सुकन्या समृद्धि एवं राज्य योजनाओं से जोड़ती है',
      ],
      benefits: 'जिला स्तरीय बालिका शिक्षा अभियान, STEM छात्रवृत्तियां, सुरक्षा जागरूकता और स्कूल ड्रॉपआउट रोकथाम।',
      status: 'Active',
      officialUrl: 'https://wcd.gov.in/',
      howToApply: [
        'नोट: BBBP एक सामुदायिक और संस्थागत अभियान है, न कि प्रत्यक्ष नकद हस्तांतरण पोर्टल।',
        'स्थानीय कार्यक्रमों के लिए अपने जिला मिशन शक्ति / समाज कल्याण अधिकारी या स्कूल प्राचार्य से संपर्क करें।',
        'सीधे बचत लाभ के लिए बैंक या डाकघर में सुकन्या समृद्धि योजना खाता खोलें।',
      ],
    },
    {
      id: 'nsp-scholarships',
      name: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) योजनाएं',
      ministry: 'इलेक्ट्रॉनिक्स एवं आईटी / शिक्षा मंत्रालय',
      category: 'Education',
      state: 'All India',
      description:
        'स्कूली और कॉलेज छात्रों के लिए प्री-मैट्रिक, पोस्ट-मैट्रिक, मेरिट-कम-मीन्स और केंद्रीय छात्रवृत्तियों का एकल डिजिटल पोर्टल।',
      eligibility: [
        'मान्यता प्राप्त स्कूल, पॉलिटेक्निक या विश्वविद्यालय में नामांकित भारतीय छात्र',
        'आय और न्यूनतम अंक मानदंड चुनी गई योजना के अनुसार अलग-अलग होते हैं',
        'वन-टाइम रजिस्ट्रेशन (OTR) और आधार फेस-ऑथेंटिकेशन आवश्यक',
      ],
      benefits: 'डायरेक्ट बेनिफिट ट्रांसफर (DBT) के माध्यम से 3,000 से 50,000+ रुपये तक वार्षिक शुल्क प्रतिपूर्ति व वजीफा।',
      status: 'Active',
      officialUrl: 'https://scholarships.gov.in/',
      howToApply: [
        'scholarships.gov.in पर जाएं और आधार की मदद से 14-अंकीय OTR आईडी बनाएं।',
        'लॉग इन करके शैक्षणिक, पारिवारिक आय और संस्थान का विवरण भरें।',
        'बोनाफाइड प्रमाणपत्र, पिछली मार्कशीट और आय प्रमाणपत्र अपलोड करें।',
        'अंतिम तिथि से पहले अपने स्कूल/कॉलेज नोडल अधिकारी से ऑनलाइन सत्यापन करवाएं।',
      ],
    },
    {
      id: 'pm-surya-ghar',
      name: 'पीएम सूर्य घर: मुफ्त बिजली योजना',
      ministry: 'नवीन और नवीकरणीय ऊर्जा मंत्रालय',
      category: 'Housing',
      state: 'All India',
      description:
        'घरेलू छतों पर सब्सिडी युक्त सौर ऊर्जा प्रणाली लगाने की योजना, जिससे हर माह 300 यूनिट तक मुफ्त बिजली और अतिरिक्त बिजली बिक्री संभव है।',
      eligibility: [
        'उपयुक्त छत और सक्रिय घरेलू बिजली कनेक्शन वाले भारतीय गृहस्वामी',
        'इसी मीटर पर पहले केंद्रीय रूफटॉप सोलर सब्सिडी न ली हो',
        'वैध बिजली उपभोक्ता संख्या और सक्रिय बैंक खाता',
      ],
      benefits: '1 kW पर 30,000 रुपये, 2 kW पर 60,000 रुपये और 3 kW+ पर 78,000 रुपये की सीधी केंद्रीय सब्सिडी।',
      status: 'Active',
      officialUrl: 'https://pmsuryaghar.gov.in/',
      howToApply: [
        'pmsuryaghar.gov.in पर राज्य, बिजली वितरण कंपनी (DISCOM) और उपभोक्ता संख्या से पंजीकरण करें।',
        'रूफटॉप फिजिबिलिटी मंजूरी के बाद पंजीकृत वेंडर चुनें।',
        'इंस्टॉलेशन पूरा होने पर DISCOM नेट-मीटर निरीक्षण के लिए विवरण अपलोड करें।',
        'कमीशनिंग के 30 दिनों के भीतर बैंक विवरण देकर सब्सिडी प्राप्त करें।',
      ],
    },
    {
      id: 'stand-up-india',
      name: 'स्टैंड-अप इंडिया योजना',
      ministry: 'वित्त मंत्रालय',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'ग्रीनफील्ड उद्यम शुरू करने के लिए प्रति बैंक शाखा कम से कम एक SC/ST और एक महिला उद्यमी को 10 लाख से 1 करोड़ रुपये तक बैंक ऋण।',
      eligibility: [
        '18 वर्ष या उससे अधिक आयु के SC/ST और/या महिला उद्यमी',
        'विनिर्माण, सेवा, कृषि-संबद्ध या व्यापार क्षेत्र में प्रथम (ग्रीनफील्ड) उद्यम के लिए',
        'गैर-व्यक्तिगत उद्यम में कम से कम 51% हिस्सेदारी SC/ST या महिला उद्यमी की हो',
      ],
      benefits: '10 लाख से 1 करोड़ रुपये तक टर्म और कार्यशील पूंजी ऋण, 7 वर्ष तक पुनर्भुगतान और क्रेडिट गारंटी कवर।',
      status: 'Active',
      officialUrl: 'https://www.standupmitra.in/',
      howToApply: [
        'standupmitra.in या jansamarth.in पर पंजीकरण करें और "Apply for Stand-Up India Loan" चुनें।',
        'प्रोजेक्ट रिपोर्ट (DPR) तैयार करने के लिए पोर्टल की हैंडहोल्डिंग एजेंसी की मदद लें।',
        'पहचान, श्रेणी प्रमाण और प्रोजेक्ट विवरण नजदीकी वाणिज्यिक बैंक शाखा में जमा करें।',
      ],
    },
    {
      id: 'pmkvy-4',
      name: 'प्रधानमंत्री कौशल विकास योजना (PMKVY 4.0)',
      ministry: 'कौशल विकास और उद्यमिता मंत्रालय',
      category: 'Employment',
      state: 'All India',
      description:
        'रोजगार के लिए भारतीय युवाओं को उद्योग-उन्मुख निःशुल्क अल्पकालिक कौशल प्रशिक्षण, एआई/डिजिटल साक्षरता और प्रमाणन।',
      eligibility: [
        '15 से 45 वर्ष आयु के भारतीय युवा (स्कूल/कॉलेज ड्रॉपआउट या बेरोजगार युवा)',
        'मूल्यांकन और प्रमाणपत्र के लिए वैध आधार एवं बैंक खाता',
        'मान्यता प्राप्त स्किल इंडिया केंद्रों पर सभी पाठ्यक्रम निःशुल्क उपलब्ध',
      ],
      benefits: 'निःशुल्क NSQF-मान्यता प्राप्त तकनीकी प्रमाणपत्र, व्यावहारिक प्रशिक्षण और स्किल इंडिया डिजिटल हब से प्लेसमेंट सहायता।',
      status: 'Active',
      officialUrl: 'https://www.skillindiadigital.gov.in/',
      howToApply: [
        'आधार मोबाइल ओटीपी से skillindiadigital.gov.in पर प्रोफाइल बनाएं।',
        'राज्य, जिले और जॉब रोल के अनुसार नजदीकी PMKVY 4.0 प्रशिक्षण केंद्र खोजें।',
        'अपना पसंदीदा कोर्स बैच चुनकर नामांकन करें और मूल्यांकन पूरा करें।',
      ],
    },
    {
      id: 'maharashtra-ladki-bahin',
      name: 'मुख्यमंत्री माझी लाडकी बहिन योजना',
      ministry: 'महिला एवं बाल विकास विभाग, महाराष्ट्र',
      category: 'Women & Child',
      state: 'Maharashtra',
      description:
        'महाराष्ट्र की पात्र विवाहित, विधवा, तलाकशुदा और निराश्रित महिलाओं को आत्मनिर्भर बनाने हेतु मासिक प्रत्यक्ष बैंक सहायता।',
      eligibility: [
        'महाराष्ट्र की 21 से 65 वर्ष आयु की स्थायी निवासी महिलाएं',
        'वार्षिक पारिवारिक आय 2.50 लाख रुपये से कम',
        'आधार-लिंक्ड व्यक्तिगत बैंक खाता',
      ],
      benefits: 'स्वास्थ्य, पोषण और आर्थिक स्वावलंबन के लिए प्रति माह 1,500 रुपये सीधे DBT के माध्यम से।',
      status: 'Active',
      officialUrl: 'https://ladakibahin.maharashtra.gov.in/',
      howToApply: [
        'ladakibahin.maharashtra.gov.in पर जाएं या नारी शक्ति दूत ऐप / स्थानीय आंगनवाड़ी केंद्र से आवेदन करें।',
        'आधार ई-केवाईसी पूरा करें और निवास/राशन कार्ड तथा आय प्रमाण अपलोड करें।',
        'मासिक किस्त जारी होने से पहले ऑनलाइन स्वीकृति स्थिति जांचें।',
      ],
    },
  ],
  gu: [
    {
      id: 'pm-kisan',
      name: 'પીએમ-કિસાન (પ્રધાનમંત્રી કિસાન સન્માન નિધિ)',
      ministry: 'કૃષિ અને ખેડૂત કલ્યાણ મંત્રાલય',
      category: 'Agriculture',
      state: 'All India',
      description:
        'ભારતભરના જમીન ધરાવતા ખેડૂત પરિવારોને ખેતીના સાધનો ખરીદવા અને પાકની સંભાળ માટે સીધી આવક સહાય પૂરી પાડે છે.',
      eligibility: [
        'પોતાના નામે ખેતીલાયક જમીન ધરાવતા તમામ ખેડૂત પરિવારો',
        'e-KYC પૂર્ણ થયેલ આધાર-લિંક્ડ સક્રિય બેંક ખાતું',
        'સંસ્થાકીય જમીનધારકો અને આવકવેરા દાતાઓ આ યોજના માટે પાત્ર નથી',
      ],
      benefits: 'દર 4 મહિને રૂ. 2,000 ના 3 સમાન હપ્તામાં વાર્ષિક રૂ. 6,000 સીધા બેંક ખાતામાં.',
      status: 'Active',
      officialUrl: 'https://pmkisan.gov.in/',
      howToApply: [
        'pmkisan.gov.in પર જાઓ અને Farmers Corner હેઠળ "New Farmer Registration" પસંદ કરો.',
        'તમારો આધાર નંબર, મોબાઇલ નંબર દાખલ કરો અને રાજ્ય પસંદ કરો.',
        'OTP ચકાસીને જમીનના રેકોર્ડ (ખાતા/ખસરા) અને બેંક IFSC વિગતો સબમિટ કરો.',
        'આધાર OTP અથવા નજીકના કોમન સર્વિસ સેન્ટર (CSC) પર e-KYC પૂર્ણ કરો.',
      ],
    },
    {
      id: 'ayushman-bharat',
      name: 'આયુષ્માન ભારત — પ્રધાનમંત્રી જન આરોગ્ય યોજના (PM-JAY)',
      ministry: 'આરોગ્ય અને પરિવાર કલ્યાણ મંત્રાલય',
      category: 'Health',
      state: 'All India',
      description:
        'સરકારી અને માન્ય ખાનગી હોસ્પિટલોમાં કેશલેસ સેકન્ડરી અને ટર્શરી સારવાર આપતી વિશ્વની સૌથી મોટી આરોગ્ય સુરક્ષા યોજના.',
      eligibility: [
        'SECC 2011 ગ્રામીણ અને શહેરી માપદંડો હેઠળ ઓળખાયેલા પરિવારો',
        '70 વર્ષ અને તેથી વધુ વયના તમામ વરિષ્ઠ નાગરિકો (આવક મર્યાદા વિના)',
        'ઓળખ ચકાસણી માટે માન્ય આધાર કાર્ડ અથવા રેશન કાર્ડ',
      ],
      benefits: '1,900 થી વધુ તબીબી સારવારો માટે પરિવાર દીઠ વાર્ષિક રૂ. 5 લાખ સુધીનું કેશલેસ આરોગ્ય કવચ.',
      status: 'Active',
      officialUrl: 'https://beneficiary.nha.gov.in/',
      howToApply: [
        'beneficiary.nha.gov.in પર જાઓ અથવા Ayushman App ખોલો.',
        'OTP દ્વારા મોબાઇલ નંબર ચકાસો અને આધાર કે રેશન કાર્ડથી પાત્રતા તપાસો.',
        'આધાર e-KYC પૂર્ણ કરીને તમારું આયુષ્માન કાર્ડ ડાઉનલોડ કરો.',
        'કેશલેસ સારવાર માટે માન્ય હોસ્પિટલના આયુષ્માન મિત્ર ડેસ્ક પર કાર્ડ બતાવો.',
      ],
    },
    {
      id: 'pm-awas-yojana',
      name: 'પ્રધાનમંત્રી આવાસ યોજના (PMAY — શહેરી અને ગ્રામીણ)',
      ministry: 'આવાસ અને શહેરી બાબતો / ગ્રામીણ વિકાસ મંત્રાલય',
      category: 'Housing',
      state: 'All India',
      description:
        'આર્થિક રીતે નબળા વર્ગ (EWS), ઓછી આવક ધરાવતા જૂથ (LIG) અને ગ્રામીણ બેઘર પરિવારોને પાકું મકાન બનાવવા કે ખરીદવા સહાય.',
      eligibility: [
        'અરજદાર અથવા પરિવાર પાસે ભારતમાં ક્યાંય પણ પોતાનું પાકું મકાન ન હોવું જોઈએ',
        'EWS વાર્ષિક કૌટુંબિક આવક રૂ. 3 લાખ સુધી (LIG રૂ. 6 લાખ સુધી)',
        'મહિલા સહ-માલિક, SC/ST અને દિવ્યાંગ વ્યક્તિઓને અગ્રતા',
      ],
      benefits: 'ગ્રામીણ વિસ્તારમાં રૂ. 1.20–1.50 લાખ સુધી બાંધકામ સહાય અથવા PMAY-U 2.0 હેઠળ વ્યાજ સબસિડી.',
      status: 'Active',
      officialUrl: 'https://pmaymis.gov.in/',
      howToApply: [
        'શહેરી વિસ્તાર માટે pmaymis.gov.in પર જાઓ અથવા ગ્રામીણ વિસ્તાર માટે ગ્રામ પંચાયતનો સંપર્ક કરો.',
        '"Apply for PMAY-U 2.0" પસંદ કરીને આધાર અને આવકની વિગતો ચકાસો.',
        'બેંક પાસબુક, જમીન/ફાળવણી દસ્તાવેજો અને પરિવારના ઓળખપત્રો અપલોડ કરો.',
        'પોર્ટલ પર ચકાસણી અને બાંધકામના તબક્કાની સ્થિતિ ટ્રેક કરો.',
      ],
    },
    {
      id: 'pm-ujjwala',
      name: 'પ્રધાનમંત્રી ઉજ્જવલા યોજના (PMUY 2.0)',
      ministry: 'પેટ્રોલિયમ અને કુદરતી ગેસ મંત્રાલય',
      category: 'Women & Child',
      state: 'All India',
      description:
        'આર્થિક રીતે નબળા પરિવારોની પુખ્ત મહિલાઓને ધુમાડા-મુક્ત સ્વચ્છ રસોઈ માટે ડિપોઝિટ-મુક્ત LPG ગેસ કનેક્શન.',
      eligibility: [
        'BPL, SC/ST, PMAY અથવા અંત્યોદય પરિવારની પુખ્ત મહિલા (18+ વર્ષ)',
        'એ જ પરિવારમાં અગાઉથી કોઈ LPG કનેક્શન ન હોવું જોઈએ',
        'સ્થળાંતરિત પરિવારો ઉજ્જવલા 2.0 હેઠળ સ્વ-ઘોષણાથી અરજી કરી શકે છે',
      ],
      benefits: 'મફત LPG સિલિન્ડર, રેગ્યુલેટર, સુરક્ષા પાઇપ, પ્રથમ રિફિલ/સ્ટવ સહાય અને લક્ષિત રિફિલ સબસિડી.',
      status: 'Active',
      officialUrl: 'https://www.pmuy.gov.in/',
      howToApply: [
        'pmuy.gov.in પર જાઓ અને "Apply for New Ujjwala 2.0 Connection" પસંદ કરો.',
        'તમારો પસંદગીનો વિતરક (Indane, Bharatgas અથવા HP Gas) પસંદ કરો.',
        'e-KYC પૂર્ણ કરો અને આધાર, રેશન કાર્ડ અથવા સ્વ-ઘોષણા અપલોડ કરો.',
        'ચકાસણી બાદ વિતરક પાસેથી કનેક્શન કિટ મેળવો.',
      ],
    },
    {
      id: 'sukanya-samriddhi',
      name: 'સુકન્યા સમૃદ્ધિ યોજના (SSY)',
      ministry: 'નાણાં મંત્રાલય',
      category: 'Women & Child',
      state: 'All India',
      description:
        'દીકરીના ઉચ્ચ શિક્ષણ અને લગ્ન માટે સરકારી ગેરંટી સાથે સુરક્ષિત બચત ભંડોળ ઊભું કરવાની નાની બચત યોજના.',
      eligibility: [
        '10 વર્ષથી ઓછી વયની દીકરીના માતા-પિતા અથવા કાયદેસરના વાલી',
        'પરિવાર દીઠ મહત્તમ બે ખાતા (જોડિયા/ત્રિપુટી દીકરીઓ માટે વિશેષ છૂટ)',
        'ખાતું ખોલાવતી વખતે ભારતીય નિવાસી હોવું જરૂરી',
      ],
      benefits: 'ઊંચો નિશ્ચિત વ્યાજ દર (EEE શ્રેણીમાં સંપૂર્ણ કર-મુક્ત), વાર્ષિક લઘુત્તમ રૂ. 250 થી રૂ. 1.5 લાખ સુધી જમા.',
      status: 'Active',
      officialUrl: 'https://www.nsiindia.gov.in/',
      howToApply: [
        'તમારી નજીકની પોસ્ટ ઓફિસ અથવા માન્ય સરકારી/ખાનગી બેંક શાખાની મુલાકાત લો.',
        'દીકરીના જન્મ પ્રમાણપત્ર સાથે SSY ખાતું ખોલાવવાનું ફોર્મ જમા કરો.',
        'માતા-પિતા/વાલીનું આધાર, PAN અને પાસપોર્ટ ફોટો આપો.',
        'પાસબુક સક્રિય કરવા રૂ. 250 થી રૂ. 1.5 લાખ વચ્ચે પ્રારંભિક રકમ જમા કરો.',
      ],
    },
    {
      id: 'pm-mudra',
      name: 'પ્રધાનમંત્રી મુદ્રા યોજના (PMMY)',
      ministry: 'નાણાં મંત્રાલય',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'વ્યાપાર, ઉત્પાદન અને સેવા ક્ષેત્રના બિન-કોર્પોરેટ નાના અને સૂક્ષ્મ ઉદ્યોગોને કોલેટરલ-મુક્ત સંસ્થાકીય લોન.',
      eligibility: [
        'વ્યવહારુ બિન-કૃષિ લઘુ વ્યવસાય યોજના ધરાવતો કોઈપણ ભારતીય નાગરિક',
        'કોઈપણ બેંક કે નાણાકીય સંસ્થામાં લોન ડિફોલ્ટનો ઇતિહાસ ન હોવો જોઈએ',
        'દુકાનદારો, કારીગરો, ફૂડ પ્રોસેસર્સ અને સેવા પ્રદાતાઓ સામેલ',
      ],
      benefits: 'શિશુ (રૂ. 50,000 સુધી), કિશોર (રૂ. 5 લાખ સુધી), તરુણ (રૂ. 10 લાખ સુધી) અને તરુણ પ્લસ (રૂ. 20 લાખ સુધી) ગેરંટી-મુક્ત લોન.',
      status: 'Active',
      officialUrl: 'https://www.mudra.org.in/',
      howToApply: [
        'તમારા વ્યવસાયની સંક્ષિપ્ત યોજના અને ખર્ચનો અંદાજ તૈયાર કરો.',
        'જનસમર્થ પોર્ટલ (jansamarth.in) અથવા udyamimitra.in પર ઓનલાઇન અરજી કરો અથવા બેંકમાં જાઓ.',
        'આધાર, PAN, વ્યવસાયના સરનામાનો પુરાવો અને ઉદ્યમ નોંધણી (જો હોય તો) રજૂ કરો.',
        'મંજૂરી બાદ મુદ્રા રૂપે કાર્ડ અથવા કાર્યકારી મૂડી મેળવો.',
      ],
    },
    {
      id: 'atal-pension',
      name: 'અટલ પેન્શન યોજના (APY)',
      ministry: 'નાણાં મંત્રાલય (PFRDA)',
      category: 'Pension',
      state: 'All India',
      description:
        'અસંગઠિત ક્ષેત્રના કામદારોને નિવૃત્તિ પછી આર્થિક સુરક્ષા આપવા માટે ગેરંટીકૃત માસિક પેન્શન યોજના.',
      eligibility: [
        '18 થી 40 વર્ષની વયના ભારતીય નાગરિકો',
        'સક્રિય બચત બેંક અથવા પોસ્ટ ઓફિસ ખાતું હોવું ફરજિયાત',
        'આવકવેરો ન ભરતા નાગરિકો નોંધણી માટે પાત્ર છે',
      ],
      benefits: '60 વર્ષની વય પછી રૂ. 1,000 થી રૂ. 5,000 સુધીનું ગેરંટીકૃત માસિક પેન્શન અને જીવનસાથી/નોમિની સુરક્ષા.',
      status: 'Active',
      officialUrl: 'https://www.npscra.nsdl.co.in/scheme-details.php',
      howToApply: [
        'તમારી બેંક શાખામાં જાઓ અથવા નેટ-બેંકિંગ/મોબાઇલ બેંકિંગમાં Social Security Schemes ખોલો.',
        'તમારી પસંદગીનો માસિક પેન્શન સ્લેબ (રૂ. 1,000 થી રૂ. 5,000) પસંદ કરો.',
        'ઓટો-ડેબિટ યોગદાન માટે આધાર લિંક કરો અને નોમિનીનું નામ ઉમેરો.',
        'SMS દ્વારા તમારો PRAN નંબર મેળવો.',
      ],
    },
    {
      id: 'pm-vishwakarma',
      name: 'પીએમ વિશ્વકર્મા યોજના',
      ministry: 'સૂક્ષ્મ, લઘુ અને મધ્યમ ઉદ્યોગ મંત્રાલય (MSME)',
      category: 'Employment',
      state: 'All India',
      description:
        '18 પરંપરાગત વ્યવસાયો સાથે જોડાયેલા કારીગરો અને શિલ્પકારોને ઓળખ, આધુનિક ટૂલકિટ, કૌશલ્ય તાલીમ અને સસ્તી લોન.',
      eligibility: [
        '18 સૂચિત પરંપરાગત વ્યવસાયો (સુથાર, દરજી, સોની, કુંભાર, વાળંદ, કડિયા વગેરે) માં કામ કરતા 18+ વર્ષના કારીગરો',
        'પરિવાર દીઠ એક લાભાર્થી; નિયમિત સરકારી નોકરીમાં ન હોવા જોઈએ',
        'છેલ્લા 5 વર્ષમાં PMEGP/મુદ્રાની સમાન લોન લીધેલી ન હોવી જોઈએ',
      ],
      benefits: 'રૂ. 15,000 ટૂલકિટ ઈ-વાઉચર, રૂ. 500/દિવસ તાલીમ ભથ્થું અને 5% વ્યાજે રૂ. 3 લાખ સુધીની ગેરંટી-મુક્ત લોન.',
      status: 'Active',
      officialUrl: 'https://pmvishwakarma.gov.in/',
      howToApply: [
        'આધાર, બેંક પાસબુક અને રેશન કાર્ડ સાથે નજીકના કોમન સર્વિસ સેન્ટર (CSC) પર જાઓ.',
        'બાયોમેટ્રિક ચકાસણી બાદ pmvishwakarma.gov.in પર તમારો વ્યવસાય નોંધાવો.',
        'ગ્રામ પંચાયત/ULB અને જિલ્લા સમિતિની ત્રણ-તબક્કાની ચકાસણીની રાહ જુઓ.',
        'પીએમ વિશ્વકર્મા પ્રમાણપત્ર ડાઉનલોડ કરો અને તાલીમનો સમય પસંદ કરો.',
      ],
    },
    {
      id: 'beti-bachao-beti-padhao',
      name: 'બેટી બચાઓ બેટી પઢાઓ (BBBP)',
      ministry: 'મહિલા અને બાળ વિકાસ મંત્રાલય',
      category: 'Women & Child',
      state: 'All India',
      description:
        'બાળ લિંગ ગુણોત્તર સુધારવા, દીકરીઓની સુરક્ષા સુનિશ્ચિત કરવા અને માધ્યમિક શિક્ષણ ચાલુ રાખવા માટેનું રાષ્ટ્રીય અભિયાન.',
      eligibility: [
        'જિલ્લા કલેક્ટર / મહિલા અને બાળ વિકાસ કચેરીઓ દ્વારા તમામ જિલ્લાઓમાં અમલી',
        'દીકરીઓના શાળા નામાંકન, સ્વચ્છતા જાગૃતિ અને STEM કારકિર્દી માર્ગદર્શનને સમર્થન',
        'પાત્ર પરિવારોને સુકન્યા સમૃદ્ધિ અને રાજ્યની યોજનાઓ સાથે જોડે છે',
      ],
      benefits: 'જિલ્લા સ્તરીય કન્યા શિક્ષણ અભિયાન, STEM શિષ્યવૃત્તિઓ, સુરક્ષા જાગૃતિ અને ડ્રોપઆઉટ અટકાવવા સહાય.',
      status: 'Active',
      officialUrl: 'https://wcd.gov.in/',
      howToApply: [
        'નોંધ: BBBP એ સામુદાયિક અને સંસ્થાકીય જાગૃતિ અભિયાન છે, સીધું રોકડ ટ્રાન્સફર પોર્ટલ નથી.',
        'સ્થાનિક પહેલ માટે તમારા જિલ્લા મિશન શક્તિ / સમાજ કલ્યાણ અધિકારી અથવા શાળાના આચાર્યનો સંપર્ક કરો.',
        'સીધા બચત લાભ માટે બેંક કે પોસ્ટ ઓફિસમાં સુકન્યા સમૃદ્ધિ યોજના ખાતું ખોલાવો.',
      ],
    },
    {
      id: 'nsp-scholarships',
      name: 'નેશનલ સ્કોલરશિપ પોર્ટલ (NSP) યોજનાઓ',
      ministry: 'ઇલેક્ટ્રોનિક્સ અને IT / શિક્ષણ મંત્રાલય',
      category: 'Education',
      state: 'All India',
      description:
        'શાળા અને કોલેજના વિદ્યાર્થીઓ માટે પ્રી-મેટ્રિક, પોસ્ટ-મેટ્રિક, મેરિટ-કમ-મીન્સ અને કેન્દ્રીય શિષ્યવૃત્તિઓનું સિંગલ-વિન્ડો પોર્ટલ.',
      eligibility: [
        'માન્ય શાળા, પોલિટેકનિક અથવા યુનિવર્સિટીમાં અભ્યાસ કરતા ભારતીય વિદ્યાર્થીઓ',
        'આવક અને લઘુત્તમ ગુણના નિયમો પસંદ કરેલી યોજના મુજબ અલગ-અલગ હોય છે',
        'વન-ટાઇમ રજિસ્ટ્રેશન (OTR) અને આધાર ફેસ-ઓથેન્ટિકેશન જરૂરી',
      ],
      benefits: 'DBT દ્વારા વાર્ષિક રૂ. 3,000 થી રૂ. 50,000+ સુધીની ટ્યુશન ફી સહાય અને સ્ટાઇપેન્ડ.',
      status: 'Active',
      officialUrl: 'https://scholarships.gov.in/',
      howToApply: [
        'scholarships.gov.in પર જાઓ અને આધાર દ્વારા 14-અંકનો OTR ID જનરેટ કરો.',
        'લોગ ઇન કરીને શૈક્ષણિક, કૌટુંબિક આવક અને સંસ્થાની વિગતો ભરો.',
        'બોનાફાઇડ સર્ટિફિકેટ, અગાઉની માર્કશીટ અને આવકનો દાખલો અપલોડ કરો.',
        'અંતિમ તારીખ પહેલાં તમારી શાળા/કોલેજના નોડલ અધિકારી પાસે ઓનલાઇન ચકાસણી કરાવો.',
      ],
    },
    {
      id: 'pm-surya-ghar',
      name: 'પીએમ સૂર્ય ઘર: મફત વીજળી યોજના',
      ministry: 'નવી અને નવીનીકરણીય ઊર્જા મંત્રાલય',
      category: 'Housing',
      state: 'All India',
      description:
        'રહેણાંક ઘરોની છત પર સબસિડી સાથે સોલાર પેનલ લગાવવાની યોજના, જેનાથી દર મહિને 300 યુનિટ સુધી મફત વીજળી મળી શકે છે.',
      eligibility: [
        'યોગ્ય છત અને સક્રિય ઘરેલુ વીજ કનેક્શન ધરાવતા ભારતીય મકાનમાલિક',
        'આ જ મીટર પર અગાઉ કેન્દ્રીય રૂફટોપ સોલાર સબસિડી લીધેલી ન હોવી જોઈએ',
        'માન્ય વીજ ગ્રાહક નંબર અને સક્રિય બેંક ખાતું',
      ],
      benefits: '1 kW પર રૂ. 30,000, 2 kW પર રૂ. 60,000 અને 3 kW+ પર રૂ. 78,000 ની સીધી કેન્દ્રીય સબસિડી.',
      status: 'Active',
      officialUrl: 'https://pmsuryaghar.gov.in/',
      howToApply: [
        'pmsuryaghar.gov.in પર રાજ્ય, વીજ કંપની (DISCOM) અને ગ્રાહક નંબર દ્વારા નોંધણી કરો.',
        'રૂફટોપ ફિઝિબિલિટી મંજૂરી મેળવી નોંધાયેલ વેન્ડર પસંદ કરો.',
        'ઇન્સ્ટોલેશન બાદ DISCOM નેટ-મીટર નિરીક્ષણ માટે વિગતો સબમિટ કરો.',
        'કમિશનિંગના 30 દિવસમાં બેંક વિગતો આપી સબસિડી મેળવો.',
      ],
    },
    {
      id: 'stand-up-india',
      name: 'સ્ટેન્ડ-અપ ઇન્ડિયા યોજના',
      ministry: 'નાણાં મંત્રાલય',
      category: 'Business/Loans',
      state: 'All India',
      description:
        'નવો (ગ્રીનફિલ્ડ) વ્યવસાય શરૂ કરવા માટે બેંક શાખા દીઠ ઓછામાં ઓછા એક SC/ST અને એક મહિલા ઉદ્યોગસાહસિકને રૂ. 10 લાખથી રૂ. 1 કરોડની લોન.',
      eligibility: [
        '18 વર્ષ કે તેથી વધુ વયના SC/ST અને/અથવા મહિલા ઉદ્યોગસાહસિકો',
        'ઉત્પાદન, સેવા, કૃષિ-સંલગ્ન અથવા વેપાર ક્ષેત્રમાં પ્રથમ વખતના (ગ્રીનફિલ્ડ) ઉદ્યોગ માટે',
        'બિન-વ્યક્તિગત ઉદ્યોગમાં ઓછામાં ઓછો 51% હિસ્સો SC/ST અથવા મહિલા ઉદ્યોગસાહસિકનો હોવો જોઈએ',
      ],
      benefits: 'રૂ. 10 લાખથી રૂ. 1 કરોડ સુધી ટર્મ અને વર્કિંગ કેપિટલ લોન, 7 વર્ષ સુધીની મુદત અને ક્રેડિટ ગેરંટી કવર.',
      status: 'Active',
      officialUrl: 'https://www.standupmitra.in/',
      howToApply: [
        'standupmitra.in અથવા jansamarth.in પર નોંધણી કરો અને "Apply for Stand-Up India Loan" પસંદ કરો.',
        'પ્રોજેક્ટ રિપોર્ટ (DPR) તૈયાર કરવા પોર્ટલની હેન્ડહોલ્ડિંગ એજન્સીની મદદ લો.',
        'ઓળખ, કેટેગરી પુરાવો અને પ્રોજેક્ટની વિગતો નજીકની કોમર્શિયલ બેંક શાખામાં જમા કરો.',
      ],
    },
    {
      id: 'pmkvy-4',
      name: 'પ્રધાનમંત્રી કૌશલ વિકાસ યોજના (PMKVY 4.0)',
      ministry: 'કૌશલ્ય વિકાસ અને ઉદ્યોગસાહસિકતા મંત્રાલય',
      category: 'Employment',
      state: 'All India',
      description:
        'રોજગાર માટે ભારતીય યુવાનોને ઉદ્યોગ-અનુરૂપ મફત ટૂંકા ગાળાની કૌશલ્ય તાલીમ, AI/ડિજિટલ તૈયારી અને પ્રમાણપત્ર.',
      eligibility: [
        '15 થી 45 વર્ષની વયના ભારતીય યુવાનો (શાળા/કોલેજ ડ્રોપઆઉટ અથવા બેરોજગાર યુવાનો)',
        'મૂલ્યાંકન અને પ્રમાણપત્ર માટે માન્ય આધાર અને બેંક ખાતું',
        'માન્ય સ્કિલ ઇન્ડિયા કેન્દ્રો પર તમામ અભ્યાસક્રમો મફત ઉપલબ્ધ',
      ],
      benefits: 'મફત NSQF-માન્ય ટેકનિકલ પ્રમાણપત્ર, પ્રેક્ટિકલ તાલીમ અને સ્કિલ ઇન્ડિયા ડિજિટલ હબ દ્વારા પ્લેસમેન્ટ સહાય.',
      status: 'Active',
      officialUrl: 'https://www.skillindiadigital.gov.in/',
      howToApply: [
        'આધાર મોબાઇલ OTP થી skillindiadigital.gov.in પર પ્રોફાઇલ બનાવો.',
        'રાજ્ય, જિલ્લો અને જોબ રોલ મુજબ નજીકના PMKVY 4.0 તાલીમ કેન્દ્રો શોધો.',
        'તમારા પસંદગીના કોર્સ બેચમાં નોંધણી કરો અને મૂલ્યાંકન પૂર્ણ કરો.',
      ],
    },
    {
      id: 'maharashtra-ladki-bahin',
      name: 'મુખ્યમંત્રી માઝી લાડકી બહિન યોજના',
      ministry: 'મહિલા અને બાળ વિકાસ વિભાગ, મહારાષ્ટ્ર',
      category: 'Women & Child',
      state: 'Maharashtra',
      description:
        'મહારાષ્ટ્રની પાત્ર પરિણીત, વિધવા, છૂટાછેડા લીધેલી અને નિરાધાર મહિલાઓને આર્થિક સશક્તિકરણ માટે માસિક સીધી બેંક સહાય.',
      eligibility: [
        'મહારાષ્ટ્રની 21 થી 65 વર્ષની કાયમી નિવાસી મહિલાઓ',
        'વાર્ષિક કૌટુંબિક આવક રૂ. 2.50 લાખથી ઓછી',
        'આધાર-લિંક્ડ વ્યક્તિગત બેંક ખાતું',
      ],
      benefits: 'આરોગ્ય, પોષણ અને આર્થિક સ્વાવલંબન માટે દર મહિને રૂ. 1,500 સીધા DBT દ્વારા.',
      status: 'Active',
      officialUrl: 'https://ladakibahin.maharashtra.gov.in/',
      howToApply: [
        'ladakibahin.maharashtra.gov.in પર જાઓ અથવા નારી શક્તિ દૂત એપ / સ્થાનિક આંગણવાડી કેન્દ્રથી અરજી કરો.',
        'આધાર e-KYC પૂર્ણ કરી રહેઠાણ/રેશન કાર્ડ અને આવકનો પુરાવો અપલોડ કરો.',
        'માસિક હપ્તો જમા થાય તે પહેલાં ઓનલાઇન મંજૂરી સ્થિતિ તપાસો.',
      ],
    },
  ],
};
