import React, { useState, useEffect } from 'react';
import { Bell, Zap, MapPin, User, Clock, X, ArrowRight, Sparkles } from 'lucide-react';
import { ClassNotificationData, TimetableItem } from '../types';

interface ClassNotificationToastProps {
  notification: ClassNotificationData | null;
  onClose: () => void;
  onOpenDetails: (item: TimetableItem) => void;
  now: Date;
}

export const ClassNotificationToast: React.FC<ClassNotificationToastProps> = ({
  notification,
  onClose,
  onOpenDetails,
  now,
}) => {
  const [progress, setProgress] = useState<number>(100);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Auto-dismiss after 12 seconds
  useEffect(() => {
    if (!notification) return;
    setProgress(100);

    const duration = 12000;
    const interval = 100;
    const decrement = (interval / duration) * 100;

    const timer = setInterval(() => {
      if (!isPaused) {
        setProgress((prev) => {
          if (prev <= decrement) {
            clearInterval(timer);
            onClose();
            return 0;
          }
          return prev - decrement;
        });
      }
    }, interval);

    return () => clearInterval(timer);
  }, [notification, isPaused, onClose]);

  if (!notification) return null;

  const isUrgent = notification.thresholdMinutes === 5;

  // Real-time live seconds until class start
  const [targetHour, targetMin] = notification.startTime.split(':').map(Number);
  const targetDate = new Date(now);
  targetDate.setHours(targetHour, targetMin, 0, 0);
  const diffSecs = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));
  const displayMins = Math.floor(diffSecs / 60);
  const displaySecs = diffSecs % 60;

  return (
    <aside
      aria-label="Class starting alert"
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none px-3 sm:px-6 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] flex justify-center animate-in slide-in-from-top-4 duration-300"
    >
      <div
        role="alert"
        aria-live="assertive"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className={`pointer-events-auto w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border transition-all duration-200 overflow-hidden ${
          isUrgent
            ? 'border-rose-400/70 dark:border-rose-600/60 ring-2 ring-rose-500/20 dark:ring-rose-500/30'
            : 'border-indigo-400/60 dark:border-indigo-600/50 ring-2 ring-indigo-500/15 dark:ring-indigo-500/20'
        }`}
      >
        {/* Top Header Banner */}
        <div
          className={`px-4 py-2.5 flex items-center justify-between text-white ${
            isUrgent
              ? 'bg-linear-to-r from-rose-600 via-rose-500 to-amber-500'
              : 'bg-linear-to-r from-indigo-600 via-indigo-500 to-blue-500'
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              {isUrgent ? (
                <Zap size={14} className="text-amber-200 animate-pulse" />
              ) : (
                <Bell size={14} className="text-white" />
              )}
            </div>
            <div className="flex items-center gap-1.5 font-black text-xs tracking-wide">
              <span>{isUrgent ? '⚡ Hurry Up! Class in 5 Mins' : '🔔 Class Starts in 10 Mins'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-black bg-black/25 px-2 py-0.5 rounded-full">
              {displayMins}m {displaySecs < 10 ? `0${displaySecs}` : displaySecs}s
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/20 transition-colors text-white/90 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-4.5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                  isUrgent 
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                }`}>
                  {notification.item.type}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock size={12} />
                  Starts {notification.startTime}
                </span>
              </div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {notification.subjectName}
              </h4>
            </div>
          </div>

          {/* Room and Teacher Meta Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {notification.room && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <MapPin size={12} className="text-indigo-500 shrink-0" />
                <span>{notification.room}</span>
              </div>
            )}
            {notification.teacher && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold max-w-full truncate">
                <User size={12} className="text-indigo-500 shrink-0" />
                <span className="truncate">{notification.teacher}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onOpenDetails(notification.item);
                onClose();
              }}
              className={`flex-1 py-2 px-3.5 rounded-2xl text-xs font-black text-white flex items-center justify-center gap-1.5 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                isUrgent
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
            >
              <span>View Details</span>
              <ArrowRight size={13} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>

        {/* Auto-Dismiss Progress Bar */}
        <div className="h-1 bg-slate-100 dark:bg-slate-800 w-full overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ease-linear ${
              isUrgent ? 'bg-rose-500' : 'bg-indigo-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </aside>
  );
};
