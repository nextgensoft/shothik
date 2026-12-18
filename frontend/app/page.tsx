'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import {
  Flame,
  Radio,
  FileCheck,
  AlertTriangle,
  Plus,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BottomNav } from '@/components/common/BottomNav';
import { LiveTicker } from '@/components/common/LiveTicker';
import { ReportCard } from '@/components/feed/ReportCard';
import { FeedFilters, FeedFilterState } from '@/components/feed/FeedFilters';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';

// Dynamic import heavy SVG interactive map to eliminate Total Blocking Time (TBT) & optimize LCP
const BangladeshMap = dynamic(
  () => import('@/components/map/BangladeshMap').then((mod) => mod.BangladeshMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full min-h-[520px] rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-6 flex flex-col justify-between animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-6 w-36 bg-slate-200 dark:bg-white/10 rounded-lg" />
          <div className="h-6 w-20 bg-slate-200 dark:bg-white/10 rounded-lg" />
        </div>
        <div className="flex-1 my-6 min-h-[360px] rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-dashed border-red-500/40 animate-spin" />
        </div>
        <div className="h-8 w-full bg-slate-200 dark:bg-white/10 rounded-lg" />
      </div>
    ),
  }
);

// Lazy load drawer submission form bundle
const CascadingReportForm = dynamic(
  () => import('@/components/form/CascadingReportForm').then((mod) => mod.CascadingReportForm),
  {
    ssr: false,
    loading: () => (
      <div className="p-8 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-white/10 rounded" />
        <div className="h-12 w-full bg-slate-200 dark:bg-white/10 rounded-lg" />
        <div className="h-12 w-full bg-slate-200 dark:bg-white/10 rounded-lg" />
        <div className="h-24 w-full bg-slate-200 dark:bg-white/10 rounded-lg" />
      </div>
    ),
  }
);

export default function HomePage() {
  const { lang, t, toBanglaNumber } = useI18n();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<FeedFilterState>({});
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const limit = 10;

  // Sync map selected district into filters
  const handleMapDistrictSelect = (districtName: string | null) => {
    setSelectedDistrict(districtName);
    setPage(1);
  };

  // Query reports from backend (real-time updates pushed via SSE with zero idle polling)
  const { data: reportsData, isLoading: loadingReports } = useQuery({
    queryKey: ['reports', page, filters, selectedDistrict],
    queryFn: () =>
      api.getReports({
        limit,
        offset: (page - 1) * limit,
        divisionId: filters.divisionId,
        districtId: filters.districtId,
        departmentId: filters.departmentId,
        status: filters.status,
      }),
    staleTime: 5 * 60 * 1000,
  });

  // Query Heatmap stats (shared with BangladeshMap component)
  const { data: heatmapData } = useQuery({
    queryKey: ['heatmap', filters.departmentId],
    queryFn: () => api.getHeatmap(filters.departmentId),
    staleTime: 5 * 60 * 1000,
  });

  // Client-side text search & district filtering if district selected from map
  const filteredReports = useMemo(() => {
    if (!reportsData?.items || !Array.isArray(reportsData.items)) return [];
    let items = reportsData.items;

    if (selectedDistrict) {
      const target = selectedDistrict.toLowerCase().trim();
      items = items.filter((r) => {
        const dist = r.district || r.upazila?.district;
        const distNameEn = (dist?.nameEn || '').toLowerCase().trim();
        const distNameBn = dist?.nameBn || '';
        return (
          distNameEn === target ||
          distNameEn.includes(target) ||
          target.includes(distNameEn) ||
          distNameBn.includes(selectedDistrict)
        );
      });
    }

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      items = items.filter((r) => {
        const dist = r.district || r.upazila?.district;
        const div = r.division || r.upazila?.district?.division;
        return (
          (r.id || '').toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q) ||
          (r.department?.nameEn || '').toLowerCase().includes(q) ||
          (r.department?.nameBn || '').includes(q) ||
          (r.complaintType?.nameEn || '').toLowerCase().includes(q) ||
          (r.complaintType?.nameBn || '').includes(q) ||
          (r.upazila?.nameEn || '').toLowerCase().includes(q) ||
          (r.upazila?.nameBn || '').includes(q) ||
          (dist?.nameEn || '').toLowerCase().includes(q) ||
          (dist?.nameBn || '').includes(q) ||
          (div?.nameEn || '').toLowerCase().includes(q) ||
          (div?.nameBn || '').includes(q)
        );
      });
    }

    return items;
  }, [reportsData, selectedDistrict, filters.search]);

  const totalReportsCount = heatmapData?.meta?.totalReports || reportsData?.meta?.total || 0;
  const totalUpazilasCount = heatmapData?.meta?.activeUpazilas || 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      {/* Top Header */}
      <Header />

      {/* Breaking Live Incident Broadcast Ticker */}
      <LiveTicker />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8">
        {/* Hero & Platform Stats Ledger */}
        <section className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#131929] dark:bg-linear-to-b dark:from-[#131929] dark:to-[#0B0F17] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm dark:shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/5 dark:bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-mono font-bold bg-red-500/10 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20 dark:border-red-500/30">
                <ShieldCheck className="w-4 h-4 text-red-500" />
                <span>{t.tagline}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                {lang === 'bn' ? (
                  <>
                    জনগণের চোখ, <span className="text-red-600 dark:text-red-500">দুর্নীতির বিরুদ্ধে</span> নির্ভীক খতিয়ান
                  </>
                ) : (
                  <>
                    The Forensic Ledger of <span className="text-red-600 dark:text-red-500">Civic Accountability</span>
                  </>
                )}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'কোনো মধ্যস্থতাকারী বা পরিচয়ের ঝুঁকি ছাড়াই সরকারি দপ্তরের ঘুষ, অনিয়ম ও হয়রানির তথ্য সরাসরি জনসম্মুখে প্রকাশ করুন।'
                  : 'Report institutional extortion, bribery, and civil misconduct directly to an encrypted, transparent public ledger.'}
              </p>
            </div>

            {/* Quick Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 w-full lg:w-auto shrink-0">
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold">{t.statTotalReports}</span>
                <span className="text-3xl sm:text-4xl font-bold font-mono text-slate-900 dark:text-white my-1">
                  {toBanglaNumber(totalReportsCount)}
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'সরাসরি আপডেটেড' : 'Real-time'}
                </span>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold">{t.statActiveUpazilas}</span>
                <span className="text-3xl sm:text-4xl font-bold font-mono text-amber-600 dark:text-amber-400 my-1">
                  {toBanglaNumber(totalUpazilasCount || 64)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {lang === 'bn' ? '৬৪ জেলার আওতায়' : 'Across 64 Districts'}
                </span>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 col-span-2 sm:col-span-1 flex flex-col justify-between">
                <div>
                  <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold">{t.statIntegrityScore}</span>
                  <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-600 dark:text-emerald-400 my-1">
                    {toBanglaNumber(98)}%
                  </div>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {lang === 'bn' ? 'নাগরিক দ্বারা সমর্থিত' : 'Community verified'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic 2-Column Split: Map vs Live Public Ledger Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Spatial Heatmap Card (Sticky Desktop) */}
          <div id="map" className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <BangladeshMap
              selectedDistrict={selectedDistrict}
              onSelectDistrict={handleMapDistrictSelect}
              selectedDepartmentId={filters.departmentId}
            />
          </div>

          {/* Right Column: Cascading Filters & Public Ledger Feed */}
          <div className="lg:col-span-7 space-y-5">
            {/* Search & Location Filters */}
            <FeedFilters
              filters={filters}
              onFilterChange={(newFilters) => {
                setFilters(newFilters);
                setPage(1);
              }}
            />

            {/* Active District Filter Notification Banner */}
            {selectedDistrict && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-600 dark:text-red-400 font-semibold animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-500 animate-bounce" />
                  <span>
                    {lang === 'bn'
                      ? `'${selectedDistrict}' জেলার ঘটনাগুলো প্রদর্শিত হচ্ছে`
                      : `Displaying incidents in ${selectedDistrict} District`}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedDistrict(null)}
                  className="hover:underline text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {lang === 'bn' ? 'সকল জেলা দেখুন' : 'Show All Districts'}
                </button>
              </div>
            )}

            {/* Feed Section Title */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                  <Radio className="w-5 h-5 text-red-500 animate-pulse shrink-0" />
                  {t.feedTitle}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.feedSubtitle}</p>
              </div>

              <Link href="/report" className="hidden sm:inline-flex">
                <Button
                  variant="signal"
                  size="md"
                  className="text-sm sm:text-base font-semibold"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  <span>{t.navSubmit}</span>
                </Button>
              </Link>
            </div>

            {/* Reports List */}
            {loadingReports ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="p-5 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm"
                  >
                    <div className="flex justify-between">
                      <Skeleton className="w-32 h-5" />
                      <Skeleton className="w-20 h-5" />
                    </div>
                    <Skeleton className="w-48 h-4" />
                    <Skeleton className="w-full h-12" />
                    <div className="flex justify-between pt-2">
                      <Skeleton className="w-24 h-6" />
                      <Skeleton className="w-16 h-6" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredReports.length > 0 ? (
              <div className="space-y-4">
                {filteredReports.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}

                {/* Pagination Bar */}
                {reportsData?.meta && reportsData.meta.total > limit && (
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/10">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      aria-label={lang === 'bn' ? 'পূর্ববর্তী পৃষ্ঠা' : 'Previous page'}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      {lang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
                    </Button>

                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold">
                      {lang === 'bn'
                        ? `পৃষ্ঠা ${toBanglaNumber(page)}`
                        : `Page ${page}`}
                    </span>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!reportsData.meta.hasNext}
                      onClick={() => setPage((p) => p + 1)}
                      aria-label={lang === 'bn' ? 'পরবর্তী পৃষ্ঠা' : 'Next page'}
                    >
                      {lang === 'bn' ? 'পরবর্তী' : 'Next'}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-16 text-center rounded-2xl bg-white dark:bg-[#121824]/50 border border-dashed border-slate-300 dark:border-white/15 p-8 space-y-3">
                <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto opacity-80" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {t.noReportsFound}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {t.noReportsMatching}
                </p>
                <div className="pt-2">
                  <Link href="/report" aria-label={t.navSubmit}>
                    <Button
                      variant="signal"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-1.5" />
                      {lang === 'bn' ? 'প্রথম অভিযোগটি আপনিই করুন' : 'Be the first to file'}
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating / Bottom Drawer for Incident Submission */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <div className="flex items-center gap-2 text-red-500">
              <Sparkles className="w-5 h-5" />
              <SheetTitle>{t.formTitle}</SheetTitle>
            </div>
            <SheetDescription>{t.formSubtitle}</SheetDescription>
          </SheetHeader>

          {isDrawerOpen && <CascadingReportForm onSuccess={() => setIsDrawerOpen(false)} />}
        </SheetContent>
      </Sheet>

      {/* Mobile Bottom Dock Navigation */}
      <BottomNav onOpenReportDrawer={() => setIsDrawerOpen(true)} />
    </div>
  );
}
