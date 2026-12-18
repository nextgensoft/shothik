'use client';
import { WorkspaceDialog } from '@/components/admin/WorkspaceDialog';

import React, { useState, useMemo, useRef } from 'react';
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

  const items: CommandItem[] = useMemo(
    () => [
      // Navigation
      {
        id: 'nav-overview',
        title: 'Overview',
        category: 'NAVIGATION',
        icon: LayoutDashboard,
        shortcut: 'G O',
        onSelect: () => router.push('/admin/overview'),
      },
      {
        id: 'nav-reports',
        title: 'Report queue',
        category: 'NAVIGATION',
        icon: ShieldAlert,
        shortcut: 'G R',
        onSelect: () => router.push('/admin/reports'),
      },
      {
        id: 'nav-directory',
        title: 'Officer directory',
        category: 'NAVIGATION',
        icon: Users,
        shortcut: 'G D',
        onSelect: () => router.push('/admin/directory'),
      },
      {
        id: 'nav-hierarchy',
        title: 'Locations',
        category: 'NAVIGATION',
        icon: FolderTree,
        onSelect: () => router.push('/admin/directory/hierarchy'),
      },
      {
        id: 'nav-import',
        title: 'Import officers',
        category: 'NAVIGATION',
        icon: UploadCloud,
        onSelect: () => router.push('/admin/directory/import'),
      },
      {
        id: 'nav-feedback',
        title: 'Community feedback',
        category: 'NAVIGATION',
        icon: MessageSquareHeart,
        shortcut: 'G F',
        onSelect: () => router.push('/admin/feedback'),
      },
      {
        id: 'nav-analytics',
        title: 'Report analytics',
        category: 'NAVIGATION',
        icon: BarChart3,
        shortcut: 'G A',
        onSelect: () => router.push('/admin/analytics'),
      },
      {
        id: 'nav-governance',
        title: 'Access and audit log',
        category: 'NAVIGATION',
        icon: ScrollText,
        onSelect: () => router.push('/admin/governance'),
      },
      {
        id: 'nav-system',
        title: 'System settings',
        category: 'NAVIGATION',
        icon: Sliders,
        shortcut: 'G S',
        onSelect: () => router.push('/admin/system'),
      },

      // Actions
      {
        id: 'act-add-officer',
        title: 'Add an officer',
        category: 'ACTIONS',
        icon: Plus,
        onSelect: () => {
          router.push('/admin/directory?action=add');
        },
      },
      {
        id: 'act-refresh',
        title: 'Refresh data',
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
        title: 'Public website (new tab)',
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

  React.useEffect(()=>{
    const current=filteredItems[selectedIndex];
    if(current)document.getElementById('command-'+current.id)?.scrollIntoView({block:'nearest'});
  },[selectedIndex,filteredItems]);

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
    <WorkspaceDialog side="center" title="Search workspace" onClose={()=>setCommandPaletteOpen(false)}>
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
            role="combobox" aria-expanded="true" aria-controls="command-list" aria-activedescendant={filteredItems[selectedIndex]?'command-'+filteredItems[selectedIndex].id:undefined} aria-label="Find a command" onChange={(e) => {setQuery(e.target.value);setSelectedIndex(0)}}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or jump to page..."
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none"
          />
          <button
            aria-label="Close search" onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div role="listbox" id="command-list" aria-label="Commands" className="flex-1 overflow-y-auto p-2 space-y-1">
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
                  role="option" aria-selected={isSelected} id={'command-'+item.id}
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
          <span>Shothik admin</span>
        </div>
      </div>
        </WorkspaceDialog>
  );
}
