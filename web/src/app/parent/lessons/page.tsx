'use client';

import { useEffect, useState } from 'react';
import { Video, CalendarX2, NotebookPen, CalendarDays, Star, AlertTriangle } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { EmptyState, Modal, Segmented, Skeleton, Spinner, Stars, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { firstName, fmtDay, fmtTime, relative } from '@/lib/format';
import type { Lesson } from '@/lib/types';

function LessonsView() {
  const user = useUser()!;
  const tz = user.timezone;
  const { flash, flashNode } = useFlash();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [cancelling, setCancelling] = useState<Lesson | null>(null);
  const [reviewing, setReviewing] = useState<Lesson | null>(null);
  const [reviewed, setReviewed] = useState<Set<string>>(new Set());
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ lessons: Lesson[] }>('/parent/lessons')
      .then((r) => setLessons(r.lessons))
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  const upcoming = lessons.filter((l) => l.status === 'scheduled');
  const past = lessons.filter((l) => l.status !== 'scheduled').reverse();
  const list = tab === 'upcoming' ? upcoming : past;

  async function confirmCancel() {
    if (!cancelling) return;
    setBusy(true);
    try {
      const r = await apiFetch<{ lesson: Lesson; creditReleased: boolean }>(`/parent/lessons/${cancelling.id}/cancel`, { method: 'POST' });
      setLessons((prev) => prev.map((l) => (l.id === cancelling.id ? { ...l, status: r.lesson.status } : l)));
      flash(r.creditReleased ? 'Lesson cancelled — your credit has been returned.' : 'Lesson cancelled (late cancellation, credit used).');
      setCancelling(null);
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewing) return;
    setBusy(true);
    try {
      await apiFetch(`/parent/lessons/${reviewing.id}/review`, { method: 'POST', body: JSON.stringify({ rating, comment: comment || undefined }) });
      setReviewed((s) => new Set(s).add(reviewing.id));
      flash('Thank you — your feedback goes straight to our academic team.');
      setReviewing(null);
      setComment('');
      setRating(5);
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const cancelIsLate = cancelling ? (new Date(cancelling.startUtc).getTime() - Date.now()) / 3600000 <= 24 : false;

  return (
    <>
      {flashNode}
      <div className="mb-6 flex items-center justify-between">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'upcoming', label: `Upcoming · ${upcoming.length}` },
            { value: 'past', label: `Past · ${past.length}` },
          ]}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : list.length === 0 ? (
        <EmptyState icon={tab === 'upcoming' ? CalendarDays : NotebookPen} title={tab === 'upcoming' ? 'No lessons booked yet' : 'No past lessons yet'}>
          {tab === 'upcoming' ? 'Your coordinator will schedule lessons as soon as your tutor match is confirmed.' : 'Lesson notes, homework and progress ratings will collect here.'}
        </EmptyState>
      ) : tab === 'upcoming' ? (
        <div className="card divide-y divide-line">
          {list.map((l) => {
            const canJoin = (new Date(l.startUtc).getTime() - Date.now()) / 60000 <= 10;
            return (
              <div key={l.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-ink-900 text-white">
                  <span className="font-mono text-[10px] uppercase text-white/50">{new Date(l.startUtc).toLocaleDateString('en-GB', { weekday: 'short', timeZone: tz })}</span>
                  <span className="font-display text-2xl font-semibold leading-none">{new Date(l.startUtc).toLocaleDateString('en-GB', { day: 'numeric', timeZone: tz })}</span>
                </div>
                <div className="flex-1">
                  <p className="font-display text-lg font-semibold">
                    {fmtTime(l.startUtc, tz)} · {l.match.student.firstName}
                    <span className="font-sans text-sm font-normal text-ink-400"> with {l.match.tutor ? firstName(l.match.tutor.user.fullName) : 'tutor'}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-ink-500">
                    {fmtDay(l.startUtc, tz)} · {l.durationMin} min · {relative(l.startUtc)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {l.meetLink && (
                    <a
                      href={canJoin ? l.meetLink : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-disabled={!canJoin}
                      className={`btn btn-sm ${canJoin ? 'btn-sauce' : 'pointer-events-none bg-ink-900/5 text-ink-400'}`}
                    >
                      <Video className="h-3.5 w-3.5" /> {canJoin ? 'Join' : 'Join opens 10 min before'}
                    </a>
                  )}
                  <button onClick={() => setCancelling(l)} className="btn btn-outline btn-sm">
                    <CalendarX2 className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((l) => {
            const completed = ['completed_by_tutor', 'confirmed'].includes(l.status);
            return (
              <article key={l.id} className="card overflow-hidden">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper-50 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <p className="font-display text-lg font-semibold">{fmtDay(l.startUtc, tz)}</p>
                    <span className="text-sm text-ink-400">
                      {l.match.student.firstName} · {l.match.tutor ? firstName(l.match.tutor.user.fullName) : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {l.progressRating && <Stars value={l.progressRating} size="h-3.5 w-3.5" />}
                    <StatusBadge status={l.status} />
                  </div>
                </header>
                {completed && l.tutorNotes ? (
                  <div className="grid gap-6 p-6 md:grid-cols-[1fr_260px]">
                    <div>
                      <p className="eyebrow">Tutor’s note</p>
                      <p className="mt-2 font-display text-[17px] leading-7 text-ink-800">{l.tutorNotes}</p>
                    </div>
                    <div className="space-y-3">
                      {l.homework && (
                        <div className="rounded-2xl bg-saffron-50 p-4">
                          <p className="eyebrow !text-saffron-600">Homework</p>
                          <p className="mt-1 text-sm text-ink-800">{l.homework}</p>
                        </div>
                      )}
                      {reviewed.has(l.id) ? (
                        <p className="text-sm text-sage-600">✓ Feedback sent</p>
                      ) : (
                        <button onClick={() => setReviewing(l)} className="btn btn-outline btn-sm w-full">
                          <Star className="h-3.5 w-3.5" /> Rate this lesson
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="px-6 py-5 text-sm text-ink-500">{completed ? 'Notes are on their way.' : 'This lesson didn’t go ahead.'}</p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this lesson?" description={cancelling ? `${fmtDay(cancelling.startUtc, tz)} at ${fmtTime(cancelling.startUtc, tz)}` : ''}>
        <div className={`flex gap-3 rounded-2xl p-4 text-sm ${cancelIsLate ? 'bg-sauce-50 text-sauce-800' : 'bg-sage-50 text-sage-700'}`}>
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {cancelIsLate
            ? 'This lesson starts within 24 hours, so the credit will be used. Your tutor still receives their fee.'
            : 'More than 24 hours’ notice — your lesson credit will be returned to your balance.'}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setCancelling(null)} className="btn btn-ghost">
            Keep lesson
          </button>
          <button onClick={confirmCancel} disabled={busy} className="btn btn-ink">
            {busy && <Spinner />} Cancel lesson
          </button>
        </div>
      </Modal>

      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title="How was the lesson?" description="Your rating is private to our academic team.">
        <form onSubmit={submitReview} className="space-y-5">
          <div className="flex justify-center py-2">
            <Stars value={rating} onChange={setRating} size="h-8 w-8" />
          </div>
          <div>
            <label className="label">Anything to add? (optional)</label>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="input resize-none" placeholder="What went well, what could be better…" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewing(null)} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="btn btn-ink">
              {busy && <Spinner />} Send feedback
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default function ParentLessonsPage() {
  return (
    <DashboardShell expectedRole="parent" eyebrow="Parent portal" title="Lessons & notes" subtitle="Your schedule, and everything your tutor has written after each lesson.">
      <LessonsView />
    </DashboardShell>
  );
}
