import type { Metadata } from 'next';
import { CalendarCheck, RotateCcw, Ban, Receipt } from 'lucide-react';
import { PublicPage } from '@/components/PublicLayout';
import { PricingTable, FAQList, CTABand } from '@/components/marketing';

export const metadata: Metadata = {
  title: 'Packages & pricing | Sauce Acad',
  description: 'Simple monthly maths tutoring packages in GBP and CAD. Every family starts with a free 30-minute assessment.',
};

export default function PricingPage() {
  return (
    <PublicPage>
      <section className="relative overflow-hidden">
        <div className="graph-paper fade-mask-b absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow animate-rise">Packages &amp; pricing</p>
            <h1 className="mt-5 animate-rise text-balance font-display text-5xl font-semibold leading-[1.02] tracking-tight delay-1 sm:text-7xl">
              Pay for lessons, <span className="italic text-sauce-500">not</span> for guesswork.
            </h1>
            <p className="mx-auto mt-6 max-w-xl animate-rise text-lg text-ink-500 delay-2">
              Every family starts with a free 30-minute assessment. Pick a plan only once you’ve met your tutor and seen the plan for your child.
            </p>
          </div>
          <div className="mt-14 animate-rise delay-3">
            <PricingTable />
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: CalendarCheck, t: 'Free first session', b: '30-minute diagnostic, no card needed.' },
              { icon: RotateCcw, t: 'Credits roll over', b: 'Up to 2 unused lessons carry forward.' },
              { icon: Ban, t: 'Cancel anytime', b: 'Monthly plans. No contracts.' },
              { icon: Receipt, t: 'Pay in GBP or CAD', b: 'Secure hosted checkout.' },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl border border-line bg-white/70 p-5">
                <x.icon className="h-5 w-5 text-sauce-500" />
                <p className="mt-3 font-semibold text-ink-900">{x.t}</p>
                <p className="mt-1 text-sm text-ink-500">{x.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
          <h2 className="text-center font-display text-4xl font-semibold tracking-tight">Common questions</h2>
          <div className="mt-10">
            <FAQList />
          </div>
        </div>
      </section>
      <CTABand />
    </PublicPage>
  );
}
