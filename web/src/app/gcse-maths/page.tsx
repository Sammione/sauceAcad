import type { Metadata } from 'next';
import { ProgrammePage } from '@/components/ProgrammePage';

export const metadata: Metadata = {
  title: 'GCSE Maths tutoring | Foundation & Higher | Sauce Acad',
  description:
    '1-to-1 online GCSE Maths tutoring for AQA, Edexcel and OCR (Foundation & Higher). Book a free 30-minute maths assessment today.',
};

export default function GcseMathsPage() {
  return (
    <ProgrammePage
      c={{
        eyebrow: 'GCSE Maths · Years 9–11',
        title: (
          <>
            From maths anxiety to <span className="italic text-sauce-500">grade 7–9</span> confidence.
          </>
        ),
        body: 'Whether your teenager needs to secure a solid grade 5 or push for 8–9 on the Higher tier, our specialists break algebra, geometry and the mark scheme down step by step.',
        cta: 'Book a free GCSE assessment',
        boards: ['Edexcel', 'AQA', 'OCR', 'Foundation', 'Higher'],
        formula: {
          label: 'Higher tier staple',
          expr: 'x = (−b ± √(b²−4ac)) / 2a',
          sub: 'We teach where each mark comes from — method marks are won long before the final answer.',
        },
        points: [
          { t: 'Board-aligned', b: 'Lessons follow your child’s exact specification and tier.' },
          { t: 'Method marks', b: 'Clear, examiner-friendly working that earns marks even on hard questions.' },
          { t: 'Past-paper walkthroughs', b: 'Real questions, real mark schemes, and the habits that avoid lost marks.' },
          { t: 'Progress you can see', b: 'Notes, homework and a progress rating after every lesson.' },
        ],
        topics: [
          { area: 'Algebra', items: ['Equations & inequalities', 'Quadratics & the formula', 'Simultaneous equations', 'Functions & graphs'] },
          { area: 'Geometry', items: ['Trigonometry & Pythagoras', 'Circle theorems', 'Vectors & transformations'] },
          { area: 'Number & ratio', items: ['Surds & indices', 'Compound interest & growth', 'Direct & inverse proportion'] },
          { area: 'Statistics & probability', items: ['Tree diagrams & Venn diagrams', 'Histograms & cumulative frequency', 'Conditional probability'] },
        ],
      }}
    />
  );
}
