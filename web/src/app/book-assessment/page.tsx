'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Clock, NotebookPen, Sparkles } from 'lucide-react';
import { PublicNavbar } from '@/components/PublicLayout';
import { apiFetch } from '@/lib/api';
import { Spinner } from '@/components/ui';

const TARGETS = [
  { value: '11+', label: '11+', sub: 'Grammar & independent' },
  { value: 'GCSE', label: 'GCSE', sub: 'Foundation & Higher' },
  { value: 'KS2_KS3', label: 'KS2 / KS3', sub: 'Years 4–9' },
  { value: 'CA_4_12', label: 'Canada', sub: 'Grades 4–12' },
  { value: 'other', label: 'Something else', sub: 'Tell us below' },
];

const SOURCES = ['Google', 'Facebook', 'Instagram', 'TikTok', 'church/community', 'friend referral', 'ambassador code'];

const STEPS = ['You', 'Your child', 'Scheduling'];

function BookAssessmentForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    parentName: '',
    email: '',
    phoneWhatsapp: '',
    country: 'GB',
    childFirstName: '',
    yearGroup: '',
    examTarget: '11+',
    mainStruggles: '',
    preferredDaysTimes: '',
    heardAbout: 'Google',
    referralCode: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      utmSource: searchParams.get('utm_source') || '',
      utmMedium: searchParams.get('utm_medium') || '',
      utmCampaign: searchParams.get('utm_campaign') || '',
      referralCode: searchParams.get('ref') || prev.referralCode,
    }));
  }, [searchParams]);

  function next(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (step < STEPS.length - 1) setStep(step + 1);
    else submit();
  }

  async function submit() {
    setLoading(true);
    try {
      await apiFetch('/public/leads/assessment', {
        method: 'POST',
        auth: false,
        body: JSON.stringify(form),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not submit booking');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl animate-rise text-center">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sage-500 text-white shadow-lift">
          <Check className="h-9 w-9" strokeWidth={3} />
          <Sparkles className="absolute -right-3 -top-2 h-6 w-6 text-saffron-400" />
        </div>
        <h1 className="mt-8 font-display text-5xl font-semibold tracking-tight">You’re booked in.</h1>
        <p className="mt-5 text-lg leading-8 text-ink-500">
          Thank you, <span className="font-semibold text-ink-900">{form.parentName.split(' ')[0]}</span>. We’ve emailed{' '}
          <span className="font-semibold text-ink-900">{form.email}</span> and will WhatsApp you shortly to confirm {form.childFirstName}’s 30-minute
          assessment.
        </p>
        <div className="mt-10 rounded-3xl border border-line bg-white p-6 text-left shadow-soft">
          <p className="eyebrow">What happens next</p>
          <ol className="mt-4 space-y-3 text-[15px] text-ink-700">
            {['We confirm a time that suits you (within 24 hours)', `${form.childFirstName} meets a specialist on Google Meet`, 'You get a written diagnosis and recommended plan'].map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sauce-50 font-mono text-xs font-semibold text-sauce-600">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/login" className="btn btn-ink btn-lg">
            Go to the parent portal
          </Link>
          <Link href="/" className="btn btn-outline btn-lg">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {/* Left: reassurance */}
      <aside className="lg:col-span-5">
        <p className="eyebrow flex items-center gap-2">
          <span className="h-px w-8 bg-sauce-500" /> Free assessment
        </p>
        <h1 className="mt-5 text-balance font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
          Thirty minutes. <span className="italic text-sauce-500">A clear plan.</span>
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink-500">
          Tell us a little about your child. A maths specialist will run a friendly diagnostic and show you exactly where to focus.
        </p>
        <ul className="mt-10 space-y-5">
          {[
            { icon: Clock, t: 'Takes 2 minutes', b: 'No account, no card needed.' },
            { icon: NotebookPen, t: 'Written diagnosis', b: 'Strengths, gaps and a recommended plan.' },
            { icon: ShieldCheck, t: 'Vetted specialists', b: 'ID, qualification and police checked.' },
          ].map((x) => (
            <li key={x.t} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-sauce-500 shadow-soft">
                <x.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-ink-900">{x.t}</p>
                <p className="text-sm text-ink-500">{x.b}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      {/* Right: form */}
      <div className="lg:col-span-7">
        <div className="card overflow-hidden">
          {/* Progress */}
          <div className="border-b border-line bg-paper-50 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              {STEPS.map((s, i) => (
                <div key={s} className="flex flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => i < step && setStep(i)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all ${
                      i < step ? 'bg-sage-500 text-white' : i === step ? 'bg-ink-900 text-white ring-4 ring-ink-900/10' : 'border border-line bg-white text-ink-400'
                    }`}
                  >
                    {i < step ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                  </button>
                  <span className={`hidden text-sm font-semibold sm:block ${i === step ? 'text-ink-900' : 'text-ink-400'}`}>{s}</span>
                  {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < step ? 'bg-sage-500' : 'bg-line'}`} />}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={next} className="p-6 sm:p-8">
            {error && <div className="mb-6 rounded-2xl border border-sauce-200 bg-sauce-50 px-4 py-3 text-sm text-sauce-700">{error}</div>}

            {step === 0 && (
              <div key="s0" className="animate-rise space-y-5">
                <h2 className="font-display text-2xl font-semibold">First, a little about you</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label">Your name</label>
                    <input required minLength={2} value={form.parentName} onChange={set('parentName')} placeholder="Folake Balogun" className="input" autoFocus />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" className="input" />
                  </div>
                  <div>
                    <label className="label">WhatsApp number</label>
                    <input required minLength={6} value={form.phoneWhatsapp} onChange={set('phoneWhatsapp')} placeholder="+44 7700 900000" className="input" />
                    <p className="hint">Include your country code.</p>
                  </div>
                  <div>
                    <label className="label">Where are you based?</label>
                    <select value={form.country} onChange={set('country')} className="input">
                      <option value="GB">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="OTHER">Somewhere else</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div key="s1" className="animate-rise space-y-5">
                <h2 className="font-display text-2xl font-semibold">Now, your child</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label">First name</label>
                    <input required value={form.childFirstName} onChange={set('childFirstName')} placeholder="Tomi" className="input" autoFocus />
                    <p className="hint">First name only — we keep child data minimal.</p>
                  </div>
                  <div>
                    <label className="label">Year group / grade</label>
                    <input required value={form.yearGroup} onChange={set('yearGroup')} placeholder="Year 5 · Grade 8" className="input" />
                  </div>
                </div>
                <div>
                  <label className="label">What are you aiming for?</label>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {TARGETS.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, examTarget: t.value }))}
                        className={`rounded-2xl border p-3.5 text-left transition-all ${
                          form.examTarget === t.value ? 'border-ink-900 bg-ink-900 text-white shadow-soft' : 'border-line bg-paper-50 hover:border-ink-300'
                        }`}
                      >
                        <p className="font-semibold">{t.label}</p>
                        <p className={`text-xs ${form.examTarget === t.value ? 'text-white/60' : 'text-ink-400'}`}>{t.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Anything they find tricky? <span className="font-normal text-ink-400">(optional)</span></label>
                  <textarea rows={3} value={form.mainStruggles} onChange={set('mainStruggles')} placeholder="Fractions, word problems, exam timing, confidence…" className="input resize-none" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div key="s2" className="animate-rise space-y-5">
                <h2 className="font-display text-2xl font-semibold">Last bit — timing</h2>
                <div>
                  <label className="label">Preferred days &amp; times <span className="font-normal text-ink-400">(your local time)</span></label>
                  <input value={form.preferredDaysTimes} onChange={set('preferredDaysTimes')} placeholder="Tue & Thu after 5pm, or Saturday mornings" className="input" autoFocus />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label">How did you hear about us?</label>
                    <select value={form.heardAbout} onChange={set('heardAbout')} className="input capitalize">
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Referral code <span className="font-normal text-ink-400">(optional)</span></label>
                    <input value={form.referralCode} onChange={set('referralCode')} placeholder="FOLAKE10" className="input uppercase" />
                  </div>
                </div>
                <div className="rounded-2xl bg-paper-200/60 p-4 text-sm text-ink-600">
                  Booking for <span className="font-semibold text-ink-900">{form.childFirstName || 'your child'}</span> ·{' '}
                  {TARGETS.find((t) => t.value === form.examTarget)?.label} · {form.yearGroup || '—'}
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
              {step > 0 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="btn btn-ghost">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              ) : (
                <span className="text-xs text-ink-400">Step 1 of 3</span>
              )}
              <button type="submit" disabled={loading} className={`btn btn-lg ${step === 2 ? 'btn-sauce' : 'btn-ink'}`}>
                {loading && <Spinner />}
                {step === 2 ? 'Book free assessment' : 'Continue'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function BookAssessmentPage() {
  return (
    <div className="relative min-h-screen bg-paper">
      <div className="graph-paper fade-mask-b absolute inset-x-0 top-0 h-[600px]" />
      <div className="relative">
        <PublicNavbar />
        <main className="mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-8 sm:pt-16">
          <Suspense fallback={<div className="py-24 text-center text-sm text-ink-400">Loading…</div>}>
            <BookAssessmentForm />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
