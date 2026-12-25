import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, NotebookPen, Users, Clock3, ArrowRight, BadgeCheck } from 'lucide-react';
import { PublicPage } from '@/components/PublicLayout';
import { LessonPreview, Marquee, PricingTable, FAQList, CTABand } from '@/components/marketing';
import { TUTORS } from '@/lib/content';

export default function HomePage() {
  return (
    <PublicPage cookie>
      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden">
        <div className="graph-paper fade-mask-b absolute inset-0" />
        <div className="pointer-events-none absolute -right-40 top-20 h-[520px] w-[520px] rounded-full bg-sauce-200/40 blur-[120px]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-saffron-200/40 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pb-32 pt-12 sm:px-8 sm:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-6">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-white/80 py-1 pl-1 pr-3.5 text-[13px] font-medium text-ink-600 shadow-soft backdrop-blur">
              <span className="rounded-full bg-ink-900 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white">UK · CA</span>
              1-to-1 online maths tutoring agency
            </p>

            <h1 className="mt-7 animate-rise text-balance font-display text-[3.2rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink-900 delay-1 sm:text-[5rem]">
              Maths, taught until it{' '}
              <span className="relative whitespace-nowrap italic text-sauce-500">
                clicks
                <svg className="absolute -bottom-2 left-0 h-3 w-full" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden>
                  <path d="M2 8 C 50 2, 150 2, 198 8" fill="none" stroke="#F4B740" strokeWidth="4" strokeLinecap="round" strokeDasharray="400" className="animate-draw delay-5" />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-7 max-w-xl animate-rise text-lg leading-8 text-ink-500 delay-2 sm:text-xl sm:leading-9">
              We hand-match your child with a vetted maths specialist for 11+, GCSE or Canadian Grades 4–12. Weekly lessons on Google Meet, and a written note after every single one.
            </p>

            <div className="mt-10 flex animate-rise flex-col gap-3 delay-3 sm:flex-row">
              <Link href="/book-assessment" className="btn btn-sauce btn-lg">
                Book a free assessment
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="#how" className="btn btn-outline btn-lg">
                How it works
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg animate-rise grid-cols-3 gap-6 border-t border-line pt-7 delay-4">
              {[
                ['30 min', 'free diagnostic'],
                ['1 : 1', 'every lesson'],
                ['24 h', 'notice to reschedule'],
              ].map(([k, v]) => (
                <div key={v}>
                  <dt className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{k}</dt>
                  <dd className="mt-1 text-xs text-ink-400 sm:text-[13px]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <LessonPreview />
          </div>
        </div>
      </section>

      {/* ───────────── Curricula marquee ───────────── */}
      <section className="bg-ink-900 py-7">
        <Marquee />
      </section>

      {/* ───────────── Why Sauce ───────────── */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-2">
              <span className="h-px w-8 bg-sauce-500" /> Why families stay
            </p>
            <h2 className="mt-5 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-[3.4rem]">
              An agency, not a marketplace. <span className="italic text-ink-400">That changes everything.</span>
            </h2>
          </div>
          <p className="text-[17px] leading-8 text-ink-500 lg:col-span-5">
            You don’t scroll through hundreds of profiles hoping for the best. Our academic team picks the right tutor, watches the quality, and stays accountable for progress.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-6">
          {/* Notes — large */}
          <div className="group relative overflow-hidden rounded-[28px] border border-line bg-white p-8 shadow-soft md:col-span-4 md:row-span-2">
            <NotebookPen className="h-6 w-6 text-sauce-500" />
            <h3 className="mt-6 font-display text-3xl font-semibold tracking-tight">A written note after every lesson</h3>
            <p className="mt-3 max-w-md text-ink-500">
              What was covered, how it went, homework set and a progress rating — waiting in your dashboard before dinner.
            </p>
            <div className="graph-paper mt-8 rounded-2xl border border-line bg-paper-50 p-5 transition-transform duration-500 group-hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Thu 12 Dec · GCSE Higher</p>
                <span className="chip bg-sage-50 text-sage-600">Progress 4/5</span>
              </div>
              <p className="mt-3 font-display text-lg leading-7 text-ink-800">
                “Ada worked through simultaneous equations by elimination — accurate, but rushing the final substitution. We practised checking answers back in both equations.”
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
                <span className="chip bg-saffron-50 text-saffron-600">Homework · Past paper Q14–18</span>
                <span className="chip bg-ink-900/5 text-ink-600">Next · Quadratic inequalities</span>
              </div>
            </div>
          </div>

          <Feature icon={Users} title="Hand-matched" body="Matched on level, exam board, personality and your time zone — not on who replied first." className="md:col-span-2" />
          <Feature icon={ShieldCheck} title="Vetted & safeguarded" body="ID, qualifications and a police character check. Contact details are masked in every message." className="md:col-span-2" />

          <div className="relative overflow-hidden rounded-[28px] bg-ink-900 p-8 text-white md:col-span-3">
            <div className="graph-paper-dark absolute inset-0 opacity-60" />
            <div className="relative">
              <Clock3 className="h-6 w-6 text-saffron-300" />
              <h3 className="mt-6 font-display text-2xl font-semibold">Time zones, handled</h3>
              <p className="mt-2 text-white/60">Every lesson shows in your local time. We do the maths on that, too.</p>
              <div className="mt-7 grid grid-cols-3 gap-3">
                {[
                  ['London', '17:00'],
                  ['Toronto', '12:00'],
                  ['Lagos', '18:00'],
                ].map(([c, t]) => (
                  <div key={c} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                    <p className="font-mono text-[11px] text-white/40">{c}</p>
                    <p className="mt-1 font-display text-2xl">{t}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-saffron-100 p-8 md:col-span-3">
            <BadgeCheck className="h-6 w-6 text-saffron-600" />
            <h3 className="mt-6 font-display text-2xl font-semibold">Flexible by design</h3>
            <p className="mt-2 text-ink-600">Cancel with 24 hours’ notice and keep your credit. Up to two unused lessons roll into next month.</p>
            <div className="mt-7 flex items-end gap-2">
              {[40, 55, 48, 70, 62, 85, 92].map((h, i) => (
                <div key={i} className="flex-1 rounded-t-lg bg-saffron-300/80" style={{ height: `${h}px` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Programmes ───────────── */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <span className="h-px w-8 bg-sauce-500" /> Programmes
              </p>
              <h2 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">What we teach</h2>
            </div>
            <Link href="/book-assessment" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
              Not sure which? Start with the assessment
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-14 divide-y divide-line border-y border-line">
            {[
              { n: '01', title: '11+ Maths', tags: 'GL · CEM · Independent schools', body: 'Word problems, ratio and timed-paper speed for grammar and independent entrance.', href: '/11-plus-maths' },
              { n: '02', title: 'GCSE Maths', tags: 'Edexcel · AQA · OCR', body: 'Foundation to Higher. Algebra, geometry and the mark scheme habits that win grades 7–9.', href: '/gcse-maths' },
              { n: '03', title: 'KS2 & KS3', tags: 'Years 4–9 · SATs', body: 'Closing gaps early and building the confidence that carries into secondary school.', href: '/book-assessment' },
              { n: '04', title: 'Canada, Grades 4–12', tags: 'EQAO · AB · BC · AP · IB', body: 'Provincial curricula through to functions, calculus and AP/IB problem solving.', href: '/book-assessment' },
            ].map((p) => (
              <Link key={p.n} href={p.href} className="group grid items-center gap-4 py-8 transition-colors sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-sm text-ink-300 sm:col-span-1">{p.n}</span>
                <h3 className="font-display text-3xl font-semibold tracking-tight transition-colors group-hover:text-sauce-500 sm:col-span-4 sm:text-4xl">{p.title}</h3>
                <div className="sm:col-span-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink-400">{p.tags}</p>
                  <p className="mt-1.5 text-ink-500">{p.body}</p>
                </div>
                <span className="hidden justify-self-end sm:col-span-1 sm:flex">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition-all group-hover:border-sauce-500 group-hover:bg-sauce-500 group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-4 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            From first hello to weekly progress in <span className="italic text-sauce-500">three</span> steps.
          </h2>
        </div>

        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
          <div className="absolute left-0 right-0 top-7 hidden h-px border-t border-dashed border-ink-200 md:block" />
          {[
            { t: 'Free 30-minute assessment', b: 'Tell us your child’s year and goal. A specialist diagnoses exactly where they are — strengths, gaps and exam readiness.' },
            { t: 'A hand-picked tutor', b: 'Our academic team matches your child with the right specialist, at times that suit your time zone.' },
            { t: 'Weekly lessons & notes', b: 'Join in one click from your dashboard. Notes, homework and progress land after every lesson.' },
          ].map((s, i) => (
            <li key={s.t} className="relative">
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-line bg-paper font-display text-xl font-semibold text-ink-900 shadow-soft">
                {i + 1}
                {i === 0 && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-sauce-500 ring-4 ring-paper" />}
              </span>
              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2.5 leading-7 text-ink-500">{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────────── Tutors ───────────── */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-ink-900 px-6 py-16 text-white sm:px-12 sm:py-20">
          <div className="graph-paper-dark absolute inset-0 opacity-60" />
          <div className="relative grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow !text-white/40">The people</p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Specialists, <span className="italic text-saffron-300">not generalists.</span>
              </h2>
              <p className="mt-5 leading-7 text-white/60">
                Every tutor holds a maths degree or teaching qualification and passes ID, qualification and police character checks before teaching a single lesson.
              </p>
              <Link href="/safeguarding" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white">
                How we vet tutors <ArrowRight className="h-4 w-4 text-sauce-400" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
              {TUTORS.map((t, i) => (
                <div key={t.name} className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition-colors hover:bg-white/[0.07]">
                  <div className={`flex h-16 w-16 items-center justify-center rounded-2xl font-display text-2xl font-semibold ${['bg-sauce-500', 'bg-saffron-400 text-ink-900', 'bg-sage-400'][i]}`}>
                    {t.name[0]}
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold">{t.name}</h3>
                  <p className="mt-1 text-[13px] text-white/50">{t.qual}</p>
                  <p className="mt-4 flex-1 text-[14px] leading-6 text-white/75">{t.bio}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {t.focus.map((f) => (
                      <span key={f} className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/70">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Pricing ───────────── */}
      <section id="pricing" className="border-t border-line bg-white">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Packages</p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Simple monthly plans</h2>
            <p className="mt-4 text-lg text-ink-500">Start free. Choose a plan only once you’ve met your tutor.</p>
          </div>
          <div className="mt-12">
            <PricingTable />
          </div>
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">Questions</p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Good to know</h2>
          <p className="mt-4 text-ink-500">
            Anything else? Message us on WhatsApp — a real person replies.
          </p>
        </div>
        <div className="lg:col-span-8">
          <FAQList />
        </div>
      </section>

      <CTABand />
    </PublicPage>
  );
}

function Feature({ icon: Icon, title, body, className = '' }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string; className?: string }) {
  return (
    <div className={`rounded-[28px] border border-line bg-white p-8 shadow-soft ${className}`}>
      <Icon className="h-6 w-6 text-sauce-500" />
      <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 leading-7 text-ink-500">{body}</p>
    </div>
  );
}
