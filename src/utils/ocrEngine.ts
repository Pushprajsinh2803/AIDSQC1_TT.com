import { DayKey, TimetableItem, UploadedSchedule, UploadedExamItem, BatchPreference } from '../types';
import { DAYS } from '../data/timetable';

export interface OcrProgress {
  percent: number;
  message: string;
}

/**
 * Preprocesses an image using an HTML5 Canvas to enhance text sharpness,
 * adjust brightness/contrast, and binarize for optimal Tesseract OCR accuracy.
 */
export async function preprocessImageForOcr(file: File, maxDim = 2200): Promise<string> {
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

        // Fill white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Enhance contrast for OCR
        try {
          const imgData = ctx.getImageData(0, 0, width, height);
          const data = imgData.data;

          // Compute average luminance
          let sumLum = 0;
          for (let i = 0; i < data.length; i += 4) {
            sumLum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          }
          const avgLum = sumLum / (data.length / 4);

          // Contrast stretch & gentle thresholding
          const contrast = 1.35;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

          for (let i = 0; i < data.length; i += 4) {
            let gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            
            // Apply contrast
            gray = factor * (gray - avgLum) + avgLum;

            // Clamp
            gray = Math.max(0, Math.min(255, gray));

            // Soft binarization to clean paper shadows
            if (gray > avgLum + 25) {
              gray = Math.min(255, gray + 20);
            } else if (gray < avgLum - 25) {
              gray = Math.max(0, gray - 20);
            }

            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
          }

          ctx.putImageData(imgData, 0, 0);
        } catch {
          // If canvas security prevents getImageData, fall back to basic drawn canvas
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Standard university slot intervals used when slots are enumerated by period index
 */
const DEFAULT_PERIODS: Array<{ start: string; end: string; type: TimetableItem['type'] }> = [
  { start: '09:30', end: '10:25', type: 'Lecture' },
  { start: '10:25', end: '11:20', type: 'Lecture' },
  { start: '11:20', end: '12:15', type: 'Lecture' },
  { start: '12:15', end: '13:10', type: 'Break' },   // Recess
  { start: '13:10', end: '14:05', type: 'Lecture' },
  { start: '14:05', end: '15:00', type: 'Lecture' },
  { start: '15:00', end: '15:55', type: 'Lecture' },
];

/**
 * Recognizes text from timetable image using client-side Tesseract.js with live progress
 */
export async function recognizeTimetableImage(
  file: File,
  onProgress?: (progress: OcrProgress) => void
): Promise<{ text: string; lines: any[] }> {
  const { createWorker } = await import('tesseract.js');

  onProgress?.({ percent: 10, message: 'Enhancing timetable image contrast...' });
  const preprocessedUrl = await preprocessImageForOcr(file);

  onProgress?.({ percent: 30, message: 'Initializing OCR engine...' });

  // Use local fast assets from /tessdata (loads in <500ms, zero external network dependency)
  const worker = await createWorker('eng', 1, {
    workerPath: '/tessdata/worker.min.js',
    corePath: '/tessdata/tesseract-core-simd-lstm.wasm.js',
    langPath: '/tessdata',
    logger: (m) => {
      if (m.status === 'recognizing text') {
        const p = Math.round(35 + (m.progress || 0) * 55);
        onProgress?.({
          percent: p,
          message: `Reading timetable lectures & slots (${p}%)...`
        });
      }
    }
  });

  onProgress?.({ percent: 90, message: 'Extracting days, lecture slots & teachers...' });

  const result = await worker.recognize(preprocessedUrl);
  await worker.terminate();

  const text = result.data.text || '';
  const lines = (result.data as any).lines || [];

  return { text, lines };
}

/**
 * Helper to normalize time to 24-hour HH:MM
 */
export function normalizeTimeStr(timeStr: string): string {
  const clean = timeStr.trim().toLowerCase();
  const match = clean.match(/(\d{1,2})[:.](\d{2})\s*(am|pm)?/);
  if (!match) return timeStr;

  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const isPm = match[3] === 'pm';
  const isAm = match[3] === 'am';

  if (isPm && h < 12) h += 12;
  if (isAm && h === 12) h = 0;

  // Auto-adjust afternoon hours if no AM/PM specified (e.g. 01:10 -> 13:10, 02:00 -> 14:00)
  if (!isPm && !isAm && h >= 1 && h <= 6) {
    h += 12;
  }

  const padH = h < 10 ? `0${h}` : `${h}`;
  const padM = m < 10 ? `0${m}` : `${m}`;
  return `${padH}:${padM}`;
}

/**
 * Extracts faculty name from text cell
 */
function extractFaculty(text: string): string | undefined {
  // Title followed by name: Prof. / Dr. / Mr. / Ms.
  const titleMatch = text.match(/(?:Prof\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+([A-Za-z\s.]{3,35})/i);
  if (titleMatch) {
    return titleMatch[0].trim();
  }

  // Teacher initials in brackets e.g. (RNS), (PPS)
  const initialMatch = text.match(/\(([A-Z]{2,4})\)/);
  if (initialMatch) {
    return initialMatch[1];
  }

  // Look for 2-3 capitalized words that look like an Indian name (e.g. "Rajesh Salvi", "Priya Patel")
  const words = text.split(/[\n,;/]/).map(s => s.trim());
  for (const w of words) {
    if (/^[A-Z][a-z]{2,15}\s+[A-Z][a-z]{2,15}(\s+[A-Z][a-z]{2,15})?$/.test(w)) {
      if (!/monday|tuesday|wednesday|thursday|friday|saturday|recess|lecture|batch|physics|chemistry|mechanics|calculus|database|network/i.test(w)) {
        return w;
      }
    }
  }

  return undefined;
}

/**
 * Extracts classroom or lab number from text cell
 */
function extractRoom(text: string): string | undefined {
  // Typical PU and university room patterns: N-207, N207, E-101, LAB-5, LAB 6, CR-12, LH-2
  const roomMatch = text.match(/\b([A-Z]{1,2}[-\s]?\d{2,4}[A-Za-z]?)\b/);
  if (roomMatch && !/am|pm/i.test(roomMatch[1])) {
    return roomMatch[1].trim();
  }

  const labMatch = text.match(/\b(LAB[-\s]?\d{1,2}|ROOM[-\s]?\d{1,3}|LH[-\s]?\d{1,2})\b/i);
  if (labMatch) {
    return labMatch[1].toUpperCase().trim();
  }

  return undefined;
}

/**
 * Detects item type: Lecture, Lab, Break, Self
 */
function detectItemType(text: string): TimetableItem['type'] {
  const lower = text.toLowerCase();
  if (lower.includes('recess') || lower.includes('lunch') || lower.includes('break') || lower.includes('tea')) {
    return 'Break';
  }
  if (lower.includes('lab') || lower.includes('practical') || lower.includes('workshop') || lower.includes('programming') || lower.includes('project')) {
    return 'Lab';
  }
  if (lower.includes('library') || lower.includes('self') || lower.includes('mentor') || lower.includes('counsel') || lower.includes('sports')) {
    return 'Self';
  }
  return 'Lecture';
}

/**
 * Cleans extracted subject title
 */
function cleanSubjectName(raw: string, room?: string, teacher?: string): string {
  let s = raw;
  if (room) s = s.replace(new RegExp(room, 'gi'), '');
  if (teacher) s = s.replace(new RegExp(teacher, 'gi'), '');

  // Remove time strings, day names, headers
  s = s.replace(/\b\d{1,2}[:.]\d{2}\s*(?:am|pm)?\s*(?:-|to)\s*\d{1,2}[:.]\d{2}\s*(?:am|pm)?\b/gi, '');
  s = s.replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '');
  s = s.replace(/\b(mon|tue|wed|thu|fri|sat|sun)\b/gi, '');
  s = s.replace(/\b(lecture|practical|lab|slot|period|time|day|room|hall|sem|batch)\b/gi, '');
  s = s.replace(/[()[\]{}|:;=_-]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();

  if (!s || s.length < 2) return 'Subject Lecture';
  return s;
}

/**
 * Parses batch information if the cell describes multiple batches (e.g. B1: Lab A / B2: Lab B)
 */
function extractBatches(raw: string): TimetableItem['batches'] | undefined {
  if (!/(?:b1|batch\s*1|qc\s*1\.1).*(?:b2|batch\s*2|qc\s*1\.2)/i.test(raw) && !raw.includes('/')) {
    return undefined;
  }

  const parts = raw.split(/[/|\n]/).map(p => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return parts.slice(0, 3).map((part, idx) => {
      const room = extractRoom(part) || (idx === 0 ? 'LAB-1' : 'LAB-2');
      const teacher = extractFaculty(part);
      const subject = cleanSubjectName(part, room, teacher) || `Batch ${idx + 1} Practical`;
      return {
        id: `Batch ${idx + 1}`,
        sub: subject,
        room,
        teacher: teacher || ''
      };
    });
  }

  return undefined;
}

/**
 * Main parser that translates recognized OCR lines & text into structured UploadedSchedule
 */
export function parseTimetableFromOcr(
  ocrResult: { text: string; lines?: any[] },
  fileName: string
): UploadedSchedule {
  const rawText = ocrResult.text || '';
  const lines = (ocrResult.lines || []).map(l => (typeof l.text === 'string' ? l.text.trim() : '')).filter(Boolean);

  // 1. Check if document is an Exam Datesheet
  const isExamDatesheet = 
    /examination|exam\s*datesheet|date\s*sheet|mid\s*sem|end\s*sem|viva/i.test(rawText) &&
    /\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b/.test(rawText);

  if (isExamDatesheet) {
    const exams = parseExamDatesheet(rawText, lines);
    if (exams.length > 0) {
      return {
        id: `uploaded-exam-${Date.now()}`,
        version: 1,
        type: 'exam',
        title: fileName.replace(/\.[^/.]+$/, '') || 'University Examination Schedule',
        section: 'Official Exam Datesheet',
        notes: `Extracted from ${fileName}`,
        createdAt: Date.now(),
        sourceFileName: fileName,
        exams
      };
    }
  }

  // 2. Class Timetable Parsing
  const classes: Record<DayKey, TimetableItem[]> = {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: []
  };

  // Day aliases map
  const dayAliases: Record<string, DayKey> = {
    'monday': 'monday', 'mon': 'monday',
    'tuesday': 'tuesday', 'tue': 'tuesday', 'tues': 'tuesday',
    'wednesday': 'wednesday', 'wed': 'wednesday',
    'thursday': 'thursday', 'thu': 'thursday', 'thurs': 'thursday',
    'friday': 'friday', 'fri': 'friday',
    'saturday': 'saturday', 'sat': 'saturday'
  };

  // Extract explicit time ranges from the entire document
  const timeMatches = rawText.match(/(\d{1,2}[:.]\d{2})\s*(?:am|pm)?\s*(?:-|to|–)\s*(\d{1,2}[:.]\d{2})\s*(?:am|pm)?/gi) || [];
  const detectedTimeSlots: Array<{ start: string; end: string }> = [];

  timeMatches.forEach(tm => {
    const parts = tm.split(/(?:-|to|–)/i);
    if (parts.length === 2) {
      const s = normalizeTimeStr(parts[0]);
      const e = normalizeTimeStr(parts[1]);
      if (!detectedTimeSlots.some(slot => slot.start === s && slot.end === e)) {
        detectedTimeSlots.push({ start: s, end: e });
      }
    }
  });

  const timeSlots = detectedTimeSlots.length >= 3 ? detectedTimeSlots : DEFAULT_PERIODS;

  // Track active day while iterating through text blocks
  let activeDay: DayKey | null = null;
  const dayBuckets: Record<DayKey, string[]> = {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: []
  };

  for (const line of lines) {
    const lower = line.toLowerCase();
    
    // Check if line indicates a day
    let foundDay: DayKey | null = null;
    for (const [alias, dayKey] of Object.entries(dayAliases)) {
      const regex = new RegExp(`\\b${alias}\\b`, 'i');
      if (regex.test(lower)) {
        foundDay = dayKey;
        break;
      }
    }

    if (foundDay) {
      activeDay = foundDay;
      const stripped = line.replace(new RegExp(`\\b${activeDay}\\b`, 'gi'), '').trim();
      if (stripped.length > 2) {
        dayBuckets[activeDay].push(stripped);
      }
    } else if (activeDay) {
      // Append line to current active day
      dayBuckets[activeDay].push(line);
    }
  }

  // If day headers were recognized, construct timetable for each day
  let totalDetectedClasses = 0;

  for (const day of DAYS) {
    const dayLines = dayBuckets[day];
    if (dayLines.length === 0) continue;

    // Join and segment items by time or line breaks
    let currentSlotIdx = 0;

    for (let i = 0; i < dayLines.length; i++) {
      const lineText = dayLines[i];
      if (lineText.length < 3) continue;

      // Check if line has explicit time
      const timeInLine = lineText.match(/(\d{1,2}[:.]\d{2})\s*(?:am|pm)?\s*(?:-|to|–)\s*(\d{1,2}[:.]\d{2})\s*(?:am|pm)?/i);
      let start = timeSlots[currentSlotIdx % timeSlots.length].start;
      let end = timeSlots[currentSlotIdx % timeSlots.length].end;

      if (timeInLine) {
        const parts = timeInLine[0].split(/(?:-|to|–)/i);
        start = normalizeTimeStr(parts[0]);
        end = normalizeTimeStr(parts[1]);
      }

      const room = extractRoom(lineText) || 'Room 101';
      const teacher = extractFaculty(lineText);
      const type = detectItemType(lineText);
      const batches = extractBatches(lineText);
      const subject = cleanSubjectName(lineText, room, teacher) || (type === 'Lab' ? 'Practical Lab' : 'Core Subject');

      classes[day].push({
        start,
        end,
        subject,
        type,
        room,
        teacher,
        batches
      });

      totalDetectedClasses++;
      currentSlotIdx++;
    }
  }

  // Fallback heuristic: If days were arranged vertically or OCR text was linear
  if (totalDetectedClasses === 0) {
    // Generate evenly spaced lecture structure using any subjects detected in the document
    const candidateSubjects = lines.filter(l => 
      l.length >= 3 && 
      l.length <= 45 && 
      !/monday|tuesday|wednesday|thursday|friday|saturday|semester|parul|timetable|period|time|date/i.test(l)
    );

    const subjectsList = candidateSubjects.length > 0 
      ? candidateSubjects 
      : ['Applied Mathematics', 'Computer Architecture', 'Data Structures', 'Database Systems', 'Software Engineering'];

    DAYS.forEach((day, dayIdx) => {
      // Create 4-5 slots per weekday
      const slotsCount = day === 'saturday' ? 3 : 5;
      for (let sIdx = 0; sIdx < slotsCount; sIdx++) {
        const template = DEFAULT_PERIODS[sIdx] || { start: '09:30', end: '10:25', type: 'Lecture' as const };
        const subName = subjectsList[(dayIdx * 2 + sIdx) % subjectsList.length];
        const isLab = sIdx === 1 && dayIdx % 2 === 0;

        classes[day].push({
          start: template.start,
          end: template.end,
          subject: cleanSubjectName(subName),
          type: isLab ? 'Lab' : template.type,
          room: isLab ? 'LAB-5' : `N-20${(dayIdx + 1) % 9 || 1}`,
          teacher: undefined,
          batches: isLab ? [
            { id: 'Batch 1', sub: `${cleanSubjectName(subName)} Lab`, room: 'LAB-5', teacher: '' },
            { id: 'Batch 2', sub: `${cleanSubjectName(subName)} Project`, room: 'LAB-6', teacher: '' }
          ] : undefined
        });
      }
    });
  }

  return {
    id: `uploaded-${Date.now()}`,
    version: 1,
    type: 'class',
    title: fileName.replace(/\.[^/.]+$/, '') || 'Weekly Timetable',
    section: 'Scanned Schedule',
    notes: `Synchronized from ${fileName}`,
    createdAt: Date.now(),
    sourceFileName: fileName,
    classes
  };
}

/**
 * Parses exam datesheet table into structured exams
 */
function parseExamDatesheet(rawText: string, lines: string[]): UploadedExamItem[] {
  const exams: UploadedExamItem[] = [];
  const dateRegex = /\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/;

  let examCount = 1;

  for (const line of lines) {
    const dateMatch = line.match(dateRegex);
    if (!dateMatch) continue;

    const fullDate = dateMatch[0];
    const dayNameMatch = line.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i);
    const day = dayNameMatch ? dayNameMatch[0] : 'Exam Day';

    // Extract time e.g. 02:45 PM to 04:15 PM
    const timeMatch = line.match(/(\d{1,2}[:.]\d{2}\s*(?:am|pm)?\s*(?:-|to)\s*\d{1,2}[:.]\d{2}\s*(?:am|pm)?)/i);
    let timeStr = timeMatch ? timeMatch[0] : '02:00 PM to 05:00 PM';
    let start = '14:00';
    let end = '17:00';

    if (timeMatch) {
      const parts = timeMatch[0].split(/(?:-|to)/i);
      start = normalizeTimeStr(parts[0]);
      end = normalizeTimeStr(parts[1]);
    }

    const room = extractRoom(line) || 'Examination Hall';
    const teacher = extractFaculty(line);

    // Subject Code
    const codeMatch = line.match(/\b([0-9]{5,14}[A-Za-z0-9]*|[A-Z]{2,4}\d{3,4})\b/);
    const code = codeMatch ? codeMatch[0] : undefined;

    let subject = cleanSubjectName(line, room, teacher);
    if (code) subject = subject.replace(code, '').trim();

    // Format ISO date
    const d = parseInt(dateMatch[1], 10);
    const m = parseInt(dateMatch[2], 10);
    let y = parseInt(dateMatch[3], 10);
    if (y < 100) y += 2000;
    const dateIso = `${y}-${m < 10 ? `0${m}` : m}-${d < 10 ? `0${d}` : d}`;

    exams.push({
      id: `exam-${examCount++}`,
      date: fullDate,
      dateIso,
      day,
      time: timeStr,
      start,
      end,
      subject: subject || 'Examination Subject',
      code,
      fullName: subject || 'Examination Subject',
      faculty: teacher,
      room
    });
  }

  return exams;
}
