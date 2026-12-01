'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from './auth-provider';
import { ThemeToggle } from './theme-toggle';

interface Item {
  href: string;
  label: string;
}

/**
 * Barra flutuante, descolada do topo, que encolhe ao rolar.
 * O fundo do item sob o cursor é UMA pastilha que desliza entre eles.
 * A página atual se marca sozinha pelo pathname.
 */
export function Header() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items: Item[] = [
    { href: '/', label: 'Viagens' },
    ...(user ? [{ href: '/chat', label: 'Chat' }, { href: '/conta', label: 'Minha conta' }] : []),
    ...(user?.role === 'ADMIN' ? [{ href: '/admin', label: 'Painel' }] : []),
  ];
  const isActive = (href: string) => (href === '/' ? pathname === '/' || pathname.startsWith('/viagens') : pathname.startsWith(href));

  function movePill(e: React.MouseEvent<HTMLAnchorElement>) {
    const nav = navRef.current?.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    if (nav) setPill({ left: r.left - nav.left, width: r.width });
  }

  function logout() {
    signOut();
    setOpen(false);
    router.push('/');
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <nav
        className={`mx-auto flex max-w-7xl items-center gap-2 rounded-2xl border border-brd bg-surface-solid/90 px-3 shadow-[var(--shadow)] transition-all duration-500 [transition-timing-function:var(--ease)] xl:bg-surface xl:backdrop-blur-xl ${
          scrolled ? 'py-1.5' : 'py-2.5'
        }`}
      >
        <Link href="/" className="mr-auto px-2 font-display text-xl font-extrabold tracking-tight">
          Turimo<span className="grad">.</span>
        </Link>

        <div ref={navRef} className="relative hidden items-center md:flex" onMouseLeave={() => setPill(null)}>
          <span
            aria-hidden
            className="absolute top-0 h-full rounded-xl bg-ink-100 transition-all duration-300 [transition-timing-function:var(--ease)]"
            style={{ left: pill?.left ?? 0, width: pill?.width ?? 0, opacity: pill ? 1 : 0 }}
          />
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              onMouseEnter={movePill}
              aria-current={isActive(i.href) ? 'page' : undefined}
              className={`relative rounded-xl px-3.5 py-2 text-sm transition-colors ${isActive(i.href) ? 'font-semibold text-accent-fg' : 'text-dim hover:text-fg'}`}
            >
              {i.label}
            </Link>
          ))}
        </div>

        <ThemeToggle />
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <button onClick={logout} className="rounded-xl px-3 py-2 text-sm text-dim hover:text-fg">Sair</button>
          ) : (
            <>
              <Link href="/entrar" className="rounded-xl px-3 py-2 text-sm text-dim hover:text-fg">Entrar</Link>
              <Link href="/cadastro" className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold">Criar conta</Link>
            </>
          )}
        </div>
        <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-xl text-fg md:hidden" aria-label="Abrir menu">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </nav>

      {/* Celular: folha de tela inteira, item da altura de um botão de verdade. */}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-bg p-6 md:hidden">
          <div className="mb-8 flex items-center justify-between">
            <span className="font-display text-xl font-extrabold">Turimo<span className="grad">.</span></span>
            <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100" aria-label="Fechar menu">✕</button>
          </div>
          {items.map((i) => (
            <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className={`rounded-xl px-4 py-4 text-lg ${isActive(i.href) ? 'bg-ink-100 font-semibold text-accent-fg' : ''}`}>
              {i.label}
            </Link>
          ))}
          <div className="mt-auto flex flex-col gap-3">
            {user ? (
              <button onClick={logout} className="rounded-xl bg-ink-100 py-4 text-lg">Sair</button>
            ) : (
              <>
                <Link href="/entrar" onClick={() => setOpen(false)} className="rounded-xl bg-ink-100 py-4 text-center text-lg">Entrar</Link>
                <Link href="/cadastro" onClick={() => setOpen(false)} className="btn-primary rounded-xl py-4 text-center text-lg font-semibold">Criar conta</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
