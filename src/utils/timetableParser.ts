import { DayKey, TimetableItem, UploadedSchedule, UploadedExamItem } from '../types';
import { extractTeachersFromSchedule } from '../data/timetable';
import { recognizeTimetableImage, parseTimetableFromOcr, OcrProgress } from './ocrEngine';

export { extractTeachersFromSchedule };
export { preprocessImageForOcr as compressImageFile } from './ocrEngine';
export type { OcrProgress };

const STORAGE_KEY = 'pu_user_uploaded_schedule';

/**
 * Extracts plain text from digital PDFs using pdfjs-dist
 */
async function extractTextFromPdf(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfjsLib = await import('pdfjs-dist');
    // Using unpkg worker for reliability in browser environments
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs`;
    }
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = '';
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => (typeof item.str === 'string' ? item.str : ''))
        .join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  } catch (err) {
    console.warn('PDF text extraction error:', err);
    return '';
  }
}

/**
 * Parses an uploaded timetable photo or PDF directly on client device using
 * neural OCR (Tesseract.js). Extracts days, lectures, room numbers, and teachers.
 */
export async function parseUploadedTimetableFile(
  file: File,
  onProgress?: (progress: OcrProgress) => void
): Promise<UploadedSchedule> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  // Case 1: PDF Document
  if (isPdf) {
    onProgress?.({ percent: 15, message: 'Reading university PDF circular...' });
    const pdfText = await extractTextFromPdf(file);
    if (pdfText && pdfText.trim().length > 30) {
      onProgress?.({ percent: 75, message: 'Analyzing schedule slots & subjects...' });
      const schedule = parseTimetableFromOcr({ text: pdfText }, file.name);
      onProgress?.({ percent: 100, message: 'Timetable extracted successfully!' });
      return schedule;
    }
    // If PDF text is empty (scanned image inside PDF), continue to OCR
  }

  // Case 2: Image File (JPEG, PNG, Camera photo, screenshot)
  onProgress?.({ percent: 5, message: 'Preparing timetable image for OCR...' });
  const ocrResult = await recognizeTimetableImage(file, onProgress);

  onProgress?.({ percent: 92, message: 'Structuring weekly schedule & faculty...' });
  const schedule = parseTimetableFromOcr(ocrResult, file.name);

  onProgress?.({ percent: 100, message: 'Timetable synchronized successfully!' });
  return schedule;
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
