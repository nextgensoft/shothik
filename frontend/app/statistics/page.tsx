'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Banknote,
  Scale,
  Building2,
  PieChart,
  Download,
  Search,
  Filter,
  ArrowUpDown,
  ChevronRight,
  Flame,
  ShieldCheck,
  Globe2,
  Layers,
  ArrowUpRight,
  Plus,
  Radio,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { BANGLADESH_DISTRICTS } from '@/lib/bangladesh-geo';
import { useI18n } from '@/lib/i18n';
import { api } from '@/lib/api';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { BottomNav } from '@/components/common/BottomNav';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function NationalStatisticsPage() {
  const { lang, t, toBanglaNumber } = useI18n();

  // ── Navigation & Filter State ──
  const [activeTab, setActiveTab] = useState<'executive' | 'divisions' | 'districts' | 'departments' | 'loss-types'>('executive');
  const [selectedDivisionFilter, setSelectedDivisionFilter] = useState<string>('ALL');
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [districtSortBy, setDistrictSortBy] = useState<'bribe' | 'count' | 'name'>('bribe');
  const [deptSortBy, setDeptSortBy] = useState<'bribe' | 'count' | 'avg'>('bribe');

  // ── Fetch Financial & Aggregate Stats ──
  const { data: financialStats, isLoading: loadingStats } = useQuery({
    queryKey: ['national-statistics-financial'],
    queryFn: () => api.getFinancialStats(),
    staleTime: 5 * 60 * 1000,
  });

  // ── Fetch Heatmap Geospatial Data ──
  const { data: heatmapData, isLoading: loadingHeatmap } = useQuery({
    queryKey: ['national-statistics-heatmap'],
    queryFn: () => api.getHeatmap(),
    staleTime: 5 * 60 * 1000,
  });

  // ── Macro Calculations ──
  const macro = financialStats?.macro || {
    totalReports: 0,
    totalBribeAmount: 0,
    avgBribeAmount: 0,
    maxBribeAmount: 0,
    reportCountWithBribe: 0,
    bribePercentageOfReports: 0,
    byLossType: [],
  };

  const totalReportsCount = heatmapData?.meta?.totalReports || macro.totalReports || 0;
  const activeUpazilasCount = heatmapData?.meta?.activeUpazilas || 64;

  // ── Map Aggregated Stats per District ──
  const districtStatsMap = useMemo(() => {
    const map = new Map<
      string,
      {
        count: number;
        totalBribe: number;
        avgBribe: number;
        topDeptEn: string | null;
        topDeptBn: string | null;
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
        };

        current.count += point.reportCount || 0;
        current.totalBribe += point.totalBribeAmount || 0;
        if (current.count > 0) {
          current.avgBribe = Math.round(current.totalBribe / current.count);
        }
        map.set(key, current);
      });
    }

    return map;
  }, [heatmapData]);

  // ── Unified 64 Districts Master Data ──
  const allDistrictsData = useMemo(() => {
    return BANGLADESH_DISTRICTS.map((d) => {
      const stats = districtStatsMap.get(d.id);
      return {
        id: d.id,
        nameEn: d.nameEn,
        nameBn: d.nameBn,
        divisionEn: d.divisionEn,
        divisionBn: d.divisionBn,
        reportCount: stats?.count || 0,
        totalBribeAmount: stats?.totalBribe || 0,
        avgBribeAmount: stats?.avgBribe || 0,
        topDeptEn: stats?.topDeptEn || 'Civic Services',
        topDeptBn: stats?.topDeptBn || 'সাধারণ সেবা',
      };
    });
  }, [districtStatsMap]);

  // ── Filtered & Sorted Districts ──
  const filteredDistricts = useMemo(() => {
    let list = [...allDistrictsData];

    if (selectedDivisionFilter !== 'ALL') {
      list = list.filter((d) => d.divisionEn.toLowerCase() === selectedDivisionFilter.toLowerCase());
    }

    if (districtSearchQuery.trim()) {
      const q = districtSearchQuery.toLowerCase().trim();
      list = list.filter(
        (d) =>
          d.nameEn.toLowerCase().includes(q) ||
          d.nameBn.includes(q) ||
          d.divisionEn.toLowerCase().includes(q) ||
          d.divisionBn.includes(q)
      );
    }

    list.sort((a, b) => {
      if (districtSortBy === 'bribe') return b.totalBribeAmount - a.totalBribeAmount;
      if (districtSortBy === 'count') return b.reportCount - a.reportCount;
      return a.nameEn.localeCompare(b.nameEn);
    });

    return list;
  }, [allDistrictsData, selectedDivisionFilter, districtSearchQuery, districtSortBy]);

  // ── Division Summary List ──
  const divisionList = useMemo(() => {
    if (financialStats?.divisions && financialStats.divisions.length > 0) {
      return financialStats.divisions;
    }

    const divMap: Record<string, { nameEn: string; nameBn: string; reportCount: number; totalBribeAmount: number; avgBribeAmount: number; shareOfTotal: number }> = {
      Dhaka: { nameEn: 'Dhaka', nameBn: 'ঢাকা', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Chattogram: { nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Rajshahi: { nameEn: 'Rajshahi', nameBn: 'রাজশাহী', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Khulna: { nameEn: 'Khulna', nameBn: 'খুলনা', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Barishal: { nameEn: 'Barishal', nameBn: 'বরিশাল', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Sylhet: { nameEn: 'Sylhet', nameBn: 'সিলেট', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Rangpur: { nameEn: 'Rangpur', nameBn: 'রংপুর', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
      Mymensingh: { nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', reportCount: 0, totalBribeAmount: 0, avgBribeAmount: 0, shareOfTotal: 0 },
    };

    let totalNationalBribe = 0;
    allDistrictsData.forEach((d) => {
      const divKey = d.divisionEn === 'Chittagong' ? 'Chattogram' : d.divisionEn;
      if (divMap[divKey]) {
        divMap[divKey].reportCount += d.reportCount;
        divMap[divKey].totalBribeAmount += d.totalBribeAmount;
        totalNationalBribe += d.totalBribeAmount;
      }
    });

    return Object.values(divMap).map((div) => {
      return {
        ...div,
        divisionId: div.nameEn.toLowerCase(),
        avgBribeAmount: div.reportCount > 0 ? Math.round(div.totalBribeAmount / div.reportCount) : 0,
        shareOfTotal: totalNationalBribe > 0 ? Number(((div.totalBribeAmount / totalNationalBribe) * 100).toFixed(1)) : 0,
      };
    }).sort((a, b) => b.totalBribeAmount - a.totalBribeAmount);
  }, [financialStats, allDistrictsData]);

  // ── Departments List ──
  const departmentsList = useMemo(() => {
    const list = financialStats?.departments ? [...financialStats.departments] : [];
    list.sort((a, b) => {
      if (deptSortBy === 'bribe') return b.totalBribeAmount - a.totalBribeAmount;
      if (deptSortBy === 'count') return b.reportCount - a.reportCount;
      return b.avgBribeAmount - a.avgBribeAmount;
    });
    return list;
  }, [financialStats, deptSortBy]);

  // ── Loss Types List ──
  const lossTypesList = useMemo(() => {
    return macro.byLossType || [];
  }, [macro]);

  // ── CSV Export Function ──
  const handleExportFullCsv = () => {
    const headers = 'District_En,District_Bn,Division_En,Division_Bn,Report_Count,Total_Bribe_BDT,Avg_Bribe_BDT,Top_Department\n';
    const rows = allDistrictsData
      .map(
        (d) =>
          `"${d.nameEn}","${d.nameBn}","${d.divisionEn}","${d.divisionBn}",${d.reportCount},${d.totalBribeAmount},${d.avgBribeAmount},"${d.topDeptEn}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shothik_national_statistics_${Date.now()}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-12 transition-colors font-sans">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'জাতীয় পরিসংখ্যান ও আর্থিক খতিয়ান' : 'National Statistics & Financial Ledger',
            url: '/statistics',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8">
        {/* ── Section 1: Hero & Macro Accountability Strip ── */}
        <section className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#131929] dark:bg-linear-to-b dark:from-[#131929] dark:to-[#0B0F17] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm dark:shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-mono font-bold bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/30">
                <BarChart3 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? 'জাতীয় দুর্নীতি, ঘুষ ও নাগরিক অভিযোগ উন্মুক্ত পরিসংখ্যান খতিয়ান'
                    : 'National Corruption Statistics & Financial Accountability Ledger'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                {lang === 'bn' ? (
                  <>
                    স্বচ্ছতার পূর্ণ খতিয়ান: <span className="text-emerald-600 dark:text-emerald-400">উপাত্ত ও চার্ট বিশ্লেষণে</span> সত্য জানুন
                  </>
                ) : (
                  <>
                    Open Data & Analytics: <span className="text-emerald-600 dark:text-emerald-400">Institutional Extortion Forensics</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'সারাদেশের ৮ বিভাগ, ৬৪ জেলা এবং প্রধান সরকারি দপ্তরসমূহে দুর্নীতির মাত্রা, নাগরিক ভোগান্তি ও আর্থিক ক্ষয়ক্ষতির সম্পূর্ণ রিয়েল-টাইম উন্মুক্ত উপাত্ত খতিয়ান। চার্ট, গ্রাফ ও পূর্ণাঙ্গ টেবিল সম্বলিত নিরপেক্ষ নাগরিক প্ল্যাটফর্ম।'
                  : 'Real-time open statistics on institutional bribery, territorial corruption densities, and public sector extortion across all 8 divisions, 64 districts, and key government departments.'}
              </p>
            </div>

            {/* Quick Export & Actions Strip */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full lg:w-auto shrink-0">
              <Button
                onClick={handleExportFullCsv}
                variant="outline"
                className="justify-center border-slate-200 dark:border-white/15 bg-white dark:bg-[#121824] hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-semibold shadow-xs py-2.5 px-4"
              >
                <Download className="w-4 h-4 mr-2 text-emerald-500 shrink-0" />
                <span>{lang === 'bn' ? 'সম্পূর্ণ ডেটা ডাউনলোড (CSV)' : 'Export Full Dataset (CSV)'}</span>
              </Button>

              <Link href="/report">
                <Button variant="signal" className="w-full justify-center text-sm sm:text-base font-bold shadow-lg shadow-red-600/20 py-2.5 px-4">
                  <Plus className="w-4 h-4 mr-1.5" />
                  <span>{lang === 'bn' ? 'অভিযোগ দাখিল করুন' : 'File Incident'}</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* 5 Macro KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mt-8 pt-6 border-t border-slate-200 dark:border-white/10">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
              <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold flex items-center justify-between">
                <span>{lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ' : 'Total Extorted'}</span>
                <Banknote className="w-4 h-4 text-emerald-500 shrink-0" />
              </span>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 my-1">
                ৳{toBanglaNumber(macro.totalBribeAmount.toLocaleString('en-IN'))}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {lang === 'bn' ? 'নাগরিক ক্ষতি' : 'Documented BDT'}
              </span>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
              <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold flex items-center justify-between">
                <span>{lang === 'bn' ? 'গড় দাবি / ঘটনা' : 'Avg Demand'}</span>
                <Scale className="w-4 h-4 text-amber-500 shrink-0" />
              </span>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-mono text-amber-600 dark:text-amber-400 my-1">
                ৳{toBanglaNumber(macro.avgBribeAmount.toLocaleString('en-IN'))}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {lang === 'bn' ? 'প্রতি নাগরিক দাবি' : 'Per Incident Demand'}
              </span>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
              <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold flex items-center justify-between">
                <span>{lang === 'bn' ? 'আর্থিক চাঁদাবাজির হার' : 'Bribery Ratio'}</span>
                <PieChart className="w-4 h-4 text-purple-500 shrink-0" />
              </span>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-mono text-purple-600 dark:text-purple-400 my-1">
                {toBanglaNumber(macro.bribePercentageOfReports)}%
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {lang === 'bn' ? 'অর্থ আদায় সংশ্লিষ্ট' : 'Of All Reported Cases'}
              </span>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
              <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold flex items-center justify-between">
                <span>{lang === 'bn' ? 'নথিভুক্ত মোট অভিযোগ' : 'Total Reports'}</span>
                <Radio className="w-4 h-4 text-red-500 shrink-0" />
              </span>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-mono text-slate-900 dark:text-white my-1">
                {toBanglaNumber(totalReportsCount)}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {lang === 'bn' ? '৬৪ জেলায় বিস্তৃত' : 'Verified Submissions'}
              </span>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B0F17]/80 border border-slate-200 dark:border-white/10 col-span-2 sm:col-span-1 flex flex-col justify-between">
              <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold flex items-center justify-between">
                <span>{lang === 'bn' ? 'আক্রান্ত অঞ্চল' : 'Active Hotspots'}</span>
                <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
              </span>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-mono text-cyan-600 dark:text-cyan-400 my-1">
                {toBanglaNumber(activeUpazilasCount)}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                {lang === 'bn' ? 'উপজেলা ও থানা' : 'Jurisdictions'}
              </span>
            </div>
          </div>
        </section>

        {/* ── Section 2: Tab Navigation Switcher ── */}
        <section className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
          <div className="flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-[#121824] p-1.5 rounded-xl border border-slate-200 dark:border-white/10">
            <button
              onClick={() => setActiveTab('executive')}
              className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'executive'
                  ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{lang === 'bn' ? 'সারসংক্ষেপ ড্যাশবোর্ড' : 'Executive Dashboard'}</span>
            </button>

            <button
              onClick={() => setActiveTab('divisions')}
              className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'divisions'
                  ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Globe2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{lang === 'bn' ? 'বিভাগীয় পরিসংখ্যান' : 'Division Analytics'}</span>
            </button>

            <button
              onClick={() => setActiveTab('districts')}
              className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'districts'
                  ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <MapPin className="w-4 h-4 text-red-500 shrink-0" />
              <span>{lang === 'bn' ? '৬৪ জেলা ডাটাবেজ' : '64-District Ledger'}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-500 font-mono font-bold">
                64
              </span>
            </button>

            <button
              onClick={() => setActiveTab('departments')}
              className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'departments'
                  ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>{lang === 'bn' ? 'দপ্তর ও মন্ত্রণালয়' : 'Departments & Ministries'}</span>
            </button>

            <button
              onClick={() => setActiveTab('loss-types')}
              className={`px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'loss-types'
                  ? 'bg-white dark:bg-[#1f293d] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <PieChart className="w-4 h-4 text-purple-500 shrink-0" />
              <span>{lang === 'bn' ? 'ক্ষতির ধরন ও শ্রেণিবিভাগ' : 'Loss Types'}</span>
            </button>
          </div>

          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2 font-mono font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{lang === 'bn' ? 'শতভাগ উন্মুক্ত নাগরিক উপাত্ত' : 'Public Domain Civic Data'}</span>
          </div>
        </section>

        {/* ── TAB 1: EXECUTIVE DASHBOARD (CHARTS + SUMMARY TABLES) ── */}
        {activeTab === 'executive' && (
          <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
            {/* Visual Charts Grid: Division Extortion Comparison vs Department Extortion Share */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Chart: Division Extortion & Incident Volume Comparison */}
              <div className="lg:col-span-7 p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3.5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span>{lang === 'bn' ? '৮ বিভাগীয় চাঁদাবাজি ও অভিযোগের অনুপাত' : '8-Division Bribery & Incident Volumes'}</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {lang === 'bn' ? 'বিভাগভিত্তিক মোট অর্থ ও অভিযোগ সংখ্যার তুলনামূলক চিত্র' : 'Side-by-side comparison of extortion (BDT) and complaint frequencies'}
                    </p>
                  </div>
                </div>

                {/* Custom High-Density Visual Horizontal Bar Chart */}
                <div className="space-y-4 pt-2">
                  {divisionList.map((div, index) => {
                    const maxBribeDiv = Math.max(...divisionList.map((d) => d.totalBribeAmount), 1);
                    const percentage = Math.round((div.totalBribeAmount / maxBribeDiv) * 100);

                    return (
                      <div key={div.nameEn} className="space-y-1.5 text-sm sm:text-base">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-6 font-mono text-xs sm:text-sm font-bold text-slate-400">
                              #{index + 1}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {lang === 'bn' ? div.nameBn : div.nameEn}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              ({toBanglaNumber(div.reportCount)} {lang === 'bn' ? 'টি ঘটনা' : 'reports'})
                            </span>
                          </div>

                          <div className="flex items-center gap-2 font-mono">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm sm:text-base">
                              ৳{toBanglaNumber(div.totalBribeAmount.toLocaleString('en-IN'))}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({toBanglaNumber(div.shareOfTotal)}%)
                            </span>
                          </div>
                        </div>

                        {/* Dual Bar Progress */}
                        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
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
                            style={{ width: `${Math.max(percentage, 3)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Chart: Department Extortion Donut / Share Matrix */}
              <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3.5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <Scale className="w-5 h-5 text-amber-500 shrink-0" />
                      <span>{lang === 'bn' ? 'দপ্তরভিত্তিক চাঁদাবাজির জাতীয় অংশ' : 'Department Extortion Share (%)'}</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {lang === 'bn' ? 'কোন খাতে অবৈধ অর্থের লেনদেন সবচেয়ে বেশি' : 'Share of total documented national bribery'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5 pt-1">
                  {departmentsList.slice(0, 5).map((dept, index) => {
                    const share = dept.shareOfTotal || 0;

                    return (
                      <div
                        key={dept.departmentId}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-sm sm:text-base">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                index === 0
                                  ? 'bg-red-500'
                                  : index === 1
                                  ? 'bg-amber-500'
                                  : index === 2
                                  ? 'bg-orange-500'
                                  : 'bg-emerald-500'
                              }`}
                            />
                            <span className="font-bold text-slate-900 dark:text-white">
                              {lang === 'bn' ? dept.nameBn : dept.nameEn}
                            </span>
                          </div>

                          <div className="font-mono font-bold text-red-600 dark:text-red-400 text-sm sm:text-base">
                            {toBanglaNumber(share)}%
                          </div>
                        </div>

                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              index === 0
                                ? 'bg-red-500'
                                : index === 1
                                ? 'bg-amber-500'
                                : index === 2
                                ? 'bg-orange-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.max(share, 2)}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 font-mono pt-0.5">
                          <span>
                            {lang === 'bn' ? 'মোট:' : 'Total:'}{' '}
                            <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                              ৳{toBanglaNumber(dept.totalBribeAmount.toLocaleString('en-IN'))}
                            </strong>
                          </span>
                          <span>
                            {lang === 'bn' ? 'গড় দাবি:' : 'Avg:'}{' '}
                            <strong className="font-bold">৳{toBanglaNumber(dept.avgBribeAmount.toLocaleString('en-IN'))}</strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Link & Top Blackspots Grid */}
            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-white/5 pb-3.5">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500 shrink-0" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {lang === 'bn' ? 'শীর্ষ ১০ আর্থিক হটস্পট জেলা (সর্বোচ্চ অবৈধ লেনদেন)' : 'Top 10 Bribery Blackspot Districts'}
                  </h3>
                </div>

                <button
                  onClick={() => setActiveTab('districts')}
                  className="text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{lang === 'bn' ? '৬৪ জেলার সম্পূর্ণ টেবিল দেখুন' : 'View All 64 Districts Ledger'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {allDistrictsData
                  .filter((d) => d.totalBribeAmount > 0)
                  .sort((a, b) => b.totalBribeAmount - a.totalBribeAmount)
                  .slice(0, 10)
                  .map((dist, idx) => (
                    <div
                      key={dist.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/5 space-y-2"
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
                        {lang === 'bn' ? `${dist.divisionBn} বিভাগ` : `${dist.divisionEn} Division`}
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex justify-between items-center text-sm sm:text-base">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ৳{toBanglaNumber(dist.totalBribeAmount.toLocaleString('en-IN'))}
                        </span>
                        <span className="font-mono text-slate-500 text-xs sm:text-sm font-medium">
                          {toBanglaNumber(dist.reportCount)} {lang === 'bn' ? 'টি' : 'rep'}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: DIVISION COMPARATIVE ANALYTICS & TABLE ── */}
        {activeTab === 'divisions' && (
          <section className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe2 className="w-6 h-6 text-emerald-500 shrink-0" />
                  <span>{lang === 'bn' ? '৮ বিভাগীয় পূর্ণাঙ্গ তুলনামূলক উপাত্ত' : '8-Division Comparative Ledger'}</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'বাংলাদেশের ৮টি প্রশাসনিক বিভাগের মোট অভিযোগ, নথিভুক্ত ঘুষ, গড় দাবি ও জাতীয় অংশ'
                    : 'Comprehensive financial exposure and complaint volume across all 8 administrative divisions.'}
                </p>
              </div>
            </div>

            {/* Division Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {divisionList.map((div, i) => (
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
                      #{i + 1}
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
                        {lang === 'bn' ? 'গড় দাবি / নাগরিক:' : 'Avg Demand:'}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        ৳{toBanglaNumber(div.avgBribeAmount.toLocaleString('en-IN'))}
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

                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-100 dark:border-white/5">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'জাতীয় অংশ:' : 'National Share:'}
                      </span>
                      <span className="font-mono font-bold text-red-600 dark:text-red-400">
                        {toBanglaNumber(div.shareOfTotal)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Division Full Tabular Data */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F17] flex items-center justify-between">
                <span className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white uppercase flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  <span>{lang === 'bn' ? 'বিভাগীয় সারণী খতিয়ান' : 'Division Master Data Table'}</span>
                </span>
              </div>

              <div className="overflow-x-auto touch-manipulation">
                <table className="w-full text-left text-sm sm:text-base min-w-[680px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131929] font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bold">
                      <th className="p-4">{lang === 'bn' ? 'ক্রম' : 'RANK'}</th>
                      <th className="p-4">{lang === 'bn' ? 'বিভাগ' : 'DIVISION'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ (টাকা)' : 'TOTAL BRIBERY (BDT)'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'গড় দাবি (টাকা)' : 'AVG DEMAND (BDT)'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'জাতীয় অংশ' : 'NATIONAL SHARE'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'অভিযোগের সংখ্যা' : 'INCIDENTS'}</th>
                      <th className="p-4 text-right">{lang === 'bn' ? 'বিস্তারিত' : 'EXPLORE'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {divisionList.map((div, idx) => (
                      <tr key={div.nameEn} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-400 text-sm sm:text-base">
                          #{toBanglaNumber(idx + 1)}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-900 dark:text-white text-base">
                            {lang === 'bn' ? div.nameBn : div.nameEn}
                          </div>
                          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            {div.nameEn} Division
                          </div>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                          ৳{toBanglaNumber(div.totalBribeAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono text-amber-600 dark:text-amber-400">
                          ৳{toBanglaNumber(div.avgBribeAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-red-600 dark:text-red-400">
                          {toBanglaNumber(div.shareOfTotal)}%
                        </td>
                        <td className="p-4 text-right font-mono text-slate-700 dark:text-slate-300">
                          {toBanglaNumber(div.reportCount)}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedDivisionFilter(div.nameEn);
                              setActiveTab('districts');
                            }}
                            className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            {lang === 'bn' ? 'জেলাসমূহ দেখুন →' : 'Filter Districts →'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ── TAB 3: 64-DISTRICT COMPLETE FORENSIC LEDGER TABLE ── */}
        {activeTab === 'districts' && (
          <section className="space-y-5 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-red-500 shrink-0" />
                  <span>{lang === 'bn' ? '৬৪ জেলার সার্বিক দুর্নীতি ও আর্থিক ক্ষতি খতিয়ান' : '64-District Complete Forensic Ledger'}</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'বাংলাদেশের যেকোনো জেলার অভিযোগ সংখ্যা, মোট ঘুষ, প্রধান ঝুঁকিপূর্ণ দপ্তর ও তীব্রতা মাত্রা'
                    : 'Search, filter, and inspect detailed corruption and financial metrics across all 64 districts.'}
                </p>
              </div>

              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono font-semibold">
                {toBanglaNumber(filteredDistricts.length)} {lang === 'bn' ? 'টি জেলা প্রদর্শিত' : 'Districts Shown'}
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3.5">
              {/* Search input */}
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  id="stats-district-search"
                  name="districtSearch"
                  aria-label={lang === 'bn' ? 'জেলা বা বিভাগের নাম দিয়ে অনুসন্ধান' : 'Search by district or division'}
                  value={districtSearchQuery}
                  onChange={(e) => setDistrictSearchQuery(e.target.value)}
                  placeholder={lang === 'bn' ? 'জেলা বা বিভাগের নাম লিখুন...' : 'Search any district or division...'}
                  className="w-full pl-10 sm:pl-11 pr-3.5 py-2.5 text-sm sm:text-base rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              {/* Division Dropdown & Sort */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
                <select
                  id="stats-division-filter"
                  name="divisionFilter"
                  aria-label={lang === 'bn' ? 'বিভাগ অনুসারে ফিল্টার' : 'Filter by Division'}
                  title={lang === 'bn' ? 'বিভাগ অনুসারে ফিল্টার' : 'Filter by Division'}
                  value={selectedDivisionFilter}
                  onChange={(e) => setSelectedDivisionFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-sm sm:text-base rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="ALL">{lang === 'bn' ? 'সব বিভাগ' : 'All Divisions'}</option>
                  <option value="Dhaka">{lang === 'bn' ? 'ঢাকা' : 'Dhaka'}</option>
                  <option value="Chattogram">{lang === 'bn' ? 'চট্টগ্রাম' : 'Chattogram'}</option>
                  <option value="Rajshahi">{lang === 'bn' ? 'রাজশাহী' : 'Rajshahi'}</option>
                  <option value="Khulna">{lang === 'bn' ? 'খুলনা' : 'Khulna'}</option>
                  <option value="Barishal">{lang === 'bn' ? 'বরিশাল' : 'Barishal'}</option>
                  <option value="Sylhet">{lang === 'bn' ? 'সিলেট' : 'Sylhet'}</option>
                  <option value="Rangpur">{lang === 'bn' ? 'রংপুর' : 'Rangpur'}</option>
                  <option value="Mymensingh">{lang === 'bn' ? 'ময়মনসিংহ' : 'Mymensingh'}</option>
                </select>

                <select
                  id="stats-district-sort"
                  name="districtSort"
                  aria-label={lang === 'bn' ? 'জেলা ক্রমানুসারে সাজান' : 'Sort Districts'}
                  title={lang === 'bn' ? 'জেলা ক্রমানুসারে সাজান' : 'Sort Districts'}
                  value={districtSortBy}
                  onChange={(e) => setDistrictSortBy(e.target.value as any)}
                  className="px-3.5 py-2.5 text-sm sm:text-base rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none font-mono cursor-pointer"
                >
                  <option value="bribe">{lang === 'bn' ? 'সর্বোচ্চ ঘুষ (টাকা)' : 'Sort by Bribery'}</option>
                  <option value="count">{lang === 'bn' ? 'অভিযোগের সংখ্যা' : 'Sort by Incidents'}</option>
                  <option value="name">{lang === 'bn' ? 'নামানুসারে' : 'Sort Alphabetical'}</option>
                </select>
              </div>
            </div>

            {/* 64 Districts Data Table */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto touch-manipulation">
                <table className="w-full text-left text-sm sm:text-base min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131929] font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bold">
                      <th className="p-4">{lang === 'bn' ? 'ক্রম' : 'RANK'}</th>
                      <th className="p-4">{lang === 'bn' ? 'জেলা' : 'DISTRICT'}</th>
                      <th className="p-4">{lang === 'bn' ? 'বিভাগ' : 'DIVISION'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ (টাকা)' : 'TOTAL BRIBERY (BDT)'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'গড় দাবি (টাকা)' : 'AVG DEMAND (BDT)'}</th>
                      <th className="p-4">{lang === 'bn' ? 'প্রধান ঝুঁকিপূর্ণ খাত' : 'TOP COMPLAINT SECTOR'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'অভিযোগের সংখ্যা' : 'INCIDENTS'}</th>
                      <th className="p-4 text-center">{lang === 'bn' ? 'ঝুঁকির মাত্রা' : 'THREAT RATING'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {filteredDistricts.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 text-base">
                          {lang === 'bn' ? 'কোনো জেলার তথ্য পাওয়া যায়নি।' : 'No districts match your filter criteria.'}
                        </td>
                      </tr>
                    ) : (
                      filteredDistricts.map((dist, idx) => {
                        const isHotspot = dist.reportCount >= 6 || dist.totalBribeAmount >= 50000;
                        const isModerate = dist.reportCount >= 2 || dist.totalBribeAmount > 0;

                        return (
                          <tr key={dist.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono font-bold text-slate-400 text-sm sm:text-base">
                              #{toBanglaNumber(idx + 1)}
                            </td>

                            <td className="p-4">
                              <Link
                                href={`/heatmap?district=${encodeURIComponent(dist.nameEn)}`}
                                className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 text-base"
                              >
                                {lang === 'bn' ? dist.nameBn : dist.nameEn}
                              </Link>
                              <div className="text-xs text-slate-400">
                                {dist.nameEn}
                              </div>
                            </td>

                            <td className="p-4 font-mono text-slate-600 dark:text-slate-400 text-sm sm:text-base">
                              {lang === 'bn' ? `${dist.divisionBn} বিভাগ` : `${dist.divisionEn} Div`}
                            </td>

                            <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                              {dist.totalBribeAmount > 0 ? `৳${toBanglaNumber(dist.totalBribeAmount.toLocaleString('en-IN'))}` : '-'}
                            </td>

                            <td className="p-4 text-right font-mono text-amber-600 dark:text-amber-400 text-sm sm:text-base">
                              {dist.avgBribeAmount > 0 ? `৳${toBanglaNumber(dist.avgBribeAmount.toLocaleString('en-IN'))}` : '-'}
                            </td>

                            <td className="p-4 font-medium text-slate-700 dark:text-slate-300 text-sm sm:text-base">
                              {dist.reportCount > 0 ? (lang === 'bn' ? dist.topDeptBn : dist.topDeptEn) : '-'}
                            </td>

                            <td className="p-4 text-right font-mono font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                              {toBanglaNumber(dist.reportCount)}
                            </td>

                            <td className="p-4 text-center">
                              {isHotspot ? (
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30">
                                  {lang === 'bn' ? 'তীব্র হটস্পট' : 'Critical'}
                                </span>
                              ) : isModerate ? (
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                  {lang === 'bn' ? 'মাঝারি ঝুঁকি' : 'Moderate'}
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                  {lang === 'bn' ? 'শান্ত এলাকা' : 'Low Risk'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ── TAB 4: DEPARTMENTS & MINISTRIES ACCOUNTABILITY ── */}
        {activeTab === 'departments' && (
          <section className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-cyan-500 shrink-0" />
                  <span>{lang === 'bn' ? 'সরকারি দপ্তর ও মন্ত্রণালয়ের দুর্নীতির খতিয়ান' : 'Departments & Ministries Extortion Accountability'}</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'কোন দপ্তরে নাগরিকরা কত টাকার ঘুষ ও অনিয়মের শিকার হয়েছেন তার পূর্ণাঙ্গ সারণী'
                    : 'Institutional ranking of public ministries by total extortion, complaint count, and average bribery demands.'}
                </p>
              </div>

              <select
                id="stats-dept-sort"
                name="deptSort"
                aria-label={lang === 'bn' ? 'দপ্তর ক্রমানুসারে সাজান' : 'Sort Departments'}
                title={lang === 'bn' ? 'দপ্তর ক্রমানুসারে সাজান' : 'Sort Departments'}
                value={deptSortBy}
                onChange={(e) => setDeptSortBy(e.target.value as any)}
                className="px-3.5 py-2.5 text-sm sm:text-base rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-mono cursor-pointer"
              >
                <option value="bribe">{lang === 'bn' ? 'মোট ঘুষ (টাকা)' : 'Sort by Total Bribery'}</option>
                <option value="count">{lang === 'bn' ? 'অভিযোগের সংখ্যা' : 'Sort by Incidents'}</option>
                <option value="avg">{lang === 'bn' ? 'গড় দাবি' : 'Sort by Average Demand'}</option>
              </select>
            </div>

            {/* Department Master Table */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto touch-manipulation">
                <table className="w-full text-left text-sm sm:text-base min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131929] font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bold">
                      <th className="p-4">{lang === 'bn' ? 'ক্রম' : 'RANK'}</th>
                      <th className="p-4">{lang === 'bn' ? 'দপ্তর / মন্ত্রণালয়' : 'DEPARTMENT / MINISTRY'}</th>
                      <th className="p-4">{lang === 'bn' ? 'প্রধান অভিযোগের ধরন' : 'TOP COMPLAINT TYPE'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'মোট লেনদেন (টাকা)' : 'TOTAL EXTORTION (BDT)'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'নাগরিক প্রতি গড় দাবি' : 'AVG CITIZEN DEMAND'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'সর্বোচ্চ একক দাবি' : 'MAX SINGLE DEMAND'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'জাতীয় অংশ' : 'NATIONAL SHARE'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'অভিযোগের সংখ্যা' : 'INCIDENTS'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {departmentsList.map((dept, idx) => (
                      <tr key={dept.departmentId} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-400 text-sm sm:text-base">
                          #{toBanglaNumber(idx + 1)}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-900 dark:text-white text-base">
                            {lang === 'bn' ? dept.nameBn : dept.nameEn}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">
                            {dept.slug}
                          </div>
                        </td>
                        <td className="p-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base font-medium">
                          {dept.topComplaintType ? (lang === 'bn' ? dept.topComplaintType.nameBn : dept.topComplaintType.nameEn) : '-'}
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                          ৳{toBanglaNumber(dept.totalBribeAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono text-amber-600 dark:text-amber-400 text-sm sm:text-base">
                          ৳{toBanglaNumber(dept.avgBribeAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono text-red-600 dark:text-red-400 text-sm sm:text-base">
                          ৳{toBanglaNumber(dept.maxBribeAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-purple-600 dark:text-purple-400 text-sm sm:text-base">
                          {toBanglaNumber(dept.shareOfTotal)}%
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                          {toBanglaNumber(dept.reportCount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ── TAB 5: LOSS TYPES & CLASSIFICATION ANALYSIS ── */}
        {activeTab === 'loss-types' && (
          <section className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-6 h-6 text-purple-500 shrink-0" />
                  <span>{lang === 'bn' ? 'নাগরিক আর্থিক ক্ষতির প্রকারভেদ ও শ্রেণিবিভাগ' : 'Financial Loss Taxonomy & Citizen Cost Distribution'}</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'bn'
                    ? 'সরাসরি ঘুষ, স্পিড মানি, চাঁদাবাজি ও অঘোষিত ফি বাবদ নাগরিকদের আর্থিক ক্ষতির পূর্ণাঙ্গ বিভাজন'
                    : 'Breakdown of documented losses across direct bribes, speed money, extortion, unofficial fees, and harassment costs.'}
                </p>
              </div>
            </div>

            {/* Loss Types Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lossTypesList.map((lt) => (
                <div
                  key={lt.type}
                  className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                      {lang === 'bn' ? lt.labelBn : lt.labelEn}
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-2.5 border-t border-slate-100 dark:border-white/5 text-sm sm:text-base">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'মোট আর্থিক ক্ষয়ক্ষতি:' : 'Total Amount:'}
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                        ৳{toBanglaNumber(lt.totalAmount.toLocaleString('en-IN'))}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'নথিভুক্ত ঘটনার সংখ্যা:' : 'Incident Count:'}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {toBanglaNumber(lt.count)} {lang === 'bn' ? 'টি' : 'cases'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-100 dark:border-white/5">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'গড় ক্ষতি / ঘটনা:' : 'Avg Loss / Case:'}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        ৳{toBanglaNumber(lt.count > 0 ? Math.round(lt.totalAmount / lt.count).toLocaleString('en-IN') : 0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Loss Type Table */}
            <div className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F17]">
                <span className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white uppercase flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-purple-500" />
                  <span>{lang === 'bn' ? 'ক্ষতির শ্রেণিবিভাগ পূর্ণাঙ্গ সারণী' : 'Loss Classification Data Table'}</span>
                </span>
              </div>

              <div className="overflow-x-auto touch-manipulation">
                <table className="w-full text-left text-sm sm:text-base min-w-[620px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131929] font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bold">
                      <th className="p-4">{lang === 'bn' ? 'ক্ষতির খাত' : 'LOSS CATEGORY'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'মোট আর্থিক ক্ষয়ক্ষতি (টাকা)' : 'TOTAL EXTORTION (BDT)'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'গড় ক্ষতি / ঘটনা' : 'AVG LOSS / INCIDENT'}</th>
                      <th className="p-4 font-mono text-right">{lang === 'bn' ? 'ঘটনার সংখ্যা' : 'INCIDENT VOLUME'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {lossTypesList.map((lt) => (
                      <tr key={lt.type} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                        <td className="p-4 font-bold text-slate-900 dark:text-white text-base">
                          {lang === 'bn' ? lt.labelBn : lt.labelEn}
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                          ৳{toBanglaNumber(lt.totalAmount.toLocaleString('en-IN'))}
                        </td>
                        <td className="p-4 text-right font-mono text-amber-600 dark:text-amber-400">
                          ৳{toBanglaNumber(lt.count > 0 ? Math.round(lt.totalAmount / lt.count).toLocaleString('en-IN') : 0)}
                        </td>
                        <td className="p-4 text-right font-mono text-slate-700 dark:text-slate-300">
                          {toBanglaNumber(lt.count)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
