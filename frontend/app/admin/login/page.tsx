'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/admin-context';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';

export default function AdminLoginPage() {
  const { isAuthenticated, isLoadingAuth } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingAuth && isAuthenticated) {
      router.replace('/admin/overview');
    }
  }, [isAuthenticated, isLoadingAuth, router]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen w-full bg-[var(--sky)] flex flex-col items-center justify-center text-[var(--ink)] text-sm gap-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>Checking your session…</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-[var(--sky)] flex flex-col items-center justify-center text-[var(--ink)] text-sm gap-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>Opening your workspace…</span>
      </div>
    );
  }

  return <AdminAuthGate />;
}
