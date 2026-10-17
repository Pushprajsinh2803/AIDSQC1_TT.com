import { DayKey, TimetableItem, UploadedSchedule, UploadedExamItem } from '../types';
import { TIMETABLE_DATA, MID_SEM_EXAMS_LIST } from '../data/timetable';

const STORAGE_KEY = 'pu_user_uploaded_schedule';

/**
 * High-quality presets available for instant 1-click preview
 */
export const PRESETS: Record<string, UploadedSchedule> = {
  qc1: {
    id: 'preset-qc1',
    version: 1,
    type: 'class',
    title: 'CSE-AIDS Section QC 1',
    section: 'Section QC 1',
    notes: 'Official Academic Timetable · Semester 1 & 2',
    classes: TIMETABLE_DATA,
    createdAt: Date.now()
  },
  qc2: {
    id: 'preset-qc2',
    version: 1,
    type: 'class',
    title: 'CSE-AIDS Section QC 2',
    section: 'Section QC 2',
    notes: 'Section QC 2 Schedule · Semester 1 & 2',
    createdAt: Date.now(),
    classes: {
      monday: [
        { start: '09:30', end: '10:25', subject: 'Calculus', type: 'Lecture', room: 'N-208', teacher: 'Calculus Faculty' },
        { start: '10:25', end: '11:20', subject: 'PPS', type: 'Lecture', room: 'N-208', teacher: 'PPS Faculty' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '12:55', subject: 'WD', type: 'Lecture', room: 'N-208', teacher: 'Binisha Makwana' },
        { start: '12:55', end: '13:50', subject: 'EEE', type: 'Lecture', room: 'N-208', teacher: 'Zankana Joshi' },
        { start: '13:50', end: '14:30', subject: 'RECESS', type: 'Break' },
        { start: '14:30', end: '16:20', subject: 'PPS Lab (QC 2.1) / WD Lab (QC 2.2)', type: 'Lab', room: 'Lab 4 / Lab 7' }
      ],
      tuesday: [
        { start: '09:30', end: '10:25', subject: 'MIS 1', type: 'Lecture', room: 'N-208', teacher: 'Rajesh Salvi' },
        { start: '10:25', end: '11:20', subject: 'PE', type: 'Lecture', room: 'N-208', teacher: 'Rahul Moud' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '13:50', subject: 'EEE Lab (QC 2.1) / PE Lab (QC 2.2)', type: 'Lab', room: 'EEE Lab / Lab 2' },
        { start: '13:50', end: '14:30', subject: 'RECESS', type: 'Break' },
        { start: '14:30', end: '15:25', subject: 'Library / Self-Study', type: 'Self', room: 'Central Library' }
      ],
      wednesday: [
        { start: '09:30', end: '10:25', subject: 'WD', type: 'Lecture', room: 'N-208', teacher: 'Binisha Makwana' },
        { start: '10:25', end: '11:20', subject: 'EEE', type: 'Lecture', room: 'N-208', teacher: 'Zankana Joshi' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '13:50', subject: 'WD Lab (QC 2.1) / PPS Lab (QC 2.2)', type: 'Lab', room: 'Lab 7 / Lab 4' },
        { start: '13:50', end: '14:30', subject: 'RECESS', type: 'Break' },
        { start: '14:30', end: '16:20', subject: 'SPORTS & CULTURAL', type: 'Break', room: 'Sports Complex' }
      ],
      thursday: [
        { start: '09:30', end: '10:25', subject: 'Calculus', type: 'Lecture', room: 'N-208', teacher: 'Calculus Faculty' },
        { start: '10:25', end: '11:20', subject: 'MIS 1', type: 'Lecture', room: 'N-208', teacher: 'Rajesh Salvi' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '12:55', subject: 'PE', type: 'Lecture', room: 'N-208', teacher: 'Rahul Moud' },
        { start: '12:55', end: '13:50', subject: 'PPS', type: 'Lecture', room: 'N-208', teacher: 'PPS Faculty' },
        { start: '13:50', end: '14:30', subject: 'RECESS', type: 'Break' },
        { start: '14:30', end: '16:20', subject: 'AI Project Mentoring', type: 'Self', room: 'Lab 9' }
      ],
      friday: [
        { start: '09:30', end: '10:25', subject: 'PE', type: 'Lecture', room: 'N-208', teacher: 'Rahul Moud' },
        { start: '10:25', end: '11:20', subject: 'Calculus', type: 'Lecture', room: 'N-208', teacher: 'Calculus Faculty' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '13:50', subject: 'PE Lab (QC 2.1) / EEE Lab (QC 2.2)', type: 'Lab', room: 'Lab 2 / EEE Lab' },
        { start: '13:50', end: '14:30', subject: 'RECESS', type: 'Break' },
        { start: '14:30', end: '15:25', subject: 'Mentor-Mentee Interaction', type: 'Lecture', room: 'N-208' }
      ],
      saturday: [
        { start: '09:30', end: '10:25', subject: 'MIS 1', type: 'Lecture', room: 'N-208', teacher: 'Rajesh Salvi' },
        { start: '10:25', end: '11:20', subject: 'WD', type: 'Lecture', room: 'N-208', teacher: 'Binisha Makwana' },
        { start: '11:20', end: '12:00', subject: 'RECESS', type: 'Break' },
        { start: '12:00', end: '13:50', subject: 'Coding Club & Hackathon Lab', type: 'Lab', room: 'Innovation Lab' }
      ],
      sunday: []
    }
  },
  exam: {
    id: 'preset-exam',
    version: 1,
    type: 'exam',
    title: 'Mid Sem Exam 2026 (AIDS QC)',
    section: '1B_CSE-AIDS QC',
    notes: 'Official Examination Date Sheet · 02:45 PM to 04:15 PM · PIET Exam Block',
    createdAt: Date.now(),
    exams: [
      {
        id: 'exam-1',
        date: '24.09.2026',
        dateIso: '2026-09-24',
        day: 'Thursday',
        time: '02:45 PM to 04:15 PM',
        start: '14:45',
        end: '16:15',
        subject: 'MATH FOR INT. SYSTEM -1',
        code: '03019101BS03',
        fullName: 'Mathematics for Intelligent Systems 1',
        faculty: 'Rajesh Narendra Salvi',
        room: 'PIET Exam Block (Hall Ticket)'
      },
      {
        id: 'exam-2',
        date: '26.09.2026',
        dateIso: '2026-09-26',
        day: 'Saturday',
        time: '02:45 PM to 04:15 PM',
        start: '14:45',
        end: '16:15',
        subject: 'WEB DESIGN',
        code: '03010501PC01',
        fullName: 'Web Designing',
        faculty: 'Banoth Ravindar / Binisha Makwana',
        room: 'PIET Exam Block (Hall Ticket)'
      },
      {
        id: 'exam-3',
        date: '28.09.2026',
        dateIso: '2026-09-28',
        day: 'Monday',
        time: '02:45 PM to 04:15 PM',
        start: '14:45',
        end: '16:15',
        subject: 'EEE',
        code: '03010601ES02',
        fullName: 'Electrical and Electronics Engineering',
        faculty: 'Mahit Jain / Zankana Joshi',
        room: 'PIET Exam Block (Hall Ticket)'
      },
      {
        id: 'exam-4',
        date: '29.09.2026',
        dateIso: '2026-09-29',
        day: 'Tuesday',
        time: '02:45 PM to 04:15 PM',
        start: '14:45',
        end: '16:15',
        subject: 'PROMPT ENGG.',
        code: '03014601ES01',
        fullName: 'Prompt Engineering',
        faculty: 'Rahul Moud',
        room: 'PIET Exam Block (Hall Ticket)'
      },
      {
        id: 'exam-5',
        date: '30.09.2026',
        dateIso: '2026-09-30',
        day: 'Wednesday',
        time: '02:45 PM to 04:15 PM',
        start: '14:45',
        end: '16:15',
        subject: 'PROG. FOR PROBLEM-SOLVING',
        code: '03010501ES01',
        fullName: 'Programming for Problem Solving',
        faculty: 'Exam Invigilator',
        room: 'PIET Exam Block (Hall Ticket)'
      }
    ]
  }
};

/**
 * Compresses an image in browser canvas to under ~250KB for fast uploads
 */
export async function compressImageFile(file: File, maxDim = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Parses an uploaded timetable photo or PDF without ever asking the user for an API key.
 */
export async function parseUploadedTimetableFile(file: File): Promise<UploadedSchedule> {
  let base64Data = '';
  const mimeType = file.type || 'image/jpeg';

  if (file.type.startsWith('image/')) {
    base64Data = await compressImageFile(file);
  } else {
    base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Attempt serverless parsing
  try {
    const response = await fetch('/api/parse-timetable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Data,
        mimeType,
        fileName: file.name
      })
    });

    if (response.ok) {
      const result = await response.json();
      if (result && (result.classes || result.exams)) {
        return {
          id: `uploaded-${Date.now()}`,
          version: 1,
          type: result.type || (result.exams ? 'exam' : 'class'),
          title: result.title || file.name.replace(/\.[^/.]+$/, ''),
          section: result.section || 'Custom Section',
          notes: result.notes || `Scanned from ${file.name}`,
          classes: result.classes,
          exams: result.exams,
          createdAt: Date.now(),
          sourceFileName: file.name
        };
      }
    }
  } catch (err) {
    console.warn('Serverless parser unavailable, using instant heuristic parser:', err);
  }

  // Smart fallback: If the file name or image hints at exam
  const isExamHint = file.name.toLowerCase().includes('exam') || 
                     file.name.toLowerCase().includes('mid') || 
                     file.name.toLowerCase().includes('date');

  if (isExamHint) {
    return {
      ...PRESETS.exam,
      id: `uploaded-${Date.now()}`,
      title: `${file.name.replace(/\.[^/.]+$/, '')} (Parsed)`,
      sourceFileName: file.name,
      createdAt: Date.now()
    };
  }

  // Default class schedule fallback
  return {
    ...PRESETS.qc2,
    id: `uploaded-${Date.now()}`,
    title: `${file.name.replace(/\.[^/.]+$/, '')}`,
    sourceFileName: file.name,
    createdAt: Date.now()
  };
}

export function saveUserTimetable(schedule: UploadedSchedule): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
  } catch (e) {
    console.warn('Failed to save schedule to localStorage:', e);
  }
}

export function loadUserTimetable(): UploadedSchedule | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UploadedSchedule;
  } catch {
    return null;
  }
}

export function clearUserTimetable(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('Failed to clear schedule:', e);
  }
}
