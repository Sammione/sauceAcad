'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, X, Star } from 'lucide-react';
import { initials } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export function LogoMark({ className = 'h-9 w-9', dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-[30%] ${
        dark ? 'bg-paper text-ink-900' : 'bg-ink-900 text-paper'
      } ${className}`}
      aria-hidden
    >
      <span className="font-display text-[1.15em] font-semibold italic leading-none">S</span>
      <span className="absolute -right-0.5 -top-0.5 h-[28%] w-[28%] rounded-full bg-sauce-500 ring-2 ring-paper" />
    </span>
  );
}

export function Logo({ dark = false, href = '/', compact = false }: { dark?: boolean; href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="Sauce Acad home">
      <LogoMark dark={dark} className="h-9 w-9 text-lg" />
      {!compact && (
        <span className={`font-display text-[1.35rem] font-semibold tracking-tight ${dark ? 'text-paper' : 'text-ink-900'}`}>
          Sauce<span className="text-sauce-500">.</span>Acad
        </span>
      )}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

const AVATAR_TONES = [
  'bg-sauce-100 text-sauce-700',
  'bg-saffron-100 text-saffron-600',
  'bg-sage-100 text-sage-700',
  'bg-ink-100 text-ink-700',
];

export function Avatar({ name, size = 'md', className = '' }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const tone = AVATAR_TONES[(name.charCodeAt(0) + name.length) % AVATAR_TONES.length];
  const sz = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-20 w-20 text-2xl',
  }[size];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold ${tone} ${sz} ${className}`}>
      {initials(name)}
    </span>
  );
}

type Tone = 'neutral' | 'sauce' | 'saffron' | 'sage' | 'ink' | 'danger';

const TONE: Record<Tone, string> = {
  neutral: 'bg-ink-900/[0.05] text-ink-600',
  sauce: 'bg-sauce-50 text-sauce-700 ring-1 ring-inset ring-sauce-200/70',
  saffron: 'bg-saffron-50 text-saffron-600 ring-1 ring-inset ring-saffron-200/70',
  sage: 'bg-sage-50 text-sage-600 ring-1 ring-inset ring-sage-200/70',
  ink: 'bg-ink-900 text-white',
  danger: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
};

export function Badge({ tone = 'neutral', children, dot = false, className = '' }: { tone?: Tone; children: React.ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={`chip ${TONE[tone]} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

const STATUS: Record<string, { label: string; tone: Tone }> = {
  // lessons
  scheduled: { label: 'Scheduled', tone: 'saffron' },
  completed_by_tutor: { label: 'Completed', tone: 'sage' },
  confirmed: { label: 'Confirmed', tone: 'sage' },
  cancelled_early: { label: 'Cancelled', tone: 'neutral' },
  cancelled_late: { label: 'Late cancel', tone: 'sauce' },
  no_show_student: { label: 'Student no-show', tone: 'sauce' },
  no_show_tutor: { label: 'Tutor no-show', tone: 'danger' },
  disputed: { label: 'Disputed', tone: 'danger' },
  // tutors
  applied: { label: 'Applied', tone: 'neutral' },
  under_review: { label: 'Under review', tone: 'saffron' },
  approved: { label: 'Approved', tone: 'sage' },
  rejected: { label: 'Rejected', tone: 'danger' },
  suspended: { label: 'Suspended', tone: 'danger' },
  // leads
  new: { label: 'New', tone: 'sauce' },
  assessment_booked: { label: 'Assessment booked', tone: 'saffron' },
  assessed: { label: 'Assessed', tone: 'saffron' },
  matched: { label: 'Matched', tone: 'sage' },
  paid: { label: 'Paid', tone: 'sage' },
  active: { label: 'Active', tone: 'sage' },
  churned: { label: 'Churned', tone: 'neutral' },
  // payouts / docs
  draft: { label: 'Draft', tone: 'saffron' },
  pending: { label: 'Pending', tone: 'saffron' },
  processing: { label: 'Processing', tone: 'saffron' },
  sent: { label: 'Sent', tone: 'sage' },
  paid_out: { label: 'Paid', tone: 'sage' },
  succeeded: { label: 'Paid', tone: 'sage' },
  failed: { label: 'Failed', tone: 'danger' },
  completed: { label: 'Completed', tone: 'sage' },
  partial_fail: { label: 'Partly failed', tone: 'danger' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] || { label: status.replace(/_/g, ' '), tone: 'neutral' as Tone };
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}

export function Stars({ value, size = 'h-4 w-4', onChange }: { value: number; size?: string; onChange?: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;
        const icon = <Star className={`${size} ${filled ? 'fill-saffron-400 text-saffron-400' : 'text-ink-200'}`} />;
        return onChange ? (
          <button key={n} type="button" onClick={() => onChange(n)} className="rounded transition-transform hover:scale-110" aria-label={`${n} stars`}>
            {icon}
          </button>
        ) : (
          <span key={n}>{icon}</span>
        );
      })}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl border p-5 ${accent ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white shadow-soft'}`}>
      {accent && <div className="graph-paper-dark absolute inset-0 opacity-60" />}
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className={`eyebrow ${accent ? '!text-white/50' : ''}`}>{label}</p>
          {Icon && (
            <span className={`flex h-8 w-8 items-center justify-center rounded-full ${accent ? 'bg-white/10 text-saffron-300' : 'bg-paper-200 text-ink-600'}`}>
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>
        <p className="mt-3 font-display text-[2.1rem] font-semibold leading-none tracking-tight">{value}</p>
        {hint && <p className={`mt-2 text-xs ${accent ? 'text-white/60' : 'text-ink-400'}`}>{hint}</p>}
      </div>
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = '',
  bodyClass = 'px-6 pb-6 sm:px-7 sm:pb-7',
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 px-6 pb-4 pt-6 sm:px-7 sm:pt-7">
          <div>
            {title && <h2 className="panel-title">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="graph-paper relative flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sauce-500 shadow-soft">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-lg font-semibold text-ink-900">{title}</p>
      {children && <p className="mt-1.5 max-w-sm text-sm text-ink-500">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-ink-900/[0.06] ${className}`} />;
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Flash / toast                                                       */
/* ------------------------------------------------------------------ */

type FlashState = { msg: string; tone: 'ok' | 'error'; id: number } | null;

export function useFlash() {
  const [state, setState] = useState<FlashState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const flash = useCallback((msg: string, tone: 'ok' | 'error' = 'ok') => {
    clearTimeout(timer.current);
    setState({ msg, tone, id: Date.now() });
    timer.current = setTimeout(() => setState(null), 4200);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const node = state ? (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <div
        key={state.id}
        role="status"
        className={`pointer-events-auto flex animate-rise items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lift ${
          state.tone === 'ok' ? 'bg-ink-900 text-white' : 'bg-sauce-600 text-white'
        }`}
      >
        {state.tone === 'ok' ? <CheckCircle2 className="h-4 w-4 text-sage-200" /> : <AlertCircle className="h-4 w-4" />}
        {state.msg}
        <button onClick={() => setState(null)} className="ml-1 rounded-full p-0.5 opacity-60 hover:opacity-100" aria-label="Dismiss">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  ) : null;

  return { flash, flashNode: node };
}

export function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong';
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative w-full animate-rise rounded-t-3xl bg-white shadow-lift sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink-900">{title}</h3>
            {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink-400 hover:bg-ink-900/5 hover:text-ink-900" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs (segmented)                                                    */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  dark = false,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
  dark?: boolean;
}) {
  return (
    <div className={`inline-flex rounded-full p-1 ${dark ? 'bg-white/10' : 'bg-ink-900/[0.05]'}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
            value === o.value
              ? dark
                ? 'bg-paper text-ink-900 shadow-soft'
                : 'bg-white text-ink-900 shadow-soft'
              : dark
                ? 'text-white/60 hover:text-white'
                : 'text-ink-500 hover:text-ink-900'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
