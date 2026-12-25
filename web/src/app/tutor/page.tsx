'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Video, NotebookPen, CalendarDays, Wallet, Check, ArrowRight, Clock, GraduationCap, CircleDashed } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Modal, Panel, Segmented, Skeleton, Spinner, StatCard, Stars, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { EXAM_LABEL, firstName, fmtDay, fmtTime, greeting, naira, relative } from '@/lib/format';
import type { Lesson, TutorProfile } from '@/lib/types';

function Teaching() {
  const user = useUser()!;
  const tz = user.timezone;
  const { flash, flashNode } = useFlash();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [profile, setProfile] = useState<TutorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'notes' | 'done'>('upcoming');
  const [completing, setCompleting] = useState<Lesson | null>(null);
  const [notes, setNotes] = useState('');
  const [homework, setHomework] = useState('');
  const [rating, setRating] = useState(4);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ lessons: Lesson[] }>('/tutor/lessons').then((r) => setLessons(r.lessons)),
      apiFetch<{ profile: TutorProfile }>('/tutor/profile').then((r) => setProfile(r.profile)),
    ])
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  const now = Date.now();
  const scheduled = lessons.filter((l) => l.status === 'scheduled');
  const needsNotes = scheduled.filter((l) => new Date(l.startUtc).getTime() < now);
  const upcoming = scheduled.filter((l) => new Date(l.startUtc).getTime() >= now);
  const done = lessons.filter((l) => !['scheduled'].includes(l.status)).reverse();
  const weekAhead = upcoming.filter((l) => new Date(l.startUtc).getTime() < now + 7 * 864e5).length;

  const students = useMemo(() => {
    const map = new Map<string, Lesson['match']['student'] & { count: number }>();
    lessons.forEach((l) => {
      const key = l.match.student.firstName + l.match.student.yearGroup;
      const prev = map.get(key);
      map.set(key, { ...l.match.student, count: (prev?.count || 0) + 1 });
    });
    return [...map.values()];
  }, [lessons]);

  const checklist = profile
    ? [
        { label: 'Complete your profile', done: !!(profile.bio && profile.qualifications), href: '/tutor/profile' },
        { label: 'Upload ID & certificates', done: profile.documents.length >= 2, href: '/tutor/profile#documents' },
        { label: 'Add your bank account', done: !!profile.bankAccount, href: '/tutor/profile#bank' },
        { label: 'Set weekly availability', done: profile.availability.length > 0, href: '/tutor/availability' },
        { label: 'Approved by Sauce Acad', done: profile.status === 'approved', href: '' },
      ]
    : [];
  const doneCount = checklist.filter((c) => c.done).length;

  async function submitNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!completing) return;
    setBusy(true);
    try {
      await apiFetch(`/tutor/lessons/${completing.id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ tutorNotes: notes, homework: homework || undefined, progressRating: rating }),
      });
      setLessons((prev) => prev.map((l) => (l.id === completing.id ? { ...l, status: 'completed_by_tutor', tutorNotes: notes, homework, progressRating: rating } : l)));
      flash(`Notes sent to ${completing.match.student.firstName}’s parent.`);
      setCompleting(null);
      setNotes('');
      setHomework('');
      setRating(4);
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const list = tab === 'upcoming' ? upcoming : tab === 'notes' ? needsNotes : done;

  return (
    <>
      {flashNode}

      {/* Onboarding */}
      {profile && doneCount < checklist.length && (
        <div className="mb-6 overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
          <div className="grid lg:grid-cols-[320px_1fr]">
            <div className="relative overflow-hidden bg-ink-900 p-7 text-white">
              <div className="graph-paper-dark absolute inset-0 opacity-60" />
              <div className="relative">
                <p className="eyebrow !text-white/40">Onboarding</p>
                <p className="mt-3 font-display text-5xl font-semibold">
                  {doneCount}
                  <span className="text-white/30">/{checklist.length}</span>
                </p>
                <p className="mt-2 text-sm text-white/60">steps to start teaching</p>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-sauce-400 transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
                </div>
              </div>
            </div>
            <ul className="grid gap-1 p-4 sm:grid-cols-2 sm:p-5">
              {checklist.map((c) => {
                const inner = (
                  <>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${c.done ? 'bg-sage-500 text-white' : 'border border-dashed border-ink-300 text-ink-300'}`}>
                      {c.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <CircleDashed className="h-3 w-3" />}
                    </span>
                    <span className={`flex-1 text-sm font-medium ${c.done ? 'text-ink-400 line-through' : 'text-ink-900'}`}>{c.label}</span>
                    {!c.done && c.href && <ArrowRight className="h-4 w-4 text-ink-300" />}
                  </>
                );
                return (
                  <li key={c.label}>
                    {c.href && !c.done ? (
                      <Link href={c.href} className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-paper-200/60">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-3 py-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard accent label="Next lesson" value={upcoming[0] ? fmtTime(upcoming[0].startUtc, tz) : '—'} hint={upcoming[0] ? `${fmtDay(upcoming[0].startUtc, tz)} · ${upcoming[0].match.student.firstName}` : 'Nothing booked'} icon={Video} />
        <StatCard label="This week" value={loading ? '—' : weekAhead} hint="Lessons in the next 7 days" icon={CalendarDays} />
        <StatCard label="Notes due" value={loading ? '—' : needsNotes.length} hint={needsNotes.length ? 'Write them to get paid' : 'All caught up'} icon={NotebookPen} />
        <StatCard label="Your rate" value={profile ? naira(profile.hourlyRateNgnKobo) : '—'} hint="Per 60-min lesson" icon={Wallet} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Lessons"
          className="lg:col-span-2"
          action={
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: 'upcoming', label: 'Upcoming' },
                { value: 'notes', label: <span className="flex items-center gap-1.5">Notes due {needsNotes.length > 0 && <span className="rounded-full bg-sauce-500 px-1.5 text-[10px] text-white">{needsNotes.length}</span>}</span> },
                { value: 'done', label: 'Done' },
              ]}
            />
          }
        >
          {loading ? (
            <Skeleton className="h-48" />
          ) : list.length === 0 ? (
            <EmptyState icon={tab === 'notes' ? Check : CalendarDays} title={tab === 'upcoming' ? 'No upcoming lessons' : tab === 'notes' ? 'All notes written' : 'Nothing here yet'}>
              {tab === 'upcoming' ? 'Once you’re matched with a student, lessons and Meet links appear here.' : tab === 'notes' ? 'Nice work — every finished lesson has notes.' : 'Completed lessons collect here.'}
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {list.map((l) => {
                const start = new Date(l.startUtc).getTime();
                const live = start - now < 15 * 60000 && start + l.durationMin * 60000 > now;
                return (
                  <li key={l.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                    <div className="w-24 shrink-0">
                      <p className="font-display text-xl font-semibold leading-tight">{fmtTime(l.startUtc, tz)}</p>
                      <p className="text-xs text-ink-400">{fmtDay(l.startUtc, tz)}</p>
                    </div>
                    <div className="flex flex-1 items-center gap-3">
                      <Avatar name={l.match.student.firstName} size="sm" />
                      <div>
                        <p className="font-semibold text-ink-900">
                          {l.match.student.firstName}{' '}
                          <span className="font-normal text-ink-400">
                            · {l.match.student.yearGroup} · {EXAM_LABEL[l.match.student.examTarget || ''] || l.match.student.examTarget}
                          </span>
                        </p>
                        <p className="text-xs text-ink-400">
                          {l.durationMin} min · {l.type} · {relative(l.startUtc)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {tab === 'done' ? (
                        <>
                          {l.progressRating && <Stars value={l.progressRating} size="h-3.5 w-3.5" />}
                          <StatusBadge status={l.status} />
                        </>
                      ) : (
                        <>
                          {l.meetLink && tab === 'upcoming' && (
                            <a href={l.meetLink} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${live ? 'btn-sauce' : 'btn-outline'}`}>
                              <Video className="h-3.5 w-3.5" /> {live ? 'Join now' : 'Meet link'}
                            </a>
                          )}
                          {(tab === 'notes' || start <= now) && (
                            <button onClick={() => setCompleting(l)} className={`btn btn-sm ${tab === 'notes' ? 'btn-ink' : 'btn-ghost'}`}>
                              <NotebookPen className="h-3.5 w-3.5" /> Write notes
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Your students" description={`${students.length} active`}>
          {students.length === 0 ? (
            <EmptyState icon={GraduationCap} title="No students yet">Our team will match you soon.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {students.map((s) => (
                <li key={s.firstName + s.yearGroup} className="rounded-2xl border border-line bg-paper-50 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.firstName} />
                    <div>
                      <p className="font-semibold">{s.firstName}</p>
                      <p className="text-xs text-ink-400">
                        {s.yearGroup} · {EXAM_LABEL[s.examTarget || ''] || s.examTarget} · {s.count} lessons
                      </p>
                    </div>
                  </div>
                  {s.notes && <p className="mt-3 border-t border-line pt-3 text-[13px] leading-5 text-ink-500">“{s.notes}”</p>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Modal open={!!completing} onClose={() => setCompleting(null)} wide title={`Lesson notes · ${completing?.match.student.firstName ?? ''}`} description={completing ? `${fmtDay(completing.startUtc, tz)} at ${fmtTime(completing.startUtc, tz)} — the parent sees this straight away.` : ''}>
        <form onSubmit={submitNotes} className="space-y-5">
          <div>
            <label className="label">What did you cover, and how did it go?</label>
            <textarea required minLength={5} rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} className="input resize-none" placeholder="Topics covered, what clicked, what needs more practice…" autoFocus />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Homework set</label>
              <input value={homework} onChange={(e) => setHomework(e.target.value)} className="input" placeholder="e.g. Worksheet 4, Q1–8" />
            </div>
            <div>
              <label className="label">Progress this lesson</label>
              <div className="flex h-[42px] items-center gap-3">
                <Stars value={rating} onChange={setRating} size="h-6 w-6" />
                <span className="text-sm text-ink-400">{['', 'Struggled', 'Some progress', 'Steady', 'Strong', 'Excellent'][rating]}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-5">
            <p className="flex items-center gap-1.5 text-xs text-ink-400">
              <Clock className="h-3.5 w-3.5" /> Notes unlock your payout for this lesson
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setCompleting(null)} className="btn btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="btn btn-ink">
                {busy && <Spinner />} Send to parent
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}

function Title() {
  const user = useUser();
  return (
    <>
      {greeting()}, <span className="italic">{user ? firstName(user.fullName) : ''}</span>
    </>
  );
}

export default function TutorDashboard() {
  return (
    <DashboardShell expectedRole="tutor" eyebrow="Tutor portal" title={<Title />} subtitle="Your lessons, students and notes — all in one place.">
      <Teaching />
    </DashboardShell>
  );
}
