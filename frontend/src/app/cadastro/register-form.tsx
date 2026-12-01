'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Alert, Button, Card, Field, Input, Select } from '@/components/ui';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

export function RegisterForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next') ?? '/';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [single, setSingle] = useState(true);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError('');
    try {
      const { token, user } = await api<{ token: string; user: User }>('/auth/register', {
        json: {
          name: f.name,
          email: f.email,
          password: f.password,
          phone: f.phone ? f.phone.replace(/\D/g, '') : undefined,
          birthDate: f.birthDate,
          gender: f.gender,
          maritalStatus: f.maritalStatus,
          interestedIn: single && f.interestedIn ? f.interestedIn : null,
        },
      });
      signIn(token, user);
      router.push(next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <h1 className="mb-5 text-2xl font-bold">Criar conta</h1>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}
        <div className="sm:col-span-2"><Field label="Nome"><Input name="name" required minLength={2} /></Field></div>
        <Field label="E-mail"><Input name="email" type="email" required /></Field>
        <Field label="WhatsApp" hint="Com DDI e DDD"><Input name="phone" placeholder="5531999999999" /></Field>
        <Field label="Senha" hint="Mínimo 8 caracteres"><Input name="password" type="password" minLength={8} required /></Field>
        <Field label="Nascimento"><Input name="birthDate" type="date" required /></Field>
        <Field label="Gênero">
          <Select name="gender" required defaultValue="">
            <option value="" disabled>Selecione</option>
            <option value="FEMALE">Feminino</option>
            <option value="MALE">Masculino</option>
            <option value="OTHER">Outro</option>
          </Select>
        </Field>
        <Field label="Estado civil">
          <Select name="maritalStatus" defaultValue="SINGLE" onChange={(e) => setSingle(e.target.value === 'SINGLE')}>
            <option value="SINGLE">Solteiro(a)</option>
            <option value="MARRIED">Casado(a)</option>
          </Select>
        </Field>
        {single ? (
          <div className="sm:col-span-2">
            <Field label="Cupido: tenho interesse em" hint="Opcional. Você ativa o Cupido depois em Minha conta.">
              <Select name="interestedIn" defaultValue="">
                <option value="">Qualquer pessoa</option>
                <option value="FEMALE">Mulheres</option>
                <option value="MALE">Homens</option>
                <option value="OTHER">Outro</option>
              </Select>
            </Field>
          </div>
        ) : (
          <div className="sm:col-span-2">
            <Alert tone="info">Casados participam do chat do grupo da viagem. O Cupido e as conversas privadas são só para solteiros.</Alert>
          </div>
        )}
        <Button type="submit" disabled={busy} className="sm:col-span-2">Criar conta</Button>
      </form>
    </Card>
  );
}
