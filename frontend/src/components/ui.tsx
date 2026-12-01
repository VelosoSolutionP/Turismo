import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'romance';
const VARIANTS: Record<Variant, string> = {
  primary: 'btn-primary shadow-[0_8px_24px_-12px_var(--accent)]',
  secondary: 'bg-ink-100 text-fg ring-1 ring-brd hover:bg-ink-200',
  ghost: 'text-dim hover:bg-ink-100 hover:text-fg',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  romance: 'bg-gradient-to-b from-c4 to-c3 text-white hover:brightness-110',
};

export function Button({ variant = 'primary', className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-300 disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('glass p-5', className)}>{children}</div>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-500">{hint}</span>}
    </label>
  );
}

const control = 'w-full rounded-xl border border-line bg-bg-2/70 px-3 py-2.5 text-sm text-fg outline-none transition placeholder:text-dim/70 focus:border-accent focus:ring-2 focus:ring-sea-100';

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(control, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(control, p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cx(control, p.className)} />;

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: ReactNode }) {
  const tones = {
    error: 'bg-red-500/10 text-red-500 ring-red-500/30',
    success: 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/30',
    info: 'bg-sea-50 text-accent-fg ring-sea-200',
  };
  return <div className={cx('rounded-xl px-4 py-3 text-sm ring-1', tones[tone])}>{children}</div>;
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', className)}>{children}</span>;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-extrabold text-fg sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 text-dim">{subtitle}</p>}
    </div>
  );
}

export const Loading = () => <p className="py-10 text-center text-ink-500">Carregando…</p>;
