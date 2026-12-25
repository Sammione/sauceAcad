'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Inbox, Users, GraduationCap, BookOpenCheck, PoundSterling, ArrowRight, MessageCircle, Search, UserPlus, AlertTriangle } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, EmptyState, Modal, Panel, Skeleton, StatCard, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { EXAM_LABEL, fmtDate, money, relative } from '@/lib/format';
import type { AdminStudent, AdminTutor, Lead } from '@/lib/types';

const STAGES = ['new', 'assessment_booked', 'assessed', 'matched', 'paid', 'active', 'churned'] as const;
const STAGE_LABEL: Record<string, string> = {
  new: 'New',
  assessment_booked: 'Booked',
  assessed: 'Assessed',
  matched: 'Matched',
  paid: 'Paid',
  active: 'Active',
  churned: 'Churned',
};
const STAGE_COLOR: Record<string, string> = {
  new: 'bg-sauce-500',
  assessment_booked: 'bg-saffron-400',
  assessed: 'bg-saffron-300',
  matched: 'bg-sage-400',
  paid: 'bg-sage-500',
  active: 'bg-sage-600',
  churned: 'bg-ink-300',
};

interface Overview {
  totalLeads: number;
  activeStudents: number;
  approvedTutors: number;
  completedLessons: number;
  totalRevenueMinor: number;
}

function AdminOverview() {
  const { flash, flashNode } = useFlash();
  const [stats, setStats] = useState<Overview | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tutors, setTutors] = useState<AdminTutor[]>([]);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Lead | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<Overview>('/admin/analytics/overview').then(setStats),
      apiFetch<{ leads: Lead[] }>('/admin/leads').then((r) => setLeads(r.leads)),
      apiFetch<{ tutors: AdminTutor[] }>('/admin/tutors').then((r) => setTutors(r.tutors)),
      apiFetch<{ students: AdminStudent[] }>('/admin/students').then((r) => setStudents(r.students)),
    ])
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    leads.forEach((l) => (c[l.stage] = (c[l.stage] || 0) + 1));
    return c;
  }, [leads]);

  const filtered = leads.filter(
    (l) =>
      (stage === 'all' || l.stage === stage) &&
      (!query || `${l.parentName} ${l.email} ${l.childFirstName}`.toLowerCase().includes(query.toLowerCase()))
  );

  const pendingTutors = tutors.filter((t) => ['applied', 'under_review'].includes(t.status));
  const unmatched = students.filter((s) => s.matches.length === 0);
  const unscheduled = students.filter((s) => s.matches.length > 0 && s.matches[0].lessons.length === 0);

  async function changeStage(lead: Lead, next: string) {
    const prev = lead.stage;
    setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, stage: next } : l)));
    setOpen((o) => (o && o.id === lead.id ? { ...o, stage: next } : o));
    try {
      await apiFetch(`/admin/leads/${lead.id}`, { method: 'PATCH', body: JSON.stringify({ stage: next }) });
      flash(`${lead.parentName} → ${STAGE_LABEL[next]}`);
    } catch (e) {
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, stage: prev } : l)));
      flash(errMsg(e), 'error');
    }
  }

  return (
    <>
      {flashNode}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard accent label="Revenue" value={stats ? money(stats.totalRevenueMinor, 'GBP') : '—'} hint="Succeeded payments" icon={PoundSterling} />
        <StatCard label="Leads" value={stats?.totalLeads ?? '—'} hint={`${counts.new || 0} new`} icon={Inbox} />
        <StatCard label="Students" value={stats?.activeStudents ?? '—'} hint={`${unmatched.length} awaiting match`} icon={Users} />
        <StatCard label="Tutors" value={stats?.approvedTutors ?? '—'} hint={`${pendingTutors.length} to review`} icon={GraduationCap} />
        <StatCard label="Lessons" value={stats?.completedLessons ?? '—'} hint="Delivered" icon={BookOpenCheck} />
      </div>

      {/* Needs attention */}
      {!loading && (pendingTutors.length > 0 || unmatched.length > 0 || unscheduled.length > 0) && (
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            { n: unmatched.length, t: unmatched.length === 1 ? 'student needs a tutor' : 'students need a tutor', href: '/admin/matching', icon: UserPlus },
            { n: unscheduled.length, t: unscheduled.length === 1 ? 'match needs lessons scheduled' : 'matches need lessons scheduled', href: '/admin/matching', icon: AlertTriangle },
            { n: pendingTutors.length, t: pendingTutors.length === 1 ? 'tutor application to review' : 'tutor applications to review', href: '/admin/tutors', icon: GraduationCap },
          ]
            .filter((x) => x.n > 0)
            .map((x) => (
              <Link key={x.t} href={x.href} className="group flex items-center gap-4 rounded-2xl border border-sauce-200 bg-sauce-50 p-4 transition-all hover:border-sauce-400 hover:shadow-soft">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sauce-500 shadow-soft">
                  <x.icon className="h-5 w-5" />
                </span>
                <p className="flex-1 text-sm text-ink-700">
                  <span className="font-display text-xl font-semibold text-ink-900">{x.n}</span> {x.t}
                </p>
                <ArrowRight className="h-4 w-4 text-sauce-500 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
        </div>
      )}

      {/* Pipeline */}
      <Panel title="Lead pipeline" description="Every free-assessment request, from first contact to active student." className="mt-6" bodyClass="pb-2">
        {/* Funnel bar */}
        <div className="px-6 sm:px-7">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-ink-900/5">
            {STAGES.map((s) =>
              counts[s] ? <div key={s} className={`${STAGE_COLOR[s]} h-full`} style={{ width: `${(counts[s] / leads.length) * 100}%` }} title={`${STAGE_LABEL[s]}: ${counts[s]}`} /> : null
            )}
          </div>
          <div className="scrollbar-none mt-4 flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setStage('all')} className={`chip shrink-0 px-3 py-1.5 ${stage === 'all' ? 'bg-ink-900 text-white' : 'bg-ink-900/5 text-ink-600 hover:bg-ink-900/10'}`}>
              All · {leads.length}
            </button>
            {STAGES.map((s) => (
              <button key={s} onClick={() => setStage(s)} className={`chip shrink-0 px-3 py-1.5 ${stage === s ? 'bg-ink-900 text-white' : 'bg-ink-900/5 text-ink-600 hover:bg-ink-900/10'}`}>
                <span className={`h-2 w-2 rounded-full ${STAGE_COLOR[s]}`} />
                {STAGE_LABEL[s]} · {counts[s] || 0}
              </button>
            ))}
            <div className="relative ml-auto shrink-0">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads" className="input w-48 rounded-full py-1.5 pl-8 text-[13px]" />
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {loading ? (
            <div className="px-6 pb-6">
              <Skeleton className="h-48" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 pb-6">
              <EmptyState icon={Inbox} title={leads.length ? 'No leads match' : 'No leads yet'}>
                {leads.length ? 'Try another stage or search.' : 'Free-assessment requests from the website land here.'}
              </EmptyState>
            </div>
          ) : (
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-y border-line bg-paper-50 text-left text-xs text-ink-400">
                  <th className="px-6 py-3 font-medium sm:px-7">Parent</th>
                  <th className="px-4 py-3 font-medium">Child</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Received</th>
                  <th className="px-6 py-3 text-right font-medium sm:px-7">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((l) => (
                  <tr key={l.id} onClick={() => setOpen(l)} className="cursor-pointer transition-colors hover:bg-paper-50">
                    <td className="px-6 py-3.5 sm:px-7">
                      <div className="flex items-center gap-3">
                        <Avatar name={l.parentName} size="sm" />
                        <div>
                          <p className="font-semibold text-ink-900">{l.parentName}</p>
                          <p className="text-xs text-ink-400">
                            {l.email} · {l.country}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{l.childFirstName}</p>
                      <p className="text-xs text-ink-400">
                        {l.yearGroup} · {EXAM_LABEL[l.examTarget] || l.examTarget}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-ink-500">
                      <span className="capitalize">{l.heardAbout}</span>
                      {l.utmSource && <span className="block font-mono text-[11px] text-ink-300">utm:{l.utmSource}</span>}
                    </td>
                    <td className="px-4 py-3.5 text-ink-500">{relative(l.createdAt)}</td>
                    <td className="px-6 py-3.5 text-right sm:px-7" onClick={(e) => e.stopPropagation()}>
                      <select value={l.stage} onChange={(e) => changeStage(l, e.target.value)} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-700 focus:border-ink-900 focus:outline-none">
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {STAGE_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Panel>

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.parentName || ''} description={open ? `Received ${fmtDate(open.createdAt)}` : ''} wide>
        {open && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={open.stage} />
              <span className="chip bg-ink-900/5 text-ink-600">{open.country}</span>
              {open.referralCode && <span className="chip bg-saffron-50 text-saffron-600">Ref · {open.referralCode}</span>}
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ['Email', open.email],
                ['WhatsApp', open.phoneWhatsapp],
                ['Child', `${open.childFirstName} · ${open.yearGroup}`],
                ['Target', EXAM_LABEL[open.examTarget] || open.examTarget],
                ['Preferred times', open.preferredDaysTimes || '—'],
                ['Heard about us', open.heardAbout],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-paper-50 p-3.5">
                  <dt className="eyebrow">{k}</dt>
                  <dd className="mt-1 text-sm font-medium text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>
            {open.mainStruggles && (
              <div className="rounded-2xl border border-line p-4">
                <p className="eyebrow">Struggles / goals</p>
                <p className="mt-1.5 font-display text-[17px] leading-7">“{open.mainStruggles}”</p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((s) => (
                  <button key={s} onClick={() => changeStage(open, s)} className={`chip px-3 py-1.5 ${open.stage === s ? 'bg-ink-900 text-white' : 'bg-ink-900/5 text-ink-600 hover:bg-ink-900/10'}`}>
                    {STAGE_LABEL[s]}
                  </button>
                ))}
              </div>
              <a href={`https://wa.me/${open.phoneWhatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="btn btn-sage btn-sm">
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardShell expectedRole="admin" eyebrow="Admin console" title="Control centre" subtitle="Leads, matching, tutors and money — at a glance.">
      <AdminOverview />
    </DashboardShell>
  );
}
