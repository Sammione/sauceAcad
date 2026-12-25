export interface Lesson {
  id: string;
  type: string;
  startUtc: string;
  durationMin: number;
  meetLink: string | null;
  status: string;
  tutorNotes: string | null;
  homework: string | null;
  progressRating: number | null;
  match: {
    id?: string;
    student: { firstName: string; yearGroup: string; examTarget?: string; notes?: string | null };
    tutor?: { user: { fullName: string } };
  };
}

export interface ParentStudent {
  id: string;
  firstName: string;
  yearGroup: string;
  curriculum: string;
  examTarget: string;
  notes: string | null;
  matches: {
    id: string;
    tutor: { id: string; bio: string | null; qualifications: string | null; photoUrl: string | null; user: { fullName: string } };
  }[];
}

export interface CreditBalance {
  studentId: string;
  firstName: string;
  credits: number;
}

export interface AvailabilitySlot {
  weekday: number;
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface TutorProfile {
  id: string;
  bio: string | null;
  qualifications: string | null;
  experienceYears: number;
  introVideoUrl: string | null;
  hourlyRateNgnKobo: number;
  status: string;
  documents: { id: string; docType: string; fileKey: string; status: string }[];
  bankAccount: { bankCode: string; bankName: string; accountName: string; verified: boolean } | null;
  availability: AvailabilitySlot[];
}

export interface Earnings {
  currency: string;
  hourlyRateNgnKobo: number;
  confirmedLessons: number;
  pendingLessons: number;
  payoutHistory: { id: string; amountKobo: number; lessonsCount: number; status: string; createdAt: string; providerRef: string | null }[];
}

export interface Lead {
  id: string;
  parentName: string;
  email: string;
  phoneWhatsapp: string;
  country: string;
  childFirstName: string;
  yearGroup: string;
  examTarget: string;
  mainStruggles: string | null;
  preferredDaysTimes: string | null;
  heardAbout: string;
  referralCode: string | null;
  utmSource: string | null;
  stage: string;
  createdAt: string;
}

export interface AdminTutor {
  id: string;
  status: string;
  bio: string | null;
  qualifications: string | null;
  experienceYears: number;
  introVideoUrl: string | null;
  hourlyRateNgnKobo: number;
  createdAt: string;
  user: { id: string; fullName: string; email: string; country: string; timezone: string };
  documents: { id: string; docType: string; status: string }[];
  bankAccount: { bankName: string; accountName: string; verified: boolean } | null;
  availability: AvailabilitySlot[];
  _count?: { matches: number };
}

export interface AdminStudent {
  id: string;
  firstName: string;
  yearGroup: string;
  examTarget: string;
  curriculum: string;
  notes: string | null;
  createdAt: string;
  parent: { fullName: string; email: string; timezone: string };
  matches: {
    id: string;
    tutor: { id: string; user: { fullName: string } };
    lessons: { id: string; startUtc: string }[];
    _count: { lessons: number };
  }[];
}

export interface PayoutRun {
  id: string;
  periodStart: string;
  periodEnd: string;
  status: string;
  createdAt: string;
  items: {
    id: string;
    lessonsCount: number;
    amountKobo: number;
    status: string;
    providerRef: string | null;
    tutor: { user: { fullName: string } };
  }[];
}
