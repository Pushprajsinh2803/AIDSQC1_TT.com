import { BatchPreference, DayKey, DivisionId, ProgramId, ScheduleMode, TimetableItem } from '../types';
import {
  TIMETABLE_DATA,
  AERO_1_TIMETABLE_DATA,
  getActiveSchedule,
  getScheduleForDate,
} from './timetable';

export type CourseIconName = 'cpu' | 'plane' | 'code' | 'book' | 'wrench';
export type CourseAccentTheme = 'indigo' | 'sky' | 'emerald' | 'amber' | 'violet';

export interface SimulatorSlotPreset {
  dayIdx: number;
  timeMinutes: number;
  label: string;
  buttonLabel: string;
}

export interface CourseConfig {
  id: DivisionId;
  programId: ProgramId;
  name: string;
  shortBadge: string;
  divisionLabel: string;
  fullDescription: string;
  roomsLabel: string;
  offDayIndex?: number; // 0 = Sun, 3 = Wed, 4 = Thu, etc.
  offDayLabel: string;
  path: string;
  pageTitle: string;
  batches: BatchPreference[];
  batchStorageKey: string;
  scheduleMode: ScheduleMode;
  timetableData: Record<DayKey, TimetableItem[]>;
  accentTheme: CourseAccentTheme;
  iconName: CourseIconName;
  showKeyContacts: boolean;
  searchPlaceholder: string;
  quickSearchTags: string[];
  simulatorSlots: SimulatorSlotPreset[];
}

export interface ProgramConfig {
  id: ProgramId;
  name: string;
  fullName: string;
  faculty: string;
  levelLabel: string;
  courses: CourseConfig[];
}

/**
 * Central Program & Course Registry.
 * To add a new Program or Course, simply append a new entry here and define its timetable data.
 */
export const PROGRAMS_REGISTRY: ProgramConfig[] = [
  {
    id: 'btech',
    name: 'B.Tech',
    fullName: 'Bachelor of Technology (Faculty of Engineering & Technology)',
    faculty: 'Parul University · PIET',
    levelLabel: '1st Year · Sem 1',
    courses: [
      {
        id: 'qc1',
        programId: 'btech',
        name: 'AIDS QC',
        shortBadge: 'AIDS QC',
        divisionLabel: 'Section QC 1',
        fullDescription: 'CSE (AI & Data Science) · Section QC 1 (Batches QC 1.1 & QC 1.2)',
        roomsLabel: 'Rooms N-207 / N-208',
        offDayIndex: 3, // Wednesday
        offDayLabel: 'Wed Off',
        path: '/',
        pageTitle: 'PU Timetable - Parul University 1B_CSE-AIDS QC 1',
        batches: ['ALL', 'QC 1.1', 'QC 1.2'],
        batchStorageKey: 'pu-timetable-batch',
        scheduleMode: 'regular_qc1',
        timetableData: TIMETABLE_DATA,
        accentTheme: 'indigo',
        iconName: 'cpu',
        showKeyContacts: true,
        searchPlaceholder: 'Search subject, faculty, Robin CR, Komal CR, Vaibhav Sir...',
        quickSearchTags: [
          'Robin (CR)',
          'Komal (CR)',
          'Vaibhav Joshi (MFT)',
          '🎉 Holidays',
          '🌴 Diwali Vacation',
          '⚡ Weekly Tests',
          '📋 Submissions',
          '🎯 Dean Deadlines',
          'WD Lab',
          'MIS 1',
          'EEE',
          'PPS',
          'PE',
          'N-207',
          'LAB-213',
          'Zankana Joshi',
          'QC 1.1',
          'QC 1.2',
        ],
        simulatorSlots: [
          {
            dayIdx: 2,
            timeMinutes: 12 * 60 + 35,
            label: 'Tuesday 12:35 PM (WD / EEE Lab)',
            buttonLabel: 'Tue (WD/EEE Lab)',
          },
          {
            dayIdx: 5,
            timeMinutes: 12 * 60 + 35,
            label: 'Friday 12:35 PM (PPS / WD Lab)',
            buttonLabel: 'Fri (PPS/WD Lab)',
          },
          {
            dayIdx: 6,
            timeMinutes: 10 * 60,
            label: 'Saturday 10:00 AM (EEE / PPS Lab)',
            buttonLabel: 'Sat (EEE/PPS Lab)',
          },
        ],
      },
      {
        id: 'aero_1',
        programId: 'btech',
        name: 'Aeronautical',
        shortBadge: 'AERO 1',
        divisionLabel: '1B AERO 1',
        fullDescription: 'Aeronautical & Aerospace Engg · 1B AERO 1 (AERO 1:1 & 1:2)',
        roomsLabel: 'Room N-411',
        offDayIndex: 4, // Thursday
        offDayLabel: 'Thu Off',
        path: '/aero1',
        pageTitle: 'PU Timetable - Parul University 1B AERO 1',
        batches: ['ALL', 'AERO 1:1', 'AERO 1:2'],
        batchStorageKey: 'pu-timetable-batch-aero1',
        scheduleMode: 'aero_1',
        timetableData: AERO_1_TIMETABLE_DATA,
        accentTheme: 'sky',
        iconName: 'plane',
        showKeyContacts: false,
        searchPlaceholder: 'Search subject, faculty, room, or calendar...',
        quickSearchTags: [
          '🎉 Holidays',
          '🌴 Diwali Vacation',
          '⚡ Weekly Tests',
          '📋 Submissions',
          '🎯 Dean Deadlines',
          'LA & C',
          'PHY',
          'EME',
          'IAE',
          'EGD',
          'PCS TUTO',
          'N-411',
          'D-221',
          'D-222',
          'D-429',
          'D-327',
          'AERO 1:1',
          'AERO 1:2',
        ],
        simulatorSlots: [
          {
            dayIdx: 1,
            timeMinutes: 9 * 60 + 45,
            label: 'Monday 9:45 AM (EGD / EME Lab)',
            buttonLabel: 'Mon AM (EGD/EME Lab)',
          },
          {
            dayIdx: 1,
            timeMinutes: 14 * 60 + 45,
            label: 'Monday 2:45 PM (IAE / PHY Lab)',
            buttonLabel: 'Mon PM (IAE/PHY Lab)',
          },
          {
            dayIdx: 2,
            timeMinutes: 14 * 60 + 45,
            label: 'Tuesday 2:45 PM (EGD / IAE Lab)',
            buttonLabel: 'Tue (EGD/IAE Lab)',
          },
          {
            dayIdx: 3,
            timeMinutes: 9 * 60 + 45,
            label: 'Wednesday 9:45 AM (EME / EGD Lab)',
            buttonLabel: 'Wed (EME/EGD Lab)',
          },
          {
            dayIdx: 5,
            timeMinutes: 14 * 60 + 45,
            label: 'Friday 2:45 PM (PHY / EGD Lab)',
            buttonLabel: 'Fri (PHY/EGD Lab)',
          },
        ],
      },
    ],
  },
];

export const ALL_COURSES: CourseConfig[] = PROGRAMS_REGISTRY.flatMap((p) => p.courses);

export const DEFAULT_PROGRAM: ProgramConfig = PROGRAMS_REGISTRY[0];
export const DEFAULT_COURSE: CourseConfig = ALL_COURSES[0];

export function getProgramById(programId?: ProgramId | null): ProgramConfig {
  return PROGRAMS_REGISTRY.find((p) => p.id === programId) || DEFAULT_PROGRAM;
}

export function getCourseById(courseId?: DivisionId | null): CourseConfig {
  return ALL_COURSES.find((c) => c.id === courseId) || DEFAULT_COURSE;
}

export function getCourseByPath(pathname: string): CourseConfig | null {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return ALL_COURSES.find((c) => c.path.toLowerCase() === normalized) || null;
}

export function getCourseByScheduleMode(mode?: ScheduleMode): CourseConfig {
  return ALL_COURSES.find((c) => c.scheduleMode === mode) || DEFAULT_COURSE;
}

/**
 * Resolves the active daily schedule for any registered course or special mode (exam / cse_aids_6).
 */
export function resolveCourseSchedule(
  dayKey: DayKey,
  date: Date = new Date(),
  mode: ScheduleMode = 'regular_qc1',
  forceRegularSaturday: boolean = false
): TimetableItem[] {
  if (mode === 'exam' || mode === 'cse_aids_6' || mode === 'regular_qc1') {
    return getActiveSchedule(dayKey, date, mode, forceRegularSaturday);
  }

  const course = ALL_COURSES.find((c) => c.scheduleMode === mode);
  if (course) {
    return getScheduleForDate(dayKey, date, forceRegularSaturday, course.timetableData);
  }

  return getActiveSchedule(dayKey, date, mode, forceRegularSaturday);
}
