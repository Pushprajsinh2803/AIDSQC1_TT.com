import React, { useState, useEffect } from 'react';
import { 
  BellRing, 
  Sparkles, 
  Clock, 
  MapPin, 
  User, 
  CheckCircle2, 
  Share, 
  PlusSquare, 
  ArrowRight, 
  X,
  Smartphone
} from 'lucide-react';
import { getNotificationPermissionStatus } from '../utils/notifications';

interface NotificationPermissionGateProps {
  isOpen: boolean;
  isFirstTime: boolean;
  onAllow: () => Promise<void>;
  onDismiss: () => void;
  onOpenInstallModal?: () => void;
}

export const NotificationPermissionGate: React.FC<NotificationPermissionGateProps> = ({
  isOpen,
  isFirstTime,
  onAllow,
  onDismiss,
  onOpenInstallModal
}) => {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>('default');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isApple = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isApple);

    const standalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    setPermissionStatus(getNotificationPermissionStatus());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAllowClick = async () => {
    setIsSubmitting(true);
    try {
      await onAllow();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if iOS browser (not yet added to home screen where notifications work)
  const isIOSBrowser = isIOS && !isStandalone && permissionStatus === 'unsupported';

  return (
    <div 
      id="notification-gate-backdrop"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-xl animate-in fade-in duration-300"
      onClick={!isFirstTime ? onDismiss : undefined}
    >
      <div 
        id="notification-gate-card"
        className="w-full sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-t sm:border border-slate-200/70 dark:border-slate-800/80 rounded-t-[2.5rem] sm:rounded-[2.25rem] p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] transition-all relative overflow-hidden max-h-[92vh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle decorative glow */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-violet-500/15 dark:bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Mobile drag handle indicator */}
        <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Dismiss Button (for returning users or skip) */}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header Badge & Title */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-13 h-13 rounded-2xl bg-linear-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0 border border-indigo-300/30">
            <BellRing size={24} className="animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400 border border-indigo-300/40">
                {isFirstTime ? 'First-Time Setup' : 'Timetable Reminder'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug mt-0.5">
              {isFirstTime ? 'Allow Notifications to Enter' : 'Turn on Class Notifications'}
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              Parul University · Section QC 1 (CSE-AIDS)
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          {isFirstTime 
            ? 'Receive gentle 10-minute and 5-minute pre-class alerts directly on your phone lock screen so you are always on time for lectures and labs.'
            : 'Get structured alerts on your phone lock screen & status bar before your next lecture starts.'}
        </p>

        {/* Live Mockup of Professional Notification */}
        <div className="mb-4.5 p-3.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Lock-Screen Notification Preview</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">09:20 AM</span>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                MIS 1 • Starts in 10 mins (9:30 AM)
              </span>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                10m
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
              <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                <MapPin size={11} className="text-indigo-500" />
                Room N-207
              </span>
              <span className="flex items-center gap-1 truncate">
                <User size={11} className="text-slate-400" />
                Rajesh Narendra Salvi
              </span>
            </div>
          </div>
        </div>

        {/* Key Features Pill List */}
        <div className="space-y-2 mb-5">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <span><strong>10m & 5m Alerts</strong>: Pre-class timers before every lecture</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <span><strong>Lock Screen & Background</strong>: Arrives like WhatsApp messages</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <span><strong>Zero Spam</strong>: Recess break & holidays are skipped</span>
          </div>
        </div>

        {/* iOS Notice if opened in Mobile Safari */}
        {isIOSBrowser && (
          <div className="mb-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <Smartphone size={14} />
              <span>iPhone Users: Add to Home Screen</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
              Apple requires web apps to be added to the Home Screen to receive lock-screen alerts. Tap <strong className="inline-flex items-center gap-0.5">Share <Share size={10} /></strong> and <strong className="inline-flex items-center gap-0.5">Add to Home Screen <PlusSquare size={10} /></strong>.
            </p>
            {onOpenInstallModal && (
              <button
                type="button"
                onClick={() => {
                  onDismiss();
                  onOpenInstallModal();
                }}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 underline cursor-pointer"
              >
                View iOS Install Guide →
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            id="allow-notifications-gate-btn"
            onClick={handleAllowClick}
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer disabled:opacity-60"
          >
            <Sparkles size={17} />
            <span>
              {isSubmitting 
                ? 'Requesting Permission...' 
                : isFirstTime 
                  ? 'Allow Notifications & Enter' 
                  : 'Allow Notifications'}
            </span>
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            id="skip-notifications-gate-btn"
            onClick={onDismiss}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-center"
          >
            {isFirstTime ? 'Enter Without Notifications' : 'Maybe Later'}
          </button>
        </div>
      </div>
    </div>
  );
};
