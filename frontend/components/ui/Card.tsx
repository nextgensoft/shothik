import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'signal' | 'amber' | 'emerald';
  hoverEffect?: boolean;
}

export function Card({
  className,
  glow = 'none',
  hoverEffect = false,
  children,
  ...props
}: CardProps) {
  const glowStyles = {
    none: '',
    signal: 'border-red-500/30 shadow-lg shadow-red-950/20',
    amber: 'border-amber-500/30 shadow-lg shadow-amber-950/20',
    emerald: 'border-emerald-500/30 shadow-lg shadow-emerald-950/20',
  };

  return (
    <div
      className={twMerge(
        clsx(
          'relative rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md transition-all duration-200',
          hoverEffect &&
            'hover:border-slate-300 dark:hover:border-white/20 hover:shadow-md hover:-translate-y-[1px]',
          glowStyles[glow],
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
}
