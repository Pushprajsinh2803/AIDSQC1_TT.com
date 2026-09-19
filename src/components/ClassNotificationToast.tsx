import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Zap, MapPin, User, X, ChevronRight } from 'lucide-react';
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
  const [isAnimatingOut, setIsAnimatingOut] = useState<boolean>(false);

  // Reliable 7-second auto-dismiss with smooth exit animation
  useEffect(() => {
    if (!notification) return;
    setIsAnimatingOut(false);

    const dismissTimer = setTimeout(() => {
      setIsAnimatingOut(true);
      setTimeout(() => {
        onClose();
      }, 250);
    }, 7000);

    return () => clearTimeout(dismissTimer);
  }, [notification?.id, onClose]);

  if (!notification) return null;

  const isUrgent = notification.thresholdMinutes === 5;

  // Real-time live seconds until class start
  const [targetHour, targetMin] = notification.startTime.split(':').map(Number);
  const targetDate = new Date(now);
  targetDate.setHours(targetHour, targetMin, 0, 0);
  const diffSecs = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));
  const displayMins = Math.floor(diffSecs / 60);
  const displaySecs = diffSecs % 60;

  const handleDismiss = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
    }, 200);
  };

  const handleCardClick = () => {
    onOpenDetails(notification.item);
    handleDismiss();
  };

  return (
    <aside
      aria-label="Class notification banner"
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none px-3 sm:px-4 pt-[calc(env(safe-area-inset-top,0px)+0.5rem)] flex justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.96 }}
        animate={{
          opacity: isAnimatingOut ? 0 : 1,
          y: isAnimatingOut ? -28 : 0,
          scale: isAnimatingOut ? 0.94 : 1,
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (info.offset.y < -25 || info.velocity.y < -200) {
            handleDismiss();
          }
        }}
        onClick={handleCardClick}
        role="alert"
        aria-live="assertive"
        className={`pointer-events-auto w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border cursor-pointer select-none transition-shadow duration-200 overflow-hidden ${
          isUrgent
            ? 'border-rose-400/80 dark:border-rose-500/70 shadow-rose-500/10'
            : 'border-indigo-400/80 dark:border-indigo-500/70 shadow-indigo-500/10'
        }`}
      >
        {/* Swipe Handle Indicator for Mobile */}
        <div className="pt-1.5 pb-0.5 flex justify-center sm:hidden">
          <div className="w-8 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></div>
        </div>

        {/* Compact Notification Body */}
        <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
          {/* Left Icon Pill */}
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md text-white ${
              isUrgent
                ? 'bg-linear-to-tr from-rose-600 to-amber-500 shadow-rose-500/25 animate-pulse'
                : 'bg-linear-to-tr from-indigo-600 to-blue-500 shadow-indigo-500/25'
            }`}
          >
            {isUrgent ? <Zap size={18} /> : <Bell size={18} />}
          </div>

          {/* Center Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-md ${
                  isUrgent
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                }`}
              >
                {isUrgent ? '⚡ Starts in 5m' : '🔔 Starts in 10m'}
              </span>

              <span className="font-mono text-[10px] font-extrabold text-slate-500 dark:text-slate-400">
                {displayMins}:{displaySecs < 10 ? `0${displaySecs}` : displaySecs}
              </span>
            </div>

            <h4 className="text-sm font-black text-slate-900 dark:text-white truncate leading-snug">
              {notification.subjectName}
            </h4>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-bold truncate mt-0.5">
              {notification.room && (
                <span className="flex items-center gap-1 shrink-0 text-slate-700 dark:text-slate-200">
                  <MapPin size={11} className="text-indigo-500" />
                  {notification.room}
                </span>
              )}
              {notification.teacher && (
                <span className="flex items-center gap-1 truncate">
                  <User size={11} className="text-slate-400 shrink-0" />
                  <span className="truncate">{notification.teacher}</span>
                </span>
              )}
            </div>
          </div>

          {/* Right Action / Close */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="hidden xs:flex items-center gap-0.5 px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400">
              <span>View</span>
              <ChevronRight size={12} />
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              aria-label="Dismiss alert"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Auto-Dismiss Progress Bar: Exactly 7 seconds */}
        <div className="h-0.8 bg-slate-100 dark:bg-slate-800/80 w-full overflow-hidden">
          <div
            className={`h-full ${
              isUrgent ? 'bg-rose-500' : 'bg-indigo-500'
            }`}
            style={{
              animation: 'shrinkWidth 7s linear forwards',
            }}
          />
        </div>
      </motion.div>

      {/* Global CSS keyframe for guaranteed smooth shrink without JS interval lag */}
      <style>{`
        @keyframes shrinkWidth {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </aside>
  );
};
