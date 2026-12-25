export const PACKAGES = [
  {
    slug: 'starter',
    name: 'Starter',
    gbp: 80,
    cad: 135,
    lessons: 4,
    tagline: 'A steady weekly rhythm',
    popular: false,
    features: ['One 60-min lesson a week', 'Dedicated, vetted maths tutor', 'Notes & homework after every lesson', 'Up to 2 unused credits roll over'],
  },
  {
    slug: 'standard',
    name: 'Standard',
    gbp: 150,
    cad: 255,
    lessons: 8,
    tagline: 'Where most families land',
    popular: true,
    features: ['Two 60-min lessons a week', 'Dedicated, vetted maths tutor', 'Notes & homework after every lesson', 'Up to 2 unused credits roll over'],
  },
  {
    slug: 'exam-intensive',
    name: 'Exam Intensive',
    gbp: 210,
    cad: 360,
    lessons: 12,
    tagline: 'The run-up to exam day',
    popular: false,
    features: ['Three 60-min lessons a week', 'Timed past-paper practice', 'Notes & homework after every lesson', 'Up to 2 unused credits roll over'],
  },
] as const;

export const FAQS = [
  {
    q: 'How do lessons take place?',
    a: 'Every lesson is 1-to-1 on Google Meet. Your child joins in one click from your parent dashboard, using a link we generate and manage — no personal contact details are ever shared.',
  },
  {
    q: 'What happens in the free assessment?',
    a: 'A 30-minute diagnostic session with a maths specialist. We find exactly where your child is strong and where the gaps are, then recommend a plan. There is no obligation to continue.',
  },
  {
    q: 'Can we reschedule or cancel a lesson?',
    a: 'Yes. Cancel with more than 24 hours’ notice and the lesson credit goes straight back to your balance. Up to 2 unused credits roll over each month.',
  },
  {
    q: 'Do you cover Canadian schools as well as the UK?',
    a: 'Yes — UK 11+, GCSE, KS2/KS3, and Canadian Grades 4–12 including Ontario (EQAO), Alberta, BC, and AP/IB maths.',
  },
  {
    q: 'Who are the tutors?',
    a: 'Experienced maths specialists based in Nigeria, each with a maths degree or teaching qualification. Every tutor passes ID verification, qualification checks and a police character check before teaching.',
  },
  {
    q: 'How do time zones work?',
    a: 'You see every lesson in your own local time. We handle the conversion for London, Toronto and Lagos behind the scenes.',
  },
];

export const TUTORS = [
  {
    name: 'Chidi N.',
    qual: 'BSc Mathematics (UNILAG), QTS',
    focus: ['11+', 'GCSE Higher'],
    bio: '7+ years coaching 11+ and GCSE Higher students towards grammar-school places and Grade 8–9 outcomes.',
  },
  {
    name: 'Amaka E.',
    qual: 'BEd Mathematics, PGDE',
    focus: ['KS2', '11+', 'Canada 4–10'],
    bio: 'Builds confidence in anxious learners — patient, structured and brilliant with younger students.',
  },
  {
    name: 'Tunde A.',
    qual: 'MSc Applied Mathematics',
    focus: ['GCSE', 'Canada 11–12'],
    bio: 'Algebra, functions and calculus specialist for GCSE Higher and Canadian senior grades.',
  },
];

export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+447700900000').replace(/[^0-9]/g, '');
