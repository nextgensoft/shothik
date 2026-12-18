'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Report } from '@/types';
import { useI18n } from '@/lib/i18n';
import { api } from '@/lib/api';

export function LiveTicker() {
  const { lang, t } = useI18n();

  // Load recent reports for ticker with 1-minute cache (no runaway polling)
  const { data } = useQuery({
    queryKey: ['liveTickerReports'],
    queryFn: () => api.getReports({ limit: 5 }),
    staleTime: 60 * 1000,
  });

  const reports = data?.items || [];

  return (
    <div className="w-full bg-slate-100 dark:bg-[#121824] border-y border-slate-200 dark:border-white/10 text-sm py-2.5 overflow-hidden relative shadow-inner">
      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 flex items-center gap-3">
        {/* Live Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-red-500/15 text-red-600 dark:text-red-400 font-mono font-bold tracking-wider text-xs shrink-0 border border-red-500/30">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          <span>{t.tickerLabel}</span>
        </div>

        {/* Marquee / Scrolling Ticker Content */}
        <div className="overflow-hidden whitespace-nowrap relative w-full flex-1">
          {reports.length > 0 ? (
            <div className="inline-flex gap-8 animate-marquee">
              {reports.map((report) => {
                const district = report.district || report.upazila?.district;
                const upazila = report.upazila;
                const department = report.department;
                const deptName = lang === 'bn' ? (department?.nameBn || department?.nameEn) : (department?.nameEn || department?.nameBn);
                const upazilaName = lang === 'bn' ? (upazila?.nameBn || upazila?.nameEn) : (upazila?.nameEn || upazila?.nameBn);
                const districtName = lang === 'bn' ? (district?.nameBn || district?.nameEn) : (district?.nameEn || district?.nameBn);

                return (
                  <div key={report.id} className="inline-flex items-center gap-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200 font-medium">
                    {deptName && (
                      <span className="font-bold text-red-600 dark:text-red-400">
                        [{deptName}]
                      </span>
                    )}
                    {(upazilaName || districtName) && (
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        {[upazilaName, districtName].filter(Boolean).join(', ')}:
                      </span>
                    )}
                    <span className="text-slate-900 dark:text-slate-100 font-normal">
                      {(report.description || '').length > 80
                        ? `${(report.description || '').slice(0, 80)}...`
                        : report.description}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600 font-mono">•</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
              {t.tickerPlaceholder}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
