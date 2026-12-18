'use client';

import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const sizeMap = {
    sm: { box: 'w-8 h-8 rounded-lg', text: 'text-sm' },
    md: { box: 'w-10 h-10 rounded-xl', text: 'text-lg' },
    lg: { box: 'w-12 h-12 rounded-2xl', text: 'text-xl' },
    xl: { box: 'w-16 h-16 rounded-2xl', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div
      className={`${currentSize.box} relative flex items-center justify-center shrink-0 shadow-md shadow-red-950/40 border border-red-500/30 overflow-hidden select-none transition-transform group-hover:scale-105 ${className}`}
      style={{
        background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 50%, #991B1B 100%)',
        backgroundColor: '#DC2626',
      }}
    >
      {/* Subtle inner highlight border for high-res screens */}
      <div className="absolute inset-0 rounded-[inherit] border border-white/20 pointer-events-none" />
      
      {/* Crisp centered Bengali symbol */}
      <span
        className={`font-black text-white font-mono leading-none tracking-normal drop-shadow-sm ${currentSize.text}`}
        style={{
          fontFamily: "var(--font-hind-siliguri), 'Kohinoor Bangla', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          transform: 'translateY(-1px)',
        }}
      >
        স
      </span>
    </div>
  );
}
