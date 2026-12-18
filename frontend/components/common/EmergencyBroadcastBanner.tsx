'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Radio, AlertTriangle, Info, X, AlertOctagon } from 'lucide-react';
import { api } from '@/lib/api';

export function EmergencyBroadcastBanner() {
  const [isDismissed, setIsDismissed] = useState(false);

  const { data: config } = useQuery({
    queryKey: ['public-system-config'],
    queryFn: () => api.getSystemConfig(),
    refetchInterval: 30000, // Sync every 30s
  });

  const broadcast = config?.broadcast;

  useEffect(() => {
    // Reset dismissal when message or enabled status changes
    if (broadcast?.updatedAt) {
      setIsDismissed(false);
    }
  }, [broadcast?.updatedAt, broadcast?.message]);

  if (!broadcast || !broadcast.enabled || !broadcast.message || isDismissed) {
    return null;
  }

  let bannerStyle = 'bg-zinc-900 text-zinc-100 border-zinc-800';
  let Icon = Info;

  if (broadcast.level === 'WARNING') {
    bannerStyle =
      'bg-amber-500/15 text-amber-950 dark:text-amber-100 border-amber-500/30 dark:bg-amber-950/70';
    Icon = AlertTriangle;
  } else if (broadcast.level === 'CRITICAL') {
    bannerStyle = 'bg-rose-600 text-white border-rose-700 font-semibold';
    Icon = AlertOctagon;
  }

  return (
    <div
      role="alert"
      className={`relative border-b px-4 py-2.5 text-xs font-medium flex items-center justify-between shadow-sm z-50 transition-all ${bannerStyle}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 text-center flex-1 px-4">
        <span className="flex items-center gap-1.5 shrink-0 uppercase font-mono font-bold text-[10px] tracking-wider px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
          <Icon size={13} className="shrink-0" />
          <span>{broadcast.level === 'CRITICAL' ? 'EMERGENCY ALERT' : 'BROADCAST NOTICE'}</span>
        </span>
        <span className="font-sans leading-tight">{broadcast.message}</span>
      </div>

      <button
        onClick={() => setIsDismissed(true)}
        className="p-1.5 min-h-[36px] min-w-[36px] rounded opacity-70 hover:opacity-100 transition-opacity shrink-0 flex items-center justify-center cursor-pointer"
        aria-label="Dismiss alert / সতর্কবার্তা বন্ধ করুন"
        title="Dismiss alert"
      >
        <X size={16} />
      </button>
    </div>
  );
}
