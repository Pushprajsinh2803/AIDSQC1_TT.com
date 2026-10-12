/**
 * Parul University - Faculty of Engineering & Technology
 * Academic Calendar (ACY 2026-27) (Odd Term) - Newly Admitted Students
 * Diploma Engineering / B.Tech / M.Tech / IEDP (Reg Sem - I, Lateral Entry - III)
 */

export type CalendarEventType = 
  | 'holiday' 
  | 'exam' 
  | 'weekly_test' 
  | 'submission' 
  | 'milestone' 
  | 'vacation';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // Optional end date for ranges (YYYY-MM-DD)
  type: CalendarEventType;
  description?: string;
  badgeText?: string;
  weekNumber?: number;
  highlightColor?: string;
}

export interface AcademicWeek {
  weekNumber: number;
  monthLabel: string;
  dates: {
    day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
    dayNumber: number;
    month: number; // 1-12
    year: number;
    dateIso: string;
    events: CalendarEvent[];
  }[];
  specialBanner?: {
    text: string;
    type: CalendarEventType;
  };
}

export interface ImportantNote {
  id: string;
  title: string;
  dateText: string;
  dateIso?: string;
  description: string;
  category: 'admin' | 'exam' | 'vacation' | 'term';
}

export const ACADEMIC_YEAR_INFO = {
  institution: "Parul University",
  accreditation: "NAAC A++ ACCREDITED UNIVERSITY",
  faculty: "Faculty of Engineering & Technology",
  title: "Academic Calendar (ACY 2026-27) (Odd Term)",
  subtitle: "Newly Admitted Students — Diploma / B.Tech / M.Tech / IEDP (Reg Sem - I, Lateral Entry - III)",
  deanSignatory: "Dean - Faculty of Engineering & Technology",
  circularImagePath: "/academic-calendar-2026.jpeg",
  termStartDate: "2026-07-20",
  termEndDate: "2027-01-02",
  newTermCommencement: "2027-01-04"
};

export const IMPORTANT_ACADEMIC_NOTES: ImportantNote[] = [
  {
    id: 'note-1',
    title: 'Marks Locking by HOD',
    dateText: '28th Nov, 2026',
    dateIso: '2026-11-28',
    description: 'Final deadline for internal marks submission & locking by Head of Department.',
    category: 'admin'
  },
  {
    id: 'note-2',
    title: 'Marks Locking by Principal & Dean',
    dateText: '30th Nov & 01st Dec, 2026',
    dateIso: '2026-12-01',
    description: 'Marks locking verification by Principal (30 Nov) and Dean (01 Dec).',
    category: 'admin'
  },
  {
    id: 'note-3',
    title: 'End Sem Practical Examinations',
    dateText: '07th Dec, 2026 Onwards',
    dateIso: '2026-12-07',
    description: 'ESE Practical Examinations commence for all regular and lateral entry students.',
    category: 'exam'
  },
  {
    id: 'note-4',
    title: 'Diwali Vacation',
    dateText: '01st Nov – 15th Nov, 2026',
    dateIso: '2026-11-01',
    description: 'Official academic Diwali Vacation period (Weeks 16 & 17).',
    category: 'vacation'
  },
  {
    id: 'note-5',
    title: 'End Sem Theory / Supplementary Exams',
    dateText: '14th Dec, 2026 Onwards',
    dateIso: '2026-12-14',
    description: 'University End Semester Theory & Supplementary examinations start across centers.',
    category: 'exam'
  },
  {
    id: 'note-6',
    title: 'New Term (Even) Commencement',
    dateText: '04th Jan, 2027',
    dateIso: '2027-01-04',
    description: 'Commencement of Even Semester (Term 2) classes and registration.',
    category: 'term'
  }
];

export const CALENDAR_EVENTS: CalendarEvent[] = [
  // August 2026
  {
    id: 'ev-ind-day',
    title: 'Independence Day',
    date: '2026-08-15',
    type: 'holiday',
    badgeText: 'National Holiday',
    description: '79th Independence Day of India — University Holiday.',
    weekNumber: 4,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-raksha-bandhan',
    title: 'Raksha Bandhan',
    date: '2026-08-28',
    type: 'holiday',
    badgeText: 'Festival Holiday',
    description: 'Raksha Bandhan celebration — University Holiday.',
    weekNumber: 6,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-weekly-1',
    title: 'Weekly Test 1',
    date: '2026-08-29',
    type: 'weekly_test',
    badgeText: 'Weekly Test 1',
    description: 'First continuous assessment test of the semester.',
    weekNumber: 6,
    highlightColor: 'sky'
  },

  // September 2026
  {
    id: 'ev-janmashtami',
    title: 'Janmashtami',
    date: '2026-09-04',
    type: 'holiday',
    badgeText: 'Festival Holiday',
    description: 'Shri Krishna Janmashtami — University Holiday.',
    weekNumber: 7,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-weekly-2',
    title: 'Weekly Test 2',
    date: '2026-09-05',
    type: 'weekly_test',
    badgeText: 'Weekly Test 2',
    description: 'Second continuous assessment test.',
    weekNumber: 7,
    highlightColor: 'sky'
  },
  {
    id: 'ev-weekly-3',
    title: 'Weekly Test 3',
    date: '2026-09-12',
    type: 'weekly_test',
    badgeText: 'Weekly Test 3',
    description: 'Third continuous assessment test.',
    weekNumber: 8,
    highlightColor: 'sky'
  },
  {
    id: 'ev-samvatsari',
    title: 'Samvatsari',
    date: '2026-09-15',
    type: 'holiday',
    badgeText: 'Festival Holiday',
    description: 'Samvatsari (Paryushan Parva) — University Holiday.',
    weekNumber: 9,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-weekly-4',
    title: 'Weekly Test 4',
    date: '2026-09-19',
    type: 'weekly_test',
    badgeText: 'Weekly Test 4',
    description: 'Fourth continuous assessment test.',
    weekNumber: 9,
    highlightColor: 'sky'
  },

  // Mid Sem Exams (25 Sep - 01 Oct)
  {
    id: 'ev-midsem-day1',
    title: 'Mid Sem Exam (Day 1)',
    date: '2026-09-25',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Mid Semester Examination slot.',
    weekNumber: 10,
    highlightColor: 'indigo'
  },
  {
    id: 'ev-midsem-day2',
    title: 'Mid Sem Exam (Day 2)',
    date: '2026-09-26',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Mid Semester Examination slot.',
    weekNumber: 10,
    highlightColor: 'indigo'
  },
  {
    id: 'ev-midsem-day3',
    title: 'Mid Sem Exam (Day 3)',
    date: '2026-09-28',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Mid Semester Examination slot.',
    weekNumber: 11,
    highlightColor: 'indigo'
  },
  {
    id: 'ev-midsem-day4',
    title: 'Mid Sem Exam (Day 4)',
    date: '2026-09-29',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Mid Semester Examination slot.',
    weekNumber: 11,
    highlightColor: 'indigo'
  },
  {
    id: 'ev-midsem-day5',
    title: 'Mid Sem Exam (Day 5)',
    date: '2026-09-30',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Mid Semester Examination slot.',
    weekNumber: 11,
    highlightColor: 'indigo'
  },
  {
    id: 'ev-midsem-day6',
    title: 'Mid Sem Exam (Day 6)',
    date: '2026-10-01',
    type: 'exam',
    badgeText: 'Mid Sem Exam',
    description: 'Final Mid Semester Examination slot.',
    weekNumber: 11,
    highlightColor: 'indigo'
  },

  // October 2026
  {
    id: 'ev-gandhi-jayanti',
    title: 'Mahatma Gandhi Jayanti',
    date: '2026-10-02',
    type: 'holiday',
    badgeText: 'National Holiday',
    description: 'Mahatma Gandhi Jayanti — University Holiday.',
    weekNumber: 11,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-weekly-5',
    title: 'Weekly Test 5',
    date: '2026-10-03',
    type: 'weekly_test',
    badgeText: 'Weekly Test 5',
    description: 'Fifth continuous assessment test.',
    weekNumber: 11,
    highlightColor: 'sky'
  },
  {
    id: 'ev-weekly-6',
    title: 'Weekly Test 6',
    date: '2026-10-10',
    type: 'weekly_test',
    badgeText: 'Weekly Test 6',
    description: 'Sixth continuous assessment test.',
    weekNumber: 12,
    highlightColor: 'sky'
  },
  {
    id: 'ev-sat-3rd-oct',
    title: '3rd Saturday Off',
    date: '2026-10-17',
    type: 'holiday',
    badgeText: '3rd Saturday',
    description: 'Scheduled University Saturday Holiday.',
    weekNumber: 13,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-dusshera',
    title: 'Dussehra (Vijayadashami)',
    date: '2026-10-20',
    type: 'holiday',
    badgeText: 'Festival Holiday',
    description: 'Vijayadashami / Dussehra celebration — University Holiday.',
    weekNumber: 14,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-patel-jayanti',
    title: 'Sardar Vallabhbhai Patel Jayanti',
    date: '2026-10-31',
    type: 'holiday',
    badgeText: 'National Unity Day',
    description: 'Rashtriya Ekta Diwas (Sardar Patel Birthday) — University Holiday.',
    weekNumber: 15,
    highlightColor: 'emerald'
  },

  // November 2026 - Diwali Vacation
  {
    id: 'ev-diwali-vacation',
    title: 'Diwali Vacation',
    date: '2026-11-01',
    endDate: '2026-11-15',
    type: 'vacation',
    badgeText: 'Diwali Vacation',
    description: 'Official Diwali Vacation (01 Nov to 15 Nov 2026, Weeks 16 & 17).',
    weekNumber: 16,
    highlightColor: 'amber'
  },

  // November 2026 - Term Work Submissions
  {
    id: 'ev-tw-sub-1',
    title: 'T/W Submission (Day 1)',
    date: '2026-11-19',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Term Work / File / Assignment Verification & Submission.',
    weekNumber: 18,
    highlightColor: 'amber'
  },
  {
    id: 'ev-tw-sub-2',
    title: 'T/W Submission (Day 2)',
    date: '2026-11-20',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Term Work / Lab Journal Verification & Submission.',
    weekNumber: 18,
    highlightColor: 'amber'
  },
  {
    id: 'ev-sat-3rd-nov',
    title: '3rd Saturday Off',
    date: '2026-11-21',
    type: 'holiday',
    badgeText: '3rd Saturday',
    description: 'Scheduled University Saturday Holiday.',
    weekNumber: 18,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-tw-sub-3',
    title: 'T/W Submission (Day 3)',
    date: '2026-11-23',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Term Work submission day.',
    weekNumber: 19,
    highlightColor: 'amber'
  },
  {
    id: 'ev-tw-sub-4',
    title: 'T/W Submission (Day 4)',
    date: '2026-11-24',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Term Work submission day.',
    weekNumber: 19,
    highlightColor: 'amber'
  },
  {
    id: 'ev-tw-sub-5',
    title: 'T/W Submission (Day 5)',
    date: '2026-11-25',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Term Work submission day.',
    weekNumber: 19,
    highlightColor: 'amber'
  },
  {
    id: 'ev-tw-sub-6',
    title: 'T/W Submission (Day 6)',
    date: '2026-11-26',
    type: 'submission',
    badgeText: 'T/W Submission',
    description: 'Final Term Work submission day.',
    weekNumber: 19,
    highlightColor: 'amber'
  },
  {
    id: 'ev-marks-lock-hod',
    title: 'Marks Locking by HOD',
    date: '2026-11-28',
    type: 'milestone',
    badgeText: 'HOD Deadline',
    description: 'Marks Locking date by HOD.',
    weekNumber: 19,
    highlightColor: 'purple'
  },
  {
    id: 'ev-marks-lock-principal',
    title: 'Marks Locking by Principal',
    date: '2026-11-30',
    type: 'milestone',
    badgeText: 'Principal Deadline',
    description: 'Marks Locking date by Principal.',
    weekNumber: 20,
    highlightColor: 'purple'
  },

  // December 2026
  {
    id: 'ev-marks-lock-dean',
    title: 'Marks Locking by Dean',
    date: '2026-12-01',
    type: 'milestone',
    badgeText: 'Dean Deadline',
    description: 'Marks Locking date by Dean.',
    weekNumber: 20,
    highlightColor: 'purple'
  },
  {
    id: 'ev-teaching-end',
    title: 'Teaching Term End',
    date: '2026-12-05',
    type: 'milestone',
    badgeText: 'Teaching End',
    description: 'Last formal instructional day / Teaching Term officially ends.',
    weekNumber: 20,
    highlightColor: 'rose'
  },

  // ESE Practical Exams (07 Dec to 12 Dec)
  ...[
    { date: '2026-12-07', label: 'Day 1' },
    { date: '2026-12-08', label: 'Day 2' },
    { date: '2026-12-09', label: 'Day 3' },
    { date: '2026-12-10', label: 'Day 4' },
    { date: '2026-12-11', label: 'Day 5' },
    { date: '2026-12-12', label: 'Day 6' },
  ].map((p, idx) => ({
    id: `ev-ese-prac-${idx + 1}`,
    title: `ESE Practical Exam (${p.label})`,
    date: p.date,
    type: 'exam' as CalendarEventType,
    badgeText: 'ESE Practical',
    description: 'End Semester Practical Examination.',
    weekNumber: 21,
    highlightColor: 'amber'
  })),

  // ESE Theory Exams (14 Dec to 02 Jan 2027)
  ...[
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18',
    '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-26',
    '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
    '2027-01-01', '2027-01-02'
  ].map((dateStr, idx) => ({
    id: `ev-ese-theory-${idx + 1}`,
    title: `ESE Theory / Supp. Exam`,
    date: dateStr,
    type: 'exam' as CalendarEventType,
    badgeText: 'ESE Theory',
    description: 'University End Semester Theory / Supplementary Examination.',
    weekNumber: dateStr.startsWith('2026-12-1') ? 22 : dateStr.startsWith('2026-12-2') ? 23 : 24,
    highlightColor: 'amber'
  })),

  {
    id: 'ev-sat-3rd-dec',
    title: '3rd Saturday Off',
    date: '2026-12-19',
    type: 'holiday',
    badgeText: '3rd Saturday',
    description: 'Scheduled University Saturday Holiday.',
    weekNumber: 22,
    highlightColor: 'emerald'
  },
  {
    id: 'ev-christmas',
    title: 'Christmas',
    date: '2026-12-25',
    type: 'holiday',
    badgeText: 'Festival Holiday',
    description: 'Christmas celebration — University Holiday.',
    weekNumber: 23,
    highlightColor: 'emerald'
  },

  // January 2027 - New Term
  {
    id: 'ev-new-term',
    title: 'New Term (Even) Commencement',
    date: '2027-01-04',
    type: 'milestone',
    badgeText: 'New Term Start',
    description: 'Commencement of Even Semester 2027 classes.',
    weekNumber: 25,
    highlightColor: 'indigo'
  }
];

export const ACADEMIC_WEEKS: AcademicWeek[] = [
  {
    weekNumber: 1,
    monthLabel: 'July',
    dates: [
      { day: 'Mon', dayNumber: 20, month: 7, year: 2026, dateIso: '2026-07-20', events: [] },
      { day: 'Tue', dayNumber: 21, month: 7, year: 2026, dateIso: '2026-07-21', events: [] },
      { day: 'Wed', dayNumber: 22, month: 7, year: 2026, dateIso: '2026-07-22', events: [] },
      { day: 'Thu', dayNumber: 23, month: 7, year: 2026, dateIso: '2026-07-23', events: [] },
      { day: 'Fri', dayNumber: 24, month: 7, year: 2026, dateIso: '2026-07-24', events: [] },
      { day: 'Sat', dayNumber: 25, month: 7, year: 2026, dateIso: '2026-07-25', events: [] },
    ]
  },
  {
    weekNumber: 2,
    monthLabel: 'July / Aug',
    dates: [
      { day: 'Mon', dayNumber: 27, month: 7, year: 2026, dateIso: '2026-07-27', events: [] },
      { day: 'Tue', dayNumber: 28, month: 7, year: 2026, dateIso: '2026-07-28', events: [] },
      { day: 'Wed', dayNumber: 29, month: 7, year: 2026, dateIso: '2026-07-29', events: [] },
      { day: 'Thu', dayNumber: 30, month: 7, year: 2026, dateIso: '2026-07-30', events: [] },
      { day: 'Fri', dayNumber: 31, month: 7, year: 2026, dateIso: '2026-07-31', events: [] },
      { day: 'Sat', dayNumber: 1, month: 8, year: 2026, dateIso: '2026-08-01', events: [] },
    ]
  },
  {
    weekNumber: 3,
    monthLabel: 'Aug',
    dates: [
      { day: 'Mon', dayNumber: 3, month: 8, year: 2026, dateIso: '2026-08-03', events: [] },
      { day: 'Tue', dayNumber: 4, month: 8, year: 2026, dateIso: '2026-08-04', events: [] },
      { day: 'Wed', dayNumber: 5, month: 8, year: 2026, dateIso: '2026-08-05', events: [] },
      { day: 'Thu', dayNumber: 6, month: 8, year: 2026, dateIso: '2026-08-06', events: [] },
      { day: 'Fri', dayNumber: 7, month: 8, year: 2026, dateIso: '2026-08-07', events: [] },
      { day: 'Sat', dayNumber: 8, month: 8, year: 2026, dateIso: '2026-08-08', events: [] },
    ]
  },
  {
    weekNumber: 4,
    monthLabel: 'Aug',
    dates: [
      { day: 'Mon', dayNumber: 10, month: 8, year: 2026, dateIso: '2026-08-10', events: [] },
      { day: 'Tue', dayNumber: 11, month: 8, year: 2026, dateIso: '2026-08-11', events: [] },
      { day: 'Wed', dayNumber: 12, month: 8, year: 2026, dateIso: '2026-08-12', events: [] },
      { day: 'Thu', dayNumber: 13, month: 8, year: 2026, dateIso: '2026-08-13', events: [] },
      { day: 'Fri', dayNumber: 14, month: 8, year: 2026, dateIso: '2026-08-14', events: [] },
      { day: 'Sat', dayNumber: 15, month: 8, year: 2026, dateIso: '2026-08-15', events: [CALENDAR_EVENTS[0]] },
    ]
  },
  {
    weekNumber: 5,
    monthLabel: 'Aug',
    dates: [
      { day: 'Mon', dayNumber: 17, month: 8, year: 2026, dateIso: '2026-08-17', events: [] },
      { day: 'Tue', dayNumber: 18, month: 8, year: 2026, dateIso: '2026-08-18', events: [] },
      { day: 'Wed', dayNumber: 19, month: 8, year: 2026, dateIso: '2026-08-19', events: [] },
      { day: 'Thu', dayNumber: 20, month: 8, year: 2026, dateIso: '2026-08-20', events: [] },
      { day: 'Fri', dayNumber: 21, month: 8, year: 2026, dateIso: '2026-08-21', events: [] },
      { day: 'Sat', dayNumber: 22, month: 8, year: 2026, dateIso: '2026-08-22', events: [] },
    ]
  },
  {
    weekNumber: 6,
    monthLabel: 'Aug',
    dates: [
      { day: 'Mon', dayNumber: 24, month: 8, year: 2026, dateIso: '2026-08-24', events: [] },
      { day: 'Tue', dayNumber: 25, month: 8, year: 2026, dateIso: '2026-08-25', events: [] },
      { day: 'Wed', dayNumber: 26, month: 8, year: 2026, dateIso: '2026-08-26', events: [] },
      { day: 'Thu', dayNumber: 27, month: 8, year: 2026, dateIso: '2026-08-27', events: [] },
      { day: 'Fri', dayNumber: 28, month: 8, year: 2026, dateIso: '2026-08-28', events: [CALENDAR_EVENTS[1]] },
      { day: 'Sat', dayNumber: 29, month: 8, year: 2026, dateIso: '2026-08-29', events: [CALENDAR_EVENTS[2]] },
    ]
  },
  {
    weekNumber: 7,
    monthLabel: 'Aug / Sept',
    dates: [
      { day: 'Mon', dayNumber: 31, month: 8, year: 2026, dateIso: '2026-08-31', events: [] },
      { day: 'Tue', dayNumber: 1, month: 9, year: 2026, dateIso: '2026-09-01', events: [] },
      { day: 'Wed', dayNumber: 2, month: 9, year: 2026, dateIso: '2026-09-02', events: [] },
      { day: 'Thu', dayNumber: 3, month: 9, year: 2026, dateIso: '2026-09-03', events: [] },
      { day: 'Fri', dayNumber: 4, month: 9, year: 2026, dateIso: '2026-09-04', events: [CALENDAR_EVENTS[3]] },
      { day: 'Sat', dayNumber: 5, month: 9, year: 2026, dateIso: '2026-09-05', events: [CALENDAR_EVENTS[4]] },
    ]
  },
  {
    weekNumber: 8,
    monthLabel: 'Sept',
    dates: [
      { day: 'Mon', dayNumber: 7, month: 9, year: 2026, dateIso: '2026-09-07', events: [] },
      { day: 'Tue', dayNumber: 8, month: 9, year: 2026, dateIso: '2026-09-08', events: [] },
      { day: 'Wed', dayNumber: 9, month: 9, year: 2026, dateIso: '2026-09-09', events: [] },
      { day: 'Thu', dayNumber: 10, month: 9, year: 2026, dateIso: '2026-09-10', events: [] },
      { day: 'Fri', dayNumber: 11, month: 9, year: 2026, dateIso: '2026-09-11', events: [] },
      { day: 'Sat', dayNumber: 12, month: 9, year: 2026, dateIso: '2026-09-12', events: [CALENDAR_EVENTS[5]] },
    ]
  },
  {
    weekNumber: 9,
    monthLabel: 'Sept',
    dates: [
      { day: 'Mon', dayNumber: 14, month: 9, year: 2026, dateIso: '2026-09-14', events: [] },
      { day: 'Tue', dayNumber: 15, month: 9, year: 2026, dateIso: '2026-09-15', events: [CALENDAR_EVENTS[6]] },
      { day: 'Wed', dayNumber: 16, month: 9, year: 2026, dateIso: '2026-09-16', events: [] },
      { day: 'Thu', dayNumber: 17, month: 9, year: 2026, dateIso: '2026-09-17', events: [] },
      { day: 'Fri', dayNumber: 18, month: 9, year: 2026, dateIso: '2026-09-18', events: [] },
      { day: 'Sat', dayNumber: 19, month: 9, year: 2026, dateIso: '2026-09-19', events: [CALENDAR_EVENTS[7]] },
    ]
  },
  {
    weekNumber: 10,
    monthLabel: 'Sept',
    dates: [
      { day: 'Mon', dayNumber: 21, month: 9, year: 2026, dateIso: '2026-09-21', events: [] },
      { day: 'Tue', dayNumber: 22, month: 9, year: 2026, dateIso: '2026-09-22', events: [] },
      { day: 'Wed', dayNumber: 23, month: 9, year: 2026, dateIso: '2026-09-23', events: [] },
      { day: 'Thu', dayNumber: 24, month: 9, year: 2026, dateIso: '2026-09-24', events: [] },
      { day: 'Fri', dayNumber: 25, month: 9, year: 2026, dateIso: '2026-09-25', events: [CALENDAR_EVENTS[8]] },
      { day: 'Sat', dayNumber: 26, month: 9, year: 2026, dateIso: '2026-09-26', events: [CALENDAR_EVENTS[9]] },
    ]
  },
  {
    weekNumber: 11,
    monthLabel: 'Sept / Oct',
    dates: [
      { day: 'Mon', dayNumber: 28, month: 9, year: 2026, dateIso: '2026-09-28', events: [CALENDAR_EVENTS[10]] },
      { day: 'Tue', dayNumber: 29, month: 9, year: 2026, dateIso: '2026-09-29', events: [CALENDAR_EVENTS[11]] },
      { day: 'Wed', dayNumber: 30, month: 9, year: 2026, dateIso: '2026-09-30', events: [CALENDAR_EVENTS[12]] },
      { day: 'Thu', dayNumber: 1, month: 10, year: 2026, dateIso: '2026-10-01', events: [CALENDAR_EVENTS[13]] },
      { day: 'Fri', dayNumber: 2, month: 10, year: 2026, dateIso: '2026-10-02', events: [CALENDAR_EVENTS[14]] },
      { day: 'Sat', dayNumber: 3, month: 10, year: 2026, dateIso: '2026-10-03', events: [CALENDAR_EVENTS[15]] },
    ]
  },
  {
    weekNumber: 12,
    monthLabel: 'Oct',
    dates: [
      { day: 'Mon', dayNumber: 5, month: 10, year: 2026, dateIso: '2026-10-05', events: [] },
      { day: 'Tue', dayNumber: 6, month: 10, year: 2026, dateIso: '2026-10-06', events: [] },
      { day: 'Wed', dayNumber: 7, month: 10, year: 2026, dateIso: '2026-10-07', events: [] },
      { day: 'Thu', dayNumber: 8, month: 10, year: 2026, dateIso: '2026-10-08', events: [] },
      { day: 'Fri', dayNumber: 9, month: 10, year: 2026, dateIso: '2026-10-09', events: [] },
      { day: 'Sat', dayNumber: 10, month: 10, year: 2026, dateIso: '2026-10-10', events: [CALENDAR_EVENTS[16]] },
    ]
  },
  {
    weekNumber: 13,
    monthLabel: 'Oct',
    dates: [
      { day: 'Mon', dayNumber: 12, month: 10, year: 2026, dateIso: '2026-10-12', events: [] },
      { day: 'Tue', dayNumber: 13, month: 10, year: 2026, dateIso: '2026-10-13', events: [] },
      { day: 'Wed', dayNumber: 14, month: 10, year: 2026, dateIso: '2026-10-14', events: [] },
      { day: 'Thu', dayNumber: 15, month: 10, year: 2026, dateIso: '2026-10-15', events: [] },
      { day: 'Fri', dayNumber: 16, month: 10, year: 2026, dateIso: '2026-10-16', events: [] },
      { day: 'Sat', dayNumber: 17, month: 10, year: 2026, dateIso: '2026-10-17', events: [CALENDAR_EVENTS[17]] },
    ]
  },
  {
    weekNumber: 14,
    monthLabel: 'Oct',
    dates: [
      { day: 'Mon', dayNumber: 19, month: 10, year: 2026, dateIso: '2026-10-19', events: [] },
      { day: 'Tue', dayNumber: 20, month: 10, year: 2026, dateIso: '2026-10-20', events: [CALENDAR_EVENTS[18]] },
      { day: 'Wed', dayNumber: 21, month: 10, year: 2026, dateIso: '2026-10-21', events: [] },
      { day: 'Thu', dayNumber: 22, month: 10, year: 2026, dateIso: '2026-10-22', events: [] },
      { day: 'Fri', dayNumber: 23, month: 10, year: 2026, dateIso: '2026-10-23', events: [] },
      { day: 'Sat', dayNumber: 24, month: 10, year: 2026, dateIso: '2026-10-24', events: [] },
    ]
  },
  {
    weekNumber: 15,
    monthLabel: 'Oct',
    dates: [
      { day: 'Mon', dayNumber: 26, month: 10, year: 2026, dateIso: '2026-10-26', events: [] },
      { day: 'Tue', dayNumber: 27, month: 10, year: 2026, dateIso: '2026-10-27', events: [] },
      { day: 'Wed', dayNumber: 28, month: 10, year: 2026, dateIso: '2026-10-28', events: [] },
      { day: 'Thu', dayNumber: 29, month: 10, year: 2026, dateIso: '2026-10-29', events: [] },
      { day: 'Fri', dayNumber: 30, month: 10, year: 2026, dateIso: '2026-10-31', events: [] },
      { day: 'Sat', dayNumber: 31, month: 10, year: 2026, dateIso: '2026-10-31', events: [CALENDAR_EVENTS[19]] },
    ]
  },
  {
    weekNumber: 16,
    monthLabel: 'Nov (Week 16 & 17)',
    dates: [],
    specialBanner: {
      text: '02 Nov to 14 Nov 2026: Official Diwali Vacation (Weeks 16 & 17)',
      type: 'vacation'
    }
  },
  {
    weekNumber: 18,
    monthLabel: 'Nov',
    dates: [
      { day: 'Mon', dayNumber: 16, month: 11, year: 2026, dateIso: '2026-11-16', events: [] },
      { day: 'Tue', dayNumber: 17, month: 11, year: 2026, dateIso: '2026-11-17', events: [] },
      { day: 'Wed', dayNumber: 18, month: 11, year: 2026, dateIso: '2026-11-18', events: [] },
      { day: 'Thu', dayNumber: 19, month: 11, year: 2026, dateIso: '2026-11-19', events: [CALENDAR_EVENTS[21]] },
      { day: 'Fri', dayNumber: 20, month: 11, year: 2026, dateIso: '2026-11-20', events: [CALENDAR_EVENTS[22]] },
      { day: 'Sat', dayNumber: 21, month: 11, year: 2026, dateIso: '2026-11-21', events: [CALENDAR_EVENTS[23]] },
    ]
  },
  {
    weekNumber: 19,
    monthLabel: 'Nov',
    dates: [
      { day: 'Mon', dayNumber: 23, month: 11, year: 2026, dateIso: '2026-11-23', events: [CALENDAR_EVENTS[24]] },
      { day: 'Tue', dayNumber: 24, month: 11, year: 2026, dateIso: '2026-11-24', events: [CALENDAR_EVENTS[25]] },
      { day: 'Wed', dayNumber: 25, month: 11, year: 2026, dateIso: '2026-11-25', events: [CALENDAR_EVENTS[26]] },
      { day: 'Thu', dayNumber: 26, month: 11, year: 2026, dateIso: '2026-11-26', events: [CALENDAR_EVENTS[27]] },
      { day: 'Fri', dayNumber: 27, month: 11, year: 2026, dateIso: '2026-11-27', events: [] },
      { day: 'Sat', dayNumber: 28, month: 11, year: 2026, dateIso: '2026-11-28', events: [CALENDAR_EVENTS[28]] },
    ]
  },
  {
    weekNumber: 20,
    monthLabel: 'Nov / Dec',
    dates: [
      { day: 'Mon', dayNumber: 30, month: 11, year: 2026, dateIso: '2026-11-30', events: [CALENDAR_EVENTS[29]] },
      { day: 'Tue', dayNumber: 1, month: 12, year: 2026, dateIso: '2026-12-01', events: [CALENDAR_EVENTS[30]] },
      { day: 'Wed', dayNumber: 2, month: 12, year: 2026, dateIso: '2026-12-02', events: [] },
      { day: 'Thu', dayNumber: 3, month: 12, year: 2026, dateIso: '2026-12-03', events: [] },
      { day: 'Fri', dayNumber: 4, month: 12, year: 2026, dateIso: '2026-12-04', events: [] },
      { day: 'Sat', dayNumber: 5, month: 12, year: 2026, dateIso: '2026-12-05', events: [CALENDAR_EVENTS[31]] },
    ]
  },
  {
    weekNumber: 21,
    monthLabel: 'Dec',
    dates: [
      { day: 'Mon', dayNumber: 7, month: 12, year: 2026, dateIso: '2026-12-07', events: [CALENDAR_EVENTS[32]] },
      { day: 'Tue', dayNumber: 8, month: 12, year: 2026, dateIso: '2026-12-08', events: [CALENDAR_EVENTS[33]] },
      { day: 'Wed', dayNumber: 9, month: 12, year: 2026, dateIso: '2026-12-09', events: [CALENDAR_EVENTS[34]] },
      { day: 'Thu', dayNumber: 10, month: 12, year: 2026, dateIso: '2026-12-10', events: [CALENDAR_EVENTS[35]] },
      { day: 'Fri', dayNumber: 11, month: 12, year: 2026, dateIso: '2026-12-11', events: [CALENDAR_EVENTS[36]] },
      { day: 'Sat', dayNumber: 12, month: 12, year: 2026, dateIso: '2026-12-12', events: [CALENDAR_EVENTS[37]] },
    ]
  },
  {
    weekNumber: 22,
    monthLabel: 'Dec',
    dates: [
      { day: 'Mon', dayNumber: 14, month: 12, year: 2026, dateIso: '2026-12-14', events: [CALENDAR_EVENTS[38]] },
      { day: 'Tue', dayNumber: 15, month: 12, year: 2026, dateIso: '2026-12-15', events: [CALENDAR_EVENTS[39]] },
      { day: 'Wed', dayNumber: 16, month: 12, year: 2026, dateIso: '2026-12-16', events: [CALENDAR_EVENTS[40]] },
      { day: 'Thu', dayNumber: 17, month: 12, year: 2026, dateIso: '2026-12-17', events: [CALENDAR_EVENTS[41]] },
      { day: 'Fri', dayNumber: 18, month: 12, year: 2026, dateIso: '2026-12-18', events: [CALENDAR_EVENTS[42]] },
      { day: 'Sat', dayNumber: 19, month: 12, year: 2026, dateIso: '2026-12-19', events: [CALENDAR_EVENTS[54]] },
    ]
  },
  {
    weekNumber: 23,
    monthLabel: 'Dec',
    dates: [
      { day: 'Mon', dayNumber: 21, month: 12, year: 2026, dateIso: '2026-12-21', events: [CALENDAR_EVENTS[43]] },
      { day: 'Tue', dayNumber: 22, month: 12, year: 2026, dateIso: '2026-12-22', events: [CALENDAR_EVENTS[44]] },
      { day: 'Wed', dayNumber: 23, month: 12, year: 2026, dateIso: '2026-12-23', events: [CALENDAR_EVENTS[45]] },
      { day: 'Thu', dayNumber: 24, month: 12, year: 2026, dateIso: '2026-12-24', events: [CALENDAR_EVENTS[46]] },
      { day: 'Fri', dayNumber: 25, month: 12, year: 2026, dateIso: '2026-12-25', events: [CALENDAR_EVENTS[55]] },
      { day: 'Sat', dayNumber: 26, month: 12, year: 2026, dateIso: '2026-12-26', events: [CALENDAR_EVENTS[47]] },
    ]
  },
  {
    weekNumber: 24,
    monthLabel: 'Dec / Jan',
    dates: [
      { day: 'Mon', dayNumber: 28, month: 12, year: 2026, dateIso: '2026-12-28', events: [CALENDAR_EVENTS[48]] },
      { day: 'Tue', dayNumber: 29, month: 12, year: 2026, dateIso: '2026-12-29', events: [CALENDAR_EVENTS[49]] },
      { day: 'Wed', dayNumber: 30, month: 12, year: 2026, dateIso: '2026-12-30', events: [CALENDAR_EVENTS[50]] },
      { day: 'Thu', dayNumber: 31, month: 12, year: 2026, dateIso: '2026-12-31', events: [CALENDAR_EVENTS[51]] },
      { day: 'Fri', dayNumber: 1, month: 1, year: 2027, dateIso: '2027-01-01', events: [CALENDAR_EVENTS[52]] },
      { day: 'Sat', dayNumber: 2, month: 1, year: 2027, dateIso: '2027-01-02', events: [CALENDAR_EVENTS[53]] },
    ]
  }
];

export function getEventsForDate(dateIso: string): CalendarEvent[] {
  return CALENDAR_EVENTS.filter(e => {
    if (e.date === dateIso) return true;
    if (e.endDate && dateIso >= e.date && dateIso <= e.endDate) return true;
    return false;
  });
}

export function getUpcomingMilestone(currentDate: Date = new Date()): { event: CalendarEvent; daysLeft: number } | null {
  const y = currentDate.getFullYear();
  const m = String(currentDate.getMonth() + 1).padStart(2, '0');
  const d = String(currentDate.getDate()).padStart(2, '0');
  const todayIso = `${y}-${m}-${d}`;

  // Find the first upcoming significant milestone or holiday or exam
  const upcoming = CALENDAR_EVENTS
    .filter(e => e.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (upcoming.length === 0) return null;

  const targetDate = new Date(`${upcoming[0].date}T00:00:00`);
  const diffTime = targetDate.getTime() - currentDate.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  return {
    event: upcoming[0],
    daysLeft
  };
}

export const MONTH_NAMES_MAP: Record<string, string[]> = {
  '07': ['july', 'jul'],
  '08': ['august', 'aug'],
  '09': ['september', 'sep', 'sept'],
  '10': ['october', 'oct'],
  '11': ['november', 'nov'],
  '12': ['december', 'dec'],
  '01': ['january', 'jan']
};

export function matchesCalendarQuery(
  item: {
    title: string;
    description?: string;
    badgeText?: string;
    type?: string;
    date?: string;
    dateText?: string;
    category?: string;
    weekNumber?: number;
  },
  rawQuery: string
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  // 1. Title match
  if (item.title && item.title.toLowerCase().includes(q)) return true;

  // 2. Description match
  if (item.description && item.description.toLowerCase().includes(q)) return true;

  // 3. Badge text match
  if (item.badgeText && item.badgeText.toLowerCase().includes(q)) return true;

  // 4. Date text (e.g. "28th Nov, 2026")
  if (item.dateText && item.dateText.toLowerCase().includes(q)) return true;

  // 5. Week number match (e.g. "week 6" or "w6")
  if (item.weekNumber) {
    const weekStr = `week ${item.weekNumber}`;
    const shortWeekStr = `w${item.weekNumber}`;
    if (weekStr.includes(q) || shortWeekStr.includes(q) || q === String(item.weekNumber)) {
      return true;
    }
  }

  // 6. Type & category match (with human friendly aliases)
  const typeStr = (item.type || item.category || '').toLowerCase();
  const humanType = typeStr.replace(/_/g, ' ');
  if (typeStr.includes(q) || humanType.includes(q)) return true;

  // 7. Keyword Aliases:
  // "holiday" matches vacation / holiday
  if ((q === 'holiday' || q === 'holidays') && (typeStr === 'vacation' || typeStr === 'holiday')) return true;
  // "vacation" / "break"
  if ((q === 'vacation' || q === 'vacations' || q === 'break') && (typeStr === 'vacation' || typeStr === 'holiday')) return true;
  // "test" / "quiz" / "assessment"
  if ((q === 'test' || q === 'tests' || q === 'quiz' || q === 'assessment') && (typeStr === 'weekly_test' || item.title.toLowerCase().includes('test'))) return true;
  // "weekly" / "weekly test"
  if (q.startsWith('week') && typeStr === 'weekly_test') return true;
  // "exam" / "exams" / "mid sem" / "ese"
  if ((q === 'exam' || q === 'exams' || q === 'mid sem' || q === 'midsem' || q === 'ese') && (typeStr === 'exam' || item.title.toLowerCase().includes('exam') || item.title.toLowerCase().includes('mid sem'))) return true;
  // "submission" / "submissions" / "term work" / "tw"
  if ((q === 'submission' || q === 'submissions' || q === 'term work' || q === 'tw' || q === 'file') && (typeStr === 'submission' || item.title.toLowerCase().includes('submission') || item.title.toLowerCase().includes('t/w'))) return true;
  // "dean" / "principal" / "hod" / "deadline"
  if ((q === 'dean' || q === 'principal' || q === 'hod' || q === 'deadline' || q === 'locking') && (item.title.toLowerCase().includes(q) || (item.badgeText && item.badgeText.toLowerCase().includes(q)))) return true;

  // 8. Date matching (e.g. "2026-10-02" matching "10", "oct", "october", "friday", "fri")
  if (item.date) {
    if (item.date.includes(q)) return true;
    const parts = item.date.split('-');
    if (parts.length === 3) {
      const monthPart = parts[1];
      const monthAliases = MONTH_NAMES_MAP[monthPart] || [];
      if (monthAliases.some(m => q.includes(m) || m.includes(q))) return true;

      // Day match (e.g. "15" or "02")
      const dayPart = parts[2];
      const numDay = String(parseInt(dayPart, 10));
      if (q === dayPart || q === numDay) return true;

      // Day of week match
      try {
        const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        const dayName = d.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
        if (dayName.includes(q) || dayShort.includes(q)) return true;
      } catch {}
    }
  }

  return false;
}

