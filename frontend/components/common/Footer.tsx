'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldCheck,
  Scale,
  BookOpen,
  MessageSquareHeart,
  PhoneCall,
  Flame,
  ExternalLink,
  Globe,
  Radio,
  FileText,
  BarChart3,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Logo } from '@/components/common/Logo';

export function Footer() {
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();

  // Do not render public consumer footer inside administrative operations console
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="w-full bg-slate-100/90 dark:bg-[#04060A] text-slate-600 dark:text-slate-400 border-t border-slate-200/90 dark:border-white/10 transition-colors">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
          
          {/* Column 1 & 2: Brand & Exact Logo from Header */}
          <div className="col-span-2 lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3 group focus:outline-none w-fit">
              <Logo size="sm" />
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white group-hover:text-red-500 transition-colors font-siliguri">
                    {t.appName}
                  </span>
                  <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20">
                    .com
                  </span>
                </div>
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {lang === 'bn' ? 'বেনামী নাগরিক অভিযোগ খতিয়ান' : 'Anonymous Civic Ledger'}
                </span>
              </div>
            </Link>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans max-w-md">
              {t.footerMission}
            </p>

            {/* Zero-Knowledge Privacy Status Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-mono text-emerald-600 dark:text-emerald-400 shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t.systemStatusOperational}</span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-slate-600 dark:text-slate-400">{t.badgeAnonymous}</span>
            </div>

            {/* Language Switcher in Footer */}
            <div className="pt-2 flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              <button
                onClick={() => setLang('bn')}
                className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium transition-colors cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-red-500 text-white font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-red-500 text-white font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Column 3: Civic Ledger Navigation (Mobile: Left Column) */}
          <div className="col-span-1 space-y-3">
            <h3 className="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerPlatformHeader}
            </h3>
            <ul className="space-y-3 text-sm sm:text-base">
              <li>
                <Link
                  href="/"
                  className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <Radio className="w-4 h-4 text-red-500 shrink-0" />
                  <span className="leading-snug">{t.navLiveFeed}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/heatmap"
                  className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="leading-snug">{t.navMap}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/statistics"
                  className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <BarChart3 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="leading-snug">{t.navStats}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/directory"
                  className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-cyan-500 shrink-0" />
                  <span className="leading-snug">{t.navDirectory}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/report"
                  className="text-red-600 dark:text-red-400 hover:underline transition-colors flex items-center gap-2 font-semibold"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="leading-snug">{t.navSubmit}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal, Compliance & Privacy (Mobile: Right Column) */}
          <div className="col-span-1 space-y-3">
            <h3 className="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerLegalHeader}
            </h3>
            <ul className="space-y-3 text-sm sm:text-base">
              <li>
                <Link
                  href="/legal"
                  className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <Scale className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="leading-snug">{t.navLegal}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="leading-snug">{t.navPrivacy}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-purple-500 shrink-0" />
                  <span className="leading-snug">{t.navHowItWorks}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/feedback"
                  className="text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-white transition-colors flex items-center gap-2"
                >
                  <MessageSquareHeart className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="leading-snug">{t.navFeedback}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Emergency Helplines Bangladesh */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1 space-y-3">
            <h3 className="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-red-500 shrink-0" />
              <span>{t.footerHelplineHeader}</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 text-xs sm:text-sm">
              <li>
                <a
                  href="tel:999"
                  className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-red-500/50 hover:shadow-sm transition-all flex items-center justify-between text-slate-800 dark:text-slate-200 group"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block font-mono text-base">
                      {lang === 'bn' ? '৯৯৯' : '999'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.helplineNationalEmergency}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-red-500 transition-colors" />
                </a>
              </li>
              <li>
                <a
                  href="tel:333"
                  className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:shadow-sm transition-all flex items-center justify-between text-slate-800 dark:text-slate-200 group"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block font-mono text-base">
                      {lang === 'bn' ? '৩৩৩' : '333'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.helplineGovtServices}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 transition-colors" />
                </a>
              </li>
              <li>
                <a
                  href="tel:106"
                  className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-amber-500/50 hover:shadow-sm transition-all flex items-center justify-between text-slate-800 dark:text-slate-200 group"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block font-mono text-base">
                      {lang === 'bn' ? '১০৬' : '106'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.helplineDudok}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Statutory Notice */}
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 font-sans">
          <p>{t.footerCopyright}</p>
          <div className="flex items-center gap-4">
            <Link href="/legal" className="hover:text-slate-900 dark:hover:text-slate-300 transition-colors">
              {t.navLegal}
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-slate-300 transition-colors">
              {t.navPrivacy}
            </Link>
            <span>•</span>
            <Link href="/feedback" className="hover:text-slate-900 dark:hover:text-slate-300 transition-colors">
              {t.navFeedback}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
