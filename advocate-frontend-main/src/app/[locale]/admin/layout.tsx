import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/components/auth/require-auth';
import { AdminShell } from '@/components/admin/shell';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

// UI guard only. Every /admin/* API call is authorized again by the backend.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RequireAuth roles={['ADMIN', 'ADVOCATE']}><AdminShell>{children}</AdminShell></RequireAuth>;
}
