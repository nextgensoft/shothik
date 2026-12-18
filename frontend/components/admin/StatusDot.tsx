'use client';

import React from 'react';

export type StatusVariant =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'RESOLVED'
  | 'REJECTED'
  | 'APPROVED'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'CLEAN';

interface StatusDotProps {
  status: StatusVariant | string;
  label?: string;
  size?: 'sm' | 'md';
  showPulse?: boolean;
}

export function StatusDot({ status, label, size = 'sm', showPulse = false }: StatusDotProps) {
  const normStatus = (status || '').toUpperCase();

  // Subtle monochromatic + low-saturation indicator tokens
  let dotColor = 'bg-zinc-400 dark:bg-zinc-500';
  let badgeStyle =
    'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-300 dark:border-zinc-700/80';
  let text = label || normStatus;

  switch (normStatus) {
    case 'PENDING':
    case 'UNDER_REVIEW':
      dotColor = 'bg-amber-500';
      badgeStyle =
        'bg-amber-500/10 text-amber-800 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
      if (!label) text = normStatus === 'PENDING' ? 'Pending' : 'Under Review';
      break;

    case 'VERIFIED':
    case 'RESOLVED':
    case 'APPROVED':
    case 'ACTIVE':
    case 'CLEAN':
      dotColor = 'bg-emerald-500';
      badgeStyle =
        'bg-emerald-500/10 text-emerald-800 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
      if (!label) {
        if (normStatus === 'VERIFIED') text = 'Verified';
        else if (normStatus === 'RESOLVED') text = 'Resolved';
        else if (normStatus === 'APPROVED') text = 'Approved';
        else if (normStatus === 'ACTIVE') text = 'Active';
        else text = 'Clean';
      }
      break;

    case 'REJECTED':
    case 'HIGH':
    case 'INACTIVE':
      dotColor = 'bg-rose-500';
      badgeStyle =
        'bg-rose-500/10 text-rose-800 border-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
      if (!label) {
        if (normStatus === 'REJECTED') text = 'Rejected';
        else if (normStatus === 'HIGH') text = 'High Risk';
        else text = 'Inactive';
      }
      break;

    case 'MEDIUM':
      dotColor = 'bg-orange-500';
      badgeStyle =
        'bg-orange-500/10 text-orange-800 border-orange-500/20 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30';
      if (!label) text = 'Medium Risk';
      break;

    case 'LOW':
      dotColor = 'bg-sky-500';
      badgeStyle =
        'bg-sky-500/10 text-sky-800 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
      if (!label) text = 'Low Risk';
      break;
  }

  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const textSize = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border font-mono tracking-tight ${textSize} ${badgeStyle}`}
    >
      <span className="relative flex items-center justify-center">
        {showPulse && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${dotColor}`}
          />
        )}
        <span className={`relative inline-flex rounded-full ${dotSize} ${dotColor}`} />
      </span>
      <span>{text}</span>
    </span>
  );
}
