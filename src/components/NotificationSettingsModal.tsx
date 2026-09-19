import React, { useState, useEffect } from 'react';
import { Bell, Volume2, VolumeX, ShieldCheck, Smartphone, Laptop, Check, X, Sparkles, Zap, HelpCircle } from 'lucide-react';
import { playNotificationChime } from '../utils/sound';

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

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('Notification' in window) {
      setPermission(Notification.permission);
    } else {
      setPermission('unsupported');
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const iOS = /iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iOS);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRequestSystemPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setPermission(res);
        if (res === 'granted') {
          playNotificationChime('standard');
        }
      } catch (err) {
        console.error('Notification permission error', err);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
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
                10-min & 5-min start alerts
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
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Main Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                Pre-Class Popups
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Alerts at 10 mins & 5 mins before lectures & labs
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              onClick={() => onToggleNotifications(!notificationsEnabled)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              {soundEnabled ? (
                <Volume2 size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
              ) : (
                <VolumeX size={18} className="text-slate-400 shrink-0" />
              )}
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Audio Chime
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Play gentle tone when alert triggers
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
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                soundEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* System Notification Permission */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Laptop size={14} />
                <span>System / Desktop Alerts</span>
              </span>
              <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                permission === 'granted'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : permission === 'denied'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              }`}>
                {permission === 'granted' ? 'Enabled' : permission === 'denied' ? 'Blocked' : 'Optional'}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Receive notifications even when you switch tabs or minimize the browser window.
            </p>

            {permission !== 'granted' && permission !== 'unsupported' && (
              <button
                type="button"
                onClick={handleRequestSystemPermission}
                className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
              >
                <ShieldCheck size={14} />
                <span>Allow Browser Notifications</span>
              </button>
            )}

            {isIOS && (
              <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-[11px] text-indigo-700 dark:text-indigo-300 flex items-start gap-1.5">
                <Smartphone size={14} className="shrink-0 mt-0.5" />
                <span>
                  <strong>iPhone / iOS Tip:</strong> In-app popups work automatically! For system push notifications on iOS 16.4+, add this site to your Home Screen.
                </span>
              </div>
            )}
          </div>

          {/* Test Buttons Section */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Preview & Test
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
              <strong>Smart Schedule:</strong> Recess breaks and holidays are automatically excluded from alerts, keeping your notifications clutter-free.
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
