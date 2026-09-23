import React from 'react';
import { Clock, MapPin, User, CheckCircle2, AlertCircle, Sparkles, Layers, Coffee, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { TimetableCard } from './TimetableCard';
import { TimetableItem, BatchPreference, ClassStatus, GenderMode, ScheduleMode } from '../types';
import { timeToMinutes, resolveItemForBatch } from '../data/timetable';

interface TodayViewProps {
  schedule: TimetableItem[];
  currentClass: TimetableItem | null;
  nextClass: TimetableItem | null;
  currentTimeInMinutes: number;
  now: Date;
  userBatch: BatchPreference;
  onChangeUserBatch: (b: BatchPreference) => void;
  onOpenDetails: (item: TimetableItem) => void;
  genderMode?: GenderMode;
  activeScheduleMode?: ScheduleMode;
  onOpenEligibilityModal?: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  schedule,
  currentClass,
  nextClass,
  currentTimeInMinutes,
  now,
  userBatch,
  onChangeUserBatch,
  onOpenDetails,
  genderMode = 'male',
  activeScheduleMode = 'regular_qc1',
  onOpenEligibilityModal,
}) => {
  const holidayItem = schedule.find(item => item.type === 'Holiday');
  const isHoliday = !!holidayItem;
  const isSunday = schedule.length === 0;

  // Resolve current and next class according to user's selected batch in realtime
  const resolvedCurrent = React.useMemo(() => {
    if (!currentClass) return null;
    return resolveItemForBatch(currentClass, userBatch);
  }, [currentClass, userBatch]);

  const resolvedNext = React.useMemo(() => {
    if (!nextClass) return null;
    return resolveItemForBatch(nextClass, userBatch);
  }, [nextClass, userBatch]);

  // Compute countdown to next class
  const nextClassCountdown = React.useMemo(() => {
    if (!nextClass) return null;
    const [targetHour, targetMin] = nextClass.start.split(':').map(Number);
    const targetDate = new Date(now);
    targetDate.setHours(targetHour, targetMin, 0, 0);

    const diffMs = targetDate.getTime() - now.getTime();
    if (diffMs <= 0) return null;

    const totalSecs = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    return { hours, mins, secs, totalSecs };
  }, [nextClass, now]);

  // Compute remaining time & progress of current class
  const currentClassProgress = React.useMemo(() => {
    if (!currentClass) return null;
    const startMins = timeToMinutes(currentClass.start);
    const endMins = timeToMinutes(currentClass.end);
    const duration = endMins - startMins;
    if (duration <= 0) return null;

    const elapsed = currentTimeInMinutes - startMins;
    const percent = Math.min(100, Math.max(0, Math.round((elapsed / duration) * 100)));
    const remainingMins = Math.max(0, endMins - currentTimeInMinutes);

    return { percent, remainingMins };
  }, [currentClass, currentTimeInMinutes]);

  // Schedule statistics (Recess/Break, Library/Self-Study, and Holidays are strictly excluded from lecture counts)
  const completedClassesCount = schedule.filter(item => 
    item.type !== 'Holiday' && item.type !== 'Break' && item.type !== 'Self' && timeToMinutes(item.end) <= currentTimeInMinutes
  ).length;

  const totalClassesCount = schedule.filter(item => 
    item.type !== 'Holiday' && item.type !== 'Break' && item.type !== 'Self'
  ).length;

  return (
    <div id="today-view-container" className="space-y-5">
      {/* Date & Batch Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/85 backdrop-blur-md dark:bg-slate-900/90 p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)]">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            {genderMode === 'female' && <span className="text-xs">🌸</span>}
            <span>{now.toLocaleDateString('en-US', { weekday: 'long' })}</span>
          </span>
          <h2 id="today-date-heading" className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </h2>
        </div>

        {/* Quick Batch Filter / Exam Notice */}
        {activeScheduleMode === 'exam' ? (
          <div className="inline-flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-3 py-1.5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 text-xs font-black self-start sm:self-auto">
            <span>🎯 All Batches · Mid Sem Exam</span>
          </div>
        ) : (
          <div className="flex items-center self-start sm:self-auto gap-1 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs">
            <Layers size={13} className="text-slate-400 ml-1.5 mr-0.5" />
            <span className="text-[11px] font-bold text-slate-400 mr-1 hidden sm:inline">Batch:</span>
            {(['ALL', 'QC 1.1', 'QC 1.2'] as BatchPreference[]).map(b => (
              <button
                key={b}
                id={`today-batch-filter-${b.toLowerCase().replace(/[\s.]+/g, '-')}`}
                type="button"
                onClick={() => onChangeUserBatch(b)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  userBatch === b
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{b === 'ALL' ? 'All' : b}</span>
                <span className="hidden sm:inline">{b === 'ALL' ? 'All Batches' : b}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mid Sem / Division Announcement Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.03)]">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shrink-0 text-base sm:text-lg shadow-2xs mt-0.5 sm:mt-0 ${
            activeScheduleMode === 'exam' 
              ? 'bg-rose-50 dark:bg-rose-950/80 border border-rose-200/70 dark:border-rose-900/50 text-rose-600 dark:text-rose-400' 
              : activeScheduleMode === 'cse_aids_6'
                ? 'bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200/70 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400'
                : 'bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/50 text-slate-600 dark:text-slate-300'
          }`}>
            {activeScheduleMode === 'exam' ? '🎯' : activeScheduleMode === 'cse_aids_6' ? '📚' : '🗓️'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
                {activeScheduleMode === 'exam'
                  ? 'Mid Sem Exam Mode'
                  : activeScheduleMode === 'cse_aids_6'
                    ? 'Division 1B_CSE-AIDS 6 Mode'
                    : 'Section QC 1 Regular Mode'}
              </span>
              <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700">
                24 Sep – 02 Oct
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug break-words">
              {activeScheduleMode === 'exam'
                ? 'Exam timetable (02:45 PM – 04:15 PM) · Reverts to QC 1 after 2 Oct'
                : activeScheduleMode === 'cse_aids_6'
                  ? 'Non-eligible division timetable · Reverts to QC 1 after 2 Oct'
                  : 'Standard timetable for Section QC 1'}
            </p>
          </div>
        </div>

        {onOpenEligibilityModal && (
          <button
            type="button"
            id="today-change-status-btn"
            onClick={onOpenEligibilityModal}
            className="self-end sm:self-auto text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 px-3 py-1 rounded-xl bg-indigo-50/90 hover:bg-indigo-100/90 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200/70 dark:border-indigo-900/50 transition-all cursor-pointer shadow-2xs shrink-0"
          >
            Change Status ↺
          </button>
        )}
      </div>

      {/* Responsive Grid: Split Dashboard on Desktop, Stack on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Heroes & Live Widgets (Sticky on Desktop) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          {/* Hero 1: Happening Now Card */}
          {currentClass && resolvedCurrent ? (
            <motion.div
              id="current-class-hero"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => currentClass.type !== 'Break' && currentClass.type !== 'Self' && onOpenDetails(currentClass)}
              className="bg-linear-to-br from-indigo-600 to-indigo-700 dark:from-indigo-700 dark:to-indigo-900 rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 text-white shadow-xl shadow-indigo-200/60 dark:shadow-none relative overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
            >
              {/* Subtle decorative background circle */}
              <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />

              <div className="flex items-center justify-between mb-2">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                  <span className={`w-2 h-2 rounded-full ${genderMode === 'female' ? 'bg-pink-300' : 'bg-emerald-400'} animate-ping`} />
                  <span>{genderMode === 'female' ? '🌸 Active Now' : 'Happening Now'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {resolvedCurrent.batchId && (
                    <span className="bg-white text-indigo-800 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                      {resolvedCurrent.batchId}
                    </span>
                  )}
                  <span className="bg-white/20 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    {currentClass.type}
                  </span>
                </div>
              </div>

              <h3 className="text-xl sm:text-3xl font-black mb-2 tracking-tight break-words">
                {resolvedCurrent.subject}
              </h3>

              {/* Teacher & Location Meta */}
              <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold text-indigo-100">
                <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
                  <Clock size={13} /> {currentClass.start} – {currentClass.end}
                </div>
                {resolvedCurrent.room && (
                  <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
                    <MapPin size={13} /> {resolvedCurrent.room}
                  </div>
                )}
                {resolvedCurrent.teacher && (
                  <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
                    <User size={13} /> {resolvedCurrent.teacher}
                  </div>
                )}
              </div>

              {/* Interactive Realtime Lab Batch Switcher inside Hero */}
              {currentClass.batches && (
                <div className="mb-4 p-3 bg-black/25 backdrop-blur-md rounded-2xl border border-white/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-200 flex items-center gap-1">
                      <Layers size={11} /> Realtime Lab Batches:
                    </span>
                    <div className="flex gap-1 bg-black/30 p-0.5 rounded-xl">
                      {(['ALL', 'QC 1.1', 'QC 1.2'] as BatchPreference[]).map(b => (
                        <button
                          key={b}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangeUserBatch(b);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                            userBatch === b ? 'bg-white text-indigo-900 shadow-xs' : 'text-indigo-200 hover:text-white'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {currentClass.batches.map(b => {
                      const isCurrentSelected = userBatch === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangeUserBatch(b.id as BatchPreference);
                          }}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            isCurrentSelected 
                              ? 'bg-white/25 border-white text-white font-bold ring-2 ring-white/60 shadow-xs'
                              : 'bg-black/20 border-white/10 text-indigo-100 hover:bg-black/30'
                          }`}
                        >
                          <div className="flex justify-between items-center text-[10px] font-black opacity-85 mb-0.5">
                            <span className="bg-indigo-500/70 px-1.5 py-0.2 rounded">{b.id}</span>
                            <span>{b.room}</span>
                          </div>
                          <p className="font-extrabold text-xs text-white truncate">{b.sub}</p>
                          <p className="text-[10px] opacity-75 truncate">{b.teacher}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Progress Bar within Class */}
              {currentClassProgress && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-indigo-100">
                    <span>{currentClassProgress.percent}% completed</span>
                    <span>{currentClassProgress.remainingMins} mins left</span>
                  </div>
                  <div className="w-full bg-black/25 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${currentClassProgress.percent}%` }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          ) : isHoliday ? (
            <div className="p-6 rounded-[2rem] bg-linear-to-b from-indigo-50/90 to-purple-50/80 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/40 text-center space-y-2 shadow-xs">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-xs">
                <Sparkles size={24} />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles size={12} /> Official College Holiday
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                {now.getDay() === 6 
                  ? `${Math.ceil(now.getDate() / 7) === 1 ? '1st' : '3rd'} Saturday College Holiday` 
                  : now.getDay() === 3 
                    ? "Wednesday College Holiday"
                    : (holidayItem?.subject || "College Holiday")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                {now.getDay() === 6
                  ? "Every 1st and 3rd Saturday of the month is an official college holiday. Enjoy your relaxing weekend!"
                  : "No regular lectures scheduled today. Take time to relax or review subjects!"}
              </p>
            </div>
          ) : isSunday ? (
            <div className="p-6 rounded-[2rem] bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-1.5">
              <p className="text-lg font-black text-slate-800 dark:text-white">Happy Sunday! ☀️</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">College campus is closed. See you on Monday!</p>
            </div>
          ) : (
            <div className="p-5 rounded-[2rem] bg-white/85 backdrop-blur-md dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-3.5 shadow-xs">
              <div className="p-2.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0 border border-slate-200/60 dark:border-transparent">
                <Clock size={20} />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-white">
                  {currentTimeInMinutes > timeToMinutes("16:20") 
                    ? "All classes finished for today ✨" 
                    : currentTimeInMinutes < timeToMinutes("09:30")
                      ? "Classes start at 09:30 AM"
                      : "No active lecture or lab right now"}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {currentTimeInMinutes > timeToMinutes("16:20")
                    ? "Great work today! Rest up for tomorrow."
                    : "Check your upcoming schedule below."}
                </p>
              </div>
            </div>
          )}

          {/* Hero 2: Next Class Countdown Banner */}
          {nextClass && resolvedNext && (
            <motion.div
              id="next-class-countdown-banner"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => onOpenDetails(nextClass)}
              className="p-3.5 sm:p-5 rounded-2xl sm:rounded-[1.8rem] bg-linear-to-r from-amber-500/10 via-amber-500/5 to-white/60 dark:bg-none dark:bg-slate-900/90 border border-amber-300/80 dark:border-amber-800/60 shadow-xs cursor-pointer active:scale-[0.99] transition-transform backdrop-blur-xs"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Clock size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded-md">
                        Up Next at {nextClass.start}
                      </span>
                      {resolvedNext.batchId && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">
                          {resolvedNext.batchId}
                        </span>
                      )}
                      {resolvedNext.room && (
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          {resolvedNext.room}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white mt-1">
                      {resolvedNext.subject}
                    </h4>
                  </div>
                </div>

                {/* Countdown Badge */}
                {nextClassCountdown && (
                  <div className="text-right shrink-0 bg-white/90 dark:bg-slate-800 px-3 py-2 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 shadow-2xs">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Starts in
                    </p>
                    <p className="text-sm font-black text-amber-600 dark:text-amber-400 tabular-nums">
                      {nextClassCountdown.hours > 0 ? `${nextClassCountdown.hours}h ` : ''}
                      {nextClassCountdown.mins}m {nextClassCountdown.secs}s
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Desktop Daily Insights Card */}
          <div className="hidden lg:block bg-white/85 backdrop-blur-md dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] space-y-3.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Today's Overview
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400">Total Classes</span>
                <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{totalClassesCount}</p>
              </div>
              <div className="p-3 bg-white/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400">Completed</span>
                <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{completedClassesCount}</p>
              </div>
              <div className="p-3 bg-white/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400">Lectures</span>
                <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {schedule.filter(s => s.type === 'Lecture').length}
                </p>
              </div>
              <div className="p-3 bg-white/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400">Labs & Tutorials</span>
                <p className="text-xl font-black text-purple-600 dark:text-purple-400 mt-0.5">
                  {schedule.filter(s => s.type === 'Lab' || s.type === 'Tutorial').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Complete Today's Schedule Timeline */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between mb-1 px-1">
            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              Today's Schedule Timeline
            </h3>
            {totalClassesCount > 0 && (
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50/90 dark:bg-indigo-950/60 px-2.5 py-1 rounded-xl border border-indigo-200/60 dark:border-indigo-900/50">
                {completedClassesCount} of {totalClassesCount} completed
              </span>
            )}
          </div>

          {/* Schedule List with Completed / Current / Upcoming States */}
          <div id="today-schedule-list" className="space-y-1">
            {schedule.length > 0 ? (
              schedule.map((item, i) => {
                const startM = timeToMinutes(item.start);
                const endM = timeToMinutes(item.end);

                let status: ClassStatus = 'upcoming';
                if (currentTimeInMinutes >= endM) {
                  status = 'completed';
                } else if (currentTimeInMinutes >= startM && currentTimeInMinutes < endM) {
                  status = 'current';
                }

                return (
                  <TimetableCard
                    key={`today-${item.start}-${i}`}
                    item={item}
                    status={status}
                    userBatch={userBatch}
                    onChangeUserBatch={onChangeUserBatch}
                    onOpenDetails={onOpenDetails}
                    index={i}
                  />
                );
              })
            ) : (
              <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/70 dark:border-slate-800 text-slate-400">
                <p className="text-lg font-bold text-slate-700 dark:text-slate-300">No classes scheduled for today</p>
                <p className="text-xs text-slate-400 mt-1">Enjoy your weekend break!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
