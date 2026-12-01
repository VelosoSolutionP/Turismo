'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Alert, Button, Card, Field, Input } from '@/components/ui';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

export function LoginForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next') ?? '/';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token, user } = await api<{ token: string; user: User }>('/auth/login', {
        json: { email: form.get('email'), password: form.get('password') },
      });
      signIn(token, user);
      router.push(user.role === 'ADMIN' && next === '/' ? '/admin' : next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-5 text-2xl font-bold">Entrar</h1>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <Field label="E-mail"><Input name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Senha"><Input name="password" type="password" required autoComplete="current-password" /></Field>
        <Button type="submit" disabled={busy}>Entrar</Button>
        <p className="text-center text-sm text-ink-500">
          Ainda não tem conta? <Link href={`/cadastro?next=${encodeURIComponent(next)}`} className="font-semibold text-sea-700">Criar conta</Link>
        </p>
      </form>
    </Card>
  );
}
