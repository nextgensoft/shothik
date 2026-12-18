'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Report } from '@/types';

/**
 * Event-Driven SSE Listener Hook
 * Opens a persistent, lightweight Server-Sent Events stream.
 * Zero HTTP network polling when idle.
 * Updates React Query cache immediately (<50ms) upon receiving server-pushed events.
 */
export function useIncidentStream() {
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // Only run in browser environment
    if (typeof window === 'undefined') return;

    // Use backend SSE stream
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5100/api/v1';
    const sseUrl = `${apiUrl}/events/stream`;

    let retryTimeout: NodeJS.Timeout;

    const connect = () => {
      try {
        const es = new EventSource(sseUrl);
        eventSourceRef.current = es;

        es.onopen = () => {
          // Connected successfully
        };

        // When a report is approved & verified by an admin
        es.addEventListener('report:verified', (event: MessageEvent) => {
          try {
            const report: Report = JSON.parse(event.data);

            // 1. Instantly update home feed queries by prepending new report
            queryClient.setQueriesData({ queryKey: ['reports'] }, (oldData: any) => {
              if (!oldData || !oldData.items) return oldData;
              // Check if report already exists in list to avoid duplicates
              const exists = oldData.items.some((r: Report) => r.id === report.id);
              if (exists) {
                return {
                  ...oldData,
                  items: oldData.items.map((r: Report) => (r.id === report.id ? report : r)),
                };
              }
              return {
                ...oldData,
                items: [report, ...oldData.items],
                meta: {
                  ...oldData.meta,
                  total: (oldData.meta?.total || 0) + 1,
                },
              };
            });

            // 2. Invalidate all public and admin queries so metrics, maps & ledgers update instantly
            queryClient.invalidateQueries({ queryKey: ['heatmap'] });
            queryClient.invalidateQueries({ queryKey: ['financial-stats'] });
            queryClient.invalidateQueries({ queryKey: ['district-reports'] });
            queryClient.invalidateQueries({ queryKey: ['liveTickerReports'] });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
            queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
            queryClient.invalidateQueries({ queryKey: ['admin-reports-grid'] });
            queryClient.invalidateQueries({ queryKey: ['admin-pending-count'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview-reports'] });
            queryClient.invalidateQueries({ queryKey: ['admin-financial-stats'] });
            queryClient.invalidateQueries({ queryKey: ['admin-analytics-financial'] });
            queryClient.invalidateQueries({ queryKey: ['admin-analytics-heatmap'] });
          } catch (e) {
            console.error('Error processing SSE report:verified event:', e);
          }
        });

        // When a vote is cast
        es.addEventListener('report:voted', (event: MessageEvent) => {
          try {
            const { id, upvotes, downvotes } = JSON.parse(event.data);

            // Update vote counts in cache across all feeds
            queryClient.setQueriesData({ queryKey: ['reports'] }, (oldData: any) => {
              if (!oldData || !oldData.items) return oldData;
              return {
                ...oldData,
                items: oldData.items.map((r: Report) =>
                  r.id === id ? { ...r, upvotes, downvotes } : r
                ),
              };
            });
          } catch (e) {
            console.error('Error processing SSE report:voted event:', e);
          }
        });

        // When a new report is created (updates admin moderation count)
        es.addEventListener('report:created', () => {
          queryClient.invalidateQueries({ queryKey: ['admin-pending-count'] });
          queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
          queryClient.invalidateQueries({ queryKey: ['admin-reports-grid'] });
        });

        // When status changes (approved, rejected, pending)
        es.addEventListener('report:status_changed', () => {
          queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
          queryClient.invalidateQueries({ queryKey: ['admin-reports-grid'] });
          queryClient.invalidateQueries({ queryKey: ['admin-pending-count'] });
          queryClient.invalidateQueries({ queryKey: ['reports'] });
          queryClient.invalidateQueries({ queryKey: ['heatmap'] });
          queryClient.invalidateQueries({ queryKey: ['financial-stats'] });
          queryClient.invalidateQueries({ queryKey: ['district-reports'] });
          queryClient.invalidateQueries({ queryKey: ['liveTickerReports'] });
          queryClient.invalidateQueries({ queryKey: ['admin-overview-reports'] });
          queryClient.invalidateQueries({ queryKey: ['admin-financial-stats'] });
          queryClient.invalidateQueries({ queryKey: ['admin-analytics-financial'] });
          queryClient.invalidateQueries({ queryKey: ['admin-analytics-heatmap'] });
        });

        es.onerror = () => {
          es.close();
          // Reconnect with backoff after 5 seconds if connection dropped
          retryTimeout = setTimeout(connect, 5000);
        };
      } catch (err) {
        console.error('SSE connection setup error:', err);
      }
    };

    connect();

    return () => {
      clearTimeout(retryTimeout);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [queryClient]);
}
