'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { AdminProvider, useAdminAuth } from '@/lib/admin-context';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminFooter } from '@/components/admin/AdminFooter';
import { CommandPalette } from '@/components/admin/CommandPalette';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

function AdminShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoadingAuth, toast, isCommandPaletteOpen } = useAdminAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  // If on login page, render the standalone login page without the admin chrome
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen w-full bg-[var(--sky)] flex flex-col items-center justify-center text-[var(--ink)] text-sm gap-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>Checking your session…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminAuthGate />;
  }

  return (
    <div className="ops min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-row antialiased">
      {/* Persistent Left Sidebar */}
      <AdminSidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <AdminHeader />

        <main key={pathname} className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-7 safe-area-bottom flex flex-col justify-between">
          <div className="max-w-7xl w-full mx-auto space-y-4 sm:space-y-6 flex-1">{children}</div>
          <div className="max-w-7xl w-full mx-auto">
            <AdminFooter />
          </div>
        </main>
      </div>

      {/* Global Command Palette */}
      {isCommandPaletteOpen && <CommandPalette />}

      {/* Toast Notification Container */}
      {toast && (
        <div role="status" className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-medium shadow-2xl border ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-200 border-rose-800'
                : toast.type === 'info'
                ? 'bg-zinc-900 text-zinc-100 border-zinc-700'
                : 'bg-emerald-950 text-emerald-200 border-emerald-800'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle size={15} className="text-rose-400 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info size={15} className="text-zinc-400 shrink-0" />
            ) : (
              <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
