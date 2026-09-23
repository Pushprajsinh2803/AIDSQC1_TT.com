import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  CheckCircle2, 
  BookOpen, 
  Clock, 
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
        className="fixed inset-0 bg-slate-950/70 dark:bg-black/85 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-200"
        onClick={canDismiss && onClose ? onClose : undefined}
      >
        <motion.div
          id="mid-sem-modal-card"
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-3xl p-4 sm:p-6 shadow-2xl border-t sm:border border-slate-200/90 dark:border-slate-800 text-left relative flex flex-col max-h-[92dvh] sm:max-h-[90dvh] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile Drag Handle */}
          <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden shrink-0" />

          {/* Ambient Glow */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-rose-500/10 dark:bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar: Tag & Close Button */}
          <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-[10px] sm:text-xs font-black uppercase tracking-wider">
              <Sparkles size={11} className={isFemale ? 'text-pink-500' : 'text-indigo-500'} />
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

          {/* Scrollable Content Container */}
          <div className="overflow-y-auto overscroll-contain pr-1 -mr-1 space-y-3 flex-1">
            {/* Heading & Subtitle */}
            <div>
              <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug break-words">
                Is your name on the Mid Sem Eligible List starting 24 September?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed break-words">
                Mid sem examinations begin tomorrow, <strong className="text-slate-800 dark:text-slate-200">24 September 2026</strong>. Please confirm your eligibility to show your timetable.
              </p>
            </div>

            {/* Selection Options */}
            <div className="space-y-2.5 pt-1">
              {/* OPTION 1: YES (ELIGIBLE FOR EXAMS) */}
              <button
                type="button"
                id="mid-sem-eligible-yes-btn"
                onClick={() => onSelectEligibility('eligible')}
                className={`w-full p-3 sm:p-4 rounded-2xl border-2 text-left transition-all cursor-pointer group relative overflow-hidden flex items-start gap-3 ${
                  currentEligibility === 'eligible'
                    ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/60 shadow-md shadow-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30'
                }`}
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0 flex items-center justify-center transition-transform group-hover:scale-105 ${
                  currentEligibility === 'eligible'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                }`}>
                  <GraduationCap size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                    <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white break-words">
                      Yes, I am on the Eligible List
                    </span>
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Exams Active
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words">
                    Loads the <strong>Mid Sem Exam Timetable</strong> (02:45 PM – 04:15 PM) starting with Mathematics for Intelligent Systems 1 on 24 Sep.
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    <Clock size={12} className="shrink-0" />
                    <span className="truncate">2:45 PM – 4:15 PM · Active up to 2 Oct</span>
                  </div>
                </div>

                {currentEligibility === 'eligible' && (
                  <div className="text-indigo-600 dark:text-indigo-400 shrink-0 self-center">
                    <CheckCircle2 size={20} />
                  </div>
                )}
              </button>

              {/* OPTION 2: NO (NOT ON THE LIST - CSE-AIDS 6) */}
              <button
                type="button"
                id="mid-sem-eligible-no-btn"
                onClick={() => onSelectEligibility('non-eligible')}
                className={`w-full p-3 sm:p-4 rounded-2xl border-2 text-left transition-all cursor-pointer group relative overflow-hidden flex items-start gap-3 ${
                  currentEligibility === 'non-eligible'
                    ? 'border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/60 shadow-md shadow-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30'
                }`}
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0 flex items-center justify-center transition-transform group-hover:scale-105 ${
                  currentEligibility === 'non-eligible'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  <BookOpen size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                    <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white break-words">
                      No, I am not on the list
                    </span>
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Regular Classes
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words">
                    Loads the <strong>Division 1B_CSE-AIDS 6 Timetable</strong> (Lectures & Labs) assigned for non-eligible students during this period.
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <FileText size={12} className="shrink-0" />
                    <span className="truncate">Division 1B_CSE-AIDS 6 · Active up to 2 Oct</span>
                  </div>
                </div>

                {currentEligibility === 'non-eligible' && (
                  <div className="text-indigo-600 dark:text-indigo-400 shrink-0 self-center">
                    <CheckCircle2 size={20} />
                  </div>
                )}
              </button>
            </div>

            {/* Bottom Note */}
            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/90 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
              <Info size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed break-words">
                Active <strong>up to 2 October 2026</strong>. From <strong>3 October onwards</strong>, your regular AIDS QC 1 timetable resumes. You can change your choice anytime from the top bar.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
