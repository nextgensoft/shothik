'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  ShieldAlert,
  Users,
  FolderTree,
  UploadCloud,
  MessageSquareHeart,
  BarChart3,
  ScrollText,
  Sliders,
  ExternalLink,
  Sun,
  Moon,
  Plus,
  RefreshCw,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { useTheme } from '@/lib/theme';
import { useQueryClient } from '@tanstack/react-query';

interface CommandItem {
  id: string;
  title: string;
  category: 'NAVIGATION' | 'ACTIONS' | 'SYSTEM';
  icon: React.ElementType;
  shortcut?: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPaletteOpen, refreshCounters, showToast } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  const items: CommandItem[] = useMemo(
    () => [
      // Navigation
      {
        id: 'nav-overview',
        title: 'Go to Operations Overview',
        category: 'NAVIGATION',
        icon: LayoutDashboard,
        shortcut: 'G O',
        onSelect: () => router.push('/admin/overview'),
      },
      {
        id: 'nav-reports',
        title: 'Go to Incident Reports & Triage',
        category: 'NAVIGATION',
        icon: ShieldAlert,
        shortcut: 'G R',
        onSelect: () => router.push('/admin/reports'),
      },
      {
        id: 'nav-directory',
        title: 'Go to Officers Directory',
        category: 'NAVIGATION',
        icon: Users,
        shortcut: 'G D',
        onSelect: () => router.push('/admin/directory'),
      },
      {
        id: 'nav-hierarchy',
        title: 'Go to Geographic Hierarchy (Div/Dist/Upazila)',
        category: 'NAVIGATION',
        icon: FolderTree,
        onSelect: () => router.push('/admin/directory/hierarchy'),
      },
      {
        id: 'nav-import',
        title: 'Go to Bulk CSV Importer',
        category: 'NAVIGATION',
        icon: UploadCloud,
        onSelect: () => router.push('/admin/directory/import'),
      },
      {
        id: 'nav-feedback',
        title: 'Go to Citizen Feedback Moderation',
        category: 'NAVIGATION',
        icon: MessageSquareHeart,
        shortcut: 'G F',
        onSelect: () => router.push('/admin/feedback'),
      },
      {
        id: 'nav-analytics',
        title: 'Go to Analytics & Heatmap Intelligence',
        category: 'NAVIGATION',
        icon: BarChart3,
        shortcut: 'G A',
        onSelect: () => router.push('/admin/analytics'),
      },
      {
        id: 'nav-governance',
        title: 'Go to Audit Logs & RBAC',
        category: 'NAVIGATION',
        icon: ScrollText,
        onSelect: () => router.push('/admin/governance'),
      },
      {
        id: 'nav-system',
        title: 'Go to System Settings & Telemetry',
        category: 'NAVIGATION',
        icon: Sliders,
        shortcut: 'G S',
        onSelect: () => router.push('/admin/system'),
      },

      // Actions
      {
        id: 'act-add-officer',
        title: 'Add New Public Officer Profile',
        category: 'ACTIONS',
        icon: Plus,
        onSelect: () => {
          router.push('/admin/directory?action=add');
        },
      },
      {
        id: 'act-refresh',
        title: 'Force Invalidate & Refresh All Cache',
        category: 'ACTIONS',
        icon: RefreshCw,
        onSelect: async () => {
          await queryClient.invalidateQueries();
          await refreshCounters();
          showToast('All cached queries refreshed', 'success');
        },
      },
      {
        id: 'act-theme',
        title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        category: 'SYSTEM',
        icon: theme === 'dark' ? Sun : Moon,
        onSelect: () => toggleTheme(),
      },
      {
        id: 'act-public-portal',
        title: 'Open Public Portal in New Tab',
        category: 'SYSTEM',
        icon: ExternalLink,
        onSelect: () => window.open('/', '_blank'),
      },
    ],
    [router, theme, toggleTheme, queryClient, refreshCounters, showToast]
  );

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items;
    const lower = query.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(lower) || item.category.toLowerCase().includes(lower)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].onSelect();
        setCommandPaletteOpen(false);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
    }
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4 sm:p-6 animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 gap-3">
          <Search size={18} className="text-zinc-400 dark:text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or jump to page..."
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none"
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No matching commands found.
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    item.onSelect();
                    setCommandPaletteOpen(false);
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      className={
                        isSelected
                          ? 'text-white dark:text-zinc-950'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }
                    />
                    <span className="truncate">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded font-semibold ${
                        isSelected
                          ? 'bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-500'
                      }`}
                    >
                      {item.category}
                    </span>
                    {item.shortcut && (
                      <kbd
                        className={`text-[10px] font-mono px-1 py-0.5 rounded ${
                          isSelected
                            ? 'bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-500 font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>shothik.ops command bar</span>
        </div>
      </div>
    </div>
  );
}
