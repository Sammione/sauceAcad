'use client';

import { useEffect, useState } from 'react';
import { Wallet, Hourglass, CheckCircle2, Banknote, Landmark } from 'lucide-react';
import Link from 'next/link';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { EmptyState, Panel, Skeleton, StatCard, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { fmtDate, naira } from '@/lib/format';
import type { Earnings } from '@/lib/types';

function EarningsView() {
  const { flash, flashNode } = useFlash();
  const [data, setData] = useState<Earnings | null>(null);

  useEffect(() => {
    apiFetch<Earnings>('/tutor/earnings')
      .then(setData)
      .catch((e) => flash(errMsg(e), 'error'));
  }, [flash]);

  if (!data) return <Skeleton className="h-96" />;

  const rate = data.hourlyRateNgnKobo;
  const paidTotal = data.payoutHistory.filter((p) => p.status === 'succeeded').reduce((a, p) => a + p.amountKobo, 0);

  return (
    <>
      {flashNode}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard accent label="Ready for next payout" value={naira(data.confirmedLessons * rate)} hint={`${data.confirmedLessons} confirmed lessons`} icon={Wallet} />
        <StatCard label="Awaiting confirmation" value={naira(data.pendingLessons * rate)} hint={`${data.pendingLessons} lessons with notes`} icon={Hourglass} />
        <StatCard label="Paid to date" value={naira(paidTotal)} hint={`${data.payoutHistory.length} payouts`} icon={CheckCircle2} />
        <StatCard label="Your rate" value={naira(rate)} hint="Per 60-min lesson" icon={Banknote} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Payout history" className="lg:col-span-2" bodyClass="px-2 pb-2 sm:px-3 sm:pb-3">
          {data.payoutHistory.length === 0 ? (
            <div className="px-4 pb-4">
              <EmptyState icon={Banknote} title="No payouts yet">Payouts run twice a month for confirmed lessons.</EmptyState>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-400">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Lessons</th>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.payoutHistory.map((p) => (
                  <tr key={p.id} className="hover:bg-paper-50">
                    <td className="px-4 py-3.5 font-medium">{fmtDate(p.createdAt)}</td>
                    <td className="px-4 py-3.5 text-ink-500">{p.lessonsCount}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-400">{p.providerRef || '—'}</td>
                    <td className="px-4 py-3.5 text-right font-display text-base font-semibold">{naira(p.amountKobo)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="How you get paid">
          <ol className="space-y-5">
            {[
              ['Teach & write notes', 'Notes mark the lesson complete.'],
              ['Parent confirms', 'Or it auto-confirms after 48 hours.'],
              ['Payout run', 'Twice a month, approved by our team.'],
              ['NGN transfer', 'Straight to your Nigerian bank account.'],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sauce-50 font-mono text-xs font-semibold text-sauce-600">{i + 1}</span>
                <div>
                  <p className="font-semibold text-ink-900">{t}</p>
                  <p className="text-sm text-ink-500">{b}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/tutor/profile#bank" className="btn btn-outline btn-sm mt-6 w-full">
            <Landmark className="h-3.5 w-3.5" /> Bank details
          </Link>
        </Panel>
      </div>
    </>
  );
}

export default function TutorEarningsPage() {
  return (
    <DashboardShell expectedRole="tutor" eyebrow="Tutor portal" title="Earnings" subtitle="What you’ve earned, what’s on the way, and every payout so far.">
      <EarningsView />
    </DashboardShell>
  );
}
