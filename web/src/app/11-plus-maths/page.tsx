import type { Metadata } from 'next';
import { ProgrammePage } from '@/components/ProgrammePage';

export const metadata: Metadata = {
  title: '11+ Maths tutoring | Grammar & independent school prep | Sauce Acad',
  description:
    'Specialist 1-to-1 online 11+ maths tutoring for GL Assessment, CEM and independent school entrance exams. Book a free 30-minute diagnostic assessment.',
};

export default function ElevenPlusPage() {
  return (
    <ProgrammePage
      c={{
        eyebrow: '11+ Maths · Years 4–6',
        title: (
          <>
            Calm, quick and <span className="italic text-sauce-500">exam-ready</span> by test day.
          </>
        ),
        body: 'From Year 4 foundations to Year 5 timed-paper mastery, our 11+ specialists help your child untangle word problems, fractions and ratio — and answer with speed and confidence.',
        cta: 'Book a free 11+ assessment',
        boards: ['GL Assessment', 'CEM', 'ISEB', 'Independent schools'],
        formula: {
          label: 'A typical 11+ question',
          expr: '⅗ of 45 = ?',
          sub: 'We teach the method, then the shortcut — so it takes seconds, not minutes, under exam pressure.',
        },
        points: [
          { t: 'Diagnostic first', b: 'A 30-minute assessment pinpoints the exact topics holding marks back.' },
          { t: 'Timed practice', b: 'Past-paper style questions under real timing, with technique coaching.' },
          { t: 'Notes every lesson', b: 'You see what was covered, how it went and what to practise.' },
          { t: '11+ track records', b: 'Vetted, police-checked tutors who know grammar entrance well.' },
        ],
        topics: [
          { area: 'Number', items: ['Place value & rounding', 'Fractions, decimals & percentages', 'Factors, multiples & primes'] },
          { area: 'Problem solving', items: ['Multi-step word problems', 'Ratio & proportion', 'Missing-number puzzles'] },
          { area: 'Shape & space', items: ['Area & perimeter', 'Angles & symmetry', 'Coordinates & nets'] },
          { area: 'Exam technique', items: ['Speed & accuracy drills', 'Multiple-choice strategy', 'Checking & time management'] },
        ],
      }}
    />
  );
}
