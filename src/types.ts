export type ClassType = 'Lecture' | 'Lab' | 'Tutorial' | 'Break' | 'Self' | 'Holiday' | 'Exam';

export type GenderMode = 'male' | 'female';

export type BatchPreference = 'ALL' | 'QC 1.1' | 'QC 1.2';
export type ClassStatus = 'completed' | 'current' | 'upcoming';

export type ExamEligibility = 'eligible' | 'non-eligible';
export type ScheduleMode = 'exam' | 'cse_aids_6' | 'regular_qc1';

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
