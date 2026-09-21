import { TimetableItem, SubjectDetail, DayKey } from '../types';

export const DAYS: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export const DAY_NAMES: string[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const TIMETABLE_DATA: Record<DayKey, TimetableItem[]> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", type: "Lecture", room: "N-207", teacher: "Rajesh Narendra Salvi", initials: "RNS" },
    { start: "10:25", end: "11:20", subject: "EEE", type: "Lecture", room: "N-207", teacher: "Zankana Joshi", initials: "ZJ" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "14:10", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "PE", type: "Lecture", room: "N-208", teacher: "Rahul Moud", initials: "RM" },
    { start: "15:25", end: "16:20", subject: "WD", type: "Lecture", room: "N-208", teacher: "Banoth Ravindar", initials: "BR" },
  ],
  tuesday: [
    { start: "00:45", end: "01:30", subject: "Test Notification Class", type: "Lecture", room: "TEST-101", teacher: "Test Notification Verification", initials: "TEST" },
    { start: "09:30", end: "11:20", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "WD Lab / EEE Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "WD Lab", room: "LAB-213", teacher: "Banoth Ravindar" },
        { id: "QC 1.2", sub: "EEE Lab", room: "A-226", teacher: "Zankana Joshi" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "WD", type: "Lecture", room: "N-207", teacher: "Banoth Ravindar", initials: "BR" },
    { start: "15:25", end: "16:20", subject: "PPS", type: "Lecture", room: "N-207", teacher: "DR. SYED IBAD ALI", initials: "SIA" },
  ],
  wednesday: [
    { start: "09:30", end: "16:20", subject: "HOLIDAY", type: "Holiday" }
  ],
  thursday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", type: "Lecture", room: "N-208", teacher: "Rajesh Narendra Salvi", initials: "RNS" },
    { start: "10:25", end: "11:20", subject: "EEE", type: "Lecture", room: "N-208", teacher: "Zankana Joshi", initials: "ZJ" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "MIS 1", type: "Lecture", room: "N-208", teacher: "Rajesh Narendra Salvi", initials: "RNS" },
    { start: "13:15", end: "14:10", subject: "PPS", type: "Lecture", room: "N-208", teacher: "DR. SYED IBAD ALI", initials: "SIA" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "16:20", subject: "LIBRARY/SELF STUDY", type: "Self" },
  ],
  friday: [
    { start: "09:30", end: "11:20", subject: "PCS", type: "Lecture", room: "N-207", teacher: "Mr Bhavesh Mishra", initials: "BM" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "PPS Lab / WD Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "PPS Lab", room: "LAB-207", teacher: "Dr. NILESH KUMAR JAIN" },
        { id: "QC 1.2", sub: "WD Lab", room: "LAB-208", teacher: "Banoth Ravindar" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "WD", type: "Lecture", room: "N-208", teacher: "Banoth Ravindar", initials: "BR" },
    { start: "15:25", end: "16:20", subject: "PPS", type: "Lecture", room: "N-208", teacher: "DR. SYED IBAD ALI", initials: "SIA" },
  ],
  saturday: [
    { 
      start: "09:30", end: "11:20", subject: "EEE Lab / PPS Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "EEE Lab", room: "A-208", teacher: "Zankana Joshi" },
        { id: "QC 1.2", sub: "PPS Lab", room: "LAB-206", teacher: "Dr. NILESH KUMAR JAIN" }
      ]
    },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "PE", type: "Lecture", room: "N-209", teacher: "Rahul Moud", initials: "RM" },
    { start: "13:15", end: "14:10", subject: "MIS 1", type: "Lecture", room: "N-209", teacher: "Rajesh Narendra Salvi", initials: "RNS" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "PE", type: "Lecture", room: "N-208", teacher: "Rahul Moud", initials: "RM" },
    { start: "15:25", end: "16:20", subject: "EEE", type: "Lecture", room: "N-208", teacher: "Zankana Joshi", initials: "ZJ" },
  ],
  sunday: []
};

export const SUBJECT_DETAILS: Record<string, SubjectDetail> = {
  "MIS 1": { name: "Mathematics for Intelligent system 1", email: "rajesh.salvi40809@paruluniversity.ac.in" },
  "PE": { name: "Prompt Engineering", email: "ulkumar.moud32628@paruluniversity.ac.in" },
  "WD": { name: "Web Designing", email: "vindar.banoth33153@paruluniversity.ac.in" },
  "WD Lab": { name: "Web Designing Laboratory", email: "vindar.banoth33153@paruluniversity.ac.in" },
  "EEE": { name: "Electrical and Electronics Engineering", email: "zankhana.joshi41983@paruluniversity.ac.in" },
  "EEE Lab": { name: "Electrical and Electronics Engineering Laboratory", email: "zankhana.joshi41983@paruluniversity.ac.in" },
  "PPS": { name: "Programming for Problem Solving", email: "syedibad.ali34331@paruluniversity.ac.in" },
  "PPS Lab": { name: "Programming for Problem Solving Laboratory", email: "nilesh.jain38400@paruluniversity.ac.in" },
  "PCS": { name: "Principles of Communication Skills", email: "bhavesh.mishra43360@paruluniversity.ac.in" },
  "PCS TUTO": { name: "Principles of Communication Skills", email: "bhavesh.mishra43360@paruluniversity.ac.in" },
  "Test Notification Class": { name: "Test Notification Countdown Verification", email: "test.notification@paruluniversity.ac.in" }
};

export const getCurrentTimeInMinutes = (): number => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

export const timeToMinutes = (timeStr: string): number => {
  const [hrs, mins] = timeStr.split(':').map(Number);
  return hrs * 60 + mins;
};

/**
 * Checks if a given date is the 1st or 3rd Saturday of the month.
 * Days 1-7: 1st Saturday (Holiday)
 * Days 8-14: 2nd Saturday (Working)
 * Days 15-21: 3rd Saturday (Holiday)
 * Days 22-28: 4th Saturday (Working)
 * Days 29-31: 5th Saturday (Working)
 */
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

/**
 * Returns the effective timetable schedule for a given day and date.
 * If the day is Saturday and falls on the 1st or 3rd Saturday of the month,
 * it dynamically yields an official Holiday schedule instead of regular classes.
 */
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

export interface ResolvedItem {
  subject: string;
  room?: string;
  teacher?: string;
  initials?: string;
  batchId?: string;
  hasBatches: boolean;
  batches?: import('../types').BatchInfo[];
}

/**
 * Resolves a timetable item for the currently selected batch.
 * For lab sessions with multiple batches (QC 1.1 and QC 1.2), this extracts
 * the specific subject, room, and teacher so realtime cards and schedule cards
 * reflect the chosen batch accurately.
 */
export function resolveItemForBatch(
  item: TimetableItem, 
  userBatch: import('../types').BatchPreference
): ResolvedItem {
  if (!item.batches || item.batches.length === 0) {
    return {
      subject: item.subject,
      room: item.room,
      teacher: item.teacher,
      initials: item.initials,
      hasBatches: false,
    };
  }

  if (userBatch === 'ALL') {
    return {
      subject: item.subject,
      room: item.batches.map(b => `${b.id}: ${b.room}`).join(' | '),
      teacher: item.batches.map(b => `${b.id}: ${b.teacher}`).join(' | '),
      hasBatches: true,
      batches: item.batches,
    };
  }

  const batchMatch = item.batches.find(b => b.id === userBatch);
  if (batchMatch) {
    return {
      subject: batchMatch.sub,
      room: batchMatch.room,
      teacher: batchMatch.teacher,
      batchId: batchMatch.id,
      hasBatches: true,
      batches: item.batches,
    };
  }

  return {
    subject: item.subject,
    room: item.room,
    teacher: item.teacher,
    initials: item.initials,
    hasBatches: true,
    batches: item.batches,
  };
}
