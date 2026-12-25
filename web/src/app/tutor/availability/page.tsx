'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Globe2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Skeleton, Spinner, errMsg, useFlash } from '@/components/ui';
import { WEEKDAYS, WEEKDAYS_SHORT } from '@/lib/format';
import type { AvailabilitySlot, TutorProfile } from '@/lib/types';

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon → Sun
const HOURS_FROM = 7;
const HOURS_TO = 23;

function toMin(t: string) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function Availability() {
  const { flash, flashNode } = useFlash();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    apiFetch<{ profile: TutorProfile }>('/tutor/profile')
      .then((r) => setSlots(r.profile?.availability || []))
      .catch((e) => flash(errMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [flash]);

  function update(next: AvailabilitySlot[]) {
    setSlots(next);
    setDirty(true);
  }

  function add(weekday: number) {
    update([...slots, { weekday, startTime: '17:00', endTime: '20:00', timezone: 'Africa/Lagos' }]);
  }

  async function save() {
    const bad = slots.find((s) => toMin(s.endTime) <= toMin(s.startTime));
    if (bad) return flash(`${WEEKDAYS[bad.weekday]}: end time must be after start time`, 'error');
    setSaving(true);
    try {
      await apiFetch('/tutor/availability', { method: 'PUT', body: JSON.stringify({ slots }) });
      setDirty(false);
      flash('Availability saved. Our team will match around these hours.');
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setSaving(false);
    }
  }

  const totalHours = slots.reduce((a, s) => a + Math.max(0, toMin(s.endTime) - toMin(s.startTime)) / 60, 0);
  const span = (HOURS_TO - HOURS_FROM) * 60;

  return (
    <>
      {flashNode}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="chip bg-white text-ink-600 shadow-ring">
            <Globe2 className="h-3.5 w-3.5" /> All times in Lagos (WAT)
          </span>
          <span className="chip bg-sage-50 text-sage-600">{totalHours.toFixed(1).replace('.0', '')} hrs / week</span>
        </div>
        <button onClick={save} disabled={saving || !dirty} className="btn btn-ink">
          {saving ? <Spinner /> : <Save className="h-4 w-4" />}
          {dirty ? 'Save changes' : 'Saved'}
        </button>
      </div>

      {/* Visual week */}
      <div className="card mb-6 overflow-x-auto p-5">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[48px_repeat(7,1fr)] gap-2">
            <div />
            {ORDER.map((d) => (
              <p key={d} className="text-center text-xs font-semibold text-ink-500">
                {WEEKDAYS_SHORT[d]}
              </p>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-[48px_repeat(7,1fr)] gap-2">
            <div className="relative h-[320px]">
              {Array.from({ length: (HOURS_TO - HOURS_FROM) / 2 + 1 }).map((_, i) => (
                <span key={i} className="absolute right-1 -translate-y-1/2 font-mono text-[10px] text-ink-300" style={{ top: `${((i * 120) / span) * 100}%` }}>
                  {String(HOURS_FROM + i * 2).padStart(2, '0')}:00
                </span>
              ))}
            </div>
            {ORDER.map((d) => (
              <div key={d} className="graph-paper relative h-[320px] rounded-xl border border-line bg-paper-50">
                {slots
                  .filter((s) => s.weekday === d)
                  .map((s, i) => {
                    const top = Math.max(0, toMin(s.startTime) - HOURS_FROM * 60) / span;
                    const h = Math.max(0, Math.min(toMin(s.endTime), HOURS_TO * 60) - Math.max(toMin(s.startTime), HOURS_FROM * 60)) / span;
                    return (
                      <div key={i} className="absolute inset-x-1 rounded-lg bg-sauce-500 px-1.5 py-1 text-[10px] font-semibold leading-tight text-white shadow-soft" style={{ top: `${top * 100}%`, height: `${h * 100}%` }}>
                        {s.startTime}–{s.endTime}
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editor */}
      {loading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {ORDER.map((d) => {
            const daySlots = slots.map((s, idx) => ({ s, idx })).filter(({ s }) => s.weekday === d);
            return (
              <div key={d} className="card p-5">
                <div className="flex items-center justify-between">
                  <p className="font-display text-lg font-semibold">{WEEKDAYS[d]}</p>
                  <button onClick={() => add(d)} className="btn btn-ghost btn-sm">
                    <Plus className="h-3.5 w-3.5" /> Add hours
                  </button>
                </div>
                {daySlots.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-300">Unavailable</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {daySlots.map(({ s, idx }) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="time"
                          value={s.startTime}
                          onChange={(e) => update(slots.map((x, i) => (i === idx ? { ...x, startTime: e.target.value } : x)))}
                          className="input w-auto py-2"
                        />
                        <span className="text-ink-300">→</span>
                        <input
                          type="time"
                          value={s.endTime}
                          onChange={(e) => update(slots.map((x, i) => (i === idx ? { ...x, endTime: e.target.value } : x)))}
                          className="input w-auto py-2"
                        />
                        <button onClick={() => update(slots.filter((_, i) => i !== idx))} className="ml-auto rounded-full p-2 text-ink-300 transition-colors hover:bg-sauce-50 hover:text-sauce-600" aria-label="Remove">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function TutorAvailabilityPage() {
  return (
    <DashboardShell
      expectedRole="tutor"
      eyebrow="Tutor portal"
      title="Weekly availability"
      subtitle="Set the hours you can teach. UK evenings (17:00–20:00 London) are 18:00–21:00 in Lagos — the most requested window."
    >
      <Availability />
    </DashboardShell>
  );
}
