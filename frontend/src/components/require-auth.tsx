'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './auth-provider';
import { Loading } from './ui';
import type { User } from '@/lib/types';

/** Protege páginas logadas (e, opcionalmente, só admin). */
export function RequireAuth({ admin = false, children }: { admin?: boolean; children: (user: User) => React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const denied = !loading && (!user || (admin && user.role !== 'ADMIN'));

  useEffect(() => {
    if (denied) router.replace(user ? '/' : `/entrar?next=${encodeURIComponent(pathname)}`);
  }, [denied, user, router, pathname]);

  if (loading || denied || !user) return <Loading />;
  return <>{children(user)}</>;
}
