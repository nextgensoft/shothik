'use client';

import React, { useEffect } from 'react';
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
      <div className="min-h-screen w-full bg-zinc-950 flex flex-col items-center justify-center text-zinc-400 font-mono text-xs gap-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>AUTHENTICATING SECURE SESSION...</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-zinc-950 flex flex-col items-center justify-center text-zinc-400 font-mono text-xs gap-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>REDIRECTING TO OPS CONSOLE...</span>
      </div>
    );
  }

  return <AdminAuthGate />;
}
