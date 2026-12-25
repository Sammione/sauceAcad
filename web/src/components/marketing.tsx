'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Plus, Video, Sparkles } from 'lucide-react';
import { PACKAGES, FAQS } from '@/lib/content';
import { Segmented, Stars } from '@/components/ui';

/* ------------------------------------------------------------------ */
/* Hero visual — a lesson in progress                                  */
/* ------------------------------------------------------------------ */

export function LessonPreview() {
  const steps = [
    { eq: '3x + 7 = 22', note: 'Start' },
    { eq: '3x = 22 − 7', note: 'Subtract 7 from both sides' },
    { eq: '3x = 15', note: 'Simplify' },
    { eq: 'x = 5', note: 'Divide both sides by 3', final: true },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[520px] pb-16 pt-8">
      {/* Main whiteboard card */}
      <div className="relative animate-rise rounded-[28px] border border-line bg-white p-2 shadow-lift delay-2">
        <div className="flex items-center justify-between rounded-t-[22px] bg-ink-900 px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sauce-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sauce-400" />
            </span>
            <span className="text-[13px] font-semibold">Live · Algebra foundations</span>
          </div>
          <span className="font-mono text-[11px] text-white/50">Year 6 · 11+</span>
        </div>

        <div className="graph-paper relative rounded-b-[22px] px-6 pb-7 pt-6 sm:px-8">
          <p className="eyebrow">Solve for x</p>
          <div className="mt-4 space-y-3.5">
            {steps.map((s, i) => (
              <div key={s.eq} className={`flex animate-rise items-baseline justify-between gap-4 ${['delay-3', 'delay-4', 'delay-5', 'delay-6'][i]}`}>
                <span
                  className={`font-display text-[1.65rem] leading-none tracking-tight sm:text-[1.9rem] ${
                    s.final ? 'relative font-semibold text-sauce-600' : 'text-ink-900'
                  }`}
                >
                  {s.eq}
                  {s.final && (
                    <svg className="absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden>
                      <ellipse cx="60" cy="25" rx="56" ry="21" fill="none" stroke="#E2552D" strokeWidth="2" strokeDasharray="400" className="animate-draw delay-7" strokeLinecap="round" />
                    </svg>
                  )}
                </span>
                <span className="hidden text-right font-mono text-[11px] text-ink-400 sm:block">{s.note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lesson note card */}
      <div className="absolute -bottom-[72px] -left-4 w-[260px] animate-rise rounded-2xl border border-line bg-paper-50 p-4 shadow-lift delay-6 sm:-left-12">
        <div className="flex items-center justify-between">
          <p className="eyebrow !text-[10px]">Lesson note · Chidi</p>
          <Stars value={5} size="h-3 w-3" />
        </div>
        <p className="mt-2 text-[13px] leading-5 text-ink-700">
          Tomi balanced equations confidently today. Next: two-step word problems.
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-2 py-0.5 text-[11px] font-semibold text-saffron-600">
          Homework · Sheet 4, Q1–8
        </p>
      </div>

      {/* Time zone chip */}
      <div className="absolute -right-3 -top-3 animate-float rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift sm:-right-8">
        <div className="flex items-center gap-2">
          <Video className="h-4 w-4 text-sage-500" />
          <div>
            <p className="text-[12px] font-semibold text-ink-900">Tue · 17:00 London</p>
            <p className="font-mono text-[10px] text-ink-400">18:00 Lagos · 12:00 Toronto</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Curricula marquee                                                   */
/* ------------------------------------------------------------------ */

export function Marquee() {
  const items = ['GL Assessment', 'CEM', 'Independent schools', 'Edexcel', 'AQA', 'OCR', 'KS2 SATs', 'KS3', 'Ontario EQAO', 'Alberta', 'British Columbia', 'AP Calculus', 'IB Maths'];
  const row = [...items, ...items];
  return (
    <div className="fade-mask-x overflow-hidden">
      <div className="flex w-max animate-marquee gap-10 py-1">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-xl italic text-white/70 sm:text-2xl">
            {t}
            <span className="font-sans not-italic text-sauce-400">×</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */

export function PricingTable({ dark = false }: { dark?: boolean }) {
  const [currency, setCurrency] = useState<'GBP' | 'CAD'>('GBP');

  return (
    <div>
      <div className="flex justify-center">
        <Segmented
          dark={dark}
          value={currency}
          onChange={setCurrency}
          options={[
            { value: 'GBP', label: '🇬🇧  GBP' },
            { value: 'CAD', label: '🇨🇦  CAD' },
          ]}
        />
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {PACKAGES.map((pkg) => {
          const price = currency === 'GBP' ? `£${pkg.gbp}` : `CA$${pkg.cad}`;
          const per = currency === 'GBP' ? pkg.gbp / pkg.lessons : pkg.cad / pkg.lessons;
          const featured = pkg.popular;
          return (
            <div
              key={pkg.slug}
              className={`relative flex flex-col rounded-[28px] p-8 transition-transform duration-300 hover:-translate-y-1 ${
                featured
                  ? 'bg-sauce-500 text-white shadow-[0_30px_60px_-20px_rgba(226,85,45,0.55)]'
                  : dark
                    ? 'border border-white/10 bg-white/[0.04] text-white'
                    : 'border border-line bg-white text-ink-900 shadow-soft'
              }`}
            >
              {featured && (
                <span className="absolute right-6 top-6 inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold">
                  <Sparkles className="h-3 w-3" /> Most popular
                </span>
              )}
              <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${featured ? 'text-white/70' : dark ? 'text-white/40' : 'text-ink-400'}`}>{pkg.tagline}</p>
              <h3 className="mt-2 font-display text-[1.75rem] font-semibold">{pkg.name}</h3>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-6xl font-semibold tracking-tight">{price}</span>
                <span className={`text-sm ${featured ? 'text-white/70' : dark ? 'text-white/50' : 'text-ink-400'}`}>/ month</span>
              </div>
              <p className={`mt-2 text-sm ${featured ? 'text-white/80' : dark ? 'text-white/60' : 'text-ink-500'}`}>
                {pkg.lessons} lessons · {currency === 'GBP' ? '£' : 'CA$'}
                {per.toFixed(2).replace(/\.00$/, '')} per lesson
              </p>

              <ul className="mt-7 flex-1 space-y-3.5 text-[14.5px]">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${featured ? 'bg-white text-sauce-600' : dark ? 'bg-white/10 text-saffron-300' : 'bg-sage-50 text-sage-500'}`}>
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/book-assessment"
                className={`btn btn-lg mt-8 w-full ${featured ? 'bg-white text-ink-900 hover:bg-paper' : dark ? 'bg-white/10 text-white hover:bg-white/20' : 'btn-ink'}`}
              >
                Start with a free assessment
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export function FAQList() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {FAQS.map((f) => (
        <details key={f.q} className="group py-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
            <span className="font-display text-xl font-medium text-ink-900 sm:text-[1.4rem]">{f.q}</span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-500 transition-all group-open:rotate-45 group-open:border-sauce-500 group-open:bg-sauce-500 group-open:text-white">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-ink-500">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Closing CTA band                                                    */
/* ------------------------------------------------------------------ */

export function CTABand({
  title = (
    <>
      Let’s find where maths <em className="font-normal">clicks</em> for your child.
    </>
  ),
  body = 'Thirty minutes with a specialist, a clear diagnosis, and a plan. Free, with no card and no commitment.',
}: {
  title?: React.ReactNode;
  body?: string;
}) {
  return (
    <section className="px-5 py-20 sm:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-sauce-500 px-8 py-16 text-white sm:px-16 sm:py-20">
        <div className="graph-paper-dark absolute inset-0 opacity-70" />
        <div className="absolute -right-10 -top-10 select-none font-display text-[16rem] font-semibold leading-none text-white/[0.08] sm:text-[22rem]" aria-hidden>
          ∑
        </div>
        <div className="relative max-w-2xl">
          <h2 className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{title}</h2>
          <p className="mt-5 max-w-lg text-lg text-white/85">{body}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/book-assessment" className="btn btn-lg bg-ink-900 text-white hover:bg-ink-800">
              Book the free assessment
              <ArrowUpRight className="h-4 w-4 text-sauce-300" />
            </Link>
            <Link href="/pricing" className="btn btn-lg border border-white/30 text-white hover:bg-white/10">
              See packages
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-page hero                                                       */
/* ------------------------------------------------------------------ */

export function PageHero({
  eyebrow,
  title,
  body,
  cta = true,
  ctaLabel = 'Book a free assessment',
  aside,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  cta?: boolean;
  ctaLabel?: string;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="graph-paper fade-mask-b absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-12 lg:items-end">
        <div className={aside ? 'lg:col-span-7' : 'lg:col-span-10'}>
          <p className="eyebrow flex animate-rise items-center gap-2">
            <span className="h-px w-8 bg-sauce-500" /> {eyebrow}
          </p>
          <h1 className="mt-5 animate-rise text-balance font-display text-[2.8rem] font-semibold leading-[1.02] tracking-tight text-ink-900 delay-1 sm:text-[4.4rem]">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl animate-rise text-lg leading-8 text-ink-500 delay-2">{body}</p>
          {cta && (
            <div className="mt-9 animate-rise delay-3">
              <Link href="/book-assessment" className="btn btn-sauce btn-lg">
                {ctaLabel}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
        {aside && <div className="animate-rise delay-3 lg:col-span-5">{aside}</div>}
      </div>
    </section>
  );
}
