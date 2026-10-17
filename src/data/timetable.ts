import { TimetableItem, SubjectDetail, DayKey, BatchPreference, ScheduleMode, ExtractedTeacher, UploadedSchedule } from '../types';

export const DAYS: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export const DAY_NAMES: string[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Universal Sample Timetable for Parul University
 * Works universally across branches & degree programs.
 */
export const TIMETABLE_DATA: Record<DayKey, TimetableItem[]> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "Data Structures & Algorithms", type: "Lecture", room: "LT-101", teacher: "Prof. Rajesh Sharma", initials: "RS", code: "CS201" },
    { start: "10:25", end: "11:20", subject: "Computer Architecture", type: "Lecture", room: "LT-101", teacher: "Prof. Priya Patel", initials: "PP", code: "CS202" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "14:10", subject: "LIBRARY / SELF STUDY", type: "Self" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "Database Management Systems", type: "Lecture", room: "LT-102", teacher: "Prof. Amit Verma", initials: "AV", code: "CS203" },
    { start: "15:25", end: "16:20", subject: "Object-Oriented Programming", type: "Lecture", room: "LT-102", teacher: "Prof. Neha Joshi", initials: "NJ", code: "CS204" },
  ],
  tuesday: [
    { start: "09:30", end: "11:20", subject: "LIBRARY / STUDY HALL", type: "Self" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "DSA Lab / DBMS Lab", type: "Lab", 
      batches: [
        { id: "Batch 1", sub: "DSA Lab", room: "LAB-1", teacher: "Prof. Rajesh Sharma" },
        { id: "Batch 2", sub: "DBMS Lab", room: "LAB-2", teacher: "Prof. Amit Verma" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "Database Management Systems", type: "Lecture", room: "LT-101", teacher: "Prof. Amit Verma", initials: "AV", code: "CS203" },
    { start: "15:25", end: "16:20", subject: "Discrete Mathematics", type: "Lecture", room: "LT-101", teacher: "Prof. Suresh Kulkarni", initials: "SK", code: "MA201" },
  ],
  wednesday: [
    { start: "09:30", end: "16:20", subject: "COLLEGE SPORTS & SELF-STUDY", type: "Holiday" }
  ],
  thursday: [
    { start: "09:30", end: "10:25", subject: "Data Structures & Algorithms", type: "Lecture", room: "LT-102", teacher: "Prof. Rajesh Sharma", initials: "RS", code: "CS201" },
    { start: "10:25", end: "11:20", subject: "Computer Architecture", type: "Lecture", room: "LT-102", teacher: "Prof. Priya Patel", initials: "PP", code: "CS202" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "Discrete Mathematics", type: "Lecture", room: "LT-102", teacher: "Prof. Suresh Kulkarni", initials: "SK", code: "MA201" },
    { start: "13:15", end: "14:10", subject: "Object-Oriented Programming", type: "Lecture", room: "LT-102", teacher: "Prof. Neha Joshi", initials: "NJ", code: "CS204" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "16:20", subject: "LIBRARY / SELF STUDY", type: "Self" },
  ],
  friday: [
    { start: "09:30", end: "11:20", subject: "Communication Skills", type: "Lecture", room: "LT-101", teacher: "Prof. Manisha Mehta", initials: "MM", code: "HS201" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "OOP Lab / Web Tech Lab", type: "Lab", 
      batches: [
        { id: "Batch 1", sub: "OOP Lab", room: "LAB-3", teacher: "Prof. Neha Joshi" },
        { id: "Batch 2", sub: "Web Tech Lab", room: "LAB-4", teacher: "Prof. Karan Shah" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "Web Technologies", type: "Lecture", room: "LT-102", teacher: "Prof. Karan Shah", initials: "KS", code: "CS205" },
    { start: "15:25", end: "16:20", subject: "Object-Oriented Programming", type: "Lecture", room: "LT-102", teacher: "Prof. Neha Joshi", initials: "NJ", code: "CS204" },
  ],
  saturday: [
    { 
      start: "09:30", end: "11:20", subject: "Hardware Lab / Project Lab", type: "Lab", 
      batches: [
        { id: "Batch 1", sub: "Hardware Lab", room: "LAB-5", teacher: "Prof. Priya Patel" },
        { id: "Batch 2", sub: "Project Lab", room: "LAB-6", teacher: "Prof. Rajesh Sharma" }
      ]
    },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "Web Technologies", type: "Lecture", room: "LT-103", teacher: "Prof. Karan Shah", initials: "KS", code: "CS205" },
    { start: "13:15", end: "14:10", subject: "Discrete Mathematics", type: "Lecture", room: "LT-103", teacher: "Prof. Suresh Kulkarni", initials: "SK", code: "MA201" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "16:20", subject: "INNOVATION & SEMINAR", type: "Lecture", room: "Auditorium", teacher: "Faculty Mentor" },
  ],
  sunday: []
};

// Maintained for backward compatibility with existing views
export const CSE_AIDS_6_TIMETABLE_DATA: Record<DayKey, TimetableItem[]> = TIMETABLE_DATA;

export interface MidSemExamInfo {
  id: string;
  date: string;
  dateIso: string;
  day: string;
  time: string;
  start: string;
  end: string;
  subject: string;
  code: string;
  fullName: string;
  faculty: string;
  room: string;
}

export const MID_SEM_EXAMS_LIST: MidSemExamInfo[] = [
  {
    id: "exam-dsa",
    date: "24.09.2026",
    dateIso: "2026-09-24",
    day: "Thursday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "DATA STRUCTURES",
    code: "CS201",
    fullName: "Data Structures & Algorithms",
    faculty: "Prof. Rajesh Sharma",
    room: "Examination Block A"
  },
  {
    id: "exam-dbms",
    date: "26.09.2026",
    dateIso: "2026-09-26",
    day: "Saturday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "DATABASE SYSTEMS",
    code: "CS203",
    fullName: "Database Management Systems",
    faculty: "Prof. Amit Verma",
    room: "Examination Block A"
  },
  {
    id: "exam-coa",
    date: "28.09.2026",
    dateIso: "2026-09-28",
    day: "Monday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "COMPUTER ARCHITECTURE",
    code: "CS202",
    fullName: "Computer Organization & Architecture",
    faculty: "Prof. Priya Patel",
    room: "Examination Block A"
  },
  {
    id: "exam-oop",
    date: "29.09.2026",
    dateIso: "2026-09-29",
    day: "Tuesday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "OBJECT-ORIENTED PROG.",
    code: "CS204",
    fullName: "Object-Oriented Programming with Java/C++",
    faculty: "Prof. Neha Joshi",
    room: "Examination Block A"
  },
  {
    id: "exam-dm",
    date: "30.09.2026",
    dateIso: "2026-09-30",
    day: "Wednesday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "DISCRETE MATHEMATICS",
    code: "MA201",
    fullName: "Discrete Mathematics & Graph Theory",
    faculty: "Prof. Suresh Kulkarni",
    room: "Examination Block A"
  }
];

export const MID_SEM_EXAM_TIMETABLE: Record<string, TimetableItem[]> = {
  "2026-09-24": [
    { start: "09:30", end: "14:15", subject: "EXAM REVISION & SELF STUDY", type: "Self", room: "Library", teacher: "Self Preparation" },
    { start: "14:15", end: "14:45", subject: "EXAM REPORTING & SEATING", type: "Break", room: "Exam Block A", teacher: "Exam Cell" },
    { start: "14:45", end: "16:15", subject: "DATA STRUCTURES", type: "Exam", code: "CS201", room: "Exam Block A", teacher: "Prof. Rajesh Sharma", examDate: "24.09.2026" }
  ],
  "2026-09-26": [
    { start: "09:30", end: "14:15", subject: "EXAM REVISION & SELF STUDY", type: "Self", room: "Library", teacher: "Self Preparation" },
    { start: "14:15", end: "14:45", subject: "EXAM REPORTING & SEATING", type: "Break", room: "Exam Block A", teacher: "Exam Cell" },
    { start: "14:45", end: "16:15", subject: "DATABASE SYSTEMS", type: "Exam", code: "CS203", room: "Exam Block A", teacher: "Prof. Amit Verma", examDate: "26.09.2026" }
  ],
  "2026-09-28": [
    { start: "09:30", end: "14:15", subject: "EXAM REVISION & SELF STUDY", type: "Self", room: "Library", teacher: "Self Preparation" },
    { start: "14:15", end: "14:45", subject: "EXAM REPORTING & SEATING", type: "Break", room: "Exam Block A", teacher: "Exam Cell" },
    { start: "14:45", end: "16:15", subject: "COMPUTER ARCHITECTURE", type: "Exam", code: "CS202", room: "Exam Block A", teacher: "Prof. Priya Patel", examDate: "28.09.2026" }
  ],
  "2026-09-29": [
    { start: "09:30", end: "14:15", subject: "EXAM REVISION & SELF STUDY", type: "Self", room: "Library", teacher: "Self Preparation" },
    { start: "14:15", end: "14:45", subject: "EXAM REPORTING & SEATING", type: "Break", room: "Exam Block A", teacher: "Exam Cell" },
    { start: "14:45", end: "16:15", subject: "OBJECT-ORIENTED PROG.", type: "Exam", code: "CS204", room: "Exam Block A", teacher: "Prof. Neha Joshi", examDate: "29.09.2026" }
  ],
  "2026-09-30": [
    { start: "09:30", end: "14:15", subject: "EXAM REVISION & SELF STUDY", type: "Self", room: "Library", teacher: "Self Preparation" },
    { start: "14:15", end: "14:45", subject: "EXAM REPORTING & SEATING", type: "Break", room: "Exam Block A", teacher: "Exam Cell" },
    { start: "14:45", end: "16:15", subject: "DISCRETE MATHEMATICS", type: "Exam", code: "MA201", room: "Exam Block A", teacher: "Prof. Suresh Kulkarni", examDate: "30.09.2026" }
  ]
};

export const SUBJECT_DETAILS: Record<string, SubjectDetail> = {
  "Data Structures & Algorithms": { name: "Data Structures & Algorithms", code: "CS201", faculty: "Prof. Rajesh Sharma" },
  "DATA STRUCTURES": { name: "Data Structures & Algorithms", code: "CS201", faculty: "Prof. Rajesh Sharma" },
  "DSA Lab": { name: "Data Structures & Algorithms Laboratory", code: "CS201", faculty: "Prof. Rajesh Sharma" },
  "Computer Architecture": { name: "Computer Organization & Architecture", code: "CS202", faculty: "Prof. Priya Patel" },
  "COMPUTER ARCHITECTURE": { name: "Computer Organization & Architecture", code: "CS202", faculty: "Prof. Priya Patel" },
  "Database Management Systems": { name: "Database Management Systems", code: "CS203", faculty: "Prof. Amit Verma" },
  "DATABASE SYSTEMS": { name: "Database Management Systems", code: "CS203", faculty: "Prof. Amit Verma" },
  "DBMS Lab": { name: "Database Management Systems Laboratory", code: "CS203", faculty: "Prof. Amit Verma" },
  "Object-Oriented Programming": { name: "Object-Oriented Programming", code: "CS204", faculty: "Prof. Neha Joshi" },
  "OBJECT-ORIENTED PROG.": { name: "Object-Oriented Programming", code: "CS204", faculty: "Prof. Neha Joshi" },
  "OOP Lab": { name: "Object-Oriented Programming Laboratory", code: "CS204", faculty: "Prof. Neha Joshi" },
  "Web Technologies": { name: "Web Technologies", code: "CS205", faculty: "Prof. Karan Shah" },
  "Web Tech Lab": { name: "Web Technologies Laboratory", code: "CS205", faculty: "Prof. Karan Shah" },
  "Discrete Mathematics": { name: "Discrete Mathematics & Graph Theory", code: "MA201", faculty: "Prof. Suresh Kulkarni" },
  "DISCRETE MATHEMATICS": { name: "Discrete Mathematics & Graph Theory", code: "MA201", faculty: "Prof. Suresh Kulkarni" },
  "Communication Skills": { name: "Communication Skills & Technical Writing", code: "HS201", faculty: "Prof. Manisha Mehta" }
};

export const getCurrentTimeInMinutes = (): number => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

export const timeToMinutes = (timeStr: string): number => {
  const [hrs, mins] = timeStr.split(':').map(Number);
  return hrs * 60 + mins;
};

export function isMidSemPeriod(date: Date = new Date()): boolean {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const dateKey = y * 10000 + m * 100 + d;
  return dateKey <= 20261002;
}

export function getDateIsoKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isFirstOrThirdSaturday(date: Date): boolean {
  if (date.getDay() !== 6) return false;
  const weekNum = Math.ceil(date.getDate() / 7);
  return weekNum === 1 || weekNum === 3;
}

export interface SaturdayInfo {
  weekNum: number;
  isHoliday: boolean;
  label: string;
}

export function getSaturdayInfo(date: Date): SaturdayInfo {
  const weekNum = Math.ceil(date.getDate() / 7);
  const isHoliday = weekNum === 1 || weekNum === 3;
  const ordinal = weekNum === 1 ? '1st' : weekNum === 2 ? '2nd' : weekNum === 3 ? '3rd' : weekNum === 4 ? '4th' : '5th';
  return {
    weekNum,
    isHoliday,
    label: isHoliday ? `${ordinal} Saturday Holiday` : `${ordinal} Saturday (Working Day)`
  };
}

export function getScheduleForDate(
  dayKey: DayKey,
  date: Date = new Date(),
  forceRegularSaturday: boolean = false
): TimetableItem[] {
  if (dayKey === 'saturday' && !forceRegularSaturday) {
    if (isFirstOrThirdSaturday(date)) {
      const info = getSaturdayInfo(date);
      return [
        {
          start: "09:30",
          end: "16:20",
          subject: `${info.label.replace(' (Working Day)', '')}`,
          type: "Holiday"
        }
      ];
    }
  }
  return TIMETABLE_DATA[dayKey] || [];
}

export function getActiveSchedule(
  dayKey: DayKey,
  date: Date = new Date(),
  mode: ScheduleMode = 'regular',
  forceRegularSaturday: boolean = false,
  uploadedSchedule?: UploadedSchedule | null
): TimetableItem[] {
  // If user has uploaded a custom timetable/datesheet, prioritize it!
  if (uploadedSchedule) {
    if (uploadedSchedule.type === 'class' && uploadedSchedule.classes) {
      return uploadedSchedule.classes[dayKey] || [];
    }
    if (uploadedSchedule.type === 'exam' && uploadedSchedule.exams) {
      const isoKey = getDateIsoKey(date);
      const matchingExam = uploadedSchedule.exams.find(e => e.dateIso === isoKey || e.day.toLowerCase() === dayKey);
      if (matchingExam) {
        return [
          {
            start: "09:30",
            end: "14:15",
            subject: "EXAM REVISION & SELF STUDY",
            type: "Self",
            room: "Study Hall / Library",
            teacher: "Self Preparation",
            notes: `Revision for ${matchingExam.fullName || matchingExam.subject}`
          },
          {
            start: "14:15",
            end: "14:45",
            subject: "EXAM REPORTING & SEATING",
            type: "Break",
            room: matchingExam.room || "Main Exam Hall",
            teacher: "Exam Cell",
            notes: "Report to exam hall 30 mins prior with ID card & Hall Ticket"
          },
          {
            start: matchingExam.start,
            end: matchingExam.end,
            subject: matchingExam.subject,
            type: "Exam",
            code: matchingExam.code,
            room: matchingExam.room || "Main Exam Hall",
            teacher: matchingExam.faculty || "Exam Invigilator",
            examDate: matchingExam.date,
            notes: `${uploadedSchedule.title} · ${matchingExam.time || '02:45 PM to 04:15 PM'}`
          }
        ];
      }
      return [
        {
          start: "09:30",
          end: "16:20",
          subject: "STUDY LEAVE / NO EXAM",
          type: "Holiday",
          notes: "No exam paper scheduled for this date."
        }
      ];
    }
  }

  // 1. Exam Mode
  if (mode === 'exam') {
    const isoKey = getDateIsoKey(date);
    if (MID_SEM_EXAM_TIMETABLE[isoKey]) {
      return MID_SEM_EXAM_TIMETABLE[isoKey];
    }

    const matchingExam = MID_SEM_EXAMS_LIST.find(e => e.day.toLowerCase() === dayKey);
    if (matchingExam) {
      return [
        {
          start: "09:30",
          end: "14:15",
          subject: "EXAM REVISION & SELF STUDY",
          type: "Self",
          room: "Library / Study Hall",
          teacher: "Self Preparation",
          notes: `Revision for ${matchingExam.fullName}`
        },
        {
          start: "14:15",
          end: "14:45",
          subject: "EXAM REPORTING & SEATING",
          type: "Break",
          room: matchingExam.room,
          teacher: "Exam Cell"
        },
        {
          start: "14:45",
          end: "16:15",
          subject: matchingExam.subject,
          type: "Exam",
          code: matchingExam.code,
          room: matchingExam.room,
          teacher: matchingExam.faculty,
          examDate: matchingExam.date,
          notes: "University Examination · 1h 30m"
        }
      ];
    }

    return [
      {
        start: "09:30",
        end: "16:20",
        subject: "STUDY LEAVE / NO EXAM",
        type: "Holiday",
        notes: "No exam scheduled for this day."
      }
    ];
  }

  // 2. Regular timetable
  return getScheduleForDate(dayKey, date, forceRegularSaturday);
}

export interface ResolvedItem {
  subject: string;
  room?: string;
  teacher?: string;
  initials?: string;
  code?: string;
  notes?: string;
  examDate?: string;
  batchId?: string;
  hasBatches: boolean;
  batches?: import('../types').BatchInfo[];
}

/**
 * Resolves a timetable item for any batch selected by the user.
 */
export function resolveItemForBatch(
  item: TimetableItem, 
  userBatch: BatchPreference
): ResolvedItem {
  if (!item.batches || item.batches.length === 0) {
    return {
      subject: item.subject,
      room: item.room,
      teacher: item.teacher,
      initials: item.initials,
      code: item.code,
      notes: item.notes,
      examDate: item.examDate,
      hasBatches: false,
    };
  }

  if (userBatch === 'ALL') {
    return {
      subject: item.subject,
      room: item.batches.map(b => `${b.id}: ${b.room}`).join(' | '),
      teacher: item.batches.map(b => `${b.id}: ${b.teacher}`).join(' | '),
      code: item.code,
      notes: item.notes,
      hasBatches: true,
      batches: item.batches,
    };
  }

  const batchMatch = item.batches.find(b => 
    b.id.toLowerCase() === userBatch.toLowerCase() ||
    b.id.toLowerCase().includes(userBatch.toLowerCase()) ||
    userBatch.toLowerCase().includes(b.id.toLowerCase())
  );

  if (batchMatch) {
    return {
      subject: batchMatch.sub,
      room: batchMatch.room,
      teacher: batchMatch.teacher,
      batchId: batchMatch.id,
      code: item.code,
      notes: item.notes,
      hasBatches: true,
      batches: item.batches,
    };
  }

  return {
    subject: item.subject,
    room: item.room,
    teacher: item.teacher,
    initials: item.initials,
    code: item.code,
    notes: item.notes,
    hasBatches: true,
    batches: item.batches,
  };
}

/**
 * Extracts and synchronizes all teachers and faculty from the timetable file (photo or PDF)
 */
export function extractTeachersFromSchedule(schedule: UploadedSchedule | null): ExtractedTeacher[] {
  const map = new Map<string, { subjects: Set<string>; rooms: Set<string>; count: number }>();

  const addTeacher = (teacher?: string, subject?: string, room?: string) => {
    if (!teacher || !teacher.trim()) return;
    const clean = teacher.trim();
    const lower = clean.toLowerCase();
    if (lower === 'self study' || lower === 'self preparation' || lower === 'exam cell' || lower === 'study leave' || lower === 'break') {
      return;
    }

    // Split multiple teachers separated by / or , or &
    const names = clean.split(/[/,&]+/).map(s => s.trim()).filter(Boolean);
    names.forEach(name => {
      if (name.length < 2) return;
      if (!map.has(name)) {
        map.set(name, { subjects: new Set(), rooms: new Set(), count: 0 });
      }
      const entry = map.get(name)!;
      entry.count += 1;
      if (subject) entry.subjects.add(subject);
      if (room) entry.rooms.add(room);
    });
  };

  if (schedule) {
    if (schedule.type === 'class' && schedule.classes) {
      Object.values(schedule.classes).forEach(items => {
        items?.forEach(item => {
          if (item.teacher) addTeacher(item.teacher, item.subject, item.room);
          item.batches?.forEach(b => {
            if (b.teacher) addTeacher(b.teacher, b.sub, b.room);
          });
        });
      });
    } else if (schedule.type === 'exam' && schedule.exams) {
      schedule.exams.forEach(exam => {
        if (exam.faculty) addTeacher(exam.faculty, exam.fullName || exam.subject, exam.room);
      });
    }
  } else {
    // Default fallback from base timetable
    Object.values(TIMETABLE_DATA).forEach(items => {
      items?.forEach(item => {
        if (item.teacher) addTeacher(item.teacher, item.subject, item.room);
        item.batches?.forEach(b => {
          if (b.teacher) addTeacher(b.teacher, b.sub, b.room);
        });
      });
    });
  }

  return Array.from(map.entries()).map(([name, data]) => ({
    name,
    subjects: Array.from(data.subjects),
    rooms: Array.from(data.rooms),
    itemCount: data.count
  })).sort((a, b) => b.itemCount - a.itemCount);
}
