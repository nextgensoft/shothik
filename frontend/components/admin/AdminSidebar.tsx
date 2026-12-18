'use client';
import { WorkspaceDialog } from '@/components/admin/WorkspaceDialog';

import { Logo } from '@/components/common/Logo';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShieldAlert,
  Users,
  FolderTree,
  UploadCloud,
  MessageSquareHeart,
  BarChart3,
  ScrollText,
  Sliders,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  Command,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { useQueryClient } from '@tanstack/react-query';

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  count: number | null;
  badgeAlert?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function AdminSidebar({ isCollapsed, onToggleCollapse }: AdminSidebarProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const {
    adminUser,
    counters,
    logout,
    setCommandPaletteOpen,
    isMobileMenuOpen,
    setMobileMenuOpen,
  } = useAdminAuth();

  const handleLogout = () => {
    queryClient.clear();
    logout();
  };

  const navSections: NavSection[] = [
    {
      title: 'OPERATIONS',
      items: [
        {
          label: 'Overview',
          href: '/admin/overview',
          icon: LayoutDashboard,
          count: null,
        },
        {
          label: 'Report queue',
          href: '/admin/reports',
          icon: ShieldAlert,
          count: counters.pendingReports > 0 ? counters.pendingReports : null,

        },
      ],
    },
    {
      title: 'DIRECTORY',
      items: [
        {
          label: 'Officers',
          href: '/admin/directory',
          icon: Users,
          count: counters.unverifiedOfficers > 0 ? counters.unverifiedOfficers : null,
        },
        {
          label: 'Locations',
          href: '/admin/directory/hierarchy',
          icon: FolderTree,
          count: null,
        },
        {
          label: 'Import officers',
          href: '/admin/directory/import',
          icon: UploadCloud,
          count: null,
        },
      ],
    },
    {
      title: 'CITIZEN VOICE',
      items: [
        {
          label: 'Feedback',
          href: '/admin/feedback',
          icon: MessageSquareHeart,
          count: counters.pendingFeedback > 0 ? counters.pendingFeedback : null,
        },
      ],
    },
    {
      title: 'INSIGHTS',
      items: [
        {
          label: 'Analytics',
          href: '/admin/analytics',
          icon: BarChart3,
          count: null,
        },
      ],
    },
    {
      title: 'SETTINGS',
      items: [
        {
          label: 'Access & audit log',
          href: '/admin/governance',
          icon: ScrollText,
          count: null,
        },
        {
          label: 'System settings',
          href: '/admin/system',
          icon: Sliders,
          count: null,
        },
      ],
    },
  ];

  const isLinkActive = (href: string) => {
    if (href === '/admin/overview') {
      return pathname === '/admin/overview' || pathname === '/admin';
    }
    return pathname === href;
  };

  const renderNavContent = (isMobile = false) => (
    <div className="rail flex flex-col h-full select-none">
      {/* ── Top Header / Brand ── */}
      <div className="h-14 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-3.5 shrink-0">
        <Link
          href="/admin/overview"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 overflow-hidden group focus:outline-none"
        >
          <Logo size="sm"/>
          {(!isCollapsed || isMobile) && (
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                  Shothik
                </span>
              </div>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">Administration</span>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}
            className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        )}
      </div>

      {/* ── Quick Cmd+K Bar Trigger ── */}
      {(!isCollapsed || isMobile) && (
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <button
            onClick={() => {
              if (isMobile) setMobileMenuOpen(false);
              setCommandPaletteOpen(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 transition-colors group min-h-[38px]"
          >
            <span className="flex items-center gap-2">
              <Command size={14} className="text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200" />
              <span>Find a page</span>
            </span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-medium">
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      {/* ── Navigation Sections ── */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4 touch-manipulation">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            {(!isCollapsed || isMobile) && (
              <div className="px-2 pb-1 text-[10px] font-semibold tracking-wider font-mono text-zinc-500">
                {section.title}
              </div>
            )}
            {section.items.map((item) => {
              const active = isLinkActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href} aria-current={active?'page':undefined}
                  href={item.href}
                  onClick={() => isMobile && setMobileMenuOpen(false)}
                  title={isCollapsed && !isMobile ? item.label : undefined}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors group relative min-h-[40px] ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  } ${isCollapsed && !isMobile ? 'justify-center px-0' : ''}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      size={16}
                      className={`shrink-0 ${
                        active
                          ? 'text-white dark:text-zinc-950'
                          : 'text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200'
                      }`}
                    />
                    {(!isCollapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </div>

                  {(!isCollapsed || isMobile) && item.count !== null && (
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.2 rounded font-medium ${
                        active
                          ? 'bg-zinc-800 text-zinc-200 dark:bg-zinc-300 dark:text-zinc-900'
                          : item.badgeAlert
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}

                  {isCollapsed && !isMobile && item.count !== null && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* ── Footer / User Profile & Exit ── */}
      <div className="p-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1 shrink-0 safe-area-bottom">
        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors min-h-[38px]"
          title="View Public Website"
        >
          <div className="flex items-center gap-2">
            <ExternalLink size={14} />
            {(!isCollapsed || isMobile) && <span>Public website</span>}
          </div>
        </Link>

        <div
          className={`flex items-center justify-between p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 ${
            isCollapsed && !isMobile ? 'justify-center p-1' : ''
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-zinc-800 dark:bg-zinc-200 text-zinc-100 dark:text-zinc-900 flex items-center justify-center font-mono font-bold text-xs shrink-0">
              {(adminUser?.name || adminUser?.email || 'A')[0].toUpperCase()}
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {adminUser?.name || 'Administrator'}
                </div>
                <div className="text-[10px] text-zinc-500 truncate font-mono">
                  {adminUser?.role || 'Administrator'}
                </div>
              </div>
            )}
          </div>

          {(!isCollapsed || isMobile) && (
            <button
              onClick={handleLogout}
              title="Log out"
              className="p-1.5 rounded-md text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Desktop Persistent Sidebar (>= 1024px) ── */}
      <aside
        className={`hidden lg:flex flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 transition-all duration-200 select-none z-30 shrink-0 h-screen sticky top-0 ${
          isCollapsed ? 'w-[84px]' : 'w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* ── Mobile Slide-Over Drawer (< 1024px) ── */}
      {isMobileMenuOpen && (
        <WorkspaceDialog side="left" title="Admin navigation" onClose={()=>setMobileMenuOpen(false)}>
          {renderNavContent(true)}
        </WorkspaceDialog>
      )}
    </>
  );
}
