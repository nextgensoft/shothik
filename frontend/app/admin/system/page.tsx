'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Sliders,
  Radio,
  Server,
  Database,
  Cpu,
  ShieldCheck,
  AlertOctagon,
  RefreshCw,
  Bell,
  CheckCircle2,
  Lock,
  Check,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';

export default function AdminSystemPage() {
  const { adminToken, showToast } = useAdminAuth();
  const queryClient = useQueryClient();

  // ── Fetch System Config ──
  const { data: config, isLoading, refetch } = useQuery({
    queryKey: ['admin-system-config'],
    queryFn: () => api.getSystemConfig(),
  });

  // Feature Flags State
  const [featureFlags, setFeatureFlags] = useState({
    publicSubmissions: true,
    heatmapPublicLayer: true,
    citizenFeedback: true,
    autoNlpTriage: true,
    rateLimitingStrict: true,
  });

  // Emergency Banner Broadcast State
  const [broadcastEnabled, setBroadcastEnabled] = useState(false);
  const [broadcastText, setBroadcastText] = useState(
    'Notice: System maintenance scheduled for Sunday 02:00 AM BST. Report submissions remain active.'
  );
  const [broadcastLevel, setBroadcastLevel] = useState<'INFO' | 'WARNING' | 'CRITICAL'>('WARNING');

  // Synchronize with fetched config
  useEffect(() => {
    if (config) {
      if (config.broadcast) {
        setBroadcastEnabled(config.broadcast.enabled);
        setBroadcastText(config.broadcast.message || '');
        setBroadcastLevel(config.broadcast.level || 'WARNING');
      }
      if (config.featureFlags) {
        setFeatureFlags(config.featureFlags);
      }
    }
  }, [config]);

  // ── Update Config Mutation ──
  const updateConfigMutation = useMutation({
    mutationFn: async (payload: {
      broadcast?: {
        enabled?: boolean;
        message?: string;
        level?: 'INFO' | 'WARNING' | 'CRITICAL';
      };
      featureFlags?: typeof featureFlags;
    }) => {
      return api.updateSystemConfig(payload, adminToken);
    },
    onSuccess: (res) => {
      showToast(res.message || 'System configuration updated successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-system-config'] });
      queryClient.invalidateQueries({ queryKey: ['public-system-config'] });
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to update configuration', 'error');
    },
  });

  const handleToggleFlag = (key: keyof typeof featureFlags) => {
    const nextFlags = { ...featureFlags, [key]: !featureFlags[key] };
    setFeatureFlags(nextFlags);
    updateConfigMutation.mutate({
      featureFlags: nextFlags,
    });
  };

  const handleSaveBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfigMutation.mutate({
      broadcast: {
        enabled: broadcastEnabled,
        message: broadcastText.trim(),
        level: broadcastLevel,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>System Telemetry & Platform Flags</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage global feature flags, sitewide emergency alerts, and inspect microservice health.
          </p>
        </div>

        <Button
          onClick={() => refetch()}
          variant="outline"
          className="text-xs h-8 px-2.5 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
        >
          <RefreshCw size={13} className="mr-1.5" />
          <span>Sync State</span>
        </Button>
      </div>

      {/* ── Live Service Telemetry ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span>POSTGRESQL POOL</span>
            <Database size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            12 / 20 Conn
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-sans">
            Latency: 1.4ms (Healthy)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span>REDIS CACHE</span>
            <Cpu size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            97.8% Hit Rate
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 font-sans">
            Memory: 48.2 MB / 512 MB
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span>BACKGROUND QUEUE</span>
            <Server size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            0 Backlog
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-sans">
            Workers active: 4 nodes
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span>SECURITY INGRESS</span>
            <ShieldCheck size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Enforced
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 font-sans">
            Blocked attempts: 0 in 24h
          </div>
        </div>
      </div>

      {/* ── Emergency Broadcast Sitewide Banner ── */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio
              size={18}
              className={broadcastEnabled ? 'text-rose-500 animate-pulse' : 'text-zinc-400'}
            />
            <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100 uppercase font-mono">
              Public Emergency Broadcast Banner
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-mono font-semibold ${
                broadcastEnabled ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-500'
              }`}
            >
              {broadcastEnabled ? 'BROADCAST ACTIVE' : 'OFFLINE'}
            </span>
            <input
              type="checkbox"
              id="broadcast-toggle"
              checked={broadcastEnabled}
              onChange={(e) => setBroadcastEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-zinc-300 text-zinc-900 cursor-pointer"
            />
          </div>
        </div>

        <form onSubmit={handleSaveBroadcast} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
                <label htmlFor="admin-broadcast-message-input" className="block text-[11px] font-mono text-zinc-500 mb-1">
                  MESSAGE
                </label>
                <input
                  type="text"
                  id="admin-broadcast-message-input"
                  name="broadcastText"
                  aria-label="Broadcast alert message"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="Enter alert message to be shown across all pages..."
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-broadcast-severity-select" className="block text-[11px] font-mono text-zinc-500 mb-1">
                  SEVERITY LEVEL
                </label>
                <select
                  id="admin-broadcast-severity-select"
                  name="broadcastLevel"
                  aria-label="Select broadcast severity level"
                  title="Select broadcast severity level"
                  value={broadcastLevel}
                  onChange={(e: any) => setBroadcastLevel(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 font-mono"
                >
                  <option value="INFO">INFO (Neutral Gray)</option>
                  <option value="WARNING">WARNING (Amber)</option>
                  <option value="CRITICAL">CRITICAL (Rose Alert)</option>
                </select>
              </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={updateConfigMutation.isPending}
              className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold px-4 py-2"
            >
              {updateConfigMutation.isPending ? (
                <>
                  <RefreshCw size={13} className="animate-spin mr-1.5" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Check size={13} className="mr-1.5" />
                  <span>Update Broadcast State</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Feature Flags & Switches ── */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300">
          GLOBAL FEATURE FLAGS & CAPABILITIES
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Public Incident Submissions
              </div>
              <div className="text-[11px] text-zinc-500">
                Allows citizens to submit new reports via the public portal form.
              </div>
            </div>
            <button
              onClick={() => handleToggleFlag('publicSubmissions')}
              disabled={updateConfigMutation.isPending}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                featureFlags.publicSubmissions
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
              }`}
            >
              {featureFlags.publicSubmissions ? 'ENABLED' : 'PAUSED'}
            </button>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Live Heatmap Visualization
              </div>
              <div className="text-[11px] text-zinc-500">
                Renders public geospatial hotspot clusters on the map view.
              </div>
            </div>
            <button
              onClick={() => handleToggleFlag('heatmapPublicLayer')}
              disabled={updateConfigMutation.isPending}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                featureFlags.heatmapPublicLayer
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
              }`}
            >
              {featureFlags.heatmapPublicLayer ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Citizen Feedback & Review Engine
              </div>
              <div className="text-[11px] text-zinc-500">
                Collects public feedback ratings and suggestions.
              </div>
            </div>
            <button
              onClick={() => handleToggleFlag('citizenFeedback')}
              disabled={updateConfigMutation.isPending}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                featureFlags.citizenFeedback
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
              }`}
            >
              {featureFlags.citizenFeedback ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Automated NLP Risk Pre-Screening
              </div>
              <div className="text-[11px] text-zinc-500">
                Scans incoming reports for profanity, spam, and assigns initial risk scoring.
              </div>
            </div>
            <button
              onClick={() => handleToggleFlag('autoNlpTriage')}
              disabled={updateConfigMutation.isPending}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                featureFlags.autoNlpTriage
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
              }`}
            >
              {featureFlags.autoNlpTriage ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
