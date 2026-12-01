import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { RegisterForm } from './register-form';

export const metadata = { title: 'Criar conta' };

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RegisterForm />
    </Suspense>
  );
}
