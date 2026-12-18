'use client';

import React from 'react';
import Link from 'next/link';
import {
  Scale,
  ShieldCheck,
  FileText,
  AlertCircle,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Gavel,
  BadgeCheck,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export default function LegalPage() {
  const { lang, toBanglaNumber } = useI18n();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'আইনি কাঠামো ও সুরক্ষা' : 'Legal Compliance & Framework',
            url: '/legal',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">

        {/* Navigation & Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors bg-white dark:bg-[#121824] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm font-mono font-bold border border-indigo-500/20">
            <Scale className="w-4 h-4" />
            <span>{lang === 'bn' ? 'আইনি সম্মতি ও কাঠামো' : 'Legal Compliance'}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#0B0F17] bg-linear-to-br from-indigo-950 via-slate-900 to-[#0B0F17] text-white p-6 sm:p-12 border border-indigo-500/20 shadow-2xl relative overflow-hidden space-y-4">
          <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3 text-indigo-400 font-mono text-xs sm:text-sm uppercase tracking-widest font-bold">
            <Gavel className="w-5 h-5 text-indigo-400" />
            <span>{lang === 'bn' ? 'বাংলাদেশি আইন ও সাংবিধানিক অধিকার' : 'Bangladesh Statutory & Constitutional Framework'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-siliguri max-w-4xl leading-tight">
            {lang === 'bn'
              ? 'নাগরিক সচেতনতা, জনস্বার্থ তথ্য প্রকাশ ও আইনি সুরক্ষা কাঠামো'
              : 'Public Interest Disclosure, Civic Accountability & Legal Safeguards'}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed font-sans">
            {lang === 'bn'
              ? 'সঠিক (.com) একটি জনস্বার্থমূলক নাগরিক প্ল্যাটফর্ম যা গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান ও বিদ্যমান আইনের প্রতি পূর্ণ শ্রদ্ধাশীল থেকে প্রাতিষ্ঠানিক স্বচ্ছতা ও দুর্নীতি প্রতিরোধের লক্ষ্যে পরিচালিত।'
              : 'Shothik.com is a non-profit civic ledger operating strictly within the legal bounds of the Constitution of Bangladesh and statutory disclosure frameworks to promote public transparency and institutional integrity.'}
          </p>
        </div>

        {/* Core Statutory Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Act 1 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg font-mono">
              {toBanglaNumber(1)}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'bn'
                ? 'জনস্বার্থ-সংশ্লিষ্ট তথ্য প্রকাশ (সুরক্ষা) আইন, ২০১১'
                : 'Public Interest Info Disclosure (Protection) Act, 2011'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'আইনের ৪ ও ৫ ধারা অনুযায়ী কোনো কর্মকর্তা বা কর্তৃপক্ষের দুর্নীতি, ক্ষমতার অপব্যবহার বা আর্থিক অনিয়ম সম্পর্কিত সত্যনিষ্ঠ তথ্য প্রকাশকারী ব্যক্তি সুরক্ষিত। সঠিক প্ল্যাটফর্ম এই আইনের চেতনায় তথ্য প্রদানকারীর পূর্ণ পরিচয় সুরক্ষা দেয়।'
                : 'Under Sections 4 & 5, citizens disclosing corrupt practices or abuse of authority in public interest are protected from administrative or civil penalization.'}
            </p>
          </div>

          {/* Act 2 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg font-mono">
              {toBanglaNumber(2)}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'bn'
                ? 'তথ্য অধিকার আইন, ২০০৯ (RTI Act, 2009)'
                : 'Right to Information Act, 2009'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'সংবিধানের মৌলিক কাঠামোর অংশ হিসেবে জনগণের প্রজাতন্ত্রের প্রতিটি সেবা ও ব্যয়ের স্বচ্ছতা জানার আইনগত অধিকার রয়েছে। সঠিক এই অধিকার চর্চায় তথ্য সংগ্রহ ও কমিউনিটি যাচাইয়ের সুযোগ করে দেয়।'
                : 'Affirms citizen entitlement to public office transparency, service delivery metrics, and institutional accountability across all tiers of public administration.'}
            </p>
          </div>

          {/* Act 3 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg font-mono">
              {toBanglaNumber(3)}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'bn'
                ? 'সংবিধানের ৩৯ অনুচ্ছেদ (বাক্ ও ভাব প্রকাশের অধিকার)'
                : 'Article 39 of the Constitution'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধানের ৩৯(২) অনুচ্ছেদ অনুযায়ী প্রত্যেক নাগরিকের চিন্তা, বিবেক ও তথ্য প্রকাশের স্বাধীনতা নিশ্চিত করা হয়েছে, যা নাগরিক অভিযোগ প্রক্রিয়ার সাংবিধানিক ভিত্তি।'
                : 'Guarantees the fundamental freedom of thought, conscience, and public expression, empowering citizens to voice civic concerns without state reprisal.'}
            </p>
          </div>

        </div>

        {/* Detailed Sections */}
        <div className="space-y-6">

          {/* Section 1 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400 font-bold">
              <ShieldAlert className="w-6 h-6" />
              <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white">
                {lang === 'bn' ? '১. প্ল্যাটফর্মের প্রকৃতি ও আইনি ডিসক্লেইমার' : '1. Nature of Platform & Legal Disclaimers'}
              </h2>
            </div>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              <p>
                {lang === 'bn'
                  ? 'সঠিক (.com) কোনো বিচারিক আদালত, ট্রাইব্যুনাল বা আইন প্রয়োগকারী সংস্থা নয়। এটি নাগরিক অসদাচরণ পর্যবেক্ষণ এবং জনস্বার্থ সংশ্লিষ্ট খতিয়ান লিপিবদ্ধ করার একটি প্রযুক্তিগত উন্মুক্ত মাধ্যম।'
                  : 'Shothik.com is not a court of law, tribunal, or law enforcement agency. It serves exclusively as a neutral civic technology ledger documenting citizen-reported encounters.'}
              </p>
              <p>
                {lang === 'bn'
                  ? 'প্ল্যাটফর্মে দাখিলকৃত প্রতিটি প্রতিবেদন ঘটনার প্রত্যক্ষদর্শী বা ভুক্তভোগী নাগরিকের স্বতঃপ্রণোদিত অভিযোগ হিসেবে বিবেচিত হয়। কোনো অভিযোগই প্রাতিষ্ঠানিক তদন্ত ব্যতীত চূড়ান্ত আদালতের রায় হিসেবে গণ্য হবে না।'
                  : 'All incident reports published on the ledger represent citizen complaints subject to community moderation and do not constitute formal judicial convictions until verified by statutory investigation.'}
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-bold">
              <BadgeCheck className="w-6 h-6" />
              <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white">
                {lang === 'bn' ? '২. অপপ্রচার ও উদ্দেশ্যপ্রণোদিত মিথ্যা অভিযোগ প্রতিরোধ' : '2. Anti-Defamation & Malicious Complaint Prevention'}
              </h2>
            </div>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              <p>
                {lang === 'bn'
                  ? 'আমরা কোনো ধরণের ব্যক্তিগত শত্রুতা, political উদ্দেশ্যপ্রণোদিত মিথ্যাচার, ধর্মীয় বা সাম্প্রদায়িক উস্কানি কঠোরভাবে নিষিদ্ধ করি। আমাদের দ্বৈত যাচাই প্রক্রিয়ায় (স্বয়ংক্রিয় ফিল্টারিং ও মডারেশন রিভিউ) কোনো প্রতিবেদনে অবমাননাকর শব্দ থাকলে তা স্বয়ংক্রিয়ভাবে বাতিল করা হয়।'
                  : 'We strictly prohibit partisan mudslinging, hate speech, sectarian provocation, and fabricated accusations. Our two-stage moderation pipeline reviews submissions to ensure compliance with civil decency and anti-defamation standards.'}
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold">
              <Lock className="w-6 h-6" />
              <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white">
                {lang === 'bn' ? '৩. তদন্তকারী সংস্থার সাথে সহযোগিতা' : '3. Cooperation with Statutory Anti-Corruption Bodies'}
              </h2>
            </div>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              <p>
                {lang === 'bn'
                  ? 'সঠিক প্ল্যাটফর্ম সংগৃহীত পাবলিক ট্রেন্ড ও হটস্পট ডেটা উন্মুক্ত নাগরিক রিপোর্ট হিসেবে রাখে। দুর্নীতি দমন কমিশন (দুদক), প্রশাসনিক মন্ত্রণালয় ও সংশ্লিষ্ট পর্যবেক্ষণকারী সংস্থা হটস্পট ম্যাপের ওপর ভিত্তি করে এলাকাভিত্তিক প্রাতিষ্ঠানিক তদন্ত চালাতে পারে।'
                  : 'Aggregated systemic trends and geographical hotspots are open public data intended to assist the Anti-Corruption Commission (ACC/দুদক), departmental internal affairs, and civic researchers in targeting oversight.'}
              </p>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
