'use client';

import { useEffect, useState } from 'react';
import { CalendarPlus, GitMerge, Check, UserPlus, CalendarCheck, Search } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Modal, Segmented, Skeleton, Spinner, errMsg, useFlash } from '@/components/ui';
import { EXAM_LABEL, WEEKDAYS_SHORT, firstName, fmtDay, fmtTime, naira, tzShort } from '@/lib/format';
import type { AdminStudent, AdminTutor } from '@/lib/types';

function nextWeekdayAt(hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

function Matching() {
  const { flash, flashNode } = useFlash();
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [tutors, setTutors] = useState<AdminTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'todo' | 'matched' | 'all'>('todo');
  const [query, setQuery] = useState('');
  const [matching, setMatching] = useState<AdminStudent | null>(null);
  const [picked, setPicked] = useState<string>('');
  const [scheduling, setScheduling] = useState<AdminStudent | null>(null);
  const [form, setForm] = useState({ start: nextWeekdayAt(17), weeks: 4, durationMin: 60, type: 'regular' as 'regular' | 'assessment' });
  const [busy, setBusy] = useState(false);

  async function load() {
    const [s, t] = await Promise.all([apiFetch<{ students: AdminStudent[] }>('/admin/students'), apiFetch<{ tutors: AdminTutor[] }>('/admin/tutors')]);
    setStudents(s.students);
    setTutors(t.tutors.filter((x) => x.status === 'approved'));
  }

  useEffect(() => {
    load()
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createMatch() {
    if (!matching || !picked) return;
    setBusy(true);
    try {
      await apiFetch('/admin/matches', { method: 'POST', body: JSON.stringify({ studentId: matching.id, tutorId: picked }) });
      const tutor = tutors.find((t) => t.id === picked);
      flash(`${matching.firstName} matched with ${tutor ? firstName(tutor.user.fullName) : 'tutor'} — parent notified.`);
      await load();
      const student = matching;
      setMatching(null);
      setPicked('');
      setScheduling({ ...student });
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function schedule(e: React.FormEvent) {
    e.preventDefault();
    const s = students.find((x) => x.id === scheduling?.id);
    const matchId = s?.matches[0]?.id;
    if (!matchId) return flash('Match not found — refresh and try again.', 'error');
    setBusy(true);
    try {
      const r = await apiFetch<{ lessons: unknown[] }>('/admin/lessons/recurring', {
        method: 'POST',
        body: JSON.stringify({
          matchId,
          type: form.type,
          firstStartUtc: new Date(form.start).toISOString(),
          durationMin: form.durationMin,
          weeks: form.weeks,
        }),
      });
      flash(`${r.lessons.length} lessons scheduled with Meet links.`);
      setScheduling(null);
      await load();
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const unmatched = students.filter((s) => s.matches.length === 0);
  const unscheduled = students.filter((s) => s.matches.length > 0 && s.matches[0].lessons.length === 0);
  const todo = [...unmatched, ...unscheduled];
  const base = filter === 'todo' ? todo : filter === 'matched' ? students.filter((s) => s.matches.length > 0) : students;
  const list = base.filter((s) => !query || `${s.firstName} ${s.parent.fullName}`.toLowerCase().includes(query.toLowerCase()));

  const scheduleStudent = students.find((x) => x.id === scheduling?.id);

  return (
    <>
      {flashNode}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'todo', label: `To do · ${todo.length}` },
            { value: 'matched', label: 'Matched' },
            { value: 'all', label: `All · ${students.length}` },
          ]}
        />
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search student or parent" className="input w-64 rounded-full pl-10" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : list.length === 0 ? (
        <EmptyState icon={Check} title={filter === 'todo' ? 'All caught up' : 'No students'}>
          {filter === 'todo' ? 'Every student has a tutor and lessons on the calendar.' : 'Students appear here after a free-assessment request.'}
        </EmptyState>
      ) : (
        <div className="card divide-y divide-line">
          {list.map((s) => {
            const m = s.matches[0];
            const nextLesson = m?.lessons[0];
            return (
              <div key={s.id} className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center">
                <div className="flex flex-1 items-center gap-4">
                  <Avatar name={s.firstName} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-xl font-semibold">{s.firstName}</p>
                      <span className="chip bg-ink-900/5 text-ink-600">{s.yearGroup}</span>
                      <span className="chip bg-sauce-50 text-sauce-700">{EXAM_LABEL[s.examTarget] || s.examTarget}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-500">
                      {s.parent.fullName} · {tzShort(s.parent.timezone)}
                    </p>
                    {s.notes && <p className="mt-1 line-clamp-1 max-w-md text-xs text-ink-400">“{s.notes}”</p>}
                  </div>
                </div>

                {/* Status track */}
                <div className="flex items-center gap-2 text-xs">
                  <Step done label="Lead" />
                  <span className="h-px w-5 bg-line" />
                  <Step done={!!m} label={m ? firstName(m.tutor.user.fullName) : 'Match'} />
                  <span className="h-px w-5 bg-line" />
                  <Step done={!!nextLesson} label={nextLesson ? `${fmtDay(nextLesson.startUtc)} ${fmtTime(nextLesson.startUtc)}` : 'Schedule'} />
                </div>

                <div className="flex gap-2 lg:w-44 lg:justify-end">
                  {!m ? (
                    <button onClick={() => { setMatching(s); setPicked(''); }} className="btn btn-sauce btn-sm">
                      <UserPlus className="h-3.5 w-3.5" /> Find tutor
                    </button>
                  ) : (
                    <button onClick={() => setScheduling(s)} className={`btn btn-sm ${nextLesson ? 'btn-outline' : 'btn-ink'}`}>
                      <CalendarPlus className="h-3.5 w-3.5" /> {nextLesson ? 'Add lessons' : 'Schedule'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Match modal */}
      <Modal open={!!matching} onClose={() => setMatching(null)} wide title={`Match ${matching?.firstName ?? ''}`} description={matching ? `${matching.yearGroup} · ${EXAM_LABEL[matching.examTarget] || matching.examTarget} · family in ${tzShort(matching.parent.timezone)}` : ''}>
        {tutors.length === 0 ? (
          <EmptyState icon={GitMerge} title="No approved tutors">Approve a tutor first on the Tutors page.</EmptyState>
        ) : (
          <div className="space-y-2.5">
            {tutors.map((t) => {
              const sel = picked === t.id;
              return (
                <button key={t.id} type="button" onClick={() => setPicked(t.id)} className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${sel ? 'border-ink-900 bg-ink-900 text-white' : 'border-line hover:border-ink-300'}`}>
                  <Avatar name={t.user.fullName} />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{t.user.fullName}</p>
                      <p className={`text-xs ${sel ? 'text-white/60' : 'text-ink-400'}`}>
                        {naira(t.hourlyRateNgnKobo)}/hr · {t._count?.matches ?? 0} students
                      </p>
                    </div>
                    <p className={`mt-0.5 text-sm ${sel ? 'text-white/70' : 'text-ink-500'}`}>{t.qualifications}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {t.availability.length === 0 ? (
                        <span className={`text-xs ${sel ? 'text-white/50' : 'text-ink-300'}`}>No availability set</span>
                      ) : (
                        t.availability.map((a, i) => (
                          <span key={i} className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${sel ? 'bg-white/10 text-white/80' : 'bg-paper-200 text-ink-600'}`}>
                            {WEEKDAYS_SHORT[a.weekday]} {a.startTime}–{a.endTime}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <span className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${sel ? 'border-white bg-white text-ink-900' : 'border-ink-200'}`}>{sel && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                </button>
              );
            })}
            <p className="pt-1 text-xs text-ink-400">Tutor availability is shown in Lagos time (London + 1h in winter).</p>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button onClick={() => setMatching(null)} className="btn btn-ghost">
                Cancel
              </button>
              <button onClick={createMatch} disabled={!picked || busy} className="btn btn-sauce">
                {busy ? <Spinner /> : <GitMerge className="h-4 w-4" />} Confirm match
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule modal */}
      <Modal
        open={!!scheduling}
        onClose={() => setScheduling(null)}
        title={`Schedule lessons · ${scheduling?.firstName ?? ''}`}
        description={scheduleStudent?.matches[0] ? `With ${scheduleStudent.matches[0].tutor.user.fullName}. Meet links are generated automatically.` : ''}
      >
        <form onSubmit={schedule} className="space-y-5">
          <div>
            <label className="label">First lesson (your local time)</label>
            <input type="datetime-local" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="input" />
            {form.start && scheduleStudent && (
              <p className="hint">
                Family sees {fmtTime(new Date(form.start), scheduleStudent.parent.timezone)} {tzShort(scheduleStudent.parent.timezone)} · tutor sees {fmtTime(new Date(form.start), 'Africa/Lagos')} Lagos
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Weeks</label>
              <select value={form.weeks} onChange={(e) => setForm({ ...form, weeks: Number(e.target.value) })} className="input">
                {[1, 2, 4, 6, 8, 12].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Length</label>
              <select value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} className="input">
                {[30, 45, 60, 90].map((n) => (
                  <option key={n} value={n}>
                    {n} min
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'regular' | 'assessment' })} className="input">
                <option value="regular">Weekly</option>
                <option value="assessment">Assessment</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setScheduling(null)} className="btn btn-ghost">
              Later
            </button>
            <button type="submit" disabled={busy} className="btn btn-ink">
              {busy ? <Spinner /> : <CalendarCheck className="h-4 w-4" />} Create {form.weeks} lesson{form.weeks > 1 ? 's' : ''}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function Step({ done, label }: { done?: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${done ? 'bg-sage-50 text-sage-600' : 'bg-ink-900/5 text-ink-400'}`}>
      {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {label}
    </span>
  );
}

export default function AdminMatchingPage() {
  return (
    <DashboardShell expectedRole="admin" eyebrow="Admin console" title="Matching & scheduling" subtitle="Pair each student with the right tutor, then put lessons on the calendar.">
      <Matching />
    </DashboardShell>
  );
}
