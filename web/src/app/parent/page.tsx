'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Video, CalendarDays, Sparkles, TrendingUp, BookOpenCheck, ArrowRight, NotebookPen, CreditCard, MessagesSquare, UserRoundSearch } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Panel, Skeleton, StatCard, Stars, useFlash } from '@/components/ui';
import { EXAM_LABEL, firstName, fmtDay, fmtTime, greeting, relative, tzShort } from '@/lib/format';
import type { CreditBalance, Lesson, ParentStudent } from '@/lib/types';

function Overview() {
  const user = useUser()!;
  const params = useSearchParams();
  const { flash, flashNode } = useFlash();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [students, setStudents] = useState<ParentStudent[]>([]);
  const [balances, setBalances] = useState<CreditBalance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ lessons: Lesson[] }>('/parent/lessons').then((r) => setLessons(r.lessons)),
      apiFetch<{ students: ParentStudent[] }>('/parent/students').then((r) => setStudents(r.students)),
      apiFetch<{ balances: CreditBalance[] }>('/parent/credits').then((r) => setBalances(r.balances)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (params.get('status') === 'successful') flash('Payment received — credits will appear shortly.');
  }, [params, flash]);

  const tz = user.timezone;
  const now = Date.now();
  const upcoming = lessons.filter((l) => l.status === 'scheduled' && new Date(l.startUtc).getTime() + l.durationMin * 60000 > now);
  const done = lessons.filter((l) => ['completed_by_tutor', 'confirmed'].includes(l.status));
  const next = upcoming[0];
  const latestNote = [...done].reverse().find((l) => l.tutorNotes);
  const ratings = done.map((l) => l.progressRating).filter(Boolean) as number[];
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
  const totalCredits = balances.reduce((a, b) => a + b.credits, 0);

  return (
    <>
      {flashNode}
      {/* Next lesson hero */}
      {loading ? (
        <Skeleton className="h-[220px] rounded-[28px]" />
      ) : next ? (
        <NextLessonCard lesson={next} tz={tz} />
      ) : (
        <div className="relative overflow-hidden rounded-[28px] bg-ink-900 p-8 text-white sm:p-10">
          <div className="graph-paper-dark absolute inset-0 opacity-60" />
          <div className="relative max-w-xl">
            <p className="eyebrow !text-white/40">Next lesson</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
              {students.some((s) => s.matches.length) ? 'Your next lessons are being scheduled.' : 'We’re finding the right tutor.'}
            </h2>
            <p className="mt-3 text-white/60">
              Your academic coordinator will confirm times that work in {tzShort(tz)}. You’ll get an email and WhatsApp the moment they’re booked.
            </p>
            <Link href="/messages" className="btn btn-sauce mt-6">
              <MessagesSquare className="h-4 w-4" /> Message us
            </Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Lesson credits" value={loading ? '—' : totalCredits} hint={balances.length > 1 ? balances.map((b) => `${b.firstName} ${b.credits}`).join(' · ') : 'Available to book'} icon={Sparkles} />
        <StatCard label="Upcoming" value={loading ? '—' : upcoming.length} hint={next ? `Next ${relative(next.startUtc)}` : 'Nothing booked yet'} icon={CalendarDays} />
        <StatCard label="Completed" value={loading ? '—' : done.length} hint="Lessons with notes" icon={BookOpenCheck} />
        <StatCard label="Avg progress" value={avg ? avg.toFixed(1) : '—'} hint={avg ? <Stars value={Math.round(avg)} size="h-3 w-3" /> : 'After the first lesson'} icon={TrendingUp} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Children */}
        <Panel title="Your children" className="lg:col-span-3" action={<Link href="/parent/billing" className="btn btn-outline btn-sm"><CreditCard className="h-3.5 w-3.5" /> Top up</Link>}>
          {loading ? (
            <Skeleton className="h-32" />
          ) : students.length === 0 ? (
            <EmptyState icon={UserRoundSearch} title="No children linked yet" action={<Link href="/book-assessment" className="btn btn-ink btn-sm">Book an assessment</Link>}>
              Book a free assessment and we’ll set up your child’s profile.
            </EmptyState>
          ) : (
            <div className="space-y-3">
              {students.map((s) => {
                const tutor = s.matches[0]?.tutor;
                const credits = balances.find((b) => b.studentId === s.id)?.credits ?? 0;
                return (
                  <div key={s.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-paper-50 p-4 sm:flex-row sm:items-center">
                    <Avatar name={s.firstName} size="lg" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-xl font-semibold">{s.firstName}</p>
                        <span className="chip bg-ink-900/5 text-ink-600">{s.yearGroup}</span>
                        <span className="chip bg-sauce-50 text-sauce-700">{EXAM_LABEL[s.examTarget] || s.examTarget}</span>
                      </div>
                      <p className="mt-1 text-sm text-ink-500">
                        {tutor ? (
                          <>
                            Tutor: <span className="font-semibold text-ink-800">{firstName(tutor.user.fullName)}</span>
                            {tutor.qualifications && <span className="text-ink-400"> · {tutor.qualifications}</span>}
                          </>
                        ) : (
                          'Matching in progress'
                        )}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-display text-3xl font-semibold leading-none">{credits}</p>
                      <p className="mt-1 text-xs text-ink-400">credits</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        {/* Latest note */}
        <Panel title="Latest lesson note" className="lg:col-span-2" action={<Link href="/parent/lessons" className="text-sm font-semibold text-ink-500 hover:text-ink-900">All notes</Link>}>
          {loading ? (
            <Skeleton className="h-40" />
          ) : latestNote ? (
            <div className="graph-paper rounded-2xl border border-line bg-paper-50 p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">{fmtDay(latestNote.startUtc, tz)} · {latestNote.match.student.firstName}</p>
                {latestNote.progressRating && <Stars value={latestNote.progressRating} size="h-3.5 w-3.5" />}
              </div>
              <p className="mt-3 font-display text-[17px] leading-7 text-ink-800">“{latestNote.tutorNotes}”</p>
              {latestNote.homework && <p className="mt-4 chip bg-saffron-50 text-saffron-600">Homework · {latestNote.homework}</p>}
              <p className="mt-4 text-xs text-ink-400">— {latestNote.match.tutor ? firstName(latestNote.match.tutor.user.fullName) : 'Your tutor'}</p>
            </div>
          ) : (
            <EmptyState icon={NotebookPen} title="Notes appear here">
              After every lesson your tutor writes what was covered, homework and a progress rating.
            </EmptyState>
          )}
        </Panel>
      </div>

      {/* Upcoming schedule */}
      {upcoming.length > 1 && (
        <Panel title="Coming up" className="mt-6" action={<Link href="/parent/lessons" className="text-sm font-semibold text-ink-500 hover:text-ink-900">View schedule</Link>}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.slice(1, 7).map((l) => (
              <div key={l.id} className="flex items-center gap-4 rounded-2xl border border-line p-4">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-paper-200">
                  <span className="font-mono text-[10px] uppercase text-ink-400">{new Date(l.startUtc).toLocaleDateString('en-GB', { month: 'short', timeZone: tz })}</span>
                  <span className="font-display text-xl font-semibold leading-none">{new Date(l.startUtc).toLocaleDateString('en-GB', { day: 'numeric', timeZone: tz })}</span>
                </div>
                <div>
                  <p className="font-semibold text-ink-900">{l.match.student.firstName} · {fmtTime(l.startUtc, tz)}</p>
                  <p className="text-xs text-ink-400">{l.durationMin} min · {l.match.tutor ? firstName(l.match.tutor.user.fullName) : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </>
  );
}

function NextLessonCard({ lesson, tz }: { lesson: Lesson; tz: string }) {
  const start = new Date(lesson.startUtc);
  const minsUntil = (start.getTime() - Date.now()) / 60000;
  const canJoin = minsUntil <= 10;
  const tutorName = lesson.match.tutor ? firstName(lesson.match.tutor.user.fullName) : 'your tutor';

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-ink-900 text-white">
      <div className="graph-paper-dark absolute inset-0 opacity-60" />
      <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-sauce-500/25 blur-[80px]" />
      <div className="relative grid gap-8 p-8 sm:p-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sauce-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sauce-400" />
            </span>
            <p className="eyebrow !text-white/50">Next lesson · {relative(lesson.startUtc)}</p>
          </div>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            {fmtDay(lesson.startUtc, tz)}, <span className="italic text-saffron-300">{fmtTime(lesson.startUtc, tz)}</span>
          </h2>
          <p className="mt-3 text-white/60">
            {lesson.match.student.firstName} with {tutorName} · {lesson.durationMin} min · {lesson.type === 'assessment' ? 'Assessment' : 'Weekly lesson'} · {tzShort(tz)} time
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          {lesson.meetLink && canJoin ? (
            <a href={lesson.meetLink} target="_blank" rel="noopener noreferrer" className="btn btn-sauce btn-lg">
              <Video className="h-4 w-4" /> Join on Google Meet
            </a>
          ) : (
            <span className="btn btn-lg cursor-default border border-white/15 bg-white/5 text-white/70">
              <Video className="h-4 w-4" /> Join opens 10 min before
            </span>
          )}
          <Link href="/parent/lessons" className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white">
            Manage lesson <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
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

export default function ParentDashboard() {
  return (
    <DashboardShell expectedRole="parent" eyebrow="Parent portal" title={<Title />} subtitle="Here’s how maths is going at home this week.">
      <Suspense>
        <Overview />
      </Suspense>
    </DashboardShell>
  );
}
