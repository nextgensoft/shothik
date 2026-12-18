'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';

export type Language = 'bn' | 'en';

export const translations = {
  bn: {
    // Brand & Header
    appName: 'সঠিক',
    appSubname: 'shothik.com',
    tagline: 'বাংলাদেশের প্রথম সম্পূর্ণ বেনামী নাগরিক অভিযোগ ও স্বচ্ছতা পোর্টাল',
    badgeAnonymous: '১০০% বেনামী ও নিরাপদ',
    badgeAnonymousTooltip: 'কোনো আইপি, কুকি বা ব্যবহারকারী ট্র্যাকিং করা হয় না',

    // Navigation
    navLiveFeed: 'লাইভ রিপোর্ট',
    navMap: 'দুর্নীতি মানচিত্র',
    navStats: 'পরিসংখ্যান',
    navDirectory: 'ডিরেক্টরি',
    navSubmit: 'অভিযোগ দায়ের করুন',

    // Live Ticker
    tickerLabel: 'সরাসরি আপডেট',
    tickerPlaceholder: 'সারাদেশ থেকে আসা অভিযোগের লাইভ আপডেট সরাসরি প্রদর্শিত হচ্ছে...',

    // Stats Bar
    statTotalReports: 'মোট অভিযোগ',
    statActiveUpazilas: 'প্রভাবিত থানা/উপজেলা',
    statResolvedCases: 'সমাধান/পদক্ষেপ',
    statIntegrityScore: 'স্বচ্ছতা ইনডেক্স',

    // Feed & Filters
    feedTitle: 'নাগরিক ঘটনার খতিয়ান',
    feedSubtitle: 'যাচাইকৃত এবং জনসম্মুখে উন্মুক্ত অভিযোগ তালিকা',
    filterAllDivisions: 'সব বিভাগ',
    filterAllDistricts: 'সব জেলা',
    filterAllDepts: 'সব সরকারি দপ্তর',
    filterAllStatus: 'সব অবস্থা',
    filterSearchPlaceholder: 'অভিযোগ বা স্থান খুঁজুন...',
    sortByLatest: 'সর্বশেষ',
    sortByUpvotes: 'সর্বাধিক সমর্থিত',
    noReportsFound: 'কোনো অভিযোগ পাওয়া যায়নি',
    noReportsMatching: 'আপনার ফিল্টারের সাথে মিলে এমন কোনো তথ্য নেই',
    clearFilters: 'ফিল্টার মুছুন',

    // Status Badges
    statusPending: 'পর্যালোচনাধীন',
    statusUnderInvestigation: 'তদন্ত চলছে',
    statusResolved: 'পদক্ষেপ গৃহীত',
    statusRejected: 'বাতিল',

    // Report Card
    voteUp: 'সমর্থন',
    voteDown: 'সন্দেহজনক',
    verifiedCitizenAlert: 'নাগরিক তথ্য',
    reportedAgo: 'আগে',
    viewDetails: 'বিস্তারিত দেখুন',
    shareReport: 'শেয়ার করুন',
    linkCopied: 'লিংক কপি করা হয়েছে!',

    // Map Section
    mapTitle: 'সারাদেশের অভিযোগ মানচিত্র',
    mapSubtitle: 'জেলা বেছে নিয়ে সেখানকার অভিযোগ দেখুন।',
    mapTooltipReports: 'টি অভিযোগ',
    mapTopSector: 'সর্বাধিক অভিযোগ:',
    mapResetSelection: 'পুরো বাংলাদেশ দেখুন',
    mapActiveDistrict: 'নির্বাচিত জেলা:',

    // Form Drawer / Modal
    formTitle: 'নতুন অভিযোগ দাখিল করুন',
    formSubtitle: 'আপনার পরিচয় সম্পূর্ণ সুরক্ষিত এবং অপ্রকাশিত থাকবে',
    formStep1Title: 'স্থান নির্বাচন',
    formStep1Desc: 'বিভাগ, জেলা ও থানা/উপজেলা নির্দিষ্ট করুন',
    formStep2Title: 'সরকারি দপ্তর',
    formStep2Desc: 'কোন সেক্টর বা কার্যালয়ে ঘটনাটি ঘটেছে?',
    formStep3Title: 'অভিযোগের ধরন',
    formStep3Desc: 'নির্দিষ্ট অসদাচরণ বা সমস্যার ধরন নির্বাচন করুন',
    formStep4Title: 'ঘটনার বিবরণ',
    formStep4Desc: 'সুনির্দিষ্ট বিবরণ দিন (ন্যূনতম ২০ অক্ষর)',

    // Form Fields
    selectDivision: 'বিভাগ নির্বাচন করুন',
    selectDistrict: 'জেলা নির্বাচন করুন',
    selectUpazila: 'থানা / উপজেলা নির্বাচন করুন',
    selectDepartment: 'সরকারি দপ্তর নির্বাচন করুন',
    selectComplaintType: 'অভিযোগের ধরন নির্বাচন করুন',
    descriptionLabel: 'ঘটনার বিস্তারিত বিবরণ',
    descriptionPlaceholder: 'যেমন: গত মঙ্গলবার সকালে পাসপোর্ট অফিসে নবায়নের জন্য গেলে নির্দিষ্ট ফি প্রদান সত্ত্বেও অতিরিক্ত ৩,০০০ টাকা দাবি করা হয়...',
    charCounter: 'অক্ষর',
    charMinNotice: 'ন্যূনতম ২০ অক্ষর আবশ্যক',
    submitButton: 'বেনামে অভিযোগ জমা দিন',
    submittingButton: 'যাচাই ও আপলোড হচ্ছে...',
    formNext: 'পরবর্তী ধাপ',
    formBack: 'পূর্ববর্তী ধাপ',
    submitSuccessTitle: 'অভিযোগ সফলভাবে রেকর্ড করা হয়েছে!',
    submitSuccessDesc: 'আপনার অভিযোগটি এনক্রিপ্ট করে পাবলিক লেজারে যুক্ত করা হয়েছে। কোনো ব্যক্তিগত তথ্য সংরক্ষিত হয়নি।',
    submitAnother: 'আরেকটি অভিযোগ করুন',
    close: 'বন্ধ করুন',

    // Directory Page
    directoryTitle: 'পাবলিক অফিসিয়াল ডিরেক্টরি',
    directorySubtitle: 'দায়িত্বপ্রাপ্ত সরকারি কর্মকর্তাদের পদবি ও সরকারি যোগাযোগ নম্বর',
    directorySearchPlaceholder: 'কর্মকর্তার নাম, পদবি বা থানা খুঁজুন...',
    directoryEmpty: 'কোনো কর্মকর্তা তথ্য পাওয়া যায়নি',
    copyPhone: 'নম্বর কপি',
    copied: 'কপি হয়েছে!',
    suggestEdit: 'বদলি / সংশোধনের তথ্য দিন',
    suggestModalTitle: 'কর্মকর্তার তথ্যে পরিবর্তন প্রস্তাব',
    suggestModalSubtitle: 'কর্মকর্তা বদলি হলে বা নতুন যোগাযোগ নম্বর জানা থাকলে নাগরিক হিসেবে আপডেট পাঠান',
    suggestName: 'নতুন কর্মকর্তার নাম (যদি বদলি হয়ে থাকেন)',
    suggestTitle: 'সঠিক পদবি',
    suggestPhone: 'নতুন ফোন নম্বর',
    suggestAddress: 'কার্যালয়ের ঠিকানা',
    suggestReason: 'সংশোধনের কারণ / সূত্র',
    suggestSubmit: 'প্রস্তাব পাঠান',
    suggestSuccess: 'আপনার প্রস্তাবটি পর্যালোচনার জন্য জমা নেওয়া হয়েছে। ধন্যবাদ!',

    // Footer & Content Pages
    footerMission: 'বাংলাদেশের প্রথম সম্পূর্ণ এনক্রিপ্ট করা, জিরো-নলেজ নাগরিক অভিযোগ ও উন্মুক্ত খতিয়ান প্ল্যাটফর্ম। প্রাতিষ্ঠানিক অনিয়ম দূরীকরণ ও স্বচ্ছতা নিশ্চিতের গণ-হাতিয়ার।',
    footerPlatformHeader: 'নাগরিক প্ল্যাটফর্ম',
    footerLegalHeader: 'আইনি ও নিরাপত্তা',
    footerHelplineHeader: 'জরুরি জাতীয় সেবা',
    navLegal: 'আইনি কাঠামো ও সুরক্ষা',
    navPrivacy: 'গোপনীয়তা ও ডেটা সুরক্ষা',
    navHowItWorks: 'প্ল্যাটফর্ম কীভাবে কাজ করে',
    navFeedback: 'নাগরিক মতামত ও রিভিউ',
    helplineNationalEmergency: 'জাতীয় জরুরি সেবা',
    helplineGovtServices: 'জাতীয় তথ্য ও কলসেন্টার',
    helplineDudok: 'দুদক অভিযোগ কেন্দ্র',
    systemStatusOperational: 'সিস্টেম সচল ও সুরক্ষিত',
    footerCopyright: '© ২০২৬ সঠিক (.com)',

    // Feedback Page
    feedbackTitle: 'নাগরিক মতামত ও প্ল্যাটফর্ম পর্যালোচনা',
    feedbackSubtitle: 'সঠিক প্ল্যাটফর্মের মানোন্নয়নে আপনার মূল্যবান মতামত, পরামর্শ বা অভিজ্ঞতার কথা জানান',
    feedbackSubmitTitle: 'আপনার মতামত দিন',
    feedbackNameLabel: 'আপনার নাম (ঐচ্ছিক)',
    feedbackNamePlaceholder: 'বেনামে রাখতে খালি রাখুন অথবা ছদ্মনাম দিন',
    feedbackCategoryLabel: 'মতামতের ধরন',
    feedbackRatingLabel: 'প্ল্যাটফর্ম সন্তুষ্টি রেটিং',
    feedbackMessageLabel: 'আপনার মতামত / অভিজ্ঞতা',
    feedbackMessagePlaceholder: 'সঠিক প্ল্যাটফর্ম নিয়ে আপনার অনুভূতি, উন্নয়নের প্রস্তাব বা কোনো ত্রুটির কথা বিস্তারিত লিখুন...',
    feedbackSubmitBtn: 'মতামত জমা দিন',
    feedbackSubmittingBtn: 'জমা হচ্ছে...',
    feedbackSuccessTitle: 'মতামত সফলভাবে জমা হয়েছে!',
    feedbackSuccessDesc: 'আপনার মতামতের জন্য আন্তরিক ধন্যবাদ! অ্যাডমিন পর্যালোচনার পর এটি কমিউনিটি ওয়ালে প্রকাশিত হবে।',
    feedbackWallTitle: 'অনুমোদিত নাগরিক মূল্যায়ন',
    feedbackWallSubtitle: 'প্ল্যাটফর্ম ব্যবহারকারীদের উন্মুক্ত মতামত ও অভিজ্ঞতা',
    feedbackEmpty: 'এখনো কোনো প্রকাশিত মতামত নেই। প্রথম মতামতটি আপনিই দিন!',
    categorySuggestion: 'পরামর্শ',
    categoryBug: 'ত্রুটি / সমস্যা',
    categoryExperience: 'ব্যবহার অভিজ্ঞতা',
    categoryGeneral: 'সাধারণ মন্তব্য',
    categoryPraise: 'প্রশংসা',

    // Common
    loading: 'লোড হচ্ছে...',
    error: 'কিছু সমস্যা হয়েছে। পুনরায় চেষ্টা করুন।',
    retry: 'পুনরায় চেষ্টা করুন',
    allRightsReserved: 'নাগরিক অধিকার ও স্বচ্ছতার স্বার্থে উন্মুক্ত প্ল্যাটফর্ম।',
  },
  en: {
    // Brand & Header
    appName: 'Shothik',
    appSubname: 'shothik.com',
    tagline: 'Bangladesh\'s First Fully Anonymous Civic Whistleblowing & Transparency Platform',
    badgeAnonymous: '100% Anonymous & Secure',
    badgeAnonymousTooltip: 'Zero IP logging, zero cookies, zero identity footprint',

    // Navigation
    navLiveFeed: 'Live Feed',
    navMap: 'Corruption Heatmap',
    navStats: 'Statistics',
    navDirectory: 'Directory',
    navSubmit: 'File a Report',

    // Live Ticker
    tickerLabel: 'LIVE BROADCAST',
    tickerPlaceholder: 'Streaming real-time incident reports across Bangladesh...',

    // Stats Bar
    statTotalReports: 'Total Reports',
    statActiveUpazilas: 'Impacted Thanas',
    statResolvedCases: 'Actions / Resolved',
    statIntegrityScore: 'Integrity Index',

    // Feed & Filters
    feedTitle: 'The Forensic Ledger',
    feedSubtitle: 'Verified public incident log of institutional corruption and civic issues',
    filterAllDivisions: 'All Divisions',
    filterAllDistricts: 'All Districts',
    filterAllDepts: 'All Departments',
    filterAllStatus: 'All Statuses',
    filterSearchPlaceholder: 'Search reports or locations...',
    sortByLatest: 'Latest',
    sortByUpvotes: 'Most Supported',
    noReportsFound: 'No reports found',
    noReportsMatching: 'No incidents match your current filter criteria',
    clearFilters: 'Clear Filters',

    // Status Badges
    statusPending: 'PENDING REVIEW',
    statusUnderInvestigation: 'UNDER INQUIRY',
    statusResolved: 'ACTION TAKEN',
    statusRejected: 'DISMISSED',

    // Report Card
    voteUp: 'Verify / Upvote',
    voteDown: 'Dispute',
    verifiedCitizenAlert: 'Whistleblower Report',
    reportedAgo: 'ago',
    viewDetails: 'View Details',
    shareReport: 'Share',
    linkCopied: 'Link copied to clipboard!',

    // Map Section
    mapTitle: 'National Incident Map',
    mapSubtitle: 'Select a district to see local reports.',
    mapTooltipReports: 'reports recorded',
    mapTopSector: 'Top sector:',
    mapResetSelection: 'View Entire Bangladesh',
    mapActiveDistrict: 'Filtered District:',

    // Form Drawer / Modal
    formTitle: 'File an Anonymous Report',
    formSubtitle: 'Your privacy is mathematically protected. No trackers, no digital trace.',
    formStep1Title: 'Select Location',
    formStep1Desc: 'Specify Division, District, and Upazila / Thana',
    formStep2Title: 'Government Department',
    formStep2Desc: 'Which public office or department is involved?',
    formStep3Title: 'Complaint Type',
    formStep3Desc: 'Categorize the specific abuse or incident',
    formStep4Title: 'Incident Narrative',
    formStep4Desc: 'Provide factual details (minimum 20 characters)',

    // Form Fields
    selectDivision: 'Select Division',
    selectDistrict: 'Select District',
    selectUpazila: 'Select Thana / Upazila',
    selectDepartment: 'Select Department',
    selectComplaintType: 'Select Specific Complaint Type',
    descriptionLabel: 'Description of Incident',
    descriptionPlaceholder: 'e.g. On Tuesday morning at the Passport Office, after paying government fees, an official demanded an extra BDT 3,000 to process the file...',
    charCounter: 'characters',
    charMinNotice: 'Minimum 20 characters required',
    submitButton: 'Submit Anonymous Report',
    submittingButton: 'Encrypting & Submitting...',
    formNext: 'Next Step',
    formBack: 'Previous Step',
    submitSuccessTitle: 'Report Logged to Public Ledger',
    submitSuccessDesc: 'Your complaint has been submitted anonymously. No personally identifiable data was captured.',
    submitAnother: 'Submit Another Report',
    close: 'Close',

    // Directory Page
    directoryTitle: 'Civic Officer Directory',
    directorySubtitle: 'Official designations and public contact points for government officials',
    directorySearchPlaceholder: 'Search by officer name, title, or thana...',
    directoryEmpty: 'No directory entries found',
    copyPhone: 'Copy Number',
    copied: 'Copied!',
    suggestEdit: 'Suggest Transfer / Update',
    suggestModalTitle: 'Suggest Official Contact Update',
    suggestModalSubtitle: 'Help keep the public directory accurate by reporting transfers or updated phone numbers',
    suggestName: 'New Officer Name (if transferred)',
    suggestTitle: 'Updated Designation',
    suggestPhone: 'New Public Phone',
    suggestAddress: 'Office Address',
    suggestReason: 'Reason / Official Transfer Source',
    suggestSubmit: 'Submit Suggestion',
    suggestSuccess: 'Your update suggestion was submitted for verification. Thank you!',

    // Footer & Content Pages
    footerMission: 'Bangladesh\'s first zero-knowledge encrypted citizen accountability and public ledger platform. A people\'s instrument for systemic transparency.',
    footerPlatformHeader: 'Civic Ledger',
    footerLegalHeader: 'Legal & Protection',
    footerHelplineHeader: 'Emergency Helplines',
    navLegal: 'Bangladesh Legal Compliance',
    navPrivacy: 'Privacy & Cryptographic Shield',
    navHowItWorks: 'How the Platform Works',
    navFeedback: 'Citizen Reviews & Feedback',
    helplineNationalEmergency: 'National Emergency Service',
    helplineGovtServices: 'Citizen Service Call Center',
    helplineDudok: 'Anti-Corruption Hotline',
    systemStatusOperational: 'Systems Operational & Encrypted',
    footerCopyright: '© 2026 Shothik (.com)',

    // Feedback Page
    feedbackTitle: 'Citizen Feedback & Community Reviews',
    feedbackSubtitle: 'Share your feedback, feature ideas, and experiences to improve the Shothik civic ledger',
    feedbackSubmitTitle: 'Submit Your Feedback',
    feedbackNameLabel: 'Your Name (Optional)',
    feedbackNamePlaceholder: 'Leave blank to stay anonymous or use an alias',
    feedbackCategoryLabel: 'Category',
    feedbackRatingLabel: 'Platform Rating',
    feedbackMessageLabel: 'Your Message / Experience',
    feedbackMessagePlaceholder: 'Tell us how Shothik helped you or suggest improvements to the platform...',
    feedbackSubmitBtn: 'Submit Feedback',
    feedbackSubmittingBtn: 'Submitting...',
    feedbackSuccessTitle: 'Feedback Received with Gratitude!',
    feedbackSuccessDesc: 'Thank you for your valuable feedback! It will be published on the Community Wall after moderation review.',
    feedbackWallTitle: 'Approved Citizen Testimonials',
    feedbackWallSubtitle: 'Verified community reviews and feedback',
    feedbackEmpty: 'No community feedback published yet. Be the first to share your thoughts!',
    categorySuggestion: 'Suggestion',
    categoryBug: 'Bug Report',
    categoryExperience: 'User Experience',
    categoryGeneral: 'General',
    categoryPraise: 'Praise',

    // Common
    loading: 'Loading data...',
    error: 'An error occurred. Please try again.',
    retry: 'Retry',
    allRightsReserved: 'Open Civic Platform for Transparency and Public Accountability.',
  },
};

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof translations.bn;
  toBanglaNumber: (num: number | string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function subscribeLanguage(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener('shothik-language', update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener('shothik-language', update);
  };
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Language>(
    subscribeLanguage,
    () => localStorage.getItem('shothik_lang') === 'en' ? 'en' : 'bn',
    () => 'bn',
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (newLang: Language) => {
    localStorage.setItem('shothik_lang', newLang);
    window.dispatchEvent(new Event('shothik-language'));
  };

  const toBanglaNumber = (num: number | string): string => {
    if (lang === 'en') return String(num);
    return String(num).replace(/[0-9]/g, (digit) => BANGLA_DIGITS[parseInt(digit, 10)] || digit);
  };

  const t = translations[lang];

  return (
    <I18nContext.Provider value={{ lang, setLang, t, toBanglaNumber }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
