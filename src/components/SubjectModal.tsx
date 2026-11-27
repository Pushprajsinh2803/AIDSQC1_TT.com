import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, MapPin, User, X, Clock, Layers, Sparkles } from 'lucide-react';
import { TimetableItem, BatchPreference } from '../types';
import { SUBJECT_DETAILS, resolveItemForBatch } from '../data/timetable';

interface SubjectModalProps {
  subject: TimetableItem | null;
  userBatch?: BatchPreference;
  onClose: () => void;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({ subject, userBatch = 'ALL' as BatchPreference, onClose }) => {
  if (!subject) return null;

  const resolved = resolveItemForBatch(subject, userBatch);
  
  // Resolve detail and faculty email for the active subject
  const activeSubjectName = resolved.subject || subject.subject;
  const detail = 
    SUBJECT_DETAILS[activeSubjectName] || 
    SUBJECT_DETAILS[activeSubjectName.split('/')[0].trim()] ||
    SUBJECT_DETAILS[subject.subject] ||
    SUBJECT_DETAILS[subject.subject.split('/')[0].trim()];

  const subjectFullName = detail?.name || activeSubjectName;
  const facultyEmail = resolved.email || detail?.email;

  return (
    <AnimatePresence>
      <div 
        id="subject-modal-backdrop"
        className="fixed inset-0 bg-slate-950/45 dark:bg-black/65 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
        onClick={onClose}
      >
        <motion.div 
          id="subject-modal-content"
          initial={{ opacity: 0, y: 25, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 25, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] border-t sm:border border-slate-200/60 dark:border-slate-800/70 overflow-hidden max-h-[88vh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
          onClick={e => e.stopPropagation()}
        >
          {/* Mobile Drag Indicator */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden"></div>

          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 bg-linear-to-tr from-indigo-600 to-violet-500 rounded-2xl flex items-center justify-center text-white font-black text-lg shrink-0 shadow-md shadow-indigo-500/25">
                {activeSubjectName.split(' ')[0]}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                    {subject.type}
                  </span>
                  {resolved.batchId && (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                      {resolved.batchId}
                    </span>
                  )}
                  <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    <Clock size={12} /> {subject.start} – {subject.end}
                  </span>
                </div>
                <h2 id="modal-subject-title" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {activeSubjectName}
                </h2>
              </div>
            </div>
            <button
              id="modal-close-icon-btn"
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Full Course Name & Code */}
          <div className="p-3.5 mb-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                Full Course Name
              </p>
              <p id="modal-subject-fullname" className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {subjectFullName}
              </p>
            </div>
            {(resolved.code || detail?.code) && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Code</span>
                <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/40">
                  {resolved.code || detail?.code}
                </span>
              </div>
            )}
            {resolved.notes && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  {resolved.notes}
                </p>
              </div>
            )}
          </div>

          {/* Details list */}
          <div className="space-y-3">
            {/* Faculty Information */}
            {resolved.teacher && (
              <div id="modal-faculty-info" className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs">
                  <User size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Teacher / Faculty</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {resolved.teacher} {resolved.initials ? `(${resolved.initials})` : ''}
                  </p>
                </div>
              </div>
            )}

            {/* Official Contact Email */}
            {facultyEmail && (
              <a 
                id="modal-faculty-email-link"
                href={`mailto:${facultyEmail}`}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-900/60 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/60 transition-colors group cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 shadow-xs transition-transform">
                  <Mail size={18} />
                </div>
                <div className="overflow-hidden flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-indigo-600/80 dark:text-indigo-300 uppercase tracking-wider">Contact Email (Tap to Mail)</p>
                  <p className="font-bold text-sm text-indigo-700 dark:text-indigo-300 truncate">
                    {facultyEmail}
                  </p>
                </div>
              </a>
            )}

            {/* Classroom/Lab Location */}
            {resolved.room && (
              <div id="modal-room-info" className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Classroom / Location</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{resolved.room}</p>
                </div>
              </div>
            )}

            {/* Batch Divisions if All Batches view or multiple batches */}
            {subject.batches && subject.batches.length > 0 && (
              <div id="modal-batches-container" className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-indigo-500" />
                    <p className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Lab Batch Division
                    </p>
                  </div>
                  {userBatch !== 'ALL' && (
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                      Selected: {userBatch}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {subject.batches.map(b => {
                    const isYourBatch = userBatch === b.id;
                    const batchDetail = SUBJECT_DETAILS[b.sub];

                    return (
                      <div 
                        key={b.id} 
                        className={`p-3 rounded-2xl border transition-all ${
                          isYourBatch
                            ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-400/30'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="text-xs font-black px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                            {b.id}
                          </span>
                          <span className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300">
                            <MapPin size={11} className="text-indigo-500" /> {b.room}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{b.sub}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                          <User size={11} /> {b.teacher}
                        </p>
                        {(b.email || batchDetail?.email) && (
                          <a
                            href={`mailto:${b.email || batchDetail?.email}`}
                            className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            <Mail size={10} /> Email Faculty →
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button 
            id="modal-close-btn"
            type="button"
            onClick={onClose}
            className="w-full mt-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl transition-all active:scale-[0.99] cursor-pointer text-sm shadow-md"
          >
            Done
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
