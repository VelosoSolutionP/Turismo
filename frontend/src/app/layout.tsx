import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Inter, Sora } from 'next/font/google';
import { AuthProvider } from '@/components/auth-provider';
import { Effects } from '@/components/effects';
import { Header } from '@/components/header';
import { WhatsappButton } from '@/components/whatsapp-button';
import './globals.css';

// next/font baixa as fontes no build e serve do próprio domínio (nada de CDN em produção).
const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });
const sora = Sora({ variable: '--font-sora', subsets: ['latin'], weight: ['400', '600', '700', '800'] });

export const metadata: Metadata = {
  title: { default: 'Turimo — Excursões para feriados, férias e fim de ano', template: '%s · Turimo' },
  description: 'Viagens em grupo saindo de Belo Horizonte para feriados prolongados, férias e réveillon. Reserve, chame a galera e viva a viagem.',
};

/* Escuro é a identidade; claro só por escolha (botão). Aplica antes da 1ª pintura, sem piscar. */
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('turimo.theme')==='light'?'light':'dark'}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning className={`${inter.variable} ${sora.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <div className="glow" aria-hidden />
        <div className="grid-floor" aria-hidden />
        <div className="blob left-[-10vw] top-[10vh] h-[34rem] w-[34rem] bg-[var(--c2)]" aria-hidden />
        <div className="blob right-[-12vw] top-[40vh] h-[30rem] w-[30rem] bg-[var(--c3)] [animation-delay:-9s]" aria-hidden />
        <Effects />
        <AuthProvider>
          {/* o menu lê o pathname (dado de runtime): fica em Suspense, com a barra estática no shell */}
          <Suspense fallback={<HeaderShell />}>
            <Header />
          </Suspense>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-28 sm:px-6">{children}</main>
          <Footer />
          <WhatsappButton />
        </AuthProvider>
      </body>
    </html>
  );
}

function HeaderShell() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center rounded-2xl border border-brd bg-surface-solid/90 px-3 py-2.5">
        <span className="px-2 font-display text-xl font-extrabold">Turimo<span className="grad">.</span></span>
        <span className="h-9" />
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-bg-2/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-lg font-extrabold">
            Turimo<span className="grad">.</span>
          </p>
          <p className="mt-2 text-dim">Excursões em grupo para feriados prolongados, férias e fim de ano, saindo de Belo Horizonte.</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="eyebrow">Navegue</p>
          <Link href="/#viagens" className="text-dim hover:text-fg">Próximas viagens</Link>
          <Link href="/#como-funciona" className="text-dim hover:text-fg">Como funciona</Link>
          <Link href="/#cupido" className="text-dim hover:text-fg">Cupido</Link>
        </div>
        <div className="flex flex-col gap-2">
          <p className="eyebrow">Sobre</p>
          <Link href="/creditos" className="text-dim hover:text-fg">Créditos das fotos</Link>
          <a href="https://velososolution.com.br/" target="_blank" rel="noopener noreferrer" className="text-dim hover:text-fg">
            Desenvolvido por <span className="font-semibold text-fg">Veloso Solution</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
