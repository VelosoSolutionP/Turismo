import { config } from '@/lib/config';

/** Botão flutuante do WhatsApp com efeito de água: ondas em volta e água balançando por dentro. */
export function WhatsappButton() {
  if (!config.whatsapp) return null;
  const text = encodeURIComponent('Olá! Vim pelo site da Turimo e quero saber das viagens.');
  return (
    <a
      href={`https://wa.me/${config.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Falar com ${config.whatsappContact} no WhatsApp`}
      className="wa"
      data-ripple
    >
      <span className="wa-ring" aria-hidden />
      <span className="wa-ring" aria-hidden />
      <span className="wa-ring" aria-hidden />
      <span className="wa-body" aria-hidden>
        <span className="wa-wave" />
        <span className="wa-wave two" />
      </span>
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current drop-shadow" aria-hidden>
        <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2 0-5.4 4.4-9.8 9.8-9.8 2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8m8.4-18.2C18.1 1.3 15.1 0 12 0 5.4 0 .1 5.3.1 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7c1.7.9 3.7 1.4 5.7 1.4 6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.2" />
      </svg>
      <span className="wa-label">Fale com {config.whatsappContact}</span>
    </a>
  );
}
