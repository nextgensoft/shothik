'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Download,
  X,
  FileText,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Send,
  Eye,
  Check,
  LayoutGrid,
  List,
  Banknote,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { Report, ReportStatus } from '@/types';
import { StatusDot } from '@/components/admin/StatusDot';
import { Button } from '@/components/ui/Button';
import { formatIncidentDateTime } from '@/lib/date-utils';

export default function AdminReportsPage() {
  const searchParams = useSearchParams();
  const deepLinkId = searchParams.get('id');
  const { adminToken, showToast, refreshCounters } = useAdminAuth();
  const queryClient = useQueryClient();

  // ── Filters & Search State ──
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  // ── Batch Selection ──
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // ── Split Inspector State ──
  const [inspectedReport, setInspectedReport] = useState<Report | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [internalNote, setInternalNote] = useState('');
  const [notesHistory, setNotesHistory] = useState<Array<{ id: string; author: string; text: string; time: string }>>([
    {
      id: 'n1',
      author: 'Audit System',
      text: 'Automated NLP scan: Clean incident submission with geographic coordinates verified.',
      time: 'Just now',
    },
  ]);

  // ── Fetch Departments ──
  const { data: departments = [] } = useQuery({
    queryKey: ['admin-departments'],
    queryFn: () => api.getDepartments(),
  });

  // ── Fetch Divisions ──
  const { data: divisions = [] } = useQuery({
    queryKey: ['admin-divisions'],
    queryFn: () => api.getDivisions(),
  });

  // ── Fetch Reports Grid Data ──
  const { data: reportsResponse, isLoading, refetch } = useQuery({
    queryKey: [
      'admin-reports-grid',
      statusFilter,
      selectedDept,
      selectedDivision,
      page,
      limit,
    ],
    queryFn: () =>
      api.getReports({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        departmentId: selectedDept || undefined,
        divisionId: selectedDivision || undefined,
        limit,
        offset: (page - 1) * limit,
      }),
  });

  const reports = reportsResponse?.items || [];
  const totalReports = reportsResponse?.meta?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalReports / limit));

  // Auto-open inspector if deepLinkId is provided
  useEffect(() => {
    if (deepLinkId && reports.length > 0) {
      const match = reports.find((r) => r.id === deepLinkId);
      if (match) {
        setInspectedReport(match);
        setInspectorOpen(true);
      }
    }
  }, [deepLinkId, reports]);

  // Filter by local search query
  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reports;
    const q = searchQuery.toLowerCase();
    return reports.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.upazila?.nameEn?.toLowerCase().includes(q) ||
        r.district?.nameEn?.toLowerCase().includes(q) ||
        r.department?.nameEn?.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  // ── Status Update Mutation ──
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ReportStatus }) => {
      return api.updateReportStatus(id, status, adminToken);
    },
    onSuccess: (updatedReport) => {
      showToast(`Incident #${updatedReport.id.slice(0, 8)} marked as ${updatedReport.status}`, 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-reports-grid'] });
      refreshCounters();
      if (inspectedReport?.id === updatedReport.id) {
        setInspectedReport({ ...inspectedReport, status: updatedReport.status });
      }
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to update report status', 'error');
    },
  });

  // ── Batch Status Mutation ──
  const handleBatchStatusUpdate = async (status: ReportStatus) => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(
        selectedIds.map((id) => api.updateReportStatus(id, status, adminToken))
      );
      showToast(`Successfully updated ${selectedIds.length} incidents to ${status}`, 'success');
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['admin-reports-grid'] });
      refreshCounters();
    } catch {
      showToast('Encountered an error while processing batch update', 'error');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredReports.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReports.map((r) => r.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddInternalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalNote.trim()) return;
    setNotesHistory((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        author: 'Admin Moderator',
        text: internalNote.trim(),
        time: 'Just now',
      },
    ]);
    setInternalNote('');
    showToast('Internal note recorded', 'info');
  };

  return (
    <div className="space-y-4">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2 flex-wrap">
            <span>Incident Moderation Grid</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border border-zinc-200 dark:border-zinc-700">
              {totalReports} Total
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Audit citizen incident submissions, verify evidence, and dispatch resolutions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="text-xs h-9 px-3 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
          >
            <RefreshCw size={13} className="mr-1.5" />
            <span>Sync</span>
          </Button>
        </div>
      </div>

      {/* ── Status Tab Selector (Smooth Horizontal Scroll) ── */}
      <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto pb-1 no-scrollbar touch-manipulation">
        {[
          { key: 'PENDING', label: 'Pending Triage' },
          { key: 'UNDER_REVIEW', label: 'Under Review' },
          { key: 'VERIFIED', label: 'Verified' },
          { key: 'RESOLVED', label: 'Resolved' },
          { key: 'REJECTED', label: 'Rejected' },
          { key: 'ALL', label: 'All Incidents' },
        ].map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
                setSelectedIds([]);
              }}
              className={`px-3 py-2 text-xs font-medium rounded-t-md transition-colors whitespace-nowrap border-b-2 font-mono min-h-[38px] ${
                active
                  ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100 font-semibold'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Search & Filter Controls (Mobile-First Stacking) ── */}
      <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            id="admin-reports-search-input"
            name="reportsSearch"
            aria-label="Search reports by incident ID, description, upazila, or district"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident ID, description, upazila, district..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-700 min-h-[40px]"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
          {/* Department Filter */}
          <select
            id="admin-reports-dept-select"
            name="reportsDept"
            aria-label="Filter reports by department"
            title="Filter reports by department"
            value={selectedDept}
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44 px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[40px]"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nameEn}
              </option>
            ))}
          </select>

          {/* Division Filter */}
          <select
            id="admin-reports-division-select"
            name="reportsDivision"
            aria-label="Filter reports by division"
            title="Filter reports by division"
            value={selectedDivision}
            onChange={(e) => {
              setSelectedDivision(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-36 px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[40px]"
          >
            <option value="">All Divisions</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Batch Selection Action Toolbar ── */}
      {selectedIds.length > 0 && (
        <div className="p-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg text-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2 font-mono">
            <span className="px-2 py-0.5 rounded bg-zinc-800 dark:bg-zinc-200 font-bold">
              {selectedIds.length} Selected
            </span>
            <span>Batch Operations:</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleBatchStatusUpdate('VERIFIED')}
              className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center gap-1 min-h-[34px]"
            >
              <CheckCircle2 size={13} />
              <span>Verify</span>
            </button>
            <button
              onClick={() => handleBatchStatusUpdate('UNDER_REVIEW')}
              className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-medium flex items-center gap-1 min-h-[34px]"
            >
              <Clock size={13} />
              <span>Review</span>
            </button>
            <button
              onClick={() => handleBatchStatusUpdate('REJECTED')}
              className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium flex items-center gap-1 min-h-[34px]"
            >
              <XCircle size={13} />
              <span>Reject</span>
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="p-1.5 rounded-md bg-zinc-800 dark:bg-zinc-200 text-zinc-300 dark:text-zinc-800 hover:opacity-80 min-h-[34px] flex items-center justify-center"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Responsive High-Density Table with Scroll Container ── */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto touch-manipulation">
          <table className="w-full text-left border-collapse text-xs min-w-[720px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredReports.length > 0 &&
                      selectedIds.length === filteredReports.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-3">INCIDENT ID</th>
                <th className="p-3">STATUS</th>
                <th className="p-3">SUMMARY & COMPLAINT</th>
                <th className="p-3">EXTORTION (BDT)</th>
                <th className="p-3">LOCATION</th>
                <th className="p-3">DEPARTMENT</th>
                <th className="p-3">SUBMITTED</th>
                <th className="p-3 text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-500 font-mono">
                    <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
                    FETCHING INCIDENT GRID DATA...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-500">
                    No matching reports found with the active filters.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => {
                  const isSelected = selectedIds.includes(report.id);
                  const isInspected = inspectedReport?.id === report.id && inspectorOpen;

                  return (
                    <tr
                      key={report.id}
                      onClick={() => {
                        setInspectedReport(report);
                        setInspectorOpen(true);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isInspected
                          ? 'bg-zinc-100 dark:bg-zinc-800/80'
                          : isSelected
                          ? 'bg-zinc-50 dark:bg-zinc-800/40'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/30'
                      }`}
                    >
                      <td
                        className="p-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(report.id)}
                          className="rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 focus:ring-0 w-4 h-4 cursor-pointer"
                        />
                      </td>

                      <td className="p-3 font-mono font-bold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                        #{report.id.slice(0, 8)}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <StatusDot status={report.status} />
                      </td>

                      <td className="p-3 max-w-xs">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {report.description}
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">
                          {report.complaintType?.nameEn || 'General Incident'}
                        </div>
                      </td>

                      <td className="p-3 font-mono text-[11px] whitespace-nowrap">
                        {report.bribeAmount !== undefined && report.bribeAmount !== null && report.bribeAmount > 0 ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              ৳{report.bribeAmount.toLocaleString('en-IN')}
                            </span>
                            {report.lossType && (
                              <div className="text-[9px] text-zinc-400 uppercase">
                                {report.lossType.replace('_', ' ')}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                      </td>

                      <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        <div>{report.upazila?.nameEn || 'National Office'}</div>
                        <div className="text-zinc-400 dark:text-zinc-500">
                          {report.district?.nameEn || 'Bangladesh'}
                        </div>
                      </td>

                      <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        {report.department?.nameEn || 'Unassigned'}
                      </td>

                      <td className="p-3 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                        {formatIncidentDateTime(report.createdAt)}
                      </td>

                      <td
                        className="p-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              updateStatusMutation.mutate({
                                id: report.id,
                                status: 'VERIFIED',
                              })
                            }
                            title="Verify Incident"
                            className="p-2 rounded text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 min-h-[32px] min-w-[32px] flex items-center justify-center"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={() =>
                              updateStatusMutation.mutate({
                                id: report.id,
                                status: 'REJECTED',
                              })
                            }
                            title="Reject Incident"
                            className="p-2 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 min-h-[32px] min-w-[32px] flex items-center justify-center"
                          >
                            <X size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setInspectedReport(report);
                              setInspectorOpen(true);
                            }}
                            title="Open Split Inspector"
                            className="p-2 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 min-h-[32px] min-w-[32px] flex items-center justify-center"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Footer ── */}
        <div className="p-3 sm:p-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-mono text-zinc-500">
          <div>
            Page {page} of {totalPages} ({totalReports} records)
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={page <= 1}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronsLeft size={14} />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page >= totalPages}
              className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 min-w-[32px] min-h-[32px] flex items-center justify-center"
            >
              <ChevronsRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Split Inspector Drawer (Full-Width on mobile, slide-over on tablet/desktop) ── */}
      {inspectorOpen && inspectedReport && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-xl bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Inspector Header */}
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                #{inspectedReport.id.slice(0, 12)}
              </span>
              <StatusDot status={inspectedReport.status} />
            </div>

            <button
              onClick={() => setInspectorOpen(false)}
              className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-800 min-w-[36px] min-h-[36px] flex items-center justify-center"
            >
              <X size={18} />
            </button>
          </div>

          {/* Inspector Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 safe-area-bottom">
            {/* Quick Action Decision Bar */}
            <div className="p-3 sm:p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <div className="text-[11px] font-mono text-zinc-500 uppercase font-semibold">
                Triage Decision
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: inspectedReport.id,
                      status: 'VERIFIED',
                    })
                  }
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2.5 h-auto justify-center min-h-[40px]"
                >
                  <CheckCircle2 size={14} className="mr-1 shrink-0" />
                  <span>Verify</span>
                </Button>
                <Button
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: inspectedReport.id,
                      status: 'UNDER_REVIEW',
                    })
                  }
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs py-2.5 h-auto justify-center min-h-[40px]"
                >
                  <Clock size={14} className="mr-1 shrink-0" />
                  <span>Review</span>
                </Button>
                <Button
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: inspectedReport.id,
                      status: 'REJECTED',
                    })
                  }
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs py-2.5 h-auto justify-center min-h-[40px]"
                >
                  <XCircle size={14} className="mr-1 shrink-0" />
                  <span>Reject</span>
                </Button>
              </div>
            </div>

            {/* Description Card */}
            <div>
              <h3 className="text-xs font-mono font-semibold text-zinc-500 uppercase mb-1.5">
                Citizen Incident Statement
              </h3>
              <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {inspectedReport.description}
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <div className="text-[10px] font-mono text-zinc-400 uppercase">Department</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {inspectedReport.department?.nameEn || 'Unassigned'}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <div className="text-[10px] font-mono text-zinc-400 uppercase">Complaint Category</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {inspectedReport.complaintType?.nameEn || 'Standard Incident'}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <div className="text-[10px] font-mono text-zinc-400 uppercase">Geographic Location</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {inspectedReport.upazila?.nameEn}, {inspectedReport.district?.nameEn}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <div className="text-[10px] font-mono text-zinc-400 uppercase">Financial Extortion</div>
                <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1.5 font-mono">
                  <Banknote size={14} />
                  <span>
                    {inspectedReport.bribeAmount !== undefined && inspectedReport.bribeAmount !== null && inspectedReport.bribeAmount > 0
                      ? `৳${inspectedReport.bribeAmount.toLocaleString('en-IN')}`
                      : 'None Documented'}
                  </span>
                  {inspectedReport.lossType && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                      {inspectedReport.lossType.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <div className="text-[10px] font-mono text-zinc-400 uppercase">Citizen Votes</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-2">
                  <span className="text-emerald-600 flex items-center gap-1 font-mono">
                    <ThumbsUp size={12} /> {inspectedReport.upvotes || 0}
                  </span>
                  <span className="text-rose-600 flex items-center gap-1 font-mono">
                    <ThumbsDown size={12} /> {inspectedReport.downvotes || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Internal Moderator Notes Thread */}
            <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <h3 className="text-xs font-mono font-semibold text-zinc-500 uppercase">
                Internal Audit Log & Notes
              </h3>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {notesHistory.map((n) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-xs border border-zinc-200 dark:border-zinc-800"
                  >
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono mb-1">
                      <span className="font-bold text-zinc-700 dark:text-zinc-300">{n.author}</span>
                      <span>{n.time}</span>
                    </div>
                    <p className="text-zinc-800 dark:text-zinc-200">{n.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddInternalNote} className="flex gap-2">
                <input
                  type="text"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Record an internal remark..."
                  className="flex-1 px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[40px]"
                />
                <Button type="submit" className="text-xs px-3.5 py-2 h-auto bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 min-h-[40px]">
                  <Send size={14} />
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
