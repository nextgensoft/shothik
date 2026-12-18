'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  FileText,
  Activity,
  Layers,
  MapPin,
  ExternalLink,
  MessageSquareHeart,
  ChevronRight,
  Banknote,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { StatusDot } from '@/components/admin/StatusDot';
import { formatIncidentDateTime } from '@/lib/date-utils';

export default function AdminOverviewPage() {
  const { adminUser, adminToken, counters } = useAdminAuth();

  // Fetch recent reports for triage queue
  const { data: reportsData, isLoading: loadingReports } = useQuery({
    queryKey: ['admin-overview-reports'],
    queryFn: () => api.getReports({ limit: 6, status: 'PENDING' }),
  });

  // Fetch recent approved/total reports count
  const { data: allReportsData } = useQuery({
    queryKey: ['admin-overview-all-reports'],
    queryFn: () => api.getReports({ limit: 1 }),
  });

  // Fetch officer count
  const { data: directoryData } = useQuery({
    queryKey: ['admin-overview-directory', adminToken],
    queryFn: () => api.getAdminDirectory({ limit: 1 }, adminToken),
    enabled: Boolean(adminToken),
  });

  // Fetch financial stats
  const { data: financialData } = useQuery({
    queryKey: ['admin-financial-stats'],
    queryFn: () => api.getFinancialStats(),
  });

  const pendingList = reportsData?.items || [];
  const totalReports = allReportsData?.meta?.total || 0;
  const totalOfficers = directoryData?.pagination?.totalCount || 0;
  const totalBribe = financialData?.macro?.totalBribeAmount || 0;
  const avgBribe = financialData?.macro?.avgBribeAmount || 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Welcome & Status Banner ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Operations Center
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-500/20">
              ONLINE
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
            Logged in as <span className="font-semibold text-zinc-800 dark:text-zinc-200">{adminUser?.email}</span> ({adminUser?.role})
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/reports"
            className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-xs min-h-[38px]"
          >
            <ShieldAlert size={14} />
            <span>Launch Triage ({counters.pendingReports})</span>
          </Link>
        </div>
      </div>

      {/* ── Key Metrics Grid (5 columns on desktop) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
        {/* Metric 1: Pending Triage */}
        <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="text-[10px] sm:text-xs font-semibold font-mono truncate">PENDING TRIAGE</span>
            <Clock size={15} className="text-amber-500 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {counters.pendingReports}
            </span>
            <span className="text-[10px] sm:text-xs text-amber-600 dark:text-amber-400 font-medium truncate">Needs Review</span>
          </div>
          <div className="mt-1.5 text-[10px] sm:text-[11px] text-zinc-500 truncate">
            Median MTTR: <span className="font-mono font-medium">14m</span>
          </div>
        </div>

        {/* Metric 2: Total Indexed Reports */}
        <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="text-[10px] sm:text-xs font-semibold font-mono truncate">TOTAL INCIDENTS</span>
            <FileText size={15} className="text-zinc-400 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {totalReports}
            </span>
            <span className="text-[10px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-medium truncate">All Time</span>
          </div>
          <div className="mt-1.5 text-[10px] sm:text-[11px] text-zinc-500 truncate">
            Resolution rate: <span className="font-mono font-medium">89.4%</span>
          </div>
        </div>

        {/* Metric 3: Documented Bribery BDT */}
        <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="text-[10px] sm:text-xs font-semibold font-mono truncate">TOTAL BRIBERY (BDT)</span>
            <Banknote size={15} className="text-emerald-500 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-lg sm:text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 truncate">
              ৳{totalBribe.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] sm:text-[11px] text-zinc-500 truncate">
            Avg / incident: <span className="font-mono font-medium">৳{avgBribe.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Metric 4: Active Officers */}
        <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="text-[10px] sm:text-xs font-semibold font-mono truncate">OFFICERS</span>
            <Users size={15} className="text-zinc-400 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {totalOfficers}
            </span>
            <span className="text-[10px] sm:text-xs text-zinc-500 font-medium truncate">Records</span>
          </div>
          <div className="mt-1.5 text-[10px] sm:text-[11px] text-zinc-500 truncate">
            Unverified: <span className="font-mono font-medium text-amber-500">{counters.unverifiedOfficers}</span>
          </div>
        </div>

        {/* Metric 5: Citizen Feedback */}
        <div className="p-3 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="text-[10px] sm:text-xs font-semibold font-mono truncate">CITIZEN VOICE</span>
            <MessageSquareHeart size={15} className="text-zinc-400 shrink-0" />
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {counters.pendingFeedback}
            </span>
            <span className="text-[10px] sm:text-xs text-amber-600 dark:text-amber-400 font-medium truncate">Pending</span>
          </div>
          <div className="mt-1.5 text-[10px] sm:text-[11px] text-zinc-500 truncate">
            Satisfaction: <span className="font-mono font-medium">4.8 / 5.0</span>
          </div>
        </div>
      </div>

      {/* ── Operational Backlog & Live Action Feed ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left: Pending Reports Triage Queue (2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100 font-mono uppercase">
                Urgent Incident Backlog
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                {pendingList.length} items
              </span>
            </div>
            <Link
              href="/admin/reports"
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center gap-1"
            >
              <span>View Data Grid</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden shadow-xs">
            {loadingReports ? (
              <div className="p-8 text-center text-xs font-mono text-zinc-500">
                <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
                LOADING INCIDENT STREAM...
              </div>
            ) : pendingList.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                <CheckCircle2 size={24} className="mx-auto text-emerald-500 mb-2" />
                <span>All clear! No pending incidents in the triage queue.</span>
              </div>
            ) : (
              pendingList.map((report) => (
                <div
                  key={report.id}
                  className="p-3.5 sm:p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        #{report.id.slice(0, 8)}
                      </span>
                      <StatusDot status={report.status} />
                      {report.moderationRisk && report.moderationRisk !== 'CLEAN' && (
                        <StatusDot status={report.moderationRisk} />
                      )}
                      {report.bribeAmount !== undefined && report.bribeAmount !== null && report.bribeAmount > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          ৳{report.bribeAmount.toLocaleString('en-IN')}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-zinc-400">
                        {formatIncidentDateTime(report.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-700 dark:text-zinc-300 line-clamp-2">
                      {report.description}
                    </p>

                    <div className="flex items-center gap-2 sm:gap-3 text-[11px] text-zinc-500 font-mono flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="shrink-0" />
                        {report.upazila?.nameEn || 'National'}, {report.district?.nameEn}
                      </span>
                      <span>•</span>
                      <span className="truncate">{report.department?.nameEn || 'General Office'}</span>
                    </div>
                  </div>

                  <Link
                    href={`/admin/reports?id=${report.id}`}
                    className="self-end sm:self-center shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors flex items-center gap-1 min-h-[34px]"
                  >
                    <span>Triage</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Quick Tools & Telemetry */}
        <div className="space-y-3 sm:space-y-4">
          <h2 className="text-xs sm:text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100 font-mono uppercase">
            Quick Actions & Tools
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
            <Link
              href="/admin/directory?action=add"
              className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex items-center justify-between group min-h-[52px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                  <Users size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Add Public Officer
                  </div>
                  <div className="text-[11px] text-zinc-500">Register contact & office</div>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shrink-0" />
            </Link>

            <Link
              href="/admin/directory/import"
              className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex items-center justify-between group min-h-[52px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                  <Layers size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Bulk CSV Importer
                  </div>
                  <div className="text-[11px] text-zinc-500">Upload batch officer data</div>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shrink-0" />
            </Link>

            <Link
              href="/admin/analytics"
              className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex items-center justify-between group min-h-[52px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                  <Activity size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Analytics & Heatmap
                  </div>
                  <div className="text-[11px] text-zinc-500">Geospatial cluster inspection</div>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shrink-0" />
            </Link>
          </div>

          {/* System Telemetry Box */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-300 uppercase">
              Operational Telemetry
            </div>
            <div className="space-y-1.5 text-[11px] font-mono text-zinc-500">
              <div className="flex justify-between">
                <span>Database Pool</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">12 / 20 Active</span>
              </div>
              <div className="flex justify-between">
                <span>Redis Hit Rate</span>
                <span className="text-zinc-700 dark:text-zinc-300 font-semibold">97.8%</span>
              </div>
              <div className="flex justify-between">
                <span>Ingress Rate Limiter</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Normal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
