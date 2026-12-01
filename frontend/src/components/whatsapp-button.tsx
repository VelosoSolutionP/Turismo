import { config } from '@/lib/config';

const GLYPH =
  'M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2 0-5.4 4.4-9.8 9.8-9.8 2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8m8.4-18.2C18.1 1.3 15.1 0 12 0 5.4 0 .1 5.3.1 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7c1.7.9 3.7 1.4 5.7 1.4 6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.2';

/* respingos de spray em volta (posições fixas: renderiza igual no servidor e no navegador) */
const SPLATTER = [
  [10, 30, 2.5], [18, 96, 1.6], [6, 70, 1.2], [112, 14, 2.2], [126, 52, 1.4], [120, 104, 2.8],
  [30, 8, 1.3], [96, 126, 1.5], [42, 128, 2], [134, 84, 1.1], [2, 50, 1.8], [80, 4, 1.2],
];

/**
 * Botão do WhatsApp "pichado": bolha grafite com tinta roxa de spray escorrendo,
 * respingos em volta, água roxa balançando por dentro e a assinatura em letra de pichação.
 */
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
      <svg className="wa-spray" viewBox="0 0 138 138" aria-hidden>
        <defs>
          <radialGradient id="mist" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#9333ea" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* névoa do spray */}
        <circle cx="69" cy="69" r="66" fill="url(#mist)" />
        {SPLATTER.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#a855f7" />
        ))}
        {/* tinta escorrendo */}
        <g fill="#9333ea">
          <path className="wa-drip" d="M52 100 q2 0 2 4 v18 a3.2 3.2 0 0 1 -6.4 0 v-14 q0 -8 4.4 -8z" />
          <path className="wa-drip d2" d="M76 102 q1.5 0 1.5 3 v24 a2.6 2.6 0 0 1 -5.2 0 v-18 q0 -9 3.7 -9z" />
          <path className="wa-drip d3" d="M90 96 q1.2 0 1.2 3 v12 a2.2 2.2 0 0 1 -4.4 0 v-8 q0 -7 3.2 -7z" />
        </g>
      </svg>
      <span className="wa-ring" aria-hidden />
      <span className="wa-ring" aria-hidden />
      <span className="wa-ring" aria-hidden />
      <span className="wa-body" aria-hidden>
        <span className="wa-wave" />
        <span className="wa-wave two" />
      </span>
      <svg viewBox="0 0 24 24" className="h-8 w-8 fill-current drop-shadow-[0_2px_0_#3b0764]" aria-hidden>
        <path d={GLYPH} />
      </svg>
      <span className="wa-tag" aria-hidden>
        fala c/ {config.whatsappContact}!
      </span>
    </a>
  );
}
