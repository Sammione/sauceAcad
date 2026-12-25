import { Check } from 'lucide-react';
import { PublicPage } from '@/components/PublicLayout';
import { PageHero, CTABand } from '@/components/marketing';

export interface ProgrammeContent {
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  cta: string;
  boards: string[];
  topics: { area: string; items: string[] }[];
  points: { t: string; b: string }[];
  formula: { label: string; expr: string; sub: string };
}

export function ProgrammePage({ c }: { c: ProgrammeContent }) {
  return (
    <PublicPage>
      <PageHero
        eyebrow={c.eyebrow}
        title={c.title}
        body={c.body}
        ctaLabel={c.cta}
        aside={
          <div className="relative overflow-hidden rounded-[28px] bg-ink-900 p-8 text-white shadow-lift">
            <div className="graph-paper-dark absolute inset-0 opacity-60" />
            <div className="relative">
              <p className="eyebrow !text-white/40">{c.formula.label}</p>
              <p className="mt-6 font-display text-4xl tracking-tight sm:text-5xl">{c.formula.expr}</p>
              <p className="mt-6 border-t border-white/10 pt-5 text-sm text-white/60">{c.formula.sub}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {c.boards.map((b) => (
                  <span key={b} className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/80">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        }
      />

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {c.points.map((p, i) => (
            <div key={p.t} className="bg-white p-8">
              <span className="font-mono text-xs text-sauce-500">0{i + 1}</span>
              <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{p.t}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{p.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Syllabus coverage</p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">What we work on</h2>
            <p className="mt-4 text-ink-500">The free assessment pinpoints which of these need attention first, so lessons start exactly where your child is.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {c.topics.map((t) => (
              <div key={t.area} className="card p-6">
                <h3 className="font-display text-xl font-semibold">{t.area}</h3>
                <ul className="mt-4 space-y-2.5">
                  {t.items.map((i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[15px] text-ink-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-500" strokeWidth={2.5} />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTABand />
    </PublicPage>
  );
}
