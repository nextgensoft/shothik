'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Command,
  Sun,
  Moon,
  RefreshCw,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { useTheme } from '@/lib/theme';
import { useI18n } from '@/lib/i18n';
import { useQueryClient } from '@tanstack/react-query';

export function AdminHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useI18n();
  const { setCommandPaletteOpen, setMobileMenuOpen, refreshCounters, showToast } = useAdminAuth();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Generate breadcrumbs from pathname
  const pathSegments = pathname.split('/').filter(Boolean);
  const breadcrumbMap: Record<string, string> = {
    admin: 'Ops Console',
    overview: 'Operations Overview',
    reports: 'Incident Moderation',
    directory: 'Officer Directory',
    hierarchy: 'Geographic Hierarchy',
    import: 'CSV Data Importer',
    feedback: 'Citizen Feedback',
    analytics: 'Analytics & Heatmap',
    governance: 'Audit Logs & RBAC',
    system: 'System Configuration',
  };

  const currentTitle = pathSegments.length > 0 ? breadcrumbMap[pathSegments[pathSegments.length - 1]] || 'Console' : 'Ops';

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries(),
        refreshCounters(),
      ]);
      showToast('Cache refreshed & telemetry synced', 'success');
    } catch {
      showToast('Failed to refresh data', 'error');
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between sticky top-0 z-20 select-none">
      {/* ── Left: Mobile Hamburger & Breadcrumbs ── */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-1.5 rounded-lg text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          title="Open Menu"
        >
          <Menu size={20} />
        </button>

        {/* Mobile current title */}
        <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate sm:hidden">
          {currentTitle}
        </span>

        {/* Desktop & Tablet Breadcrumbs */}
        <nav className="hidden sm:flex items-center gap-1.5 text-xs truncate">
          <span className="font-semibold text-zinc-400 dark:text-zinc-500">Ops</span>
          {pathSegments.map((segment, index) => {
            const isLast = index === pathSegments.length - 1;
            const href = '/' + pathSegments.slice(0, index + 1).join('/');
            const label = breadcrumbMap[segment] || segment.toUpperCase();

            return (
              <React.Fragment key={href}>
                <ChevronRight size={13} className="text-zinc-400 dark:text-zinc-600 shrink-0" />
                {isLast ? (
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {label}
                  </span>
                ) : (
                  <Link
                    href={href}
                    className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors truncate"
                  >
                    {label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* ── Center / Right Controls ── */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* System Health Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-zinc-600 dark:text-zinc-400 font-medium">HEALTHY</span>
        </div>

        {/* Global Command Palette Trigger */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors border border-zinc-200 dark:border-zinc-800 min-h-[36px]"
        >
          <Search size={14} />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] px-1 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
            ⌘K
          </kbd>
        </button>

        {/* Sync / Refresh Button */}
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          title="Refresh telemetry and data"
          className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
        >
          <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
        </button>

        {/* Language Switcher */}
        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          title="Toggle Language"
          className="px-2 py-1.5 rounded-lg text-xs font-mono font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors min-h-[36px]"
        >
          {lang === 'en' ? 'EN' : 'বাং'}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title="Toggle Theme"
          className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-transparent hover:border-zinc-200 dark:border-zinc-800 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
