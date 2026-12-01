import { PageTitle } from '@/components/ui';
import { allCredits } from '@/lib/credits';

export const metadata = { title: 'Créditos das fotos' };

export default function CreditsPage() {
  return (
    <>
      <PageTitle title="Créditos das fotos" subtitle="Fotos dos destinos do Wikimedia Commons, usadas conforme a licença de cada autor." />
      <ul className="glass divide-y divide-line">
        {allCredits().map(([slug, c]) => (
          <li key={slug} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm">
            <span className="font-semibold capitalize text-fg">{slug.replaceAll('-', ' ')}</span>
            <span className="text-dim">
              <a href={c.fonte} target="_blank" rel="noopener noreferrer" className="hover:text-fg">{c.autor}</a>
              {' · '}
              {c.licencaUrl ? <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer" className="text-accent-fg hover:underline">{c.licenca}</a> : c.licenca}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
