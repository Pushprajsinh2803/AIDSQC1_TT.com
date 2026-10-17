import React from 'react';
import { Calendar, Coffee, MapPin, User, CheckCircle2, Clock, Sparkles, BookOpen, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { TimetableItem, ClassStatus, BatchPreference } from '../types';
import { resolveItemForBatch } from '../data/timetable';

interface TimetableCardProps {
  item: TimetableItem;
  status: ClassStatus;
  userBatch: BatchPreference;
  onChangeUserBatch?: (batch: BatchPreference) => void;
  onOpenDetails: (item: TimetableItem) => void;
  index: number;
}

export const TimetableCard: React.FC<TimetableCardProps> = ({ 
  item, 
  status,
  userBatch,
  onChangeUserBatch,
  onOpenDetails,
  index 
}) => {
  if (item.type === "Holiday") {
    const isSaturdayHoliday = item.subject.toLowerCase().includes('saturday');
    return (
      <motion.div 
        id={`timetable-card-holiday-${index}`} 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="col-span-full flex flex-col items-center justify-center p-10 text-center bg-linear-to-b from-indigo-50/70 to-purple-50/70 dark:bg-none dark:bg-slate-900/80 rounded-3xl border border-indigo-100 dark:border-indigo-900/50 shadow-xs"
      >
        <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 shadow-xs">
          <Calendar size={32} />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles size={12} /> {isSaturdayHoliday ? 'Weekend Holiday' : 'Mid-Week Break'}
        </div>
        <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
          {item.subject && item.subject !== 'HOLIDAY' ? item.subject : 'Official College Holiday'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[280px]">
          {isSaturdayHoliday 
            ? 'Every 1st and 3rd Saturday of the month is an official college holiday. Relax and enjoy your break!'
            : 'No lectures or laboratory sessions scheduled for today. Relax and catch up on self-study!'}
        </p>
      </motion.div>
    );
  }

  const isBreak = item.type === "Break";
  const isSelfStudy = item.type === "Self";
  const isExam = item.type === "Exam";
  const isCurrent = status === 'current';
  const isCompleted = status === 'completed' && !isBreak;

  // Resolve item based on selected batch (e.g. Batch 1, Batch 2, or ALL)
  const resolved = resolveItemForBatch(item, userBatch);
  const otherBatch = item.batches?.find(b => b.id !== userBatch);

  // Status-driven styling for high visual clarity and delicate textured feel
  let cardStyles = "bg-white/90 backdrop-blur-sm dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_-4px_rgba(99,102,241,0.08)]";
  
  if (isExam) {
    cardStyles = isCurrent
      ? "border-rose-500 bg-linear-to-br from-rose-100/90 via-white to-amber-100/60 dark:bg-none dark:bg-rose-950/60 shadow-xl shadow-rose-500/20 ring-2 ring-rose-500"
      : "border-rose-300/90 dark:border-rose-800 bg-linear-to-br from-rose-50/80 via-white/90 to-amber-50/40 dark:bg-none dark:bg-rose-950/30 shadow-md shadow-rose-500/5 hover:border-rose-400";
  } else if (isBreak) {
    cardStyles = status === 'completed'
      ? "opacity-60 bg-linear-to-r from-amber-50/70 via-orange-50/25 to-white/70 dark:bg-none dark:bg-amber-950/15 border-dashed border-amber-300/60 dark:border-amber-900/40 shadow-2xs"
      : "bg-linear-to-r from-amber-50/85 via-orange-50/35 to-white/80 dark:bg-none dark:bg-amber-950/25 border-dashed border-amber-300/80 dark:border-amber-900/50 shadow-2xs";
  } else if (isCurrent) {
    cardStyles = "border-indigo-500/90 dark:border-indigo-500 bg-linear-to-br from-indigo-50/95 via-white/95 to-purple-50/65 dark:bg-none dark:bg-indigo-950/40 shadow-lg shadow-indigo-100/80 dark:shadow-none ring-2 ring-indigo-500/20";
  } else if (isCompleted) {
    cardStyles = "opacity-60 bg-white/60 dark:bg-none dark:bg-slate-900/50 border-slate-200/60 dark:border-slate-800/60";
  } else if (isSelfStudy) {
    cardStyles = "bg-linear-to-r from-emerald-50/85 via-teal-50/35 to-white/80 dark:bg-none dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-900/50 shadow-2xs";
  }

  return (
    <motion.div 
      id={`timetable-card-${index}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      onClick={!isBreak && !isSelfStudy ? () => onOpenDetails(item) : undefined}
      className={`relative p-4 sm:p-5 rounded-3xl border transition-all ${cardStyles} ${
        !isBreak && !isSelfStudy 
          ? 'cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-600 active:scale-[0.99]' 
          : ''
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock size={13} className="shrink-0" />
              {item.start} — {item.end}
            </span>

            {/* Class Type Tag */}
            {item.type && !isBreak && (
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${
                item.type === 'Exam'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : item.type === 'Lab' 
                    ? 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800/60' 
                    : item.type === 'Tutorial'
                      ? 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/60'
                      : item.type === 'Self'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60'
                        : 'bg-indigo-50/80 text-indigo-700 border-indigo-200/70 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}>
                {item.type === 'Exam' ? (
                  <>
                    <span className="sm:hidden">🎯 EXAM</span>
                    <span className="hidden sm:inline">🎯 MID SEM EXAM</span>
                  </>
                ) : (
                  item.type
                )}
              </span>
            )}

            {/* Course Code Badge if available */}
            {resolved.code && (
              <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[9px] sm:text-[10px] font-extrabold border border-slate-200 dark:border-slate-700">
                {resolved.code}
              </span>
            )}

            {/* Batch Badge if filtered to specific batch */}
            {resolved.batchId && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                {resolved.batchId}
              </span>
            )}
          </div>

          <h3 className={`text-base sm:text-lg font-black tracking-tight leading-snug break-words ${
            isExam
              ? 'text-rose-950 dark:text-rose-100'
              : isBreak 
                ? 'text-amber-800 dark:text-amber-300 italic' 
                : isSelfStudy
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-slate-900 dark:text-white'
          }`}>
            {resolved.subject}
          </h3>
          {resolved.notes && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              {resolved.notes}
            </p>
          )}
        </div>

        {/* Status Indicator Pill */}
        <div className="flex items-center gap-2 shrink-0">
          {isExam && isCurrent && (
            <span className="inline-flex items-center gap-1.5 bg-rose-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full animate-pulse shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
              EXAM IN PROGRESS
            </span>
          )}
          {!isExam && isCurrent && (
            <span className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full animate-pulse shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
              LIVE NOW
            </span>
          )}
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 text-[11px] font-bold bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
              <CheckCircle2 size={12} className="text-emerald-500" />
              Completed
            </span>
          )}
          {isBreak && (
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-xl text-amber-700 dark:text-amber-300">
              <Coffee size={17} />
            </div>
          )}
          {isSelfStudy && (
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl text-emerald-700 dark:text-emerald-300">
              <BookOpen size={17} />
            </div>
          )}
        </div>
      </div>

      {/* Classroom & Faculty Details (for resolved regular lecture or filtered batch) */}
      {!isBreak && (!item.batches || userBatch !== 'ALL') && (
        <div className="mt-3.5 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          {resolved.room && (
            <div className="flex items-center gap-1.5 bg-slate-100/90 dark:bg-slate-800 px-2.5 py-1 rounded-xl font-bold text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-transparent shadow-2xs">
              <MapPin size={13} className="text-indigo-500 shrink-0" /> 
              <span>{resolved.room}</span>
            </div>
          )}
          {resolved.teacher && (
            <div className="flex items-center gap-1.5">
              <User size={13} className="text-slate-400 shrink-0" /> 
              <span className="font-semibold text-slate-700 dark:text-slate-300">{resolved.teacher}</span>
              {resolved.initials && (
                <span className="text-slate-400 text-[11px]">({resolved.initials})</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Switcher for Filtered Batch View */}
      {!isBreak && item.batches && userBatch !== 'ALL' && otherBatch && onChangeUserBatch && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-400 font-semibold truncate mr-2">
            Parallel: {otherBatch.id} ({otherBatch.sub} in {otherBatch.room})
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeUserBatch(otherBatch.id as BatchPreference);
            }}
            className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer shrink-0 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-200/50 dark:border-indigo-900/40"
          >
            Switch to {otherBatch.id} →
          </button>
        </div>
      )}

      {/* Full Batch Division Component (when userBatch === 'ALL') */}
      {item.batches && userBatch === 'ALL' && (
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Lab Batches (Tap to Switch)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {item.batches.map(b => (
              <div 
                key={b.id} 
                id={`batch-card-${b.id.replace(/[\s.]+/g, '-').toLowerCase()}`}
                onClick={(e) => {
                  if (onChangeUserBatch) {
                    e.stopPropagation();
                    onChangeUserBatch(b.id as BatchPreference);
                  }
                }}
                className="text-xs p-3 rounded-2xl border bg-white/85 dark:bg-slate-800/70 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/50 border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all cursor-pointer group shadow-2xs"
                title={`Click to set your batch to ${b.id}`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-extrabold text-xs px-2 py-0.5 rounded-md bg-indigo-600 text-white shadow-xs">
                    {b.id}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                    <MapPin size={11} className="text-indigo-500" />
                    {b.room}
                  </span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white mt-1 truncate">
                  {b.sub}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
                  <span className="truncate flex items-center gap-1">
                    <User size={11} className="text-slate-400 shrink-0" />
                    {b.teacher}
                  </span>
                  <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Filter →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

