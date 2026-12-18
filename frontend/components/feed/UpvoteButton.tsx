'use client';

import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { VoteAction, Report, PaginatedResult } from '@/types';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

interface UpvoteButtonProps {
  reportId: string;
  initialUpvotes: number;
  initialDownvotes: number;
}

export function UpvoteButton({
  reportId,
  initialUpvotes,
  initialDownvotes,
}: UpvoteButtonProps) {
  const { lang, toBanglaNumber, t } = useI18n();
  const queryClient = useQueryClient();

  const [hasVoted, setHasVoted] = useState<VoteAction | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`shothik_vote_${reportId}`) as VoteAction | null;
    if (saved) {
      setHasVoted(saved);
    }
  }, [reportId]);

  const voteMutation = useMutation({
    mutationFn: (action: VoteAction) => api.voteReport(reportId, action),
    onMutate: async (action: VoteAction) => {
      // Cancel ongoing queries for reports to prevent overwriting
      await queryClient.cancelQueries({ queryKey: ['reports'] });

      // Optimistically update all queries containing this report
      queryClient.setQueriesData<PaginatedResult<Report>>(
        { queryKey: ['reports'] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((r) => {
              if (r.id === reportId) {
                return {
                  ...r,
                  upvotes: action === 'UPVOTE' ? r.upvotes + 1 : r.upvotes,
                  downvotes: action === 'DOWNVOTE' ? r.downvotes + 1 : r.downvotes,
                };
              }
              return r;
            }),
          };
        }
      );

      setHasVoted(action);
      localStorage.setItem(`shothik_vote_${reportId}`, action);
    },
    onError: () => {
      // Revert if mutation fails
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
    onSettled: () => {
      // Refetch reports to ensure consistent server counts
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  const handleVote = (action: VoteAction) => {
    if (hasVoted) return; // Prevent double voting
    voteMutation.mutate(action);
  };

  return (
    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#0B0F17] p-1 rounded-lg border border-slate-200 dark:border-white/10">
      {/* Upvote / Verify */}
      <button
        onClick={() => handleVote('UPVOTE')}
        disabled={voteMutation.isPending || hasVoted !== null}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-md text-xs font-mono font-medium transition-all cursor-pointer ${
          hasVoted === 'UPVOTE'
            ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30'
            : 'text-slate-600 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-500/10'
        }`}
        aria-label={t.voteUp}
        title={t.voteUp}
      >
        <ThumbsUp
          className={`w-3.5 h-3.5 ${hasVoted === 'UPVOTE' ? 'fill-emerald-400 text-emerald-400' : ''}`}
        />
        <span>{toBanglaNumber(initialUpvotes)}</span>
      </button>

      <span className="text-slate-300 dark:text-slate-700 font-mono text-xs">|</span>

      {/* Downvote / Dispute */}
      <button
        onClick={() => handleVote('DOWNVOTE')}
        disabled={voteMutation.isPending || hasVoted !== null}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-md text-xs font-mono font-medium transition-all cursor-pointer ${
          hasVoted === 'DOWNVOTE'
            ? 'bg-red-500/20 text-red-400 font-bold border border-red-500/30'
            : 'text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10'
        }`}
        aria-label={t.voteDown}
        title={t.voteDown}
      >
        <ThumbsDown
          className={`w-3.5 h-3.5 ${hasVoted === 'DOWNVOTE' ? 'fill-red-400 text-red-400' : ''}`}
        />
        {initialDownvotes > 0 && <span>{toBanglaNumber(initialDownvotes)}</span>}
      </button>
    </div>
  );
}
