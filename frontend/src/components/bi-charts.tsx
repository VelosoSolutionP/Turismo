/** Gráficos do BI em HTML/CSS puro: série única, uma cor, barras finas e tooltip no hover. */

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="glass !rounded-2xl p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

/** Colunas verticais (ex.: receita por mês). */
export function ColumnChart({ data, format }: { data: { label: string; value: number; detail?: string }[]; format: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  if (!data.length) return <p className="py-8 text-center text-sm text-ink-500">Sem dados no período.</p>;
  return (
    <div className="flex h-56 items-end justify-center gap-1.5 border-b border-ink-200 pt-6" role="img" aria-label="Gráfico de colunas">
      {data.map((d) => (
        <div key={d.label} className="group relative flex h-full max-w-14 flex-1 flex-col justify-end">
          <div
            className="w-full rounded-t-[4px] bg-gradient-to-t from-c2 to-c1 transition group-hover:brightness-110"
            style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? 2 : 0 }}
          />
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-ink-500">{d.label}</span>
          <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-surface-solid px-2 py-1 text-xs text-fg ring-1 ring-brd group-hover:block">
            <strong>{format(d.value)}</strong>
            {d.detail && <span className="text-dim"> · {d.detail}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Barras horizontais com rótulo direto (ex.: receita por temporada, ocupação). */
export function BarList({ data, format, max }: { data: { label: string; value: number; detail?: string }[]; format: (n: number) => string; max?: number }) {
  const top = max ?? Math.max(...data.map((d) => d.value), 1);
  if (!data.length) return <p className="py-8 text-center text-sm text-ink-500">Sem dados no período.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {data.map((d) => (
        <li key={d.label} className="group" title={d.detail}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate text-ink-700">{d.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-ink-900">{format(d.value)}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-ink-100">
            <div className="h-2 rounded-full bg-gradient-to-t from-c2 to-c1 transition group-hover:brightness-110" style={{ width: `${Math.min(d.value / top, 1) * 100}%` }} />
          </div>
          {d.detail && <p className="mt-0.5 text-xs text-ink-500">{d.detail}</p>}
        </li>
      ))}
    </ul>
  );
}
