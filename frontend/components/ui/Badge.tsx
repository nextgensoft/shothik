import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ReportStatus } from '@/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'signal' | 'amber' | 'emerald' | 'outline' | 'neutral';
  status?: ReportStatus;
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'default',
  status,
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  let resolvedVariant = variant;

  if (status) {
    switch (status) {
      case 'PENDING':
        resolvedVariant = 'amber';
        break;
      case 'UNDER_REVIEW':
        resolvedVariant = 'signal';
        break;
      case 'VERIFIED':
      case 'RESOLVED':
        resolvedVariant = 'emerald';
        break;
      case 'REJECTED':
        resolvedVariant = 'neutral';
        break;
    }
  }

  const baseStyles =
    'inline-flex items-center font-medium rounded-md tracking-wide uppercase transition-colors whitespace-nowrap';

  const variants = {
    default:
      'bg-slate-800/90 text-slate-200 border border-slate-700/60 dark:bg-slate-800 dark:text-slate-200 dark:border-white/10',
    signal:
      'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30',
    amber:
      'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30',
    emerald:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
    outline:
      'bg-transparent text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700',
    neutral:
      'bg-slate-500/15 text-slate-500 border border-slate-500/30',
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5 font-mono gap-1',
    md: 'text-xs px-2.5 py-0.5 font-mono gap-1.5',
  };

  return (
    <span
      className={twMerge(clsx(baseStyles, variants[resolvedVariant], sizes[size], className))}
      {...props}
    >
      {children}
    </span>
  );
}
