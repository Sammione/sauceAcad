'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, History, ShieldCheck } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Panel, Skeleton, errMsg, useFlash } from '@/components/ui';
import { fmtDate, fmtTime, humanise, relative } from '@/lib/format';

interface Flagged {
  id: string;
  body: string;
  maskedBody: string;
  createdAt: string;
  sender: { fullName: string; role: string };
}

interface Log {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  metadata: Record<string, unknown> | null;
  actor: { fullName: string; email: string } | null;
}

function Safety() {
  const { flash, flashNode } = useFlash();
  const [flagged, setFlagged] = useState<Flagged[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ messages: Flagged[] }>('/admin/messaging/flagged').then((r) => setFlagged(r.messages)),
      apiFetch<{ logs: Log[] }>('/admin/audit-logs').then((r) => setLogs(r.logs)),
    ])
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  return (
    <>
      {flashNode}
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel title="Flagged messages" description="Messages where contact details were detected and masked." className="lg:col-span-3">
          {loading ? (
            <Skeleton className="h-48" />
          ) : flagged.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="Nothing flagged">Every message is clean. Attempts to share phone numbers or emails appear here.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {flagged.map((m) => (
                <li key={m.id} className="rounded-2xl border border-sauce-200 bg-sauce-50/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.sender.fullName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold">{m.sender.fullName}</p>
                        <p className="text-xs capitalize text-ink-400">{m.sender.role}</p>
                      </div>
                    </div>
                    <span className="chip bg-white text-sauce-700 shadow-ring">
                      <ShieldAlert className="h-3.5 w-3.5" /> {relative(m.createdAt)}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl bg-white p-3 font-mono text-[13px] text-ink-800">{m.body}</p>
                  <p className="mt-2 text-xs text-ink-400">Recipient saw: {m.maskedBody}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Audit trail" description="Every admin decision, timestamped." className="lg:col-span-2">
          {loading ? (
            <Skeleton className="h-48" />
          ) : logs.length === 0 ? (
            <EmptyState icon={History} title="No activity yet">Approvals, matches and payouts are logged here.</EmptyState>
          ) : (
            <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-line">
              {logs.map((l) => (
                <li key={l.id} className="relative pl-7">
                  <span className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-[3px] border-white bg-sauce-500 shadow-ring" />
                  <p className="text-sm font-semibold text-ink-900">{humanise(l.action.replace('.', ' · '))}</p>
                  <p className="text-xs text-ink-400">
                    {l.actor?.fullName.replace(' (Admin)', '') || 'System'} · {fmtDate(l.createdAt)} {fmtTime(l.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </>
  );
}

export default function AdminSafetyPage() {
  return (
    <DashboardShell expectedRole="admin" eyebrow="Admin console" title="Safety & audit" subtitle="Safeguarding signals and a full record of admin actions.">
      <Safety />
    </DashboardShell>
  );
}
