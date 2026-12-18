'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  MapPin,
  TrendingUp,
  Download,
  Flame,
  Building2,
  Calendar,
  Layers,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Banknote,
  Scale,
  Globe2,
  PieChart,
} from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';

export default function AdminAnalyticsPage() {
  const [selectedDept, setSelectedDept] = useState('');

  // Fetch departments
  const { data: departments = [] } = useQuery({
    queryKey: ['admin-analytics-depts'],
    queryFn: () => api.getDepartments(),
  });

  // Fetch heatmap data
  const { data: heatmapData, isLoading: loadingHeatmap } = useQuery({
    queryKey: ['admin-analytics-heatmap', selectedDept],
    queryFn: () => api.getHeatmap(selectedDept || undefined),
  });

  // Fetch financial statistics
  const { data: financialStats, isLoading: loadingStats } = useQuery({
    queryKey: ['admin-analytics-financial'],
    queryFn: () => api.getFinancialStats(),
  });

  const points = heatmapData?.points || [];
  const totalReports = heatmapData?.meta?.totalReports || financialStats?.macro?.totalReports || 0;
  const activeUpazilas = heatmapData?.meta?.activeUpazilas || 0;

  const totalBribe = financialStats?.macro?.totalBribeAmount || 0;
  const avgBribe = financialStats?.macro?.avgBribeAmount || 0;
  const maxBribe = financialStats?.macro?.maxBribeAmount || 0;
  const bribePercentage = financialStats?.macro?.bribePercentageOfReports || 0;

  // Top hotspots sorted by report count
  const hotspots = [...points].sort((a, b) => b.reportCount - a.reportCount).slice(0, 8);

  const handleExportCsv = () => {
    const headers = 'upazila_id,upazila_name,district_name,division_name,report_count,total_bribe_bdt,avg_bribe_bdt,top_department\n';
    const rows = points
      .map(
        (p) =>
          `"${p.upazilaId}","${p.upazilaNameEn || ''}","${p.districtNameEn || ''}","${
            p.divisionNameEn || ''
          }",${p.reportCount},${p.totalBribeAmount || 0},${p.avgBribeAmount || 0},"${p.topDepartment || ''}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shothik_forensic_intelligence_${Date.now()}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>Analytics & Forensic Intelligence</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Territorial incident density, financial bribery forensics, and departmental extortion analysis.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/heatmap"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors min-h-[36px]"
          >
            <ExternalLink size={13} />
            <span>Public Heatmap</span>
          </Link>

          <Button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors min-h-[36px]"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* ── Summary Stats (4 Columns with Financial Impact) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1 flex items-center justify-between">
            <span>TOTAL BRIBERY</span>
            <Banknote size={14} className="text-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            ৳{totalBribe.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Documented citizen extortion</div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1 flex items-center justify-between">
            <span>AVG PER INCIDENT</span>
            <Scale size={14} className="text-amber-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
            ৳{avgBribe.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Per citizen extortion demand</div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1 flex items-center justify-between">
            <span>BRIBERY RATE</span>
            <PieChart size={14} className="text-purple-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-purple-600 dark:text-purple-400">
            {bribePercentage}%
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Of verified public complaints</div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1 flex items-center justify-between">
            <span>MAX SINGLE BRIBE</span>
            <Flame size={14} className="text-red-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-red-600 dark:text-red-400">
            ৳{maxBribe.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Highest single logged demand</div>
        </div>
      </div>

      {/* ── Department Extortion Forensics Table ── */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3.5 sm:p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale size={16} className="text-amber-500 shrink-0" />
            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase">
              Department Extortion Forensics & National Bribery Share
            </span>
          </div>
          <span className="text-[11px] font-mono text-zinc-400">
            {financialStats?.departments?.length || 0} Sectors Profiled
          </span>
        </div>

        <div className="overflow-x-auto touch-manipulation">
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 font-mono text-[11px] text-zinc-500">
                <th className="p-3">RANK</th>
                <th className="p-3">DEPARTMENT / MINISTRY</th>
                <th className="p-3 font-mono text-right">TOTAL EXTORTION (BDT)</th>
                <th className="p-3 font-mono text-right">AVG DEMAND</th>
                <th className="p-3 font-mono text-right">NATIONAL SHARE</th>
                <th className="p-3 font-mono text-right">INCIDENTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {loadingStats ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono">
                    <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
                    COMPUTING EXTORTION MATRIX...
                  </td>
                </tr>
              ) : !financialStats?.departments || financialStats.departments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No departmental extortion records available yet.
                  </td>
                </tr>
              ) : (
                financialStats.departments.map((dept, index) => (
                  <tr key={dept.departmentId} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="p-3 font-mono font-bold text-zinc-400 whitespace-nowrap">
                      #{index + 1}
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        {dept.nameEn}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {dept.nameBn}
                      </div>
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      ৳{dept.totalBribeAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="p-3 text-right font-mono text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                      ৳{dept.avgBribeAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              index === 0 ? 'bg-red-500' : index === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.max(dept.shareOfTotal, 4)}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          {dept.shareOfTotal}%
                        </span>
                      </div>
                    </td>

                    <td className="p-3 text-right font-mono text-zinc-500 whitespace-nowrap">
                      {dept.reportCount}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Top Geographic Hotspots Table ── */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3.5 sm:p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Flame size={16} className="text-amber-500 shrink-0" />
            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase">
              Top Incident Hotspots (Upazilas & Districts)
            </span>
          </div>

          <select
            id="admin-analytics-dept-select"
            name="selectedDept"
            aria-label="Filter hotspots by department"
            title="Filter hotspots by department"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full sm:w-48 px-3 py-1.5 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-100 min-h-[36px]"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto touch-manipulation">
          <table className="w-full text-left text-xs min-w-[620px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 font-mono text-[11px] text-zinc-500">
                <th className="p-3">RANK</th>
                <th className="p-3">UPAZILA / JURISDICTION</th>
                <th className="p-3">DISTRICT & DIVISION</th>
                <th className="p-3">TOP REPORTED SECTOR</th>
                <th className="p-3 font-mono text-right">INCIDENT VOLUME</th>
                <th className="p-3 text-right">DRILL DOWN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {loadingHeatmap ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono">
                    <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
                    COMPUTING GEOSPATIAL CLUSTERS...
                  </td>
                </tr>
              ) : hotspots.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No cluster data available for this filter.
                  </td>
                </tr>
              ) : (
                hotspots.map((point, index) => (
                  <tr key={point.upazilaId} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="p-3 font-mono font-bold text-zinc-400 whitespace-nowrap">
                      #{index + 1}
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        {point.upazilaNameEn || point.nameEn || 'Upazila'}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {point.upazilaNameBn || point.nameBn || ''}
                      </div>
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {point.districtNameEn || 'District'}, {point.divisionNameEn || 'Division'}
                    </td>

                    <td className="p-3 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                      {point.topDepartmentNameEn || point.topDepartment || 'Civic Services'}
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">
                        {point.reportCount} reports
                      </span>
                    </td>

                    <td className="p-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/reports?upazilaId=${point.upazilaId}`}
                        className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:underline min-h-[32px] inline-flex items-center"
                      >
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
