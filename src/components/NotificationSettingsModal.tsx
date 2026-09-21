import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Smartphone, 
  X, 
  Sparkles, 
  Share,
  Music2
} from 'lucide-react';
import { playNotificationChime } from '../utils/sound';
import { 
  requestPhoneNotificationPermission, 
  getNotificationPermissionStatus,
  showPhoneSystemNotification 
} from '../utils/notifications';
import { subscribeToCloudWebPush, sendTestCloudPush } from '../utils/webPush';
import { GenderMode } from '../types';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: (val: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
  onTestNotification: (threshold: 10 | 5) => void;
  simulatedSlot?: { dayIdx: number; timeMinutes: number; label: string } | null;
  onSelectSimulatedSlot?: (slot: { dayIdx: number; timeMinutes: number; label: string }) => void;
  onResetSimulatedSlot?: () => void;
  genderMode?: GenderMode;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  notificationsEnabled,
  onToggleNotifications,
  soundEnabled,
  onToggleSound,
  onTestNotification,
  simulatedSlot,
  onSelectSimulatedSlot,
  onResetSimulatedSlot,
  genderMode = 'male',
}) => {
  const isFemale = genderMode === 'female';
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [isSendingCloudTest, setIsSendingCloudTest] = useState<boolean>(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<string>('');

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
      // Connect to Google Cloud Web Push
      await subscribeToCloudWebPush();
      await showPhoneSystemNotification(
        'PU Timetable • Alerts Active',
        '📍 Section QC 1\n⏳ You will receive professional timer alerts 10m & 5m before classes.',
        'perm-active',
        false
      );
    }
  };

  const handleSendCloudPushTest = async (threshold: 10 | 5 = 10) => {
    setIsSendingCloudTest(true);
    setCloudStatusMsg(`Sending ${threshold}m cloud push via Google Push Server...`);
    try {
      const result = await sendTestCloudPush(threshold);
      if (result.success) {
        setCloudStatusMsg(`✅ ${threshold}m Cloud push sent! Lock your phone screen right now to see it!`);
      } else {
        setCloudStatusMsg(`⚠️ ${result.message || 'Push failed'}`);
      }
    } catch (e: any) {
      setCloudStatusMsg('⚠️ Could not connect to push server');
    } finally {
      setIsSendingCloudTest(false);
      setTimeout(() => setCloudStatusMsg(''), 6000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 dark:bg-black/65 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[2.25rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] border border-slate-200/60 dark:border-slate-800/70 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-800/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Bell size={19} />
            </div>
            <div>
              <h3 id="notification-settings-title" className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Class Reminders
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Professional alerts with timer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-all cursor-pointer active:scale-95"
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Phone Lock Screen & Background Alerts (Hero Card) */}
          <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Smartphone size={16} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    Phone Lock-Screen Alerts
                  </h4>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Delivered with live countdown & room details
                  </span>
                </div>
              </div>

              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                permission === 'granted'
                  ? (isFemale ? 'bg-pink-100 text-rose-700 dark:bg-pink-950/70 dark:text-pink-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300')
                  : permission === 'denied'
                  ? (isFemale ? 'bg-pink-50 text-rose-600 dark:bg-pink-950/60 dark:text-pink-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300')
                  : (isFemale ? 'bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300')
              }`}>
                {permission === 'granted' ? (isFemale ? '🌸 Active' : 'Active') : permission === 'denied' ? (isFemale ? 'Disabled' : 'Blocked') : 'Enable'}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Receive structured alerts on your phone lock screen at <strong>10 mins</strong> and <strong>5 mins</strong> before each class.
            </p>

            {permission !== 'granted' && permission !== 'unsupported' ? (
              <button
                type="button"
                onClick={handleEnablePhoneNotifications}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck size={15} />
                <span>Enable Phone Lock-Screen Alerts</span>
              </button>
            ) : null}

            {/* iOS/iPhone Notice if not in Standalone PWA mode */}
            {isIOS && !isStandalone && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900/50 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                <div className="font-black flex items-center gap-1.5">
                  <Share size={13} />
                  <span>iPhone Setup:</span>
                </div>
                <p className="leading-snug">
                  Apple requires adding to Home Screen for background alerts. In Safari, tap <strong>Share</strong> → <strong>"Add to Home Screen"</strong>, then open from your Home Screen.
                </p>
              </div>
            )}
          </div>

          {/* Master Schedule Notifications Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60">
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                Class Reminders
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Automatic alerts before lectures & labs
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

          {/* Calm Sound Toggle & Preview */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {soundEnabled ? (
                  <Volume2 size={17} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                ) : (
                  <VolumeX size={17} className="text-slate-400 shrink-0" />
                )}
                <div>
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Soothing Audio Chime
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Peaceful ambient harmonic tone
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

            {soundEnabled && (
              <button
                type="button"
                onClick={() => playNotificationChime('standard')}
                className="w-full py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Music2 size={13} className="text-indigo-500" />
                <span>Play Sample Soothing Chime</span>
              </button>
            )}
          </div>

          {/* Test Labs & Live Alerts Simulation */}
          {onSelectSimulatedSlot && (
            <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>🧪 Test Labs & Live Alerts</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Simulate live lab sessions & pre-class countdowns
                  </p>
                </div>
                {simulatedSlot && onResetSimulatedSlot && (
                  <button
                    type="button"
                    onClick={onResetSimulatedSlot}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    Reset ↺
                  </button>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Simulate Live Labs:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onSelectSimulatedSlot({ dayIdx: 2, timeMinutes: 12 * 60 + 35, label: 'Tuesday 12:35 PM (WD / EEE Lab)' })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        simulatedSlot?.dayIdx === 2
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
                      }`}
                    >
                      Tue (WD/EEE Lab)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSimulatedSlot({ dayIdx: 5, timeMinutes: 12 * 60 + 35, label: 'Friday 12:35 PM (PPS / WD Lab)' })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        simulatedSlot?.dayIdx === 5
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
                      }`}
                    >
                      Fri (PPS/WD Lab)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSimulatedSlot({ dayIdx: 6, timeMinutes: 10 * 60, label: 'Saturday 10:00 AM (EEE / PPS Lab)' })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        simulatedSlot?.dayIdx === 6
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
                      }`}
                    >
                      Sat (EEE/PPS Lab)
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Simulate Pre-Class Countdown Alerts:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onSelectSimulatedSlot({ dayIdx: 1, timeMinutes: 9 * 60 + 20, label: '10m before upcoming lecture' })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        simulatedSlot?.label?.includes('10m before')
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border border-amber-200/60 dark:border-amber-900/40'
                      }`}
                    >
                      ⏰ 10m Pre-Class Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSimulatedSlot({ dayIdx: 1, timeMinutes: 9 * 60 + 25, label: '5m before upcoming lecture' })}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        simulatedSlot?.label?.includes('5m before')
                          ? (isFemale ? 'bg-pink-600 text-white shadow-xs' : 'bg-rose-600 text-white shadow-xs')
                          : (isFemale 
                              ? 'bg-pink-50 dark:bg-pink-950/50 text-rose-700 dark:text-pink-300 hover:bg-pink-100 border border-pink-200/60 dark:border-pink-900/40' 
                              : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200/60 dark:border-rose-900/40')
                      }`}
                    >
                      {isFemale ? '🌸 5m Class Alert' : '⚡ 5m Urgent Alert'}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Direct Device Notifications (Lock Screen):
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onTestNotification(10)}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/40"
                    >
                      🔔 Send 10m Test Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => onTestNotification(5)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                        isFemale
                          ? 'bg-pink-50 dark:bg-pink-950/60 text-rose-700 dark:text-pink-300 hover:bg-pink-100 border border-pink-200/60 dark:border-pink-900/40'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200/60 dark:border-rose-900/40'
                      }`}
                    >
                      {isFemale ? '🌸 Send 5m Alert' : '⚡ Send 5m Urgent Alert'}
                    </button>
                  </div>
                </div>

                {/* Cloud Web Push Section (Works When Closed) */}
                <div className="pt-2.5 mt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1.5 flex items-center gap-1">
                    <Sparkles size={11} />
                    <span>Google Cloud Push (Works When App is Closed):</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSendCloudPushTest(10)}
                      disabled={isSendingCloudTest}
                      className="py-2.5 px-3 rounded-xl text-xs font-black cursor-pointer transition-all bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs flex items-center justify-center gap-1.5 active:scale-98 disabled:opacity-60"
                    >
                      <Smartphone size={13} />
                      <span>⏳ Test 10m Push</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendCloudPushTest(5)}
                      disabled={isSendingCloudTest}
                      className="py-2.5 px-3 rounded-xl text-xs font-black cursor-pointer transition-all bg-linear-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-xs flex items-center justify-center gap-1.5 active:scale-98 disabled:opacity-60"
                    >
                      <Smartphone size={13} />
                      <span>⚡ Test 5m Push</span>
                    </button>
                  </div>
                  {cloudStatusMsg && (
                    <p className="text-[10px] text-center font-bold text-indigo-600 dark:text-indigo-400 mt-2 animate-in fade-in">
                      {cloudStatusMsg}
                    </p>
                  )}
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 text-center mt-1.5">
                    Powered by Google FCM · Wakes your phone screen even when Chrome is completely closed!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Note about Recess */}
          <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <Sparkles size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>Smart Schedule:</strong> Recess breaks and holidays are completely excluded, keeping your alerts peaceful and clean.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50/90 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`w-full py-2.5 px-4 rounded-2xl text-white text-xs font-black transition-all cursor-pointer active:scale-98 shadow-sm ${
              isFemale 
                ? 'bg-linear-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-pink-500/20' 
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
