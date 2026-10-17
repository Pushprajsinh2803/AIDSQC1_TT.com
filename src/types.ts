export type ClassType = 'Lecture' | 'Lab' | 'Tutorial' | 'Break' | 'Self' | 'Holiday' | 'Exam';

export type GenderMode = 'male' | 'female';

export type BatchPreference = 'ALL' | 'Batch 1' | 'Batch 2' | string;
export type ClassStatus = 'completed' | 'current' | 'upcoming';

export type ExamEligibility = 'eligible' | 'non-eligible';
export type ScheduleMode = 'exam' | 'regular' | 'cse_aids_6' | 'regular_qc1' | string;

export interface ExtractedTeacher {
  name: string;
  subjects: string[];
  rooms: string[];
  itemCount: number;
}

export interface BatchInfo {
  id: string;
  sub: string;
  room: string;
  teacher: string;
}

export interface TimetableItem {
  start: string;
  end: string;
  subject: string;
  type: ClassType;
  room?: string;
  teacher?: string;
  initials?: string;
  code?: string;
  notes?: string;
  examDate?: string;
  batches?: BatchInfo[];
}

export interface SubjectDetail {
  name: string;
  code?: string;
  faculty?: string;
  email?: string;
}

export type DayKey = 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

export interface ClassNotificationData {
  id: string;
  item: TimetableItem;
  thresholdMinutes: 10 | 5;
  subjectName: string;
  room?: string;
  teacher?: string;
  startTime: string;
  minutesRemaining: number;
  secondsRemaining: number;
}

export interface UploadedExamItem {
  id: string;
  date: string;
  dateIso: string;
  day: string;
  time: string;
  start: string;
  end: string;
  subject: string;
  code?: string;
  fullName?: string;
  faculty?: string;
  room?: string;
}

export interface UploadedSchedule {
  id: string;
  version: 1;
  type: 'class' | 'exam';
  title: string;
  section: string;
  notes?: string;
  classes?: Record<DayKey, TimetableItem[]>;
  exams?: UploadedExamItem[];
  createdAt: number;
  sourceFileName?: string;
}

export interface UploadedCalendarEvent {
  id: string;
  title: string;
  type: 'term' | 'exam' | 'holiday' | 'event' | 'submission';
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface UploadedCalendar {
  id: string;
  title: string;
  academicYear: string;
  events: UploadedCalendarEvent[];
  createdAt: number;
  sourceFileName?: string;
}
