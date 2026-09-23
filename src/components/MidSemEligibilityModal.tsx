import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  Calendar, 
  CheckCircle2, 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Sparkles,
  Info,
  X,
  FileText
} from 'lucide-react';
import { ExamEligibility, GenderMode } from '../types';

interface MidSemEligibilityModalProps {
  isOpen: boolean;
  onSelectEligibility: (status: ExamEligibility) => void;
  onClose?: () => void;
  currentEligibility: ExamEligibility | null;
  genderMode?: GenderMode;
  canDismiss?: boolean;
}

export const MidSemEligibilityModal: React.FC<MidSemEligibilityModalProps> = ({
  isOpen,
  onSelectEligibility,
  onClose,
  currentEligibility,
  genderMode = 'male',
  canDismiss = true,
}) => {
  if (!isOpen) return null;

  const isFemale = genderMode === 'female';

  return (
    <AnimatePresence>
      <div 
        id="mid-sem-modal-backdrop"
        className="fixed inset-0 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        onClick={canDismiss && onClose ? onClose : undefined}
      >
        <motion.div
          id="mid-sem-modal-card"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left relative overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Subtle Ambient Background Blob */}
          <div className="absolute -top-16 -right-16 w-44 h-44 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-rose-500/10 dark:bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top Banner Tag & Close Button */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-black uppercase tracking-wider shadow-2xs">
              <Sparkles size={12} className={isFemale ? 'text-pink-500' : 'text-indigo-500'} />
              <span>Mid Sem 2026 Verification</span>
            </div>

            {canDismiss && onClose && currentEligibility && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Heading */}
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              Is your name on the Mid Sem Eligible List starting 24 September?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Mid semester examinations begin tomorrow, <strong className="text-slate-800 dark:text-slate-200">24 September 2026</strong>. Please confirm your eligibility status so we display the correct timetable for you.
            </p>
          </div>

          {/* Selection Cards */}
          <div className="space-y-3 mb-5">
            {/* OPTION 1: YES (ELIGIBLE FOR EXAMS) */}
            <button
              type="button"
              id="mid-sem-eligible-yes-btn"
              onClick={() => onSelectEligibility('eligible')}
              className={`w-full p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer group relative overflow-hidden flex items-start gap-3.5 ${
                currentEligibility === 'eligible'
                  ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/60 shadow-md shadow-indigo-500/10'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30'
              }`}
            >
              <div className={`p-3 rounded-2xl shrink-0 transition-transform group-hover:scale-105 ${
                currentEligibility === 'eligible'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
              }`}>
                <GraduationCap size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                    Yes, I am on the Eligible List
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Exams Starting Tomorrow
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Loads the official <strong>Mid Sem Exam Schedule</strong> (02:45 PM – 04:15 PM) starting with Mathematics for Intelligent Systems 1 on 24 Sept.
                </p>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  <Clock size={12} />
                  <span>2:45 PM – 4:15 PM · Active up to 2 Oct 2026</span>
                </div>
              </div>

              {currentEligibility === 'eligible' && (
                <div className="text-indigo-600 dark:text-indigo-400 shrink-0 self-center">
                  <CheckCircle2 size={22} />
                </div>
              )}
            </button>

            {/* OPTION 2: NO (NOT ON THE LIST - CSE-AIDS 6) */}
            <button
              type="button"
              id="mid-sem-eligible-no-btn"
              onClick={() => onSelectEligibility('non-eligible')}
              className={`w-full p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer group relative overflow-hidden flex items-start gap-3.5 ${
                currentEligibility === 'non-eligible'
                  ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/60 shadow-md shadow-indigo-500/10'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30'
              }`}
            >
              <div className={`p-3 rounded-2xl shrink-0 transition-transform group-hover:scale-105 ${
                currentEligibility === 'non-eligible'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                <BookOpen size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                    No, I am not on the list
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Division Classes
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Loads the <strong>Division 1B_CSE-AIDS 6 Timetable</strong> (Lectures & Labs) assigned for non-eligible students during this period.
                </p>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <FileText size={12} />
                  <span>Division 1B_CSE-AIDS 6 · Active up to 2 Oct 2026</span>
                </div>
              </div>

              {currentEligibility === 'non-eligible' && (
                <div className="text-indigo-600 dark:text-indigo-400 shrink-0 self-center">
                  <CheckCircle2 size={22} />
                </div>
              )}
            </button>
          </div>

          {/* Informational Callout */}
          <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Info size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span>This timetable will stay active <strong>up to 2 October 2026</strong>. From <strong>3 October 2026 onwards</strong>, your regular AIDS QC 1 timetable will automatically resume. You can also switch between timetables anytime from the top bar!</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
