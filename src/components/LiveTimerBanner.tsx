import React from 'react';
import { motion } from 'motion/react';
import { Timer, MapPin, User, ChevronRight } from 'lucide-react';
import { TimetableItem, BatchPreference, GenderMode } from '../types';
import { resolveItemForBatch } from '../data/timetable';
import { format12Hour } from '../utils/notifications';

interface LiveTimerBannerProps {
  schedule: TimetableItem[];
  effectiveNow: Date;
  userBatch: BatchPreference;
  onOpenDetails: (item: TimetableItem) => void;
  genderMode?: GenderMode;
}

export const LiveTimerBanner: React.FC<LiveTimerBannerProps> = ({
  schedule,
  effectiveNow,
  userBatch,
  onOpenDetails,
  genderMode = 'male',
}) => {
  const isFemale = genderMode === 'female';
  const nowMs = effectiveNow.getTime();

  // Find if there is an upcoming class starting within 10 minutes (600 seconds)
  const upcomingItem = React.useMemo(() => {
    for (const item of schedule) {
      if (
        item.type === 'Break' ||
        item.type === 'Holiday' ||
        item.subject.toUpperCase().includes('RECESS')
      ) {
        continue;
      }

      const [startH, startM] = item.start.split(':').map(Number);
      const startTime = new Date(effectiveNow);
      startTime.setHours(startH, startM, 0, 0);
      const diffSecs = Math.floor((startTime.getTime() - nowMs) / 1000);

      // Within 10 minutes (between 1s and 600s)
      if (diffSecs > 0 && diffSecs <= 600) {
        return { item, diffSecs, startTime };
      }
    }
    return null;
  }, [schedule, effectiveNow, nowMs]);

  if (!upcomingItem) return null;

  const { item, diffSecs } = upcomingItem;
  const resolved = resolveItemForBatch(item, userBatch);
  const isUrgent = diffSecs <= 300; // 5 minutes or less

  const minutes = Math.floor(diffSecs / 60);
  const seconds = diffSecs % 60;
  const progressPercent = Math.max(0, Math.min(100, ((600 - diffSecs) / 600) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      onClick={() => onOpenDetails(item)}
      className={`mb-4 p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border shadow-sm transition-all cursor-pointer select-none active:scale-[0.99] overflow-hidden relative backdrop-blur-md ${
        isUrgent
          ? (isFemale
              ? 'bg-linear-to-r from-pink-50/95 via-rose-50/60 to-white/95 dark:bg-none dark:bg-pink-950/30 border-pink-300/80 dark:border-pink-900/60 shadow-pink-500/10'
              : 'bg-linear-to-r from-rose-50/90 via-amber-50/50 to-white/90 dark:bg-none dark:bg-rose-950/30 border-rose-300/80 dark:border-rose-900/60 shadow-rose-500/5')
          : 'bg-linear-to-r from-indigo-50/90 via-sky-50/50 to-white/90 dark:bg-none dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-900/60 shadow-indigo-500/5'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Left: Timer Badge and Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-sm ${
              isUrgent ? (isFemale ? 'bg-linear-to-tr from-rose-500 to-pink-500 animate-pulse' : 'bg-rose-600 animate-pulse') : 'bg-indigo-600'
            }`}
          >
            <Timer size={19} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                  isUrgent
                    ? (isFemale ? 'bg-pink-100 text-rose-700 dark:bg-pink-950/70 dark:text-pink-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300')
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                }`}
              >
                {isUrgent ? (isFemale ? '🌸 Starts in 5m' : '⚡ Starts in 5m') : '⏳ Starts in 10m'}
              </span>

              <span className="font-mono text-xs font-black text-slate-900 dark:text-white">
                {minutes}m {seconds < 10 ? `0${seconds}` : seconds}s
              </span>

              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                ({format12Hour(item.start)})
              </span>
            </div>

            <h4 className="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate leading-snug">
              {resolved.subject}
            </h4>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold truncate mt-0.5">
              {resolved.room && (
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200 shrink-0">
                  <MapPin size={11} className="text-indigo-500" />
                  {resolved.room}
                </span>
              )}
              {resolved.teacher && (
                <span className="flex items-center gap-1 truncate">
                  <User size={11} className="text-slate-400 shrink-0" />
                  <span className="truncate">{resolved.teacher}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: View Details CTA */}
        <div className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
          <span className="hidden xs:inline">Details</span>
          <ChevronRight size={15} />
        </div>
      </div>

      {/* Prominent Active Countdown Progress Bar */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800/70">
        <div className="flex items-center justify-between text-[11px] font-black mb-1.5">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
            <span className={`inline-block w-2 h-2 rounded-full ${isUrgent ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
            <span>{isUrgent ? '🚨 5m Final Reminder Countdown Bar' : '⏳ 10m Notification Countdown Bar'}</span>
          </span>
          <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">
            {minutes}m {seconds < 10 ? `0${seconds}` : seconds}s remaining
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden p-0.5 border border-slate-300/60 dark:border-slate-700/60">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear shadow-xs ${
              isUrgent
                ? (isFemale ? 'bg-linear-to-r from-pink-500 via-rose-500 to-rose-600' : 'bg-linear-to-r from-amber-500 via-rose-500 to-rose-600')
                : 'bg-linear-to-r from-sky-500 via-indigo-500 to-indigo-600'
            }`}
            style={{ width: `${Math.max(3, progressPercent)}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
};
