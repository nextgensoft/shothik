'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Flame,
  ShieldCheck,
  MapPin,
  TrendingUp,
  Radio,
  Search,
  Filter,
  ArrowUpRight,
  Plus,
  AlertTriangle,
  Building2,
  Calendar,
  Activity,
  Layers,
  ChevronRight,
  BarChart3,
  Globe2,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Clock,
  ChevronDown,
  Banknote,
  Coins,
  Scale,
  PieChart,
  ShieldAlert,
  ArrowDownRight,
  FileSpreadsheet,
} from 'lucide-react';
import { BANGLADESH_DISTRICTS, DistrictGeo } from '@/lib/bangladesh-geo';
import { useI18n } from '@/lib/i18n';
import { api } from '@/lib/api';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { BottomNav } from '@/components/common/BottomNav';
import { BangladeshMap } from '@/components/map/BangladeshMap';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatIncidentDateTime } from '@/lib/date-utils';

export default function HeatmapObservatoryPage() {
  const { lang, t, toBanglaNumber } = useI18n();
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | undefined>(undefined);
  const [districtSearch, setDistrictSearch] = useState('');
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');
  const [activeViewTab, setActiveViewTab] = useState<'map' | 'extortion-barometer' | 'divisions'>('map');

  // Fetch departments for sector filtering
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.getDepartments(),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch heatmap metrics (real-time updates)
  const { data: heatmapData, isLoading: loadingHeatmap } = useQuery({
    queryKey: ['heatmap', selectedDeptId],
    queryFn: () => api.getHeatmap(selectedDeptId),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch comprehensive financial stats
  const { data: financialStats, isLoading: loadingStats } = useQuery({
    queryKey: ['financial-stats'],
    queryFn: () => api.getFinancialStats(),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch reports for district dossier if district is selected
  const { data: reportsData, isLoading: loadingReports } = useQuery({
    queryKey: ['district-reports', selectedDistrict, selectedDeptId],
    queryFn: () =>
      api.getReports({
        limit: 20,
        departmentId: selectedDeptId,
      }),
    staleTime: 5 * 60 * 1000,
  });

  // Map aggregated stats per district
  const districtStatsMap = useMemo(() => {
    const map = new Map<
      string,
      {
        count: number;
        totalBribe: number;
        avgBribe: number;
        topDeptEn: string | null;
        topDeptBn: string | null;
        depts: Record<string, number>;
      }
    >();

    if (heatmapData?.points && Array.isArray(heatmapData.points)) {
      heatmapData.points.forEach((point) => {
        const districtName = point.districtNameEn || point.nameEn || '';
        const matched = BANGLADESH_DISTRICTS.find(
          (d) =>
            districtName &&
            (d.nameEn.toLowerCase() === districtName.toLowerCase() ||
              d.id.toLowerCase() === districtName.toLowerCase() ||
              districtName.toLowerCase().includes(d.nameEn.toLowerCase()) ||
              d.nameEn.toLowerCase().includes(districtName.toLowerCase()))
        );

        const key = matched ? matched.id : districtName.toLowerCase();
        const current = map.get(key) || {
          count: 0,
          totalBribe: 0,
          avgBribe: 0,
          topDeptEn: point.topDepartmentNameEn || point.topDepartment || null,
          topDeptBn: point.topDepartmentNameBn || point.topDepartmentBn || null,
          depts: {},
        };

        current.count += point.reportCount || 0;
        current.totalBribe += point.totalBribeAmount || 0;
        if (current.count > 0) {
          current.avgBribe = Math.round(current.totalBribe / current.count);
        }

        if (point.topDepartmentNameEn) {
          current.depts[point.topDepartmentNameEn] =
            (current.depts[point.topDepartmentNameEn] || 0) + (point.reportCount || 1);
        }
        map.set(key, current);
      });
    }

    return map;
  }, [heatmapData]);

  // Selected district metadata
  const activeDistrictData = useMemo(() => {
    if (!selectedDistrict) {
      return BANGLADESH_DISTRICTS.find((d) => d.id === 'dhaka') || BANGLADESH_DISTRICTS[0];
    }
    const target = selectedDistrict.toLowerCase();
    return (
      BANGLADESH_DISTRICTS.find(
        (d) =>
          d.nameEn.toLowerCase() === target ||
          d.id.toLowerCase() === target ||
          d.nameBn === selectedDistrict
      ) || BANGLADESH_DISTRICTS[0]
    );
  }, [selectedDistrict]);

  const activeDistrictStats = useMemo(() => {
    return (
      districtStatsMap.get(activeDistrictData.id) || {
        count: 0,
        totalBribe: 0,
        avgBribe: 0,
        topDeptEn: null,
        topDeptBn: null,
        depts: {},
      }
    );
  }, [districtStatsMap, activeDistrictData]);

  // Filtered reports for active district
  const districtReports = useMemo(() => {
    if (!reportsData?.items || !Array.isArray(reportsData.items)) return [];
    const target = activeDistrictData.nameEn.toLowerCase();
    return reportsData.items.filter((r) => {
      const dist = r.district || r.upazila?.district;
      const distNameEn = (dist?.nameEn || '').toLowerCase();
      return distNameEn === target || distNameEn.includes(target) || target.includes(distNameEn);
    });
  }, [reportsData, activeDistrictData]);

  // National Hotspot Rankings (Top 6 most severe districts by count)
  const rankedHotspots = useMemo(() => {
    const list = BANGLADESH_DISTRICTS.map((d) => {
      const stats = districtStatsMap.get(d.id);
      return {
        ...d,
        count: stats?.count || 0,
        totalBribe: stats?.totalBribe || 0,
        topDeptEn: stats?.topDeptEn || 'Administration',
        topDeptBn: stats?.topDeptBn || 'প্রশাসন',
      };
    });

    list.sort((a, b) => b.count - a.count);
    return list.slice(0, 6);
  }, [districtStatsMap]);

  // Division Aggregates
  const divisionStats = useMemo(() => {
    if (financialStats?.divisions && financialStats.divisions.length > 0) {
      return financialStats.divisions.map((d) => ({
        nameEn: d.nameEn,
        nameBn: d.nameBn,
        reportCount: d.reportCount,
        totalBribeAmount: d.totalBribeAmount,
        avgBribeAmount: d.avgBribeAmount,
      }));
    }

    const divMap: Record<string, { nameEn: string; nameBn: string; reportCount: number; totalBribeAmount: number; avgBribeAmount: number }> = {
      Dhaka: { nameEn: 'Dhaka', nameBn: 'ঢাকা', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Chittagong: { nameEn: 'Chittagong', nameBn: 'চট্টগ্রাম', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Rajshahi: { nameEn: 'Rajshahi', nameBn: 'রাজশাহী', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Khulna: { nameEn: 'Khulna', nameBn: 'খুলনা', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Barishal: { nameEn: 'Barishal', nameBn: 'বরিশাল', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Sylhet: { nameEn: 'Sylhet', nameBn: 'সিলেট', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Rangpur: { nameEn: 'Rangpur', nameBn: 'রংপুর', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
      Mymensingh: { nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0 },
    };

    BANGLADESH_DISTRICTS.forEach((d) => {
      const stats = districtStatsMap.get(d.id);
      if (stats && divMap[d.divisionEn]) {
        divMap[d.divisionEn].reportCount += stats.count;
        divMap[d.divisionEn].totalBribeAmount += stats.totalBribe;
      }
    });

    return Object.values(divMap).sort((a, b) => b.totalBribeAmount - a.totalBribeAmount);
  }, [districtStatsMap, financialStats]);

  // Search filtered districts for quick select
  const searchResults = useMemo(() => {
    if (!districtSearch.trim()) return [];
    const q = districtSearch.toLowerCase().trim();
    return BANGLADESH_DISTRICTS.filter(
      (d) =>
        d.nameEn.toLowerCase().includes(q) ||
        d.nameBn.includes(q) ||
        d.divisionEn.toLowerCase().includes(q) ||
        d.divisionBn.includes(q)
    ).slice(0, 5);
  }, [districtSearch]);

  const totalReportsCount = heatmapData?.meta?.totalReports || financialStats?.macro?.totalReports || 0;
  const activeUpazilasCount = heatmapData?.meta?.activeUpazilas || 64;

  const macroTotalBribe = financialStats?.macro?.totalBribeAmount || 0;
  const macroAvgBribe = financialStats?.macro?.avgBribeAmount || 0;
  const macroMaxBribe = financialStats?.macro?.maxBribeAmount || 0;
  const macroBribePercentage = financialStats?.macro?.bribePercentageOfReports || 0;

  const lossTypeLabels: Record<string, { bn: string; en: string; descBn: string; descEn: string; color: string }> = {
    DIRECT_BRIBE: {
      bn: 'সরাসরি ঘুষ',
      en: 'Direct Bribe',
      descBn: 'সেবা পাওয়ার জন্য নগদ অর্থ দাবি',
      descEn: 'Cash demand for mandatory public service',
      color: 'border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10',
    },
    SPEED_MONEY: {
      bn: 'স্পিড মানি',
      en: 'Speed Money',
      descBn: 'ফাইল সচল ও দ্রুত নিষ্পত্তির অর্থ',
      descEn: 'Expedited processing fee',
      color: 'border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10',
    },
    EXTORTION: {
      bn: 'চাঁদাবাজি',
      en: 'Extortion',
      descBn: 'ভয়ভীতি ও ক্ষমতার অপব্যবহারে আদায়',
      descEn: 'Forced payment under coercive threat',
      color: 'border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10',
    },
    UNOFFICIAL_FEE: {
      bn: 'অঘোষিত বাড়তি ফি',
      en: 'Unofficial Fee',
      descBn: 'অফিসিয়াল রশিদের বাইরে বাড়তি খরচ',
      descEn: 'Unreceipted counter surcharges',
      color: 'border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/10',
    },
    HARASSMENT_COST: {
      bn: 'হয়রানি খরচ',
      en: 'Harassment Cost',
      descBn: 'ঘোরাঘুরি ও অযথা বিলম্বের আর্থিক ক্ষতি',
      descEn: 'Financial losses from administrative delays',
      color: 'border-slate-500/30 text-slate-600 dark:text-slate-400 bg-slate-500/10',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-12 transition-colors font-sans">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'দুর্নীতি হিটম্যাপ ও পর্যবেক্ষণ' : 'Corruption Heatmap & Observatory',
            url: '/heatmap',
          },
        ]}
      />
      <Header />

      {/* ── Main Container (Fluid Full Screen with Ultra-wide Optimization) ── */}
      <main className="flex-1 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8">
        {/* ── Hero & Platform Stats Ledger (Includes Macro Financial Extortion Metrics) ── */}
        <section className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#131929] dark:bg-linear-to-b dark:from-[#131929] dark:to-[#0B0F17] border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-sm dark:shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/5 dark:bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-mono font-semibold bg-red-500/10 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20 dark:border-red-500/30">
                <MapPin className="w-4 h-4 text-red-500" />
                <span>
                  {lang === 'bn'
                    ? '৬৪ জেলার রিয়েল-টাইম দুর্নীতি ও আর্থিক চাঁদাবাজি মানচিত্র'
                    : '64-District Real-Time Territorial & Financial Corruption Observatory'}
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                {lang === 'bn' ? (
                  <>
                    সারাদেশের দুর্নীতির মানচিত্র, <span className="text-red-600 dark:text-red-500">কারা কত হাতিয়ে নিচ্ছে</span> জানুন
                  </>
                ) : (
                  <>
                    National Corruption Heatmap: <span className="text-red-600 dark:text-red-500">Forensic Extortion Radar</span>
                  </>
                )}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'কোন সরকারি দপ্তরে এবং কোন জেলায় নাগরিকরা কত টাকার ঘুষ ও চাঁদাবাজির শিকার হচ্ছেন—তার প্রত্যক্ষ আর্থিক ও ভৌগোলিক খতিয়ান। শতভাগ সত্য, নিরপেক্ষ ও আইপি-বিহীন নাগরিক নজরদারি।'
                  : 'Track documented bribery sums, department extortion rankings, and territorial blackspots across Bangladesh. Transparent, citizen-verified, zero-IP logging forensic intelligence.'}
              </p>
            </div>

            {/* Quick Financial & Operational Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full lg:w-auto shrink-0">
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1.5">
                  <Banknote className="w-4 h-4 text-emerald-500" />
                  {lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ/ক্ষতি' : 'Total Extorted BDT'}
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-2">
                  ৳{toBanglaNumber(macroTotalBribe.toLocaleString('en-IN'))}
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'নাগরিক খতিয়ান' : 'Documented'}
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold">
                  {lang === 'bn' ? 'গড় ঘুষের পরিমাণ' : 'Avg Demand / Incident'}
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-2">
                  ৳{toBanglaNumber(macroAvgBribe.toLocaleString('en-IN'))}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {lang === 'bn' ? 'প্রতি নাগরিক ক্ষতি' : 'Per Incident Demand'}
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold">
                  {lang === 'bn' ? 'আর্থিক চাঁদাবাজির হার' : 'Bribery Incidents'}
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-2">
                  {toBanglaNumber(macroBribePercentage)}%
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {lang === 'bn' ? 'মোট অভিযোগের মধ্যে' : 'Of All Reports'}
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                <div>
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold">
                    {lang === 'bn' ? 'নথিভুক্ত মোট অভিযোগ' : 'Total Reports'}
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white mt-2">
                    {toBanglaNumber(totalReportsCount)}
                  </div>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {lang === 'bn' ? '৬৪ জেলায় বিস্তৃত' : 'Across 64 Districts'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation View Switcher Pills */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#0B0F17] p-1.5 rounded-xl border border-slate-200 dark:border-white/10">
              <button
                onClick={() => setActiveViewTab('map')}
                className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeViewTab === 'map'
                    ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                <span>{lang === 'bn' ? 'ভৌগোলিক মানচিত্র' : 'Territorial Map'}</span>
              </button>

              <button
                onClick={() => setActiveViewTab('extortion-barometer')}
                className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeViewTab === 'extortion-barometer'
                    ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Scale className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{lang === 'bn' ? 'দপ্তরভিত্তিক চাঁদাবাজি ব্যারোমিটার' : 'Department Extortion Barometer'}</span>
                <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-500 font-mono font-bold">
                  {lang === 'bn' ? 'নতুন' : 'NEW'}
                </span>
              </button>

              <button
                onClick={() => setActiveViewTab('divisions')}
                className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeViewTab === 'divisions'
                    ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Globe2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{lang === 'bn' ? 'বিভাগ ও জেলা পরিসংখ্যান' : 'Division & District Ledgers'}</span>
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2 font-mono font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{lang === 'bn' ? 'সর্বোচ্চ একক নথিভুক্ত ঘুষ:' : 'Max Incident Recorded:'}</span>
              <span className="font-mono font-bold text-red-600 dark:text-red-400 text-sm sm:text-base">
                ৳{toBanglaNumber(macroMaxBribe.toLocaleString('en-IN'))}
              </span>
            </div>
          </div>
        </section>

        {/* ── CONDITIONAL VIEW TABS ── */}

        {/* ── TAB 1: TERRITORIAL INTERACTIVE MAP & DISTRICT DOSSIER ── */}
        {activeViewTab === 'map' && (
          <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
            {/* Centerpiece Interactive Map */}
            <section className="w-full">
              <BangladeshMap
                selectedDistrict={selectedDistrict}
                onSelectDistrict={setSelectedDistrict}
                selectedDepartmentId={selectedDeptId}
              />
            </section>

            {/* District Search Bar */}
            <section className="relative max-w-2xl mx-auto w-full">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'জেলা বা বিভাগের নাম লিখে সার্চ করুন (যেমন: ঢাকা, সিলেট, কুমিল্লা)...'
                      : 'Type to search any district or division (e.g. Dhaka, Sylhet)...'
                  }
                  className="w-full pl-11 pr-10 py-3 text-xs sm:text-sm rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 shadow-sm transition-all"
                />
                {districtSearch && (
                  <button
                    onClick={() => setDistrictSearch('')}
                    className="absolute right-3.5 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Instant Search Results Dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 p-2 rounded-2xl bg-white dark:bg-[#131929] border border-slate-200 dark:border-white/10 shadow-2xl z-50 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                  {searchResults.map((d) => {
                    const stats = districtStatsMap.get(d.id);
                    const count = stats?.count || 0;
                    return (
                      <button
                        key={d.id}
                        onClick={() => {
                          setSelectedDistrict(d.nameEn);
                          setDistrictSearch('');
                        }}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                            <MapPin className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {lang === 'bn' ? d.nameBn : d.nameEn}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-2">
                              ({lang === 'bn' ? `${d.divisionBn} বিভাগ` : `${d.divisionEn} Division`})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {count > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-500/15 text-red-600 dark:text-red-400">
                              {toBanglaNumber(count)} {lang === 'bn' ? 'টি ঘটনা' : 'reports'}
                            </span>
                          )}
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* District Forensic Dossier (Enhanced with Financial Figures) */}
            <section id="district-dossier" className="w-full space-y-5 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-6 h-6 text-red-500 shrink-0" />
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                      {lang === 'bn'
                        ? `${activeDistrictData.nameBn} জেলা অপরাধ ও আর্থিক খতিয়ান`
                        : `${activeDistrictData.nameEn} District Forensic & Financial Dossier`}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang === 'bn'
                        ? `${activeDistrictData.divisionBn} বিভাগীয় অঞ্চল গোয়েন্দা খতিয়ান`
                        : `${activeDistrictData.divisionEn} Division Forensic Intelligence Record`}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-mono font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                  <Flame className="w-4 h-4" />
                  <span>
                    {activeDistrictStats.count >= 10
                      ? lang === 'bn'
                        ? 'তীব্র হটস্পট'
                        : 'Critical'
                      : activeDistrictStats.count >= 3
                      ? lang === 'bn'
                        ? 'মাঝারি ঝুঁকি'
                        : 'Moderate'
                      : lang === 'bn'
                      ? 'শান্ত এলাকা'
                      : 'Low Risk'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Severity Matrix, BDT stats & Sector Breakdown */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
                    {/* Threat Density Meter */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">
                          {lang === 'bn' ? 'দুর্নীতি ঘনত্ব সূচক' : 'Corruption Density Score'}
                        </span>
                        <span className="font-mono text-red-600 dark:text-red-400 font-bold text-sm sm:text-base">
                          {toBanglaNumber(Math.min(activeDistrictStats.count * 12 + 10, 99))}/{toBanglaNumber(100)}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-red-600 bg-linear-to-r from-amber-500 via-orange-500 to-red-600 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(activeDistrictStats.count * 12 + 10, 100)}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* 3 Stats Cards with BDT Extortion */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {lang === 'bn' ? 'নথিভুক্ত অভিযোগ' : 'Logged Incidents'}
                        </span>
                        <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
                          {toBanglaNumber(activeDistrictStats.count)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {lang === 'bn' ? 'মোট চাঁদাবাজি (টাকা)' : 'Total Bribe BDT'}
                        </span>
                        <div className="text-base sm:text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 truncate">
                          ৳{toBanglaNumber(activeDistrictStats.totalBribe.toLocaleString('en-IN'))}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5 col-span-2 sm:col-span-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {lang === 'bn' ? 'প্রধান ঝুঁকিপূর্ণ খাত' : 'Top Sector'}
                        </span>
                        <div className="text-xs sm:text-sm font-bold text-red-600 dark:text-red-400 mt-1 truncate">
                          {activeDistrictStats.count > 0
                            ? lang === 'bn'
                              ? activeDistrictStats.topDeptBn || 'প্রশাসন ও ভূমি'
                              : activeDistrictStats.topDeptEn || 'Administration'
                            : lang === 'bn'
                            ? 'কোনোটি নয়'
                            : 'None'}
                        </div>
                      </div>
                    </div>

                    {/* Top Affected Sectors in District */}
                    {Object.keys(activeDistrictStats.depts).length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/5">
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          {lang === 'bn' ? 'দপ্তরভিত্তিক অভিযোগের বিস্তার' : 'Sector Breakdown'}
                        </span>
                        <div className="space-y-2">
                          {Object.entries(activeDistrictStats.depts).map(([deptName, cnt]) => (
                            <div
                              key={deptName}
                              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B0F17] text-sm"
                            >
                              <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[200px]">
                                {deptName}
                              </span>
                              <span className="font-mono font-bold text-red-600 dark:text-red-400">
                                {toBanglaNumber(cnt)} {lang === 'bn' ? 'টি' : 'reports'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* CTA: File Incident in this District */}
                    <div className="pt-2">
                      <Link href={`/report?district=${encodeURIComponent(activeDistrictData.nameEn)}`}>
                        <Button variant="signal" size="lg" className="w-full justify-center shadow-lg shadow-red-600/20 text-sm sm:text-base font-bold">
                          <Plus className="w-4 h-4 mr-2" />
                          <span>
                            {lang === 'bn'
                              ? `${activeDistrictData.nameBn} জেলায় নতুন অভিযোগ দাখিল করুন`
                              : `File New Complaint in ${activeDistrictData.nameEn}`}
                          </span>
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Right Column: Recent Incident Logs for Selected District with Bribe Badges */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                        <Clock className="w-4 h-4 text-red-500 shrink-0" />
                        <span>
                          {lang === 'bn'
                            ? `${activeDistrictData.nameBn} জেলার সাম্প্রতিক ঘটনা খতিয়ান`
                            : `Recent Incidents in ${activeDistrictData.nameEn}`}
                        </span>
                      </h3>
                      <span className="text-xs sm:text-sm font-mono text-slate-400 font-semibold">
                        {toBanglaNumber(districtReports.length)} {lang === 'bn' ? 'টি ঘটনা' : 'incidents'}
                      </span>
                    </div>

                    {loadingReports ? (
                      <div className="p-8 text-center text-sm text-slate-400">
                        {lang === 'bn' ? 'তথ্য লোড হচ্ছে...' : 'Loading incidents...'}
                      </div>
                    ) : districtReports.length > 0 ? (
                      <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                        {districtReports.map((report) => {
                          const department = report.department;
                          const complaintType = report.complaintType;

                          return (
                            <div
                              key={report.id}
                              className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5 space-y-2.5 hover:border-slate-300 dark:hover:border-white/10 transition-colors"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {department && (
                                    <span className="px-2.5 py-0.5 rounded text-xs sm:text-sm font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                                      {lang === 'bn' ? department.nameBn : department.nameEn}
                                    </span>
                                  )}
                                  {complaintType && (
                                    <span className="px-2 py-0.5 rounded text-xs text-slate-600 dark:text-slate-400 bg-slate-200/60 dark:bg-white/5 font-medium">
                                      {lang === 'bn' ? complaintType.nameBn : complaintType.nameEn}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  {report.bribeAmount !== undefined && report.bribeAmount !== null && report.bribeAmount > 0 && (
                                    <span className="px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                                      <Banknote className="w-3.5 h-3.5" />
                                      ৳{toBanglaNumber(report.bribeAmount.toLocaleString('en-IN'))}
                                    </span>
                                  )}
                                  <span className="text-xs font-mono text-slate-400">
                                    {new Date(report.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                                  </span>
                                </div>
                              </div>

                              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed font-sans">
                                {report.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-8 text-center rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-dashed border-slate-200 dark:border-white/5 space-y-2">
                        <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto opacity-70" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {lang === 'bn'
                            ? `${activeDistrictData.nameBn} জেলায় এই খাতে কোনো সক্রিয় অভিযোগ নেই`
                            : `No active reports in ${activeDistrictData.nameEn} under selected sector`}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ── TAB 2: INNOVATIVE DEPARTMENT EXTORTION BAROMETER ── */}
        {activeViewTab === 'extortion-barometer' && (
          <section className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Scale className="w-6 h-6 text-amber-500 shrink-0" />
                  <span>
                    {lang === 'bn'
                      ? 'দপ্তরভিত্তিক ঘুষ ও চাঁদাবাজি ব্যারোমিটার (কোন দপ্তরে কত লেনদেন)'
                      : 'National Department Extortion & Bribery Barometer'}
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'সরকারি সেবা পেতে নাগরিকদের কাছ থেকে আদায়কৃত অবৈধ অর্থের জাতীয় শতকরা হার ও দপ্তরভিত্তিক র‌্যাংকিং'
                    : 'Ranking ministries & departments by total documented extortion volume and share of national bribery.'}
                </p>
              </div>

              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 font-mono font-semibold">
                <span className="text-amber-600 dark:text-amber-400">
                  {toBanglaNumber(financialStats?.departments?.length || 0)} {lang === 'bn' ? 'টি দপ্তর তালিকাভুক্ত' : 'Departments Analyzed'}
                </span>
              </div>
            </div>

            {/* Extortion Department Rankings Ledger */}
            <div className="grid grid-cols-1 gap-3.5">
              {financialStats?.departments && financialStats.departments.length > 0 ? (
                financialStats.departments.map((dept, index) => {
                  const sharePercentage = dept.shareOfTotal || 0;
                  const isTopRanked = index === 0 && dept.totalBribeAmount > 0;

                  return (
                    <div
                      key={dept.departmentId}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                        isTopRanked
                          ? 'bg-red-500/5 dark:bg-red-950/20 border-red-500/30 shadow-md'
                          : 'bg-white dark:bg-[#121824] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Rank + Department Info */}
                        <div className="flex items-start sm:items-center gap-3.5">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-sm sm:text-base ${
                              index === 0
                                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                                : index === 1
                                ? 'bg-amber-500 text-white'
                                : index === 2
                                ? 'bg-orange-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            #{toBanglaNumber(index + 1)}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                                {lang === 'bn' ? dept.nameBn : dept.nameEn}
                              </h3>
                              {isTopRanked && (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30">
                                  {lang === 'bn' ? 'সর্বোচ্চ ঝুঁকিপূর্ণ খাত' : 'Top Extortion Sector'}
                                </span>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                              {dept.topComplaintType ? (lang === 'bn' ? dept.topComplaintType.nameBn : dept.topComplaintType.nameEn) : (lang === 'bn' ? 'সাধারণ সেবা' : 'Civic Services')} • {toBanglaNumber(dept.reportCount)} {lang === 'bn' ? 'টি নথিভুক্ত ঘটনা' : 'documented incidents'}
                            </p>
                          </div>
                        </div>

                        {/* Financial Metrics Strip */}
                        <div className="grid grid-cols-3 gap-3 sm:gap-6 bg-slate-50 dark:bg-[#0B0F17] p-3.5 rounded-xl border border-slate-200 dark:border-white/5 shrink-0">
                          <div>
                            <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono block">
                              {lang === 'bn' ? 'মোট লেনদেন' : 'Total BDT'}
                            </span>
                            <span className="font-mono font-bold text-sm sm:text-base text-emerald-600 dark:text-emerald-400">
                              ৳{toBanglaNumber(dept.totalBribeAmount.toLocaleString('en-IN'))}
                            </span>
                          </div>

                          <div>
                            <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono block">
                              {lang === 'bn' ? 'গড় দাবি' : 'Avg Demand'}
                            </span>
                            <span className="font-mono font-bold text-sm sm:text-base text-amber-600 dark:text-amber-400">
                              ৳{toBanglaNumber(dept.avgBribeAmount.toLocaleString('en-IN'))}
                            </span>
                          </div>

                          <div>
                            <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono block">
                              {lang === 'bn' ? 'জাতীয় অংশ' : 'National Share'}
                            </span>
                            <span className="font-mono font-bold text-sm sm:text-base text-red-600 dark:text-red-400">
                              {toBanglaNumber(sharePercentage)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Visual Bar of Share */}
                      <div className="mt-3.5 space-y-1">
                        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              index === 0
                                ? 'bg-red-600'
                                : index === 1
                                ? 'bg-amber-500'
                                : index === 2
                                ? 'bg-orange-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.max(sharePercentage, 2)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-sm text-slate-400">
                  {lang === 'bn' ? 'দপ্তরভিত্তিক কোনো আর্থিক তথ্য পাওয়া যায়নি।' : 'No department financial data logged yet.'}
                </div>
              )}
            </div>

            {/* Financial Loss Types Explanatory Matrix */}
            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-500" />
                <span>{lang === 'bn' ? 'দুর্নীতি ও আর্থিক ক্ষতির শ্রেণিবিভাগ' : 'Classification of Documented Financial Losses'}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {Object.entries(lossTypeLabels).map(([key, item]) => (
                  <div key={key} className={`p-4 rounded-xl border ${item.color} space-y-1.5`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm sm:text-base">
                        {lang === 'bn' ? item.bn : item.en}
                      </span>
                      <span className="text-xs font-mono uppercase opacity-75 font-semibold">
                        {key}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {lang === 'bn' ? item.descBn : item.descEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── TAB 3: DIVISION & DISTRICT ECONOMIC BLACKSPOTS ── */}
        {activeViewTab === 'divisions' && (
          <section className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe2 className="w-6 h-6 text-emerald-500 shrink-0" />
                  <span>
                    {lang === 'bn'
                      ? '৮ বিভাগীয় ও জেলাভিত্তিক আর্থিক ক্ষত খতিয়ান'
                      : '8-Division & District Financial Blackspots'}
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'কোন বিভাগ ও কোন কোন জেলায় সবচেয়ে বেশি আর্থিক চাঁদাবাজি ঘটেছে তার সম্পূর্ণ তালিকা'
                    : 'Geographic distribution of bribery sums across 8 administrative divisions and top affected districts.'}
                </p>
              </div>
            </div>

            {/* 8 Divisions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {divisionStats.map((div, i) => (
                <div
                  key={div.nameEn}
                  className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-white">
                        {lang === 'bn' ? div.nameBn : div.nameEn}
                      </h3>
                      <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 uppercase font-mono font-medium">
                        {lang === 'bn' ? 'বিভাগ' : 'Division'}
                      </span>
                    </div>

                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 font-mono font-bold text-sm sm:text-base flex items-center justify-center">
                      #{toBanglaNumber(i + 1)}
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-2.5 border-t border-slate-100 dark:border-white/5 text-sm sm:text-base">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ:' : 'Total Bribery:'}
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ৳{toBanglaNumber(div.totalBribeAmount.toLocaleString('en-IN'))}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'অভিযোগের সংখ্যা:' : 'Reports:'}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {toBanglaNumber(div.reportCount)} {lang === 'bn' ? 'টি' : 'incidents'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Top 10 Blackspot Districts by Bribery Volume */}
            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500 shrink-0" />
                  <span>{lang === 'bn' ? 'শীর্ষ ১০ আর্থিক হটস্পট জেলা (সর্বোচ্চ চাঁদাবাজি)' : 'Top 10 Bribery Blackspot Districts'}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {financialStats?.topDistricts && financialStats.topDistricts.length > 0 ? (
                  financialStats.topDistricts.map((dist, idx) => (
                    <button
                      key={dist.districtId || dist.nameEn}
                      onClick={() => {
                        setSelectedDistrict(dist.nameEn);
                        setActiveViewTab('map');
                      }}
                      className="text-left p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5 hover:border-red-500/40 transition-colors cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                          {lang === 'bn' ? dist.nameBn : dist.nameEn}
                        </span>
                        <span className="text-xs sm:text-sm font-mono font-bold text-red-600 dark:text-red-400">
                          #{toBanglaNumber(idx + 1)}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? `${dist.divisionNameBn} বিভাগ` : `${dist.divisionNameEn} Div`}
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex justify-between items-center text-sm">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ৳{toBanglaNumber(dist.totalBribeAmount.toLocaleString('en-IN'))}
                        </span>
                        <span className="font-mono text-slate-400 text-xs sm:text-sm font-medium">
                          {toBanglaNumber(dist.reportCount)} {lang === 'bn' ? 'টি' : 'rep'}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="col-span-full p-6 text-center text-sm text-slate-400">
                    {lang === 'bn' ? 'কোনো জেলাভিত্তিক তথ্য পাওয়া যায়নি।' : 'No district financial data logged.'}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
