'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import {
  Flame,
  FileText,
  MapPin,
  Landmark,
  ArrowUpRight,
  AlertTriangle,
  Plus,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BottomNav } from '@/components/common/BottomNav';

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
  const { data: reportsData, isLoading: loadingReports, isError, refetch } = useQuery({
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
    queryKey: ['heatmap', undefined],
    queryFn: () => api.getHeatmap(),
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
          (distNameEn && target.includes(distNameEn)) ||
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

  const bn = lang === 'bn';
  const stats = [
    {icon: FileText, label: bn ? 'মোট অভিযোগ' : 'Total reports', value: heatmapData?.meta.totalReports},
    {icon: MapPin, label: bn ? 'সক্রিয় জেলা' : 'Districts reporting', value: heatmapData && new Set(heatmapData.points.filter(p => p.reportCount).map(p => p.districtNameEn || p.districtNameBn).filter(Boolean)).size},
    {icon: Landmark, label: bn ? 'সক্রিয় উপজেলা' : 'Active upazilas', value: heatmapData?.points.filter(p => p.reportCount > 0).length},
  ];

  return (
    <div className="home">
      <Header/>
      <main>
        <section className="landscape">
          <div className="wrap">
            <div className="intro">
              <div className="eyebrow"><ShieldCheck size={18}/>{bn ? 'বেনামী নাগরিক অভিযোগ প্ল্যাটফর্ম' : 'Anonymous civic reporting'}</div>
              <h1>{bn ? 'দুর্নীতি দেখেছেন?' : 'Seen corruption?'}<br/><em>{bn ? 'নির্ভয়ে বলুন।' : 'Speak up.'}</em></h1>
              <p>{bn ? 'সরকারি সেবা নিতে গিয়ে ঘুষ, হয়রানি বা অনিয়মের মুখোমুখি হলে নিজের নাম প্রকাশ না করেই জানান।' : 'If you faced bribery, harassment or misconduct while using a public service, share what happened without giving your name.'}</p>
              <Link href="/report" className="cta">{bn ? 'অভিযোগ করুন' : 'File a report'}<ArrowUpRight size={19}/></Link>
              <Link className="guide" href="/how-it-works">{bn ? 'কীভাবে কাজ করে?' : 'How it works'}</Link>
            </div>
          </div>
        </section>
        <div className="wrap">
          <dl className="metrics">
            {stats.map(({icon: Icon, label, value}) => <div key={label}>
              <dt><Icon size={22}/>{label}</dt>
              <dd>{value == null ? '—' : toBanglaNumber(value)}</dd>
            </div>)}
          </dl>
          <div className="columns">
          <section className="space-y-4 min-w-0">
            <h2>{bn ? 'সাম্প্রতিক অভিযোগ' : 'Recent reports'}</h2>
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

            {isError ? <div role="alert">{bn ? 'অভিযোগ লোড করা যায়নি।' : 'Could not load reports.'} <Button onClick={() => refetch()}>{bn ? 'আবার চেষ্টা করুন' : 'Retry'}</Button></div> : loadingReports ? (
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
          </section>
          <aside id="map">
            <BangladeshMap
              selectedDistrict={selectedDistrict}
              onSelectDistrict={handleMapDistrictSelect}
              selectedDepartmentId={filters.departmentId}
            />
          </aside>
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
