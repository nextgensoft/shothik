'use client';

import Link from 'next/link';
import { useAdminAuth } from '@/lib/admin-context';

export function AdminFooter() {
  const { setCommandPaletteOpen } = useAdminAuth();
  return (
    <footer className="opsFooter">
      <button onClick={() => setCommandPaletteOpen(true)}>Command menu</button>
      <Link href="/admin/system">System</Link>
      <Link href="/admin/governance">Access</Link>
      <Link href="/">Public website ↗</Link>
    </footer>
  );
}
