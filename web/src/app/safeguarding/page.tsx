import type { Metadata } from 'next';
import { ShieldCheck, Lock, Video, FileCheck2, Eye, UserCheck } from 'lucide-react';
import { PublicPage } from '@/components/PublicLayout';
import { PageHero, CTABand } from '@/components/marketing';

export const metadata: Metadata = {
  title: 'Safeguarding & safety | Sauce Acad',
  description: 'How Sauce Acad vets tutors, protects children online and oversees every lesson.',
};

export default function SafeguardingPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="Safeguarding"
        title={
          <>
            Your child’s safety is <span className="italic text-sauce-500">designed in</span>, not bolted on.
          </>
        }
        body="Every tutor, message and lesson runs through agency safeguards. Here is exactly what we check, what we monitor and what we never collect."
        cta={false}
        aside={
          <div className="card p-7">
            <p className="eyebrow">Tutor vetting checklist</p>
            <ul className="mt-5 space-y-4">
              {['Government-issued ID verified', 'Degree / teaching certificates checked', 'Police character certificate', 'Teaching demo & interview', 'Signed tutor agreement & code of conduct'].map((i) => (
                <li key={i} className="flex items-center gap-3 text-[15px] text-ink-700">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-50 text-sage-500">
                    <UserCheck className="h-3.5 w-3.5" />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-24 sm:px-8 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: ShieldCheck, t: 'Rigorous tutor vetting', b: 'ID, academic certificates and a police character certificate are verified before any tutor is approved to teach.' },
            { icon: Lock, t: 'No personal contact sharing', b: 'Parents and tutors never see each other’s phone numbers or emails. Messages automatically mask contact details.' },
            { icon: Video, t: 'Platform-managed lessons', b: 'Every lesson uses a Sauce Acad-generated Google Meet link. No private links, no off-platform sessions.' },
            { icon: Eye, t: 'Monitored messaging', b: 'Messages that try to share contact details are flagged to our safeguarding team for review.' },
            { icon: FileCheck2, t: 'Minimal child data', b: 'We only hold your child’s first name, year group and learning needs — in line with UK GDPR.' },
            { icon: UserCheck, t: 'Accountable people', b: 'An academic coordinator oversees every match and is one WhatsApp message away.' },
          ].map((x) => (
            <div key={x.t} className="rounded-[28px] border border-line bg-paper-50 p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink-900 text-saffron-300">
                <x.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight">{x.t}</h2>
              <p className="mt-2.5 leading-7 text-ink-500">{x.b}</p>
            </div>
          ))}
        </div>
      </section>
      <CTABand />
    </PublicPage>
  );
}
