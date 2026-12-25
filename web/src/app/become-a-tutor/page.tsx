import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Check, Wallet, CalendarRange, Megaphone, GraduationCap } from 'lucide-react';
import { PublicPage } from '@/components/PublicLayout';
import { PageHero } from '@/components/marketing';

export const metadata: Metadata = {
  title: 'Teach with Sauce Acad | Maths tutor jobs',
  description: 'Teach UK and Canadian students 1-to-1 online from Nigeria, with reliable twice-monthly NGN payouts.',
};

export default function BecomeTutorPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Teach with us"
        title={
          <>
            Teach UK &amp; Canadian students. <span className="italic text-sauce-500">We handle the rest.</span>
          </>
        }
        body="Join a vetted team of maths specialists. We find the families, schedule the lessons and collect the fees — you focus on great teaching and get paid in naira twice a month."
        cta={false}
        aside={
          <div className="relative overflow-hidden rounded-[28px] bg-ink-900 p-8 text-white shadow-lift">
            <div className="graph-paper-dark absolute inset-0 opacity-60" />
            <div className="relative">
              <p className="eyebrow !text-white/40">Payout · 1st–15th Dec</p>
              <p className="mt-4 font-display text-5xl font-semibold tracking-tight">₦96,000</p>
              <p className="mt-1 text-sm text-white/50">16 confirmed lessons · example</p>
              <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm">
                {[
                  ['Tomi · 11+', '8 lessons'],
                  ['Ada · GCSE Higher', '6 lessons'],
                  ['Liam · Grade 9', '2 lessons'],
                ].map(([a, b]) => (
                  <div key={a} className="flex justify-between text-white/70">
                    <span>{a}</span>
                    <span className="font-mono text-white/50">{b}</span>
                  </div>
                ))}
              </div>
              <Link href="/login" className="btn btn-sauce mt-7 w-full">
                Apply via the tutor portal
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        }
      />

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Megaphone, t: 'No marketing', b: 'We bring the families. You never chase students or invoices.' },
            { icon: CalendarRange, t: 'Your hours', b: 'Set weekly availability in Lagos time; we match around it.' },
            { icon: Wallet, t: 'Paid twice monthly', b: 'NGN transfers straight to your Nigerian bank account.' },
            { icon: GraduationCap, t: 'Grow with us', b: 'Rates reviewed as you build reviews and results.' },
          ].map((x) => (
            <div key={x.t} className="bg-white p-8">
              <x.icon className="h-5 w-5 text-sauce-500" />
              <h3 className="mt-5 font-display text-xl font-semibold">{x.t}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{x.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="eyebrow">What we look for</p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">Strong maths. Warm teaching.</h2>
          <ul className="mt-8 space-y-4">
            {[
              'A mathematics degree or teaching qualification',
              'Experience with 11+, GCSE, KS2/KS3 or Canadian maths',
              'Reliable internet, a quiet workspace and clear spoken English',
              'Valid government ID and a police character certificate',
            ].map((r) => (
              <li key={r} className="flex items-start gap-3 text-[16px] text-ink-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-500">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">How to join</p>
          <ol className="mt-8 space-y-0">
            {[
              ['Create your profile', 'Bio, qualifications and a short intro video.'],
              ['Upload documents', 'ID, certificates and police character certificate.'],
              ['Demo & approval', 'A short teaching demo with our academic team.'],
              ['Start teaching', 'Add your bank details and availability — we’ll match you.'],
            ].map(([t, b], i) => (
              <li key={t} className="relative flex gap-5 pb-8 last:pb-0">
                {i < 3 && <span className="absolute left-[19px] top-10 h-[calc(100%-40px)] w-px bg-line" />}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white font-display font-semibold">{i + 1}</span>
                <div className="pt-1.5">
                  <p className="font-display text-xl font-semibold">{t}</p>
                  <p className="mt-1 text-ink-500">{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </PublicPage>
  );
}
