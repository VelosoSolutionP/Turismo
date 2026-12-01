import credits from '../../public/destinos/creditos.json';

export interface PhotoCredit {
  autor: string;
  licenca: string;
  licencaUrl: string | null;
  fonte: string;
}

const CREDITS = credits as Record<string, PhotoCredit>;

/** Crédito da foto de capa (fotos do Wikimedia Commons, licenças abertas). */
export function creditFor(coverUrl: string | null): PhotoCredit | null {
  const slug = coverUrl?.match(/^\/destinos\/([a-z0-9-]+)\.jpg$/)?.[1];
  return slug ? (CREDITS[slug] ?? null) : null;
}

export const allCredits = () => Object.entries(CREDITS);
