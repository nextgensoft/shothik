'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Radio, MapPin, Plus, BarChart3 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface BottomNavProps {
  onOpenReportDrawer?: () => void;
}

export function BottomNav({ onOpenReportDrawer }: BottomNavProps) {
  const pathname = usePathname();
  const { lang } = useI18n();

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 dark:bg-[#0B0F17]/95 border-t border-slate-200 dark:border-white/10 backdrop-blur-lg px-2 py-2 flex items-center justify-around safe-area-bottom transition-colors shadow-lg">
      <Link
        href="/"
        className={`flex flex-col items-center justify-center min-h-[46px] min-w-[52px] gap-1 text-xs font-medium transition-colors ${
          pathname === '/' ? 'text-emerald-600 dark:text-emerald-500 font-bold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
        aria-label={lang === 'bn' ? 'সরাসরি অভিযোগ ফিড' : 'Live Feed'}
      >
        <Radio className="w-5 h-5" />
        <span>{lang === 'bn' ? 'ফিড' : 'Feed'}</span>
      </Link>

      <Link
        href="/heatmap"
        className={`flex flex-col items-center justify-center min-h-[46px] min-w-[52px] gap-1 text-xs font-medium transition-colors ${
          pathname === '/heatmap' ? 'text-emerald-600 dark:text-emerald-500 font-bold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
        aria-label={lang === 'bn' ? 'দুর্নীতি মানচিত্র' : 'Corruption Heatmap'}
      >
        <MapPin className="w-5 h-5 text-emerald-700" />
        <span>{lang === 'bn' ? 'মানচিত্র' : 'Map'}</span>
      </Link>

      {/* Floating Center Action Button */}
      <Link
        href="/report"
        onClick={onOpenReportDrawer ? (event) => {
          event.preventDefault();
          onOpenReportDrawer();
        } : undefined}
        className="-top-4 relative bg-emerald-800 text-white w-13 h-13 rounded-full flex items-center justify-center shadow-sm border-2 border-white dark:border-[#0B0F17] active:scale-95 transition-transform"
        aria-label={lang === 'bn' ? 'নতুন অভিযোগ দাখিল করুন' : 'Submit New Report'}
      >
        <Plus className="w-7 h-7 stroke-[3]" />
      </Link>

      <Link
        href="/statistics"
        className={`flex flex-col items-center justify-center min-h-[46px] min-w-[52px] gap-1 text-xs font-medium transition-colors ${
          pathname === '/statistics' ? 'text-emerald-600 dark:text-emerald-500 font-bold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
        aria-label={lang === 'bn' ? 'পরিসংখ্যান ও চার্ট' : 'Statistics and Charts'}
      >
        <BarChart3 className="w-5 h-5 text-emerald-500" />
        <span>{lang === 'bn' ? 'পরিসংখ্যান' : 'Stats'}</span>
      </Link>
    </div>
  );
}
