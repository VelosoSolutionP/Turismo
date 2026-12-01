import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { AuthProvider } from '@/components/auth-provider';
import { Header } from '@/components/header';
import { WhatsappButton } from '@/components/whatsapp-button';
import './globals.css';

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Turimo — Excursões para feriados, férias e fim de ano', template: '%s · Turimo' },
  description: 'Viagens em grupo para feriados prolongados, férias e fim de ano. Reserve, chame a galera e viva a viagem.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
          <footer className="border-t border-ink-100 py-6 text-center text-xs text-ink-500">
            Turimo · Excursões em grupo
          </footer>
          <WhatsappButton />
        </AuthProvider>
      </body>
    </html>
  );
}
