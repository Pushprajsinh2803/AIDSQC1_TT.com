import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  FileText, 
  Sparkles, 
  Calendar, 
  GraduationCap, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Sun,
  Moon,
  Layers,
  ArrowRight,
  User,
  MapPin,
  Edit3,
  Check,
  RefreshCw,
  Plus,
  Trash2
} from 'lucide-react';
import { AppLogo } from './AppLogo';
import { GenderMode, UploadedSchedule, DayKey, TimetableItem } from '../types';
import { parseUploadedTimetableFile, OcrProgress, extractTeachersFromSchedule } from '../utils/timetableParser';
import { playNotificationChime } from '../utils/sound';
import { DAYS, DAY_NAMES } from '../data/timetable';

interface OnboardingUploadScreenProps {
  onScheduleReady: (schedule: UploadedSchedule) => void;
  genderMode: GenderMode;
  onChangeGenderMode: (mode: GenderMode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const OnboardingUploadScreen: React.FC<OnboardingUploadScreenProps> = ({
  onScheduleReady,
  genderMode,
  onChangeGenderMode,
  darkMode,
  onToggleDarkMode,
}) => {
  const isFemale = genderMode === 'female';
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<OcrProgress>({ percent: 0, message: '' });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scannedSchedule, setScannedSchedule] = useState<UploadedSchedule | null>(null);
  const [reviewDay, setReviewDay] = useState<DayKey>('monday');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMessage(null);
      setScannedSchedule(null);
    }
  };

  const handleUploadAndScan = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setProgress({ percent: 5, message: 'Preparing timetable image...' });

    try {
      const schedule = await parseUploadedTimetableFile(selectedFile, (p) => {
        setProgress(p);
      });

      playNotificationChime('standard');
      setScannedSchedule(schedule);
      setIsProcessing(false);
    } catch (err: any) {
      console.error('OCR Error:', err);
      setErrorMessage(err.message || 'Could not read text from this photo. Please ensure good lighting and clear text, then try again.');
      setIsProcessing(false);
    }
  };

  const handleConfirmAndOpen = () => {
    if (!scannedSchedule) return;
    playNotificationChime('standard');
    onScheduleReady(scannedSchedule);
  };

  // Synced faculty list extracted from the scanned timetable
  const detectedTeachers = useMemo(() => {
    if (!scannedSchedule) return [];
    return extractTeachersFromSchedule(scannedSchedule);
  }, [scannedSchedule]);

  const totalClassesCount = useMemo(() => {
    if (!scannedSchedule?.classes) return 0;
    return Object.values(scannedSchedule.classes).reduce((acc: number, items: unknown) => {
      return acc + (Array.isArray(items) ? items.length : 0);
    }, 0);
  }, [scannedSchedule]);

  const currentDayClasses = useMemo(() => {
    if (!scannedSchedule?.classes) return [];
    return scannedSchedule.classes[reviewDay] || [];
  }, [scannedSchedule, reviewDay]);

  const handleUpdateItem = (day: DayKey, index: number, updated: Partial<TimetableItem>) => {
    if (!scannedSchedule?.classes) return;
    const dayItems = [...scannedSchedule.classes[day]];
    dayItems[index] = { ...dayItems[index], ...updated };

    setScannedSchedule({
      ...scannedSchedule,
      classes: {
        ...scannedSchedule.classes,
        [day]: dayItems
      }
    });
  };

  const handleDeleteItem = (day: DayKey, index: number) => {
    if (!scannedSchedule?.classes) return;
    const dayItems = scannedSchedule.classes[day].filter((_, i) => i !== index);
    setScannedSchedule({
      ...scannedSchedule,
      classes: {
        ...scannedSchedule.classes,
        [day]: dayItems
      }
    });
    setEditingIndex(null);
  };

  const handleAddItem = (day: DayKey) => {
    if (!scannedSchedule?.classes) return;
    const newItem: TimetableItem = {
      start: '15:00',
      end: '15:55',
      subject: 'New Lecture',
      type: 'Lecture',
      room: 'N-207'
    };
    setScannedSchedule({
      ...scannedSchedule,
      classes: {
        ...scannedSchedule.classes,
        [day]: [...scannedSchedule.classes[day], newItem]
      }
    });
    setEditingIndex(scannedSchedule.classes[day].length);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8">
      {/* Top Bar: Logo & Theme Controls */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <AppLogo size={36} genderMode={genderMode} darkMode={darkMode} />
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              PU Timetable
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              AI Timetable & Exam Companion
            </p>
          </div>
        </div>

        {/* Theme pill */}
        <div className="flex items-center bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => onChangeGenderMode(genderMode === 'male' ? 'female' : 'male')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              isFemale 
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-black' 
                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-black'
            }`}
            title="Toggle theme style"
          >
            <span>{isFemale ? '🌸' : '⚡'}</span>
            <span className="hidden sm:inline">{isFemale ? 'Sakura' : 'Thunder'}</span>
          </button>
          <div className="w-px h-3 bg-slate-300 dark:bg-slate-700 mx-0.5" />
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-1 sm:px-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            title="Toggle light / dark mode"
          >
            {darkMode ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto w-full my-auto py-8">
        {!scannedSchedule ? (
          /* Step 1: Upload Timetable Photo */
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wide border shadow-2xs mb-2 ${
                  isFemale 
                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60'
                }`}
              >
                <Sparkles size={13} className={isFemale ? "text-rose-500" : "text-emerald-500"} />
                <span>Client-Side Timetable Scanner</span>
              </motion.div>
              
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Upload your Timetable
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                Upload a photo or PDF of your <strong>Class Schedule</strong> or <strong>Exam Datesheet</strong>. The app reads days, times, subjects, rooms, and teachers directly on your device.
              </p>
            </div>

            {/* Upload Dropzone */}
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-5 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-[0_10px_30px_-5px_rgba(15,23,42,0.06)] space-y-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col items-center justify-center gap-3 ${
                    isFemale
                      ? 'border-rose-200 hover:border-rose-400 dark:border-rose-900/60 dark:hover:border-rose-700 bg-rose-50/30 dark:bg-rose-950/10'
                      : 'border-emerald-200 hover:border-emerald-400 dark:border-emerald-900/60 dark:hover:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/10'
                  }`}
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs ${
                    isFemale ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
                  }`}>
                    <Upload size={30} />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      Tap to select timetable photo or PDF
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Works with camera photos, screenshots, and university circulars
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                    isFemale ? 'bg-white dark:bg-slate-800 text-rose-600 border-rose-200' : 'bg-white dark:bg-slate-800 text-emerald-600 border-emerald-200'
                  }`}>
                    Choose from Gallery or Camera
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Clean File Information Card (No mock preview images) */}
                  <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <FileText size={24} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-slate-900 dark:text-white truncate text-sm">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Photo ready to read
                      </p>
                    </div>
                    {!isProcessing && (
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="px-2.5 py-1 text-xs font-bold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        Change
                      </button>
                    )}
                  </div>

                  {/* Live Progress Bar during OCR reading */}
                  {isProcessing && (
                    <div className="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {progress.message || 'Scanning timetable...'}
                        </span>
                        <span className="font-black text-emerald-600 dark:text-emerald-400">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(5, progress.percent)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                      <AlertCircle size={16} className="shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleUploadAndScan}
                    className={`w-full py-3.5 rounded-2xl text-white font-black text-sm tracking-wide shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 ${
                      isProcessing 
                        ? 'opacity-75 cursor-wait bg-slate-600'
                        : isFemale 
                          ? 'bg-rose-600 hover:bg-rose-700' 
                          : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        <span>Reading Timetable Photo...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Scan & Read Timetable Photo</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Step 2: Scanned Timetable Review & Confirmation */
          <div className="space-y-5">
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-5 sm:p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      Timetable Read Successfully!
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Extracted from {scannedSchedule.sourceFileName || 'photo'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScannedSchedule(null);
                      setSelectedFile(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Scan Another
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAndOpen}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Save & Open</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Stat badges */}
              <div className="grid grid-cols-3 gap-2 py-2">
                <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <span className="block text-xs text-slate-400 font-bold uppercase">Lectures</span>
                  <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    {totalClassesCount} Slots
                  </span>
                </div>
                <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <span className="block text-xs text-slate-400 font-bold uppercase">Teachers</span>
                  <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
                    {detectedTeachers.length} Synced
                  </span>
                </div>
                <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-center">
                  <span className="block text-xs text-slate-400 font-bold uppercase">Days</span>
                  <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    Mon — Sat
                  </span>
                </div>
              </div>

              {/* Detected Teachers List */}
              {detectedTeachers.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Synced Teachers Detected in Photo:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {detectedTeachers.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 text-xs font-bold flex items-center gap-1"
                      >
                        <User size={11} />
                        <span>{t.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Day Selector & Lecture Review */}
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Verify or Edit Classes for each Day:
                </span>
                <button
                  type="button"
                  onClick={() => handleAddItem(reviewDay)}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={13} />
                  <span>Add Class</span>
                </button>
              </div>

              {/* Day Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {DAYS.filter(d => d !== 'sunday').map((d) => {
                  const isSelected = reviewDay === d;
                  const count = scannedSchedule.classes?.[d]?.length || 0;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setReviewDay(d);
                        setEditingIndex(null);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black tracking-wide shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      <span>{DAY_NAMES[d].slice(0, 3)}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isSelected ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Lecture Cards List for ReviewDay */}
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {currentDayClasses.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    No classes detected for {DAY_NAMES[reviewDay]}. Tap "Add Class" to insert one.
                  </div>
                ) : (
                  currentDayClasses.map((item, idx) => {
                    const isEditing = editingIndex === idx;

                    if (isEditing) {
                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-slate-800 border-2 border-emerald-500 space-y-3"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Start Time</label>
                              <input
                                type="text"
                                value={item.start}
                                onChange={(e) => handleUpdateItem(reviewDay, idx, { start: e.target.value })}
                                className="w-full text-xs font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 block mb-0.5">End Time</label>
                              <input
                                type="text"
                                value={item.end}
                                onChange={(e) => handleUpdateItem(reviewDay, idx, { end: e.target.value })}
                                className="w-full text-xs font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Subject</label>
                            <input
                              type="text"
                              value={item.subject}
                              onChange={(e) => handleUpdateItem(reviewDay, idx, { subject: e.target.value })}
                              className="w-full text-xs font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Room</label>
                              <input
                                type="text"
                                value={item.room || ''}
                                onChange={(e) => handleUpdateItem(reviewDay, idx, { room: e.target.value })}
                                className="w-full text-xs font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Teacher</label>
                              <input
                                type="text"
                                value={item.teacher || ''}
                                onChange={(e) => handleUpdateItem(reviewDay, idx, { teacher: e.target.value })}
                                className="w-full text-xs font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(reviewDay, idx)}
                              className="text-xs text-rose-600 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingIndex(null)}
                              className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check size={13} />
                              <span>Done</span>
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 shrink-0 text-center">
                            <span className="text-[11px] font-black text-slate-900 dark:text-white block leading-tight">
                              {item.start}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold block">
                              {item.end}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                                {item.subject}
                              </span>
                              <span className="px-1.5 py-0.2 rounded-md bg-slate-200 dark:bg-slate-700 text-[10px] font-extrabold uppercase">
                                {item.type}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {item.room && (
                                <span className="flex items-center gap-0.5">
                                  <MapPin size={10} />
                                  <span>{item.room}</span>
                                </span>
                              )}
                              {item.teacher && (
                                <span className="flex items-center gap-0.5">
                                  <User size={10} />
                                  <span>{item.teacher}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingIndex(idx)}
                          className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                          title="Edit Class"
                        >
                          <Edit3 size={14} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Big Bottom Save Button */}
              <button
                type="button"
                onClick={handleConfirmAndOpen}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm tracking-wide shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
              >
                <Check size={16} />
                <span>Confirm & Open Live Timetable</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full text-center text-xs text-slate-400">
        <p>100% Client-Side OCR · Zero database & zero server lag · Persists securely on your device</p>
      </footer>
    </div>
  );
};
