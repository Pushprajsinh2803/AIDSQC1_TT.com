import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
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
  ArrowRight
} from 'lucide-react';
import { AppLogo } from './AppLogo';
import { GenderMode, UploadedSchedule } from '../types';
import { PRESETS, parseUploadedTimetableFile } from '../utils/timetableParser';
import { playNotificationChime } from '../utils/sound';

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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMessage(null);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setPreviewUrl(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleUploadAndSync = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setStatusMessage('Reading timetable document...');
    setErrorMessage(null);

    try {
      setStatusMessage('Extracting days, lecture slots & room numbers...');
      const schedule = await parseUploadedTimetableFile(selectedFile);
      setStatusMessage('Configuring live countdowns & notifications...');
      playNotificationChime('standard');
      setTimeout(() => {
        onScheduleReady(schedule);
      }, 400);
    } catch (err: any) {
      console.error('Upload error:', err);
      setErrorMessage(err.message || 'Could not parse timetable. Please try another image or pick a demo preset.');
      setIsProcessing(false);
    }
  };

  const handleSelectPreset = (key: 'qc1' | 'qc2' | 'exam') => {
    const preset = PRESETS[key];
    if (preset) {
      playNotificationChime('standard');
      onScheduleReady(preset);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8">
      {/* Top Bar: Logo & Theme Controls */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <AppLogo size={36} genderMode={genderMode} darkMode={darkMode} />
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              PU Universal Timetable
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Interactive Timetable & Exam Companion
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

      {/* Main Upload Body */}
      <main className="max-w-3xl mx-auto w-full my-auto py-8 space-y-8">
        <div className="text-center space-y-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wide border shadow-2xs mb-2 ${
              isFemale 
                ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900/60'
            }`}
          >
            <Sparkles size={13} className={isFemale ? "text-rose-500" : "text-amber-500"} />
            <span>AI Timetable & Exam Synchronizer</span>
          </motion.div>
          
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Upload your Timetable
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Upload a photo or PDF of your <strong>Weekly Class Schedule</strong> or <strong>Exam Date Sheet</strong>. It automatically synchronizes into live cards with real-time countdowns, room alerts, and batch filters.
          </p>
        </div>

        {/* Upload Dropzone Card */}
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
                  : 'border-indigo-200 hover:border-indigo-400 dark:border-indigo-900/60 dark:hover:border-indigo-700 bg-indigo-50/30 dark:bg-indigo-950/10'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs ${
                isFemale ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300'
              }`}>
                <Upload size={30} />
              </div>
              <div>
                <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Tap to upload photo or PDF
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Supports Camera photos, screenshots, and university PDF circulars
                </p>
              </div>
              <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                isFemale ? 'bg-white dark:bg-slate-800 text-rose-600 border-rose-200' : 'bg-white dark:bg-slate-800 text-indigo-600 border-indigo-200'
              }`}>
                Choose from Camera or Files
              </span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                {previewUrl ? (
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0" 
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 flex items-center justify-center shrink-0">
                    <FileText size={26} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-black text-slate-900 dark:text-white truncate text-sm">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB · Ready to sync
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="px-2.5 py-1 text-xs font-bold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  Change
                </button>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleUploadAndSync}
                className={`w-full py-3.5 rounded-2xl text-white font-black text-sm tracking-wide shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 ${
                  isProcessing 
                    ? 'opacity-75 cursor-wait bg-slate-600'
                    : isFemale 
                      ? 'bg-rose-600 hover:bg-rose-700' 
                      : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{statusMessage}</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Synchronize & Open Timetable</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Preset Buttons for 1-Click Testing */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 text-center">
              — Or try an instant demo schedule —
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectPreset('qc1')}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400">Class TT</span>
                  <span className="text-xs group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
                <p className="text-xs font-black text-slate-900 dark:text-white">Section QC 1</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">CSE-AIDS Regular Schedule</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('qc2')}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-purple-600 dark:text-purple-400">Class TT</span>
                  <span className="text-xs group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
                <p className="text-xs font-black text-slate-900 dark:text-white">Section QC 2</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Section QC 2 Lectures & Labs</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('exam')}
                className="p-3 rounded-2xl bg-rose-50/50 hover:bg-rose-50 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400">Exam TT</span>
                  <span className="text-xs group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
                <p className="text-xs font-black text-slate-900 dark:text-white">Mid Sem Exams</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">5 Exam Papers (24 Sep – 30 Sep)</p>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full text-center text-xs text-slate-400">
        <p>Zero database & zero server lag · All schedules persist securely on your device</p>
      </footer>
    </div>
  );
};
