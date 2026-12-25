'use client';

import { useEffect, useState } from 'react';
import { Plus, Download, Send, Banknote, CalendarRange } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { API_URL, apiFetch, getToken } from '@/lib/api';
import { Avatar, EmptyState, Modal, Skeleton, Spinner, StatCard, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { fmtDate, naira } from '@/lib/format';
import type { PayoutRun } from '@/lib/types';

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

function Payouts() {
  const { flash, flashNode } = useFlash();
  const [runs, setRuns] = useState<PayoutRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [genOpen, setGenOpen] = useState(false);
  const [confirmRun, setConfirmRun] = useState<PayoutRun | null>(null);
  const today = new Date();
  const [period, setPeriod] = useState({ start: isoDay(new Date(today.getTime() - 15 * 864e5)), end: isoDay(today) });

  async function load() {
    const r = await apiFetch<{ runs: PayoutRun[] }>('/admin/payouts');
    setRuns(r.runs);
  }

  useEffect(() => {
    load()
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setBusy('gen');
    try {
      await apiFetch('/admin/payouts/generate', {
        method: 'POST',
        body: JSON.stringify({
          periodStart: new Date(`${period.start}T00:00:00`).toISOString(),
          periodEnd: new Date(`${period.end}T23:59:59`).toISOString(),
        }),
      });
      flash('Draft payout run created.');
      setGenOpen(false);
      await load();
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function approve() {
    if (!confirmRun) return;
    setBusy(confirmRun.id);
    try {
      await apiFetch(`/admin/payouts/${confirmRun.id}/approve`, { method: 'POST' });
      flash('Run approved — NGN transfers sent.');
      setConfirmRun(null);
      await load();
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function downloadCsv(run: PayoutRun) {
    try {
      const res = await fetch(`${API_URL}/admin/payouts/${run.id}/csv`, { headers: { Authorization: `Bearer ${getToken()}` }, credentials: 'include' });
      if (!res.ok) throw new Error('Could not download CSV');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payout-${run.id.slice(0, 8)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      flash(errMsg(e), 'error');
    }
  }

  const total = (r: PayoutRun) => r.items.reduce((a, i) => a + i.amountKobo, 0);
  const drafts = runs.filter((r) => r.status === 'draft');
  const paidOut = runs.filter((r) => r.status !== 'draft').reduce((a, r) => a + total(r), 0);

  return (
    <DashboardShell
      expectedRole="admin"
      eyebrow="Admin console"
      title="Tutor payouts"
      subtitle="Bi-monthly NGN payout runs: generate, review, approve, export."
      actions={
        <button onClick={() => setGenOpen(true)} className="btn btn-ink">
          <Plus className="h-4 w-4" /> New payout run
        </button>
      }
    >
      {flashNode}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard accent label="Awaiting approval" value={naira(drafts.reduce((a, r) => a + total(r), 0))} hint={`${drafts.length} draft run${drafts.length === 1 ? '' : 's'}`} icon={Banknote} />
        <StatCard label="Paid out" value={naira(paidOut)} hint="All approved runs" icon={Send} />
        <StatCard label="Runs" value={runs.length} hint="Twice-monthly cadence" icon={CalendarRange} />
      </div>

      <div className="mt-8 space-y-4">
        {loading ? (
          <Skeleton className="h-48" />
        ) : runs.length === 0 ? (
          <EmptyState icon={Banknote} title="No payout runs yet" action={<button onClick={() => setGenOpen(true)} className="btn btn-ink btn-sm"><Plus className="h-3.5 w-3.5" /> Generate first run</button>}>
            A run gathers every confirmed lesson in a period and totals what each tutor is owed.
          </EmptyState>
        ) : (
          runs.map((run) => (
            <article key={run.id} className="card overflow-hidden">
              <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-display text-xl font-semibold">
                      {fmtDate(run.periodStart)} – {fmtDate(run.periodEnd)}
                    </p>
                    <p className="font-mono text-xs text-ink-400">Run {run.id.slice(0, 8)}</p>
                  </div>
                  <StatusBadge status={run.status} />
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-2xl font-semibold">{naira(total(run))}</p>
                  <button onClick={() => downloadCsv(run)} className="btn btn-outline btn-sm">
                    <Download className="h-3.5 w-3.5" /> CSV
                  </button>
                  {run.status === 'draft' && (
                    <button onClick={() => setConfirmRun(run)} disabled={run.items.length === 0} className="btn btn-sage btn-sm">
                      <Send className="h-3.5 w-3.5" /> Approve & send
                    </button>
                  )}
                </div>
              </header>
              {run.items.length === 0 ? (
                <p className="px-6 py-5 text-sm text-ink-400">No confirmed lessons in this period.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {run.items.map((i) => (
                    <li key={i.id} className="flex items-center gap-4 px-6 py-3.5">
                      <Avatar name={i.tutor.user.fullName} size="sm" />
                      <p className="flex-1 font-medium">{i.tutor.user.fullName}</p>
                      <p className="text-sm text-ink-400">{i.lessonsCount} lessons</p>
                      <p className="w-28 text-right font-display text-lg font-semibold">{naira(i.amountKobo)}</p>
                      <div className="w-24 text-right">
                        <StatusBadge status={i.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))
        )}
      </div>

      <Modal open={genOpen} onClose={() => setGenOpen(false)} title="New payout run" description="Includes confirmed, late-cancelled and student no-show lessons in the period.">
        <form onSubmit={generate} className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">From</label>
              <input type="date" value={period.start} onChange={(e) => setPeriod({ ...period, start: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">To</label>
              <input type="date" value={period.end} onChange={(e) => setPeriod({ ...period, end: e.target.value })} className="input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setGenOpen(false)} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={busy === 'gen'} className="btn btn-ink">
              {busy === 'gen' ? <Spinner /> : <Plus className="h-4 w-4" />} Generate draft
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!confirmRun} onClose={() => setConfirmRun(null)} title="Send this payout?" description={confirmRun ? `${confirmRun.items.length} tutors · ${naira(total(confirmRun))}` : ''}>
        <p className="text-sm text-ink-600">This approves the run and initiates NGN bank transfers to each tutor. It can’t be undone from here.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setConfirmRun(null)} className="btn btn-ghost">
            Cancel
          </button>
          <button onClick={approve} disabled={!!busy} className="btn btn-sage">
            {busy ? <Spinner /> : <Send className="h-4 w-4" />} Approve & send
          </button>
        </div>
      </Modal>

    </DashboardShell>
  );
}

export default function AdminPayoutsPage() {
  return <Payouts />;
}
