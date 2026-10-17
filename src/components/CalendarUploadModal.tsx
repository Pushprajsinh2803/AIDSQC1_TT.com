import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, FileText, Sparkles, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { GenderMode, UploadedCalendar } from '../types';
import { parseUploadedCalendarFile } from '../utils/calendarParser';
import { playNotificationChime } from '../utils/sound';

interface CalendarUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCalendarUploaded: (calendar: UploadedCalendar) => void;
  onResetCalendar: () => void;
  currentCalendar: UploadedCalendar | null;
  genderMode?: GenderMode;
}

export const CalendarUploadModal: React.FC<CalendarUploadModalProps> = ({
  isOpen,
  onClose,
  onCalendarUploaded,
  onResetCalendar,
  currentCalendar,
  genderMode = 'male',
}) => {
  const isFemale = genderMode === 'female';
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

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

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const calendar = await parseUploadedCalendarFile(selectedFile);
      playNotificationChime('standard');
      onCalendarUploaded(calendar);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Could not parse academic calendar circular.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-2xl ${
                isFemale ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
              }`}>
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Upload Academic Calendar
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sync circular with exam dates, vacations, and deadlines
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {currentCalendar && (
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-amber-600 shrink-0" />
                <span className="font-bold text-amber-900 dark:text-amber-200">
                  Active: {currentCalendar.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetCalendar();
                  onClose();
                }}
                className="text-[11px] font-black text-amber-700 hover:underline cursor-pointer"
              >
                Reset to Default
              </button>
            </div>
          )}

          {/* Upload Area */}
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
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col items-center justify-center gap-2 ${
                isFemale
                  ? 'border-rose-200 hover:border-rose-400 dark:border-rose-900/60 bg-rose-50/20'
                  : 'border-indigo-200 hover:border-indigo-400 dark:border-indigo-900/60 bg-indigo-50/20'
              }`}
            >
              <Upload size={24} className={isFemale ? 'text-rose-500' : 'text-indigo-500'} />
              <p className="text-sm font-bold text-slate-800 dark:text-white">
                Upload Calendar Circular (Photo or PDF)
              </p>
              <p className="text-[11px] text-slate-500">
                Official Parul University semester schedule circular
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-12 h-12 rounded-xl object-cover" />
                ) : (
                  <FileText size={24} className="text-rose-500 ml-2" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-black text-xs text-slate-900 dark:text-white truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  Remove
                </button>
              </div>

              {errorMessage && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleUpload}
                className={`w-full py-3 rounded-xl text-white text-xs font-black shadow-md cursor-pointer flex items-center justify-center gap-2 ${
                  isProcessing 
                    ? 'opacity-75 bg-slate-600'
                    : isFemale ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Parsing Circular Milestones...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Apply Academic Calendar</span>
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
