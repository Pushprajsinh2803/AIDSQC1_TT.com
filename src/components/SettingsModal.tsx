import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  X,
  GraduationCap,
  Cpu,
  Plane,
  Code2,
  BookOpen,
  Wrench,
  Layers,
  Moon,
  Sun,
  RefreshCw,
} from 'lucide-react';
import { BatchPreference, DivisionId, GenderMode, ProgramId, ScheduleMode } from '../types';
import { getCourseById, getProgramById, CourseIconName } from '../data/programs';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProgram: ProgramId;
  selectedDivision: DivisionId;
  activeScheduleMode: ScheduleMode;
  onOpenChangeCourse: () => void;
  userBatch: BatchPreference;
  onChangeBatch: (batch: BatchPreference) => void;
  darkMode: boolean;
  onToggleDarkMode: (val: boolean) => void;
  genderMode: GenderMode;
  onChangeGenderMode: (mode: GenderMode) => void;
}

function renderCourseIcon(iconName: CourseIconName) {
  switch (iconName) {
    case 'plane':
      return <Plane size={18} />;
    case 'code':
      return <Code2 size={18} />;
    case 'book':
      return <BookOpen size={18} />;
    case 'wrench':
      return <Wrench size={18} />;
    case 'cpu':
    default:
      return <Cpu size={18} />;
  }
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  selectedProgram,
  selectedDivision,
  onOpenChangeCourse,
  userBatch,
  onChangeBatch,
  darkMode,
  onToggleDarkMode,
  genderMode,
  onChangeGenderMode,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isFemale = genderMode === 'female';
  const activeProgram = getProgramById(selectedProgram);
  const activeCourse = getCourseById(selectedDivision);
  const isAero = activeCourse.accentTheme === 'sky';
  const batchOptions = activeCourse.batches;

  return (
    <AnimatePresence>
      <div
        id="settings-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/45 dark:bg-black/65 backdrop-blur-md animate-in fade-in duration-200"
        onClick={onClose}
      >
        <motion.div
          id="settings-modal-content"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="w-full max-w-full sm:max-w-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-t-[2rem] sm:rounded-[2.25rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border-t sm:border border-slate-200/60 dark:border-slate-800/70 overflow-hidden max-h-[90dvh] sm:max-h-[86dvh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile drag handle */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 sm:hidden" />

          {/* Header */}
          <div className="px-6 pt-5 pb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                  isFemale
                    ? 'bg-rose-50/90 dark:bg-rose-950/50 border-rose-200/60 dark:border-rose-800/50 text-rose-600 dark:text-rose-400'
                    : 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-200/60 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Settings size={19} />
              </div>
              <div>
                <h3
                  id="settings-modal-title"
                  className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight"
                >
                  Settings
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Program, course, batch & preferences
                </p>
              </div>
            </div>
            <button
              type="button"
              id="settings-close-btn"
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-all cursor-pointer active:scale-95"
              aria-label="Close settings"
            >
              <X size={17} />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
            {/* 1. Program & Course Card (opens the Program & Course selection interface to change) */}
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GraduationCap
                    size={16}
                    className={isAero ? 'text-sky-600 dark:text-sky-400' : isFemale ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}
                  />
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Program & Course
                  </span>
                </div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {activeProgram.name}
                </span>
              </div>

              {/* Current Selection Display */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isAero
                        ? 'bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300'
                        : isFemale
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-300'
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300'
                    }`}
                  >
                    {renderCourseIcon(activeCourse.iconName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900 dark:text-white truncate">
                      {activeCourse.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeProgram.name} · {activeCourse.divisionLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Redirect back to Program & Course selection interface */}
              <button
                type="button"
                id="settings-open-course-selector-btn"
                onClick={() => {
                  onClose();
                  onOpenChangeCourse();
                }}
                className={`w-full py-2.5 px-3.5 rounded-xl text-white text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] ${
                  isAero
                    ? 'bg-sky-600 hover:bg-sky-700'
                    : isFemale
                      ? 'bg-rose-500 hover:bg-rose-600'
                      : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <RefreshCw size={13} />
                <span>Change Program or Course</span>
              </button>
            </div>

            {/* 2. Lab Batch Selection */}
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-2">
                <Layers size={15} className="text-slate-500 dark:text-slate-400" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Lab Batch Filter
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {batchOptions.map((b) => (
                  <button
                    key={b}
                    type="button"
                    id={`settings-batch-${b.toLowerCase().replace(/[\s.:]+/g, '-')}`}
                    onClick={() => onChangeBatch(b)}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                      userBatch === b
                        ? (isFemale
                            ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                            : 'bg-indigo-600 text-white border-indigo-600 shadow-xs')
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {b === 'ALL' ? 'All Batches' : b}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Appearance */}
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Appearance
              </span>

              {/* Dark Mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {darkMode ? <Moon size={16} className="text-indigo-400" /> : <Sun size={16} className="text-amber-500" />}
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">Dark Mode</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {darkMode ? 'Dark slate theme active' : 'Clean light theme active'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={darkMode}
                  onClick={() => onToggleDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    darkMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ${
                      darkMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Theme Style */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => onChangeGenderMode('male')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    !isFemale
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  ⚡ Thunder
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGenderMode('female')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    isFemale
                      ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  🌸 Sakura
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
