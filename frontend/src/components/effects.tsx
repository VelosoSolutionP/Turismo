'use client';
import { useEffect } from 'react';

/**
 * Efeitos globais com dois ouvintes só (em vez de um por elemento):
 * - gota d'água: ondulação no ponto do clique em .btn-primary / [data-ripple];
 * - holofote: posição do cursor nos cards .spot (lida pelo CSS via --mx/--my).
 */
export function Effects() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onPointerDown(e: PointerEvent) {
      if (reduced) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>('.btn-primary, [data-ripple]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.4;
      const drop = document.createElement('span');
      drop.className = 'ripple';
      drop.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${size}px;height:${size}px`;
      el.appendChild(drop);
      drop.addEventListener('animationend', () => drop.remove(), { once: true });
    }

    function onPointerMove(e: PointerEvent) {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.spot');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
    };
  }, []);
  return null;
}
