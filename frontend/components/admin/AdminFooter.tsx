'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Command, ArrowUpRight } from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';

export function AdminFooter() {
  const { setCommandPaletteOpen } = useAdminAuth();

  return (
    <footer className="w-full mt-10 pt-6 pb-4 border-t border-zinc-200 dark:border-zinc-800/80 text-zinc-500 dark:text-zinc-400 text-xs font-mono select-none">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: System Metadata & Integrity */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>shothik.ops</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono">
              v2.4.0
            </span>
          </div>

          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
          
          <div className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400">
            <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
            <span>Zero-Knowledge Scrubber Active</span>
          </div>

          <span className="hidden md:inline text-zinc-300 dark:text-zinc-700">•</span>

          <span className="hidden md:inline text-zinc-400 dark:text-zinc-500">
            Cluster: ap-southeast-1
          </span>
        </div>

        {/* Right: Quick Operational Links & Shortcuts */}
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <Command size={12} />
            <span>Command Palette</span>
            <kbd className="text-[10px] px-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
              ⌘K
            </kbd>
          </button>

          <span className="text-zinc-300 dark:text-zinc-700">•</span>

          <Link
            href="/admin/system"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Telemetry
          </Link>

          <span className="text-zinc-300 dark:text-zinc-700">•</span>

          <Link
            href="/admin/governance"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Audit Logs
          </Link>

          <span className="text-zinc-300 dark:text-zinc-700">•</span>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-0.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <span>Public Site</span>
            <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
