'use client';

import { useEffect, useState } from 'react';
import { Check, Sparkles, ShieldCheck, RotateCcw, ArrowUpRight } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, Segmented, Skeleton, Spinner, errMsg, useFlash } from '@/components/ui';
import { PACKAGES } from '@/lib/content';
import type { CreditBalance } from '@/lib/types';

function Billing() {
  const user = useUser()!;
  const { flash, flashNode } = useFlash();
  const [balances, setBalances] = useState<CreditBalance[]>([]);
  const [studentId, setStudentId] = useState('');
  const [currency, setCurrency] = useState<'GBP' | 'CAD'>(user.country === 'CA' ? 'CAD' : 'GBP');
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ balances: CreditBalance[] }>('/parent/credits')
      .then((r) => {
        setBalances(r.balances);
        setStudentId(r.balances[0]?.studentId || '');
      })
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  async function buy(slug: string) {
    if (!studentId) return flash('Add a child first by booking an assessment.', 'error');
    setBuying(slug);
    try {
      const res = await apiFetch<{ checkoutUrl: string }>('/parent/checkout', {
        method: 'POST',
        body: JSON.stringify({ studentId, packageSlug: slug, currency }),
      });
      window.location.href = res.checkoutUrl;
    } catch (e) {
      flash(errMsg(e), 'error');
      setBuying(null);
    }
  }

  return (
    <>
      {flashNode}
      {/* Credit balances */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <Skeleton className="h-36" />
        ) : (
          balances.map((b) => (
            <button
              key={b.studentId}
              onClick={() => setStudentId(b.studentId)}
              className={`relative overflow-hidden rounded-3xl border p-6 text-left transition-all ${
                studentId === b.studentId ? 'border-ink-900 bg-ink-900 text-white shadow-lift' : 'border-line bg-white shadow-soft hover:border-ink-300'
              }`}
            >
              {studentId === b.studentId && <div className="graph-paper-dark absolute inset-0 opacity-60" />}
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={b.firstName} />
                  <div>
                    <p className="font-display text-lg font-semibold">{b.firstName}</p>
                    <p className={`text-xs ${studentId === b.studentId ? 'text-white/50' : 'text-ink-400'}`}>{studentId === b.studentId ? 'Topping up for' : 'Tap to select'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-4xl font-semibold leading-none">{b.credits}</p>
                  <p className={`mt-1 text-xs ${studentId === b.studentId ? 'text-white/50' : 'text-ink-400'}`}>credits</p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">Choose a monthly plan</h2>
          <p className="mt-1 text-sm text-ink-500">Secure hosted checkout. Credits land on your balance as soon as payment clears.</p>
        </div>
        <Segmented value={currency} onChange={setCurrency} options={[{ value: 'GBP', label: '£ GBP' }, { value: 'CAD', label: 'CA$ CAD' }]} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {PACKAGES.map((p) => {
          const price = currency === 'GBP' ? `£${p.gbp}` : `CA$${p.cad}`;
          return (
            <div key={p.slug} className={`relative flex flex-col rounded-3xl border p-7 ${p.popular ? 'border-sauce-500 bg-white shadow-lift ring-4 ring-sauce-500/10' : 'border-line bg-white shadow-soft'}`}>
              {p.popular && (
                <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-sauce-500 px-3 py-1 text-[11px] font-semibold text-white">
                  <Sparkles className="h-3 w-3" /> Most popular
                </span>
              )}
              <p className="eyebrow">{p.tagline}</p>
              <p className="mt-2 font-display text-2xl font-semibold">{p.name}</p>
              <p className="mt-4 font-display text-5xl font-semibold tracking-tight">
                {price}
                <span className="ml-1 font-sans text-sm font-normal text-ink-400">/ month</span>
              </p>
              <p className="mt-1 text-sm text-ink-500">{p.lessons} lessons · 60 min each</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink-600">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-500" strokeWidth={2.5} />
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => buy(p.slug)} disabled={!!buying || !studentId} className={`btn btn-lg mt-7 w-full ${p.popular ? 'btn-sauce' : 'btn-ink'}`}>
                {buying === p.slug ? <Spinner /> : null}
                Choose {p.name}
                {buying !== p.slug && <ArrowUpRight className="h-4 w-4" />}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="flex gap-4 rounded-2xl border border-line bg-white/60 p-5">
          <RotateCcw className="h-5 w-5 shrink-0 text-sauce-500" />
          <p className="text-sm text-ink-600">
            <span className="font-semibold text-ink-900">Credits roll over.</span> Up to 2 unused lessons carry into next month. Cancel with 24h notice and the credit comes back.
          </p>
        </div>
        <div className="flex gap-4 rounded-2xl border border-line bg-white/60 p-5">
          <ShieldCheck className="h-5 w-5 shrink-0 text-sauce-500" />
          <p className="text-sm text-ink-600">
            <span className="font-semibold text-ink-900">Secure payments.</span> Processed by Flutterwave — we never see or store your card details.
          </p>
        </div>
      </div>
    </>
  );
}

export default function ParentBillingPage() {
  return (
    <DashboardShell expectedRole="parent" eyebrow="Parent portal" title="Plans & credits" subtitle="Top up lesson credits for each child.">
      <Billing />
    </DashboardShell>
  );
}
