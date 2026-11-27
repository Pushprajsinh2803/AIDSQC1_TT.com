import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  Check,
  Cpu,
  Plane,
  Code2,
  BookOpen,
  Wrench,
  X,
  Sparkles,
  Search,
} from 'lucide-react';
import { DivisionId, GenderMode, ProgramId } from '../types';
import {
  PROGRAMS_REGISTRY,
  CourseConfig,
  CourseIconName,
  CourseAccentTheme,
  getProgramById,
  getCourseById,
} from '../data/programs';

interface ProgramCourseModalProps {
  isOpen: boolean;
  currentProgram?: ProgramId;
  currentCourse: DivisionId;
  onConfirm: (programId: ProgramId, courseId: DivisionId) => void;
  onClose?: () => void;
  isFirstTime?: boolean;
  genderMode?: GenderMode;
}

function renderCourseIcon(iconName: CourseIconName) {
  switch (iconName) {
    case 'plane':
      return <Plane size={20} />;
    case 'code':
      return <Code2 size={20} />;
    case 'book':
      return <BookOpen size={20} />;
    case 'wrench':
      return <Wrench size={20} />;
    case 'cpu':
    default:
      return <Cpu size={20} />;
  }
}

function getAccentClasses(theme: CourseAccentTheme, isFemale: boolean) {
  if (theme === 'sky') {
    return {
      cardSelected: 'border-sky-600 bg-sky-50/80 dark:bg-sky-950/40 ring-2 ring-sky-500/25 shadow-sm',
      badge: 'bg-sky-600',
      iconBox: 'bg-sky-100 dark:bg-sky-900/60 text-sky-600 dark:text-sky-300',
      btn: 'bg-linear-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 shadow-sky-600/25',
    };
  }
  if (theme === 'emerald') {
    return {
      cardSelected: 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/40 ring-2 ring-emerald-500/25 shadow-sm',
      badge: 'bg-emerald-600',
      iconBox: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300',
      btn: 'bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/25',
    };
  }
  if (theme === 'amber') {
    return {
      cardSelected: 'border-amber-600 bg-amber-50/80 dark:bg-amber-950/40 ring-2 ring-amber-500/25 shadow-sm',
      badge: 'bg-amber-600',
      iconBox: 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300',
      btn: 'bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-amber-600/25',
    };
  }
  if (theme === 'violet') {
    return {
      cardSelected: 'border-violet-600 bg-violet-50/80 dark:bg-violet-950/40 ring-2 ring-violet-500/25 shadow-sm',
      badge: 'bg-violet-600',
      iconBox: 'bg-violet-100 dark:bg-violet-900/60 text-violet-600 dark:text-violet-300',
      btn: 'bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-violet-600/25',
    };
  }
  if (isFemale) {
    return {
      cardSelected: 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 ring-2 ring-rose-500/25 shadow-sm',
      badge: 'bg-rose-500',
      iconBox: 'bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300',
      btn: 'bg-linear-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-rose-500/25',
    };
  }
  return {
    cardSelected: 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/40 ring-2 ring-indigo-500/25 shadow-sm',
    badge: 'bg-indigo-600',
    iconBox: 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300',
    btn: 'bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-indigo-600/25',
  };
}

export const ProgramCourseModal: React.FC<ProgramCourseModalProps> = ({
  isOpen,
  currentProgram,
  currentCourse,
  onConfirm,
  onClose,
  isFirstTime = false,
  genderMode = 'male',
}) => {
  const initialCourse = getCourseById(currentCourse);
  const [selectedProgram, setSelectedProgram] = useState<ProgramId>(
    currentProgram || initialCourse.programId
  );
  const [selectedCourse, setSelectedCourse] = useState<DivisionId>(initialCourse.id);
  const [courseFilter, setCourseFilter] = useState<string>('');
  const isFemale = genderMode === 'female';

  useEffect(() => {
    if (isOpen) {
      const courseObj = getCourseById(currentCourse);
      setSelectedProgram(currentProgram || courseObj.programId);
      setSelectedCourse(courseObj.id);
      setCourseFilter('');
    }
  }, [isOpen, currentProgram, currentCourse]);

  useEffect(() => {
    if (!isOpen || isFirstTime || !onClose) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isFirstTime, onClose]);

  const activeProgram = useMemo(
    () => getProgramById(selectedProgram),
    [selectedProgram]
  );

  const handleSelectProgram = (programId: ProgramId) => {
    setSelectedProgram(programId);
    setCourseFilter('');
    const prog = getProgramById(programId);
    if (!prog.courses.some((c) => c.id === selectedCourse) && prog.courses.length > 0) {
      setSelectedCourse(prog.courses[0].id);
    }
  };

  const visibleCourses: CourseConfig[] = useMemo(() => {
    const q = courseFilter.trim().toLowerCase();
    if (!q) return activeProgram.courses;
    return activeProgram.courses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.divisionLabel.toLowerCase().includes(q)
    );
  }, [activeProgram, courseFilter]);

  const activeCourseObj = useMemo(
    () => activeProgram.courses.find((c) => c.id === selectedCourse) || activeProgram.courses[0],
    [activeProgram, selectedCourse]
  );

  if (!isOpen) return null;

  const confirmAccent = getAccentClasses(activeCourseObj?.accentTheme || 'indigo', isFemale);
  const courseGridCols =
    visibleCourses.length >= 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2';

  return (
    <AnimatePresence>
      <div
        id="program-course-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="program-course-modal-title"
        className="fixed inset-0 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 lg:p-6 animate-in fade-in duration-200"
        onClick={!isFirstTime && onClose ? onClose : undefined}
      >
        <motion.div
          id="program-course-modal-content"
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-slate-900 border-t sm:border border-slate-200/90 dark:border-slate-800 rounded-t-[2rem] sm:rounded-[2.25rem] w-full max-w-full sm:max-w-xl md:max-w-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[88dvh]"
        >
          {/* Ambient Glow */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-sky-500/10 dark:bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Mobile Drag Handle */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 sm:hidden shrink-0" />

          {/* Header (Pinned) */}
          <div className="px-5 sm:px-7 pt-4 sm:pt-6 pb-4 text-center relative shrink-0 border-b border-slate-100 dark:border-slate-800/80">
            {!isFirstTime && onClose && (
              <button
                type="button"
                id="program-course-close-btn"
                onClick={onClose}
                className="absolute top-3.5 sm:top-5 right-4 sm:right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            )}

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles size={12} className={isFemale ? 'text-rose-500' : 'text-indigo-500'} />
              <span>{activeProgram.faculty}</span>
            </div>
            <h2
              id="program-course-modal-title"
              className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight"
            >
              {isFirstTime ? 'Select Program & Course' : 'Change Program & Course'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Choose your program and course. You can change it anytime from Settings.
            </p>
          </div>

          {/* Scrollable Body (Optimized for Phone, Tablet & Windows) */}
          <div className="px-5 sm:px-7 py-5 space-y-5 overflow-y-auto flex-1">
            {/* Step 1: Program Selection */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-2.5">
                1. Program
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PROGRAMS_REGISTRY.map((prog) => {
                  const isSelected = prog.id === selectedProgram;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      id={`program-${prog.id}-card`}
                      onClick={() => handleSelectProgram(prog.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                        PROGRAMS_REGISTRY.length === 1 ? 'sm:col-span-2' : ''
                      } ${
                        isSelected
                          ? (isFemale
                              ? 'border-rose-500 bg-rose-50/75 dark:bg-rose-950/30 shadow-xs'
                              : 'border-indigo-600 bg-indigo-50/75 dark:bg-indigo-950/30 shadow-xs')
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0 ${
                            isSelected
                              ? (isFemale ? 'bg-rose-500' : 'bg-indigo-600')
                              : 'bg-slate-400 dark:bg-slate-700'
                          }`}
                        >
                          <GraduationCap size={20} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                              {prog.name}
                            </h3>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                              {prog.levelLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {prog.fullName}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <div
                          className={`w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0 ${
                            isFemale ? 'bg-rose-500' : 'bg-indigo-600'
                          }`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Simple Course Selection */}
            <div>
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  2. Course
                </label>
              </div>

              {/* Automatic search filter when many courses are added */}
              {activeProgram.courses.length > 4 && (
                <div className="relative mb-3">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    placeholder={`Search ${activeProgram.name} courses...`}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
              )}

              <div className={`grid ${courseGridCols} gap-2.5 sm:gap-3`}>
                {visibleCourses.map((course) => {
                  const isSelected = selectedCourse === course.id;
                  const accent = getAccentClasses(course.accentTheme, isFemale);
                  return (
                    <button
                      key={course.id}
                      type="button"
                      id={`select-course-${course.id}`}
                      onClick={() => setSelectedCourse(course.id)}
                      className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer relative flex items-center gap-3.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                        isSelected
                          ? accent.cardSelected
                          : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${accent.iconBox}`}
                      >
                        {renderCourseIcon(course.iconName)}
                      </div>

                      <div className="min-w-0 flex-1 pr-6">
                        <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight truncate">
                          {course.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {course.divisionLabel}
                        </p>
                      </div>

                      {isSelected && (
                        <div
                          className={`absolute top-1/2 -translate-y-1/2 right-3.5 w-5 h-5 rounded-full text-white flex items-center justify-center shadow-xs ${accent.badge}`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}

                {visibleCourses.length === 0 && (
                  <div className="col-span-full py-6 text-center text-xs text-slate-400">
                    No courses matching "{courseFilter}"
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer CTA (Pinned for easy reach on Phone, Tablet & Windows) */}
          <div className="px-5 sm:px-7 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-6 border-t border-slate-100 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/95 shrink-0">
            <button
              type="button"
              id="confirm-program-course-btn"
              onClick={() => activeCourseObj && onConfirm(activeProgram.id, activeCourseObj.id)}
              className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm text-white transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${confirmAccent.btn}`}
            >
              <span>
                {isFirstTime
                  ? `Continue · ${activeCourseObj?.name}`
                  : `Confirm · ${activeCourseObj?.name}`}
              </span>
              <span>→</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
