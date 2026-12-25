'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, PauseCircle, FileCheck2, Landmark, CalendarClock, Users, PlayCircle, GraduationCap } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, Badge, EmptyState, Modal, Segmented, Skeleton, Spinner, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { WEEKDAYS_SHORT, fmtDate, naira } from '@/lib/format';
import type { AdminTutor } from '@/lib/types';

type Filter = 'review' | 'approved' | 'other' | 'all';

function hours(t: AdminTutor) {
  return t.availability.reduce((a, s) => {
    const [sh, sm] = s.startTime.split(':').map(Number);
    const [eh, em] = s.endTime.split(':').map(Number);
    return a + Math.max(0, eh * 60 + em - (sh * 60 + sm)) / 60;
  }, 0);
}

function Tutors() {
  const { flash, flashNode } = useFlash();
  const [tutors, setTutors] = useState<AdminTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<AdminTutor | null>(null);
  const [rate, setRate] = useState(6000);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ tutors: AdminTutor[] }>('/admin/tutors')
      .then((r) => setTutors(r.tutors))
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  function openTutor(t: AdminTutor) {
    setOpen(t);
    setRate(Math.round(t.hourlyRateNgnKobo / 100) || 6000);
  }

  async function review(status: 'approved' | 'rejected' | 'suspended' | 'under_review') {
    if (!open) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/tutors/${open.id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status, hourlyRateNgnKobo: rate * 100 }),
      });
      setTutors((prev) => prev.map((t) => (t.id === open.id ? { ...t, status, hourlyRateNgnKobo: rate * 100 } : t)));
      flash(`${open.user.fullName} → ${status.replace('_', ' ')} at ₦${rate.toLocaleString()}/hr`);
      setOpen(null);
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const inReview = tutors.filter((t) => ['applied', 'under_review'].includes(t.status));
  const approved = tutors.filter((t) => t.status === 'approved');
  const other = tutors.filter((t) => ['rejected', 'suspended'].includes(t.status));
  const list = filter === 'review' ? inReview : filter === 'approved' ? approved : filter === 'other' ? other : tutors;

  return (
    <>
      {flashNode}
      <div className="mb-6">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `All · ${tutors.length}` },
            { value: 'review', label: `To review · ${inReview.length}` },
            { value: 'approved', label: `Approved · ${approved.length}` },
            { value: 'other', label: `Inactive · ${other.length}` },
          ]}
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-60" />
          <Skeleton className="h-60" />
          <Skeleton className="h-60" />
        </div>
      ) : list.length === 0 ? (
        <EmptyState icon={GraduationCap} title="Nobody here">No tutors in this group.</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => {
            const docTypes = new Set(t.documents.map((d) => d.docType));
            return (
              <button key={t.id} onClick={() => openTutor(t)} className="card group flex flex-col p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <Avatar name={t.user.fullName} size="lg" />
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-4 font-display text-xl font-semibold">{t.user.fullName}</p>
                <p className="mt-0.5 line-clamp-1 text-sm text-ink-500">{t.qualifications || 'No qualifications listed'}</p>
                <p className="mt-3 line-clamp-2 flex-1 text-[13px] leading-5 text-ink-400">{t.bio || 'No bio yet.'}</p>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
                  <div>
                    <p className="font-display text-lg font-semibold">{naira(t.hourlyRateNgnKobo)}</p>
                    <p className="text-[11px] text-ink-400">per hour</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-semibold">{hours(t).toFixed(0)}h</p>
                    <p className="text-[11px] text-ink-400">weekly avail.</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-semibold">{t._count?.matches ?? 0}</p>
                    <p className="text-[11px] text-ink-400">students</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge tone={docTypes.size >= 3 ? 'sage' : 'neutral'}>
                    <FileCheck2 className="h-3 w-3" /> Docs {docTypes.size}/3
                  </Badge>
                  <Badge tone={t.bankAccount ? 'sage' : 'neutral'}>
                    <Landmark className="h-3 w-3" /> {t.bankAccount ? 'Bank' : 'No bank'}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} wide title={open?.user.fullName || ''} description={open ? `${open.user.email} · joined ${fmtDate(open.createdAt)}` : ''}>
        {open && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={open.status} />
              <Badge>{open.experienceYears} yrs experience</Badge>
              {open.introVideoUrl && (
                <a href={open.introVideoUrl} target="_blank" rel="noopener noreferrer" className="chip bg-sauce-50 text-sauce-700 hover:bg-sauce-100">
                  <PlayCircle className="h-3.5 w-3.5" /> Intro video
                </a>
              )}
            </div>
            <div className="rounded-2xl bg-paper-50 p-4">
              <p className="eyebrow">Bio</p>
              <p className="mt-1.5 text-[15px] leading-6 text-ink-700">{open.bio || 'No bio yet.'}</p>
              <p className="mt-3 text-sm text-ink-500">{open.qualifications}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line p-4">
                <p className="eyebrow flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5" /> Documents
                </p>
                {open.documents.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-400">None uploaded</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {open.documents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between text-sm">
                        <span className="capitalize">{d.docType.replace('_', ' ')}</span>
                        <StatusBadge status={d.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="rounded-2xl border border-line p-4">
                <p className="eyebrow flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5" /> Availability (Lagos)
                </p>
                {open.availability.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-400">Not set</p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm">
                    {open.availability.map((s, i) => (
                      <li key={i} className="flex justify-between">
                        <span className="text-ink-500">{WEEKDAYS_SHORT[s.weekday]}</span>
                        <span className="font-mono text-xs">
                          {s.startTime}–{s.endTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-500">
              <Landmark className="h-4 w-4" />
              {open.bankAccount ? `${open.bankAccount.bankName} · ${open.bankAccount.accountName} · ${open.bankAccount.verified ? 'verified' : 'unverified'}` : 'No bank account yet'}
              <span className="mx-1 text-ink-200">|</span>
              <Users className="h-4 w-4" /> {open._count?.matches ?? 0} active students
            </div>

            <div className="flex flex-col gap-4 rounded-2xl bg-ink-900 p-5 text-white sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="eyebrow !text-white/40">Hourly rate (₦)</label>
                <input type="number" min={0} step={500} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 font-display text-2xl text-white focus:border-white/40 focus:outline-none" />
              </div>
              <div className="flex flex-wrap gap-2">
                {open.status === 'approved' ? (
                  <>
                    <button onClick={() => review('approved')} disabled={busy} className="btn btn-sauce">
                      {busy ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />} Update rate
                    </button>
                    <button onClick={() => review('suspended')} disabled={busy} className="btn border border-white/20 text-white hover:bg-white/10">
                      <PauseCircle className="h-4 w-4" /> Suspend
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => review('approved')} disabled={busy} className="btn btn-sage">
                      {busy ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />} Approve
                    </button>
                    <button onClick={() => review('rejected')} disabled={busy} className="btn border border-white/20 text-white hover:bg-white/10">
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export default function AdminTutorsPage() {
  return (
    <DashboardShell expectedRole="admin" eyebrow="Admin console" title="Tutors" subtitle="Review applications, verify documents and set NGN rates.">
      <Tutors />
    </DashboardShell>
  );
}
