'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-provider';

export function Header() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-3 text-sm">
        <Link href="/" className="mr-auto text-xl font-extrabold tracking-tight text-sea-700">
          Turimo<span className="text-sunset-500">.</span>
        </Link>
        <Link href="/" className="rounded-lg px-3 py-2 hover:bg-ink-100">Viagens</Link>
        {user ? (
          <>
            <Link href="/chat" className="rounded-lg px-3 py-2 hover:bg-ink-100">Chat</Link>
            <Link href="/conta" className="rounded-lg px-3 py-2 hover:bg-ink-100">Minha conta</Link>
            {user.role === 'ADMIN' && (
              <Link href="/admin" className="rounded-lg bg-ink-900 px-3 py-2 font-semibold text-white hover:bg-ink-700">Painel</Link>
            )}
            <button
              onClick={() => {
                signOut();
                router.push('/');
              }}
              className="rounded-lg px-3 py-2 text-ink-500 hover:bg-ink-100"
            >
              Sair
            </button>
          </>
        ) : (
          <>
            <Link href="/entrar" className="rounded-lg px-3 py-2 hover:bg-ink-100">Entrar</Link>
            <Link href="/cadastro" className="rounded-lg bg-sea-600 px-3 py-2 font-semibold text-white hover:bg-sea-700">Criar conta</Link>
          </>
        )}
      </nav>
    </header>
  );
}
