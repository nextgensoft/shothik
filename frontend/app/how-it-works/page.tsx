'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  MapPin,
  Building2,
  FileText,
  ShieldCheck,
  Flame,
  ThumbsUp,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Radio,
  BarChart3,
  Users,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export default function HowItWorksPage() {
  const { lang, toBanglaNumber } = useI18n();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'কীভাবে কাজ করে (সিস্টেম গাইড)' : 'How It Works (System Guide)',
            url: '/how-it-works',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors bg-white dark:bg-[#121824] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs sm:text-sm font-mono font-bold border border-purple-500/20">
            <BookOpen className="w-4 h-4" />
            <span>{lang === 'bn' ? 'সিস্টেম গাইড' : 'Platform Workflow'}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#0B0F17] bg-linear-to-br from-purple-950 via-slate-900 to-[#0B0F17] text-white p-6 sm:p-12 border border-purple-500/20 shadow-2xl relative overflow-hidden space-y-4">
          <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3 text-purple-400 font-mono text-xs sm:text-sm uppercase tracking-widest font-bold">
            <Radio className="w-5 h-5 text-purple-400 animate-pulse" />
            <span>{lang === 'bn' ? 'স্বচ্ছতার পূর্ণাঙ্গ জীবনচক্র' : 'The Civic Accountability Lifecycle'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-siliguri max-w-4xl leading-tight">
            {lang === 'bn'
              ? 'সঠিক প্ল্যাটফর্ম কীভাবে কাজ করে: ৫টি সহজ ধাপে নাগরিক খতিয়ান'
              : 'How Shothik Works: The 5-Stage Civic Ledger Workflow'}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed font-sans">
            {lang === 'bn'
              ? 'একটি ঘটনার প্রত্যক্ষদর্শী অভিযোগ থেকে শুরু করে জাতীয় হটস্পট ম্যাপে রূপান্তর এবং প্রাতিষ্ঠানিক জবাবদিহিতা নিশ্চিতের প্রতিটি প্রযুক্তিগত ধাপ নিচে বর্ণনা করা হলো।'
              : 'From first-hand whistleblower incident reporting to geospatial heatmap intelligence and institutional accountability tracking — here is how Shothik operates.'}
          </p>
        </div>

        {/* 5-Step Visual Workflow */}
        <div className="space-y-6">
          
          {/* Step 1 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-6 items-start">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 flex items-center justify-center font-mono font-bold text-2xl shrink-0">
              {toBanglaNumber('01')}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{lang === 'bn' ? 'ধাপ ১: বেনামে অভিযোগ দাখিল' : 'Stage 1: Anonymous Report Filing'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'ক্যাসকেডিং ভৌগোলিক ও প্রাতিষ্ঠানিক নির্বাচন'
                  : 'Cascading Geographic & Department Classification'}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'নাগরিক কোনো ব্যক্তিগত তথ্য বা ফোন নম্বর ছাড়াই বিভাগ, জেলা, থানা/উপজেলা ও সংশ্লিষ্ট সরকারি দপ্তর নির্বাচন করেন এবং ন্যূনতম ২০ অক্ষরে ঘটনার সত্যনিষ্ঠ বিবরণ লিখে দাখিল করেন।'
                  : 'Citizens submit incident narratives with zero personal telemetry. Cascading dropdowns structure the issue by administrative hierarchy (Division → District → Upazila) and departmental branch.'}
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-6 items-start">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 flex items-center justify-center font-mono font-bold text-2xl shrink-0">
              {toBanglaNumber('02')}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{lang === 'bn' ? 'ধাপ ২: স্বয়ংক্রিয় ও ম্যানুয়াল মডারেশন' : 'Stage 2: Anti-Spam & Content Moderation'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'অশ্লীলতা ও অবমাননাকর শব্দ ফিল্টারিং'
                  : 'Anti-Abuse Safeguards & Moderation Review'}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'প্রতিটি অভিযোগ মডারেশন কিউতে যায়। ক্ষতিকর স্প্যাম, হিংসাত্মক বক্তব্য বা উদ্দেশ্যপ্রণোদিত অপপ্রচার ফিল্টার করে প্রকৃত নাগরিক সমস্যাগুলোকে জনসম্মুখে উন্মুক্ত করার জন্য প্রস্তুত করা হয়।'
                  : 'Submissions enter a validation queue where automated language filters and community moderators screen against hate speech, partisan attacks, or duplicate spam.'}
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-6 items-start">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center font-mono font-bold text-2xl shrink-0">
              {toBanglaNumber('03')}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                <Radio className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{lang === 'bn' ? 'ধাপ ৩: পাবলিক খতিয়ানে প্রকাশ ও লাইভ ফিড' : 'Stage 3: Live Civic Ledger Publication'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'রিয়েল-টাইম লাইভ পাবলিক স্ট্রিম'
                  : 'Real-Time SSE Streaming to Public Feed'}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'অনুমোদিত অভিযোগগুলো লাইভ লেজারে যুক্ত হয় এবং সার্ভার-সেন্ট ইভেন্টস (SSE) প্রযুক্তির মাধ্যমে সাথে সাথে সারাদেশের ব্যবহারকারীদের ব্রাউজারে লাইভ সম্প্রচারিত হয়।'
                  : 'Approved incidents instantly broadcast to thousands of active citizen feeds via Server-Sent Events (SSE) without requiring page reloads.'}
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-6 items-start">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center font-mono font-bold text-2xl shrink-0">
              {toBanglaNumber('04')}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                <ThumbsUp className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{lang === 'bn' ? 'ধাপ ৪: কমিউনিটি যাচাই ও সমর্থন' : 'Stage 4: Community Verification & Upvoting'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'নাগরিক ঐক্যমত্য ও সত্যতা প্রতিপাদন'
                  : 'Decentralized Civic Consensus & Corroboration'}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'একই এলাকার প্রত্যক্ষদর্শী অন্য নাগরিকরা অভিযোগের পক্ষে সমর্থন (Upvote) বা সন্দেহজনক চিহ্নিত (Dispute) করতে পারেন। এর মাধ্যমে সবচেয়ে জরুরি ও সত্য ঘটনাগুলো সর্বাধিক গুরুত্ব পায়।'
                  : 'Local citizens in the same jurisdiction can corroborate reports with upvotes or raise disputes, surfacing high-confidence evidence to top visibility.'}
              </p>
            </div>
          </div>

          {/* Step 5 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row gap-6 items-start">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 text-cyan-500 border border-cyan-500/20 flex items-center justify-center font-mono font-bold text-2xl shrink-0">
              {toBanglaNumber('05')}
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-bold text-xs sm:text-sm uppercase tracking-wider">
                <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{lang === 'bn' ? 'ধাপ ৫: হটস্পট ম্যাপ ও প্রশাসনিক প্রতিকার' : 'Stage 5: Heatmap Intelligence & Accountability'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'মানচিত্রের তথ্য ও দায়িত্বপ্রাপ্ত কর্মকর্তার ডিরেক্টরি'
                  : 'Geospatial Corruption Intelligence & Civic Action'}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'সারাদেশের হটস্পট মানচিত্রে কোন জেলায় কোন দপ্তরে সবচেয়ে বেশি অনিয়ম তা স্পষ্টভাবে ফুটে ওঠে। পাশাপাশি পাবলিক ডিরেক্টরি থেকে সংশ্লিষ্ট কর্মকর্তার সরকারি নম্বরে যোগাযোগ বা সংশ্লিষ্ট কর্তৃপক্ষে প্রতিকার চাওয়া যায়।'
                  : 'Incident metrics aggregate onto the 64-district Interactive Heatmap, pinpointing systemic choke-points while linking citizens directly to official public contact points.'}
              </p>
            </div>
          </div>

        </div>

        {/* Frequently Asked Questions (FAQ) for Civic Whistleblowers */}
        <section className="space-y-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center font-bold text-lg">
              ?
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'সাধারণ জিজ্ঞাসা ও আইনি সুরক্ষা (FAQ)' : 'Frequently Asked Questions & Citizen Safety'}
              </h2>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                {lang === 'bn'
                  ? 'বেনামে অভিযোগ দায়ের, আইনি সুরক্ষা ও প্ল্যাটফর্মের কার্যপদ্ধতি সংক্রান্ত গুরুত্বপূর্ণ প্রশ্নোত্তর'
                  : 'Key answers on anonymous whistleblowing, legal safety, and civic transparency in Bangladesh.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-xs">
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                {lang === 'bn'
                  ? 'সরকারি অফিসে ঘুষ দাবি বা হয়রানি করলে কীভাবে অভিযোগ করবেন?'
                  : 'What to do if an official demands a bribe or harasses you?'}
              </h4>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'সঠিক (Shothik) প্ল্যাটফর্মে কোনো প্রকার ব্যক্তিগত পরিচয়, ফোন নম্বর বা অ্যাকাউন্ট তৈরি করা ছাড়াই সম্পূর্ণ বেনামে অভিযোগ দায়ের করা যায়। সংশ্লিষ্ট দপ্তর, জেলা ও থানা নির্বাচন করে ঘটনার বিবরণ লিখে দাখিল করলেই তা জনস্বার্থে উন্মুক্ত খতিয়ানে অন্তর্ভুক্ত হয়।'
                  : 'Citizens can report extortion, bribery, or delays completely anonymously on Shothik without creating accounts or providing phone numbers. Select your division, district, upazila, and department to file the incident.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-xs">
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                {lang === 'bn'
                  ? 'সঠিক প্ল্যাটফর্মে অভিযোগ করলে কি আমার পরিচয় সম্পূর্ণ গোপন থাকবে?'
                  : 'Will my identity remain 100% anonymous?'}
              </h4>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'হ্যাঁ, শতভাগ গোপন থাকবে। সঠিক প্ল্যাটফর্মে কঠোরভাবে জিরো আইপি লগিং (Zero IP Logging) নীতি বাস্তবায়িত। আমাদের সিস্টেমে কোনো ব্যবহারকারীর আইপি অ্যাড্রেস, ব্রাউজার ফিঙ্গারপ্রিন্ট বা ট্র্যাকিং কুকি সংরক্ষণ করা হয় না।'
                  : 'Yes, absolutely. Shothik operates under an uncompromising Zero IP Logging policy. Our servers do not capture user IP addresses, browser fingerprints, or telemetry. Reports cannot be traced back to you.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-xs">
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                {lang === 'bn'
                  ? 'কোন কোন সরকারি দপ্তরের বিরুদ্ধে অভিযোগ দাখিল করা যায়?'
                  : 'Which public offices and departments can be reported?'}
              </h4>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'বিআরটিএ (BRTA), পাসপোর্ট অধিদপ্তর, ভূমি অফিস ও এসি ল্যান্ড, থানা ও পুলিশ প্রশাসন, স্বাস্থ্য সেবা ও সরকারি হাসপাতাল, সিটি কর্পোরেশন ও পৌরসভা, শিক্ষা বোর্ড, বিদ্যুৎ ও তিতাস গ্যাস সহ বাংলাদেশের যেকোনো সরকারি ও সেবাধর্মী প্রতিষ্ঠানের অনিয়মের বিরুদ্ধে অভিযোগ দাখিল করা যাবে।'
                  : 'BRTA, Passport Authority, Land Records & AC Land offices, Police stations, Public Healthcare facilities, City Corporations, Power/Electricity utilities, and any public administrative sector in Bangladesh.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-xs">
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                {lang === 'bn'
                  ? 'সঠিক প্ল্যাটফর্মের আইনি ভিত্তি ও নাগরিকের অধিকার কী?'
                  : 'What is the legal framework behind Shothik?'}
              </h4>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'বাংলাদেশের সংবিধানের ৩৯ অনুচ্ছেদ (চিন্তা ও মত প্রকাশের স্বাধীনতা), তথ্য অধিকার আইন ২০০৯ এবং জনস্বার্থ-সংশ্লিষ্ট তথ্য প্রকাশ (সুরক্ষা) আইন ২০১১ এর নির্দেশনানুযায়ী নাগরিক স্বচ্ছতা ও দুর্নীতি দমনে এই প্ল্যাটফর্ম স্বাধীনভাবে কাজ করে।'
                  : 'Article 39 of the Constitution of Bangladesh, the Right to Information (RTI) Act 2009, and the Public Interest Information Disclosure (Whistleblower Protection) Act 2011 empower citizens to document and disclose institutional maladministration.'}
              </p>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <div className="p-8 sm:p-12 rounded-2xl bg-slate-900 dark:bg-[#121824] text-white border border-slate-800 dark:border-white/10 text-center space-y-4 shadow-xl">
          <h3 className="text-2xl sm:text-3xl font-bold font-siliguri">
            {lang === 'bn' ? 'আপনি কি কোনো প্রাতিষ্ঠানিক অনিয়মের সম্মুখীন হয়েছেন?' : 'Have you witnessed an institutional abuse or civic issue?'}
          </h3>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto font-sans leading-relaxed">
            {lang === 'bn'
              ? 'ভয়হীনভাবে সত্য প্রকাশ করুন। আপনার পরিচয় আমাদের সিস্টেমে কখনোই প্রকাশ করা সম্ভব নয়।'
              : 'Voice the truth anonymously. Your identity cannot be deanonymized in our architecture.'}
          </p>
          <div className="pt-3">
            <Link
              href="/report"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-red-600 bg-linear-to-r from-red-500 to-rose-600 text-white font-bold text-base sm:text-lg shadow-lg shadow-red-500/30 hover:scale-105 active:scale-95 transition-all"
            >
              <span>{lang === 'bn' ? 'বেনামে অভিযোগ দায়ের করুন' : 'File an Anonymous Report'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
