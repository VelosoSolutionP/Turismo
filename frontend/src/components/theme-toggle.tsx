'use client';

/** Alterna claro/escuro e lembra a escolha (o tema inicial vem do script no <head>). */
export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('turimo.theme', next);
  }
  return (
    <button onClick={toggle} aria-label="Alternar tema claro/escuro" className="grid h-9 w-9 place-items-center rounded-full text-dim transition hover:bg-ink-100 hover:text-fg">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z" />
      </svg>
    </button>
  );
}
