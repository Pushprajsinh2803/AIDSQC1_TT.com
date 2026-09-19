import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Smartphone, 
  Laptop, 
  X, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  Share,
  Timer
} from 'lucide-react';
import { playNotificationChime } from '../utils/sound';
import { 
  requestPhoneNotificationPermission, 
  getNotificationPermissionStatus,
  showPhoneSystemNotification 
} from '../utils/notifications';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: (val: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
  onTestNotification: (threshold: 10 | 5) => void;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  notificationsEnabled,
  onToggleNotifications,
  soundEnabled,
  onToggleSound,
  onTestNotification,
}) => {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setPermission(getNotificationPermissionStatus());

    const ua = window.navigator.userAgent.toLowerCase();
    const iOS = /iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iOS);

    const standalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEnablePhoneNotifications = async () => {
    const res = await requestPhoneNotificationPermission();
    setPermission(res);

    if (res === 'granted') {
      playNotificationChime('standard');
      // Show immediate lock screen verification notification
      await showPhoneSystemNotification(
        '🔔 Phone Notifications Enabled!',
        'You will now get alerts on your lock screen 10 mins & 5 mins before every class.',
        'perm-test',
        false
      );
    }
  };

  // 5-second delayed test so student can lock phone or switch apps to test background
  const handleDelayedBackgroundTest = () => {
    let timeLeft = 5;
    setCountdown(timeLeft);

    const timer = setInterval(() => {
      timeLeft -= 1;
      if (timeLeft <= 0) {
        clearInterval(timer);
        setCountdown(null);
        showPhoneSystemNotification(
          '⚡ 5m Alert: Web Designing (WD)',
          'Starts in 5 minutes · Room N-208 · Banoth Ravindar',
          'test-delayed-bg',
          true
        );
        if (soundEnabled) {
          playNotificationChime('urgent');
        }
      } else {
        setCountdown(timeLeft);
      }
    }, 1000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Bell size={20} />
            </div>
            <div>
              <h3 id="notification-settings-title" className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Class Reminders
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lock screen & background alerts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Active Countdown Banner for Background Test */}
          {countdown !== null && (
            <div className="p-4 rounded-2xl bg-indigo-600 text-white shadow-lg animate-pulse flex items-center gap-3">
              <Timer size={24} className="shrink-0" />
              <div className="text-xs">
                <p className="font-extrabold text-sm">
                  Lock your phone screen NOW! ({countdown}s)
                </p>
                <p className="opacity-90 mt-0.5">
                  The test alert will fire on your lock screen when countdown reaches 0.
                </p>
              </div>
            </div>
          )}

          {/* Phone Lock Screen & Background Alerts (Hero Card) */}
          <div className="p-4 rounded-2xl bg-linear-to-br from-indigo-500/10 via-slate-50 to-blue-500/5 dark:from-indigo-950/40 dark:via-slate-800/40 dark:to-blue-950/20 border border-indigo-200/80 dark:border-indigo-800/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Smartphone size={15} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    Phone Lock Screen Alerts
                  </h4>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Works when phone is locked or app is closed
                  </span>
                </div>
              </div>

              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                permission === 'granted'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : permission === 'denied'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
              }`}>
                {permission === 'granted' ? 'Active' : permission === 'denied' ? 'Blocked' : 'Action Needed'}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Receive pop-up alerts on your phone's lock screen & notification tray (just like <strong>WhatsApp</strong> and <strong>YouTube</strong>) at 10 mins and 5 mins before class.
            </p>

            {permission !== 'granted' && permission !== 'unsupported' ? (
              <button
                type="button"
                onClick={handleEnablePhoneNotifications}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck size={16} />
                <span>Enable Phone Lock-Screen Alerts</span>
              </button>
            ) : permission === 'granted' ? (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDelayedBackgroundTest}
                  className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Timer size={14} />
                  <span>Test on Lock Screen (5s)</span>
                </button>
              </div>
            ) : null}

            {/* iOS/iPhone Notice if not in Standalone PWA mode */}
            {isIOS && !isStandalone && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                <div className="font-black flex items-center gap-1">
                  <Share size={13} />
                  <span>iPhone Setup Requirement:</span>
                </div>
                <p className="leading-snug">
                  Apple requires adding to Home Screen for background notifications. Tap <strong>Share</strong> in Safari, choose <strong>"Add to Home Screen"</strong>, then open from your home screen.
                </p>
              </div>
            )}
          </div>

          {/* In-App Popup Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                In-App Popups
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Visual countdown banner while inside the app
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              onClick={() => onToggleNotifications(!notificationsEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              {soundEnabled ? (
                <Volume2 size={17} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
              ) : (
                <VolumeX size={17} className="text-slate-400 shrink-0" />
              )}
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Audio Chime
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Play tone when alert triggers
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={() => {
                const next = !soundEnabled;
                onToggleSound(next);
                if (next) playNotificationChime('standard');
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                soundEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Quick Preview Test Buttons */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Preview In-App Cards
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onTestNotification(10);
                  onClose();
                }}
                className="p-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800/80 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">10m Warning</span>
                  <Bell size={13} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Standard pre-class notice
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onTestNotification(5);
                  onClose();
                }}
                className="p-3 rounded-2xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-800/80 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-rose-700 dark:text-rose-300">5m Alert</span>
                  <Zap size={13} className="text-rose-500 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Urgent start alert
                </p>
              </button>
            </div>
          </div>

          {/* Note about Recess */}
          <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <Sparkles size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>Smart Schedule:</strong> Recess breaks and holidays are automatically excluded from alerts, keeping your notifications clean and relevant.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-black transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
