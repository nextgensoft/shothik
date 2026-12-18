'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquareHeart,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Search,
  RefreshCw,
  ThumbsUp,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { Feedback } from '@/types';
import { StatusDot } from '@/components/admin/StatusDot';
import { Button } from '@/components/ui/Button';
import { formatIncidentDateTime } from '@/lib/date-utils';

export default function AdminFeedbackPage() {
  const { adminToken, showToast, refreshCounters } = useAdminAuth();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [ratingFilter, setRatingFilter] = useState<number | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // ── Fetch Feedback Data ──
  const { data: feedbackList = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-feedback-list', statusFilter, adminToken],
    queryFn: () =>
      api.getAllFeedbackForAdmin(
        adminToken,
        statusFilter === 'ALL' ? undefined : statusFilter
      ),
    enabled: Boolean(adminToken),
  });

  // ── Status Moderation Mutation ──
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.updateFeedbackStatus(id, status, adminToken),
    onSuccess: (data) => {
      showToast('Citizen feedback status updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-feedback-list'] });
      refreshCounters();
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to update feedback status', 'error');
    },
  });

  // Filtered feedback
  const filteredFeedback = useMemo(() => {
    return feedbackList.filter((item) => {
      const matchSearch =
        !searchQuery.trim() ||
        item.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.name && item.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchRating = ratingFilter === 'ALL' || item.rating === ratingFilter;

      return matchSearch && matchRating;
    });
  }, [feedbackList, searchQuery, ratingFilter]);

  const totalCount = feedbackList.length;
  const pendingCount = feedbackList.filter((f) => f.status === 'PENDING').length;
  const approvedCount = feedbackList.filter((f) => f.status === 'APPROVED').length;
  const averageRating =
    totalCount > 0
      ? (feedbackList.reduce((acc, curr) => acc + curr.rating, 0) / totalCount).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2 flex-wrap">
            <span>Citizen Feedback & Reviews</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border border-zinc-200 dark:border-zinc-700">
              {totalCount} Total
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Moderate public testimonials, suggestions, and service satisfaction reviews.
          </p>
        </div>

        <Button
          onClick={() => refetch()}
          variant="outline"
          className="text-xs h-9 px-3 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
        >
          <RefreshCw size={13} className="mr-1.5" />
          <span>Sync Feed</span>
        </Button>
      </div>

      {/* ── KPI Row (2 columns on mobile, 3 on tablet/desktop) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1">AVERAGE RATING</div>
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {averageRating}
            </span>
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.round(Number(averageRating)) ? 'fill-amber-500' : 'text-zinc-200 dark:text-zinc-800'}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1">PENDING MODERATION</div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {pendingCount}
            </span>
            <span className="text-xs text-zinc-500">Requires review</span>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-mono font-semibold text-zinc-500 mb-1">PUBLISHED LIVE</div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {approvedCount}
            </span>
            <span className="text-xs text-zinc-500">Visible on landing</span>
          </div>
        </div>
      </div>

      {/* ── Filter Controls ── */}
      <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            id="admin-feedback-search-input"
            name="feedbackSearch"
            aria-label="Search feedback text or citizen name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search feedback text, citizen name..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[40px]"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full md:w-auto">
          <select
            id="admin-feedback-status-select"
            name="statusFilter"
            aria-label="Filter feedback by moderation status"
            title="Filter feedback by moderation status"
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
            className="w-full sm:w-36 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 font-mono min-h-[40px]"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            id="admin-feedback-rating-select"
            name="ratingFilter"
            aria-label="Filter feedback by star rating"
            title="Filter feedback by star rating"
            value={ratingFilter}
            onChange={(e: any) =>
              setRatingFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
            }
            className="w-full sm:w-36 px-2.5 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 font-mono min-h-[40px]"
          >
            <option value="ALL">All Ratings</option>
            <option value={5}>5 Stars ★★★★★</option>
            <option value={4}>4 Stars ★★★★</option>
            <option value={3}>3 Stars ★★★</option>
            <option value={2}>2 Stars ★★</option>
            <option value={1}>1 Star ★</option>
          </select>
        </div>
      </div>

      {/* ── Feedback Items Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-xs font-mono text-zinc-500">
            <RefreshCw size={16} className="animate-spin mx-auto mb-2" />
            FETCHING CITIZEN FEEDBACK STREAM...
          </div>
        ) : filteredFeedback.length === 0 ? (
          <div className="col-span-full p-12 text-center text-xs text-zinc-500">
            No feedback found for the selected criteria.
          </div>
        ) : (
          filteredFeedback.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={i < item.rating ? 'fill-amber-500' : 'text-zinc-200 dark:text-zinc-800'}
                      />
                    ))}
                  </div>
                  <StatusDot status={item.status} />
                </div>

                <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans">
                  "{item.message}"
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div>
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.name || 'Anonymous Citizen'}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">
                    {formatIncidentDateTime(item.createdAt)} • {item.category}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() =>
                      updateStatusMutation.mutate({ id: item.id, status: 'APPROVED' })
                    }
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors min-h-[34px] ${
                      item.status === 'APPROVED'
                        ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/30'
                        : 'bg-zinc-100 hover:bg-emerald-600 hover:text-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    <span>Approve</span>
                  </button>

                  <button
                    onClick={() =>
                      updateStatusMutation.mutate({ id: item.id, status: 'REJECTED' })
                    }
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors min-h-[34px] ${
                      item.status === 'REJECTED'
                        ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 font-bold border border-rose-500/30'
                        : 'bg-zinc-100 hover:bg-rose-600 hover:text-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <XCircle size={14} />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
