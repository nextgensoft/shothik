'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, Sun, Moon, MapPin, Radio, BarChart3 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/common/Logo';

interface HeaderProps {
  onOpenReportDrawer?: () => void;
}

export function Header({ onOpenReportDrawer }: HeaderProps) {
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B0F17]/80 backdrop-blur-md transition-colors">
      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Logo & Brand */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label={lang === 'bn' ? 'সঠিক - হোমপেজ' : 'Shothik - Home'}
        >
          <Logo size="md" />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white group-hover:text-red-500 transition-colors">
                {t.appName}
              </span>
              <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20">
                .com
              </span>
            </div>
            <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium hidden sm:inline-block">
              {lang === 'bn' ? 'বেনামী নাগরিক অভিযোগ খতিয়ান' : 'Anonymous Civic Ledger'}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 bg-slate-100 dark:bg-[#121824] p-1.5 rounded-xl border border-slate-200 dark:border-white/10">
          <Link
            href="/"
            className={`px-3.5 py-2 rounded-lg text-sm sm:text-base font-semibold transition-all flex items-center gap-2 ${
              pathname === '/'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10 font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
            {t.navLiveFeed}
          </Link>
          <Link
            href="/heatmap"
            className={`px-3.5 py-2 rounded-lg text-sm sm:text-base font-semibold transition-all flex items-center gap-2 ${
              pathname === '/heatmap'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10 font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
            {t.navMap}
          </Link>
          <Link
            href="/statistics"
            className={`px-3.5 py-2 rounded-lg text-sm sm:text-base font-semibold transition-all flex items-center gap-2 ${
              pathname === '/statistics'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10 font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-500 shrink-0" />
            {t.navStats}
          </Link>
        </nav>

        {/* Right Actions: Language, Theme, Submit Button */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">

          {/* Language Switcher */}
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="px-3 py-1.5 min-h-[40px] min-w-[40px] rounded-lg text-sm font-mono font-bold border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center cursor-pointer"
            aria-label={lang === 'bn' ? 'Switch interface language to English' : 'ইন্টারফেস ভাষা বাংলায় পরিবর্তন করুন'}
            title="Switch Language / ভাষা পরিবর্তন"
          >
            {lang === 'bn' ? 'EN' : 'বাং'}
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2.5 min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'ডার্ক থিমে পরিবর্তন করুন'}
            title="Toggle theme / থিম পরিবর্তন"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>

          {/* Submit Report CTA Button */}
          <Link href="/report" aria-label={t.navSubmit}>
            <Button variant="signal" size="md" className="font-semibold shadow-md text-sm sm:text-base px-3 sm:px-4 py-2">
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              <span className="hidden sm:inline">{t.navSubmit}</span>
              <span className="sm:hidden">{lang === 'bn' ? 'অভিযোগ' : 'Report'}</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
