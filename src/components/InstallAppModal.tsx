import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Smartphone, 
  Share, 
  PlusSquare, 
  X, 
  CheckCircle2, 
  Sparkles,
  ChevronRight,
  MonitorSmartphone,
  Bell
} from 'lucide-react';
import { requestPhoneNotificationPermission } from '../utils/notifications';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: BeforeInstallPromptEvent | null;
  onInstalled?: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstalled
}) => {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect iOS devices
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isAppleDevice);

    // Detect if already installed/standalone
    const standaloneMode = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standaloneMode);
  }, []);

  if (!isOpen || isStandalone) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        // Prompt for notification permission right upon downloading/installing
        try {
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
            await requestPhoneNotificationPermission();
          }
        } catch (e) {
          // ignore error
        }
        if (onInstalled) onInstalled();
        onClose();
      }
    } catch (err) {
      console.error('PWA install prompt error:', err);
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <div 
      id="install-modal-backdrop" 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/45 dark:bg-black/65 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        id="install-modal-card"
        className="w-full sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-t sm:border border-slate-200/60 dark:border-slate-800/70 rounded-t-[2.5rem] sm:rounded-[2.25rem] p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] transition-all relative overflow-hidden max-h-[90vh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Top Accent Bar */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mt-2 sm:hidden"></div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install prompt"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header: App Icon & Badge */}
        <div className="flex items-center gap-3.5 mt-2 sm:mt-0 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0 border border-indigo-300/30">
            <span className="font-black font-mono tracking-tighter text-2xl select-none">
              TT
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                PU Timetable App
              </h2>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300/50 dark:border-emerald-800/60">
                <Sparkles size={10} />
                PWA
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Parul University · Section QC 1 (CSE-AIDS)
            </p>
          </div>
        </div>

        {/* Benefits Pill Badges */}
        <div className="grid grid-cols-2 gap-2 my-4">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs">
            <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200">1-Tap Home Screen</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs">
            <Bell size={15} className="text-indigo-500 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200">10m Class Alerts</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs">
            <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200">Works Full-Screen</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs">
            <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200">Live Clock Ticking</span>
          </div>
        </div>

        {/* Platform Specific Instructions */}
        {isIOS ? (
          /* iOS Step-by-Step Guide */
          <div className="bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 rounded-2xl p-4 my-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-300 mb-3 flex items-center gap-1.5">
              <Smartphone size={14} />
              How to install on iPhone / iPad (Safari)
            </h3>
            <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong className="text-indigo-600 dark:text-indigo-400 font-bold inline-flex items-center gap-1">Share <Share size={12} className="inline" /></strong> button in Safari's bottom toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll down the share sheet and tap <strong className="text-indigo-600 dark:text-indigo-400 font-bold inline-flex items-center gap-1">Add to Home Screen <PlusSquare size={12} className="inline" /></strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Tap <strong className="text-indigo-600 dark:text-indigo-400 font-bold">Add</strong> in the top-right corner to finish.
                </span>
              </li>
            </ol>
          </div>
        ) : deferredPrompt ? (
          /* Direct Android / Chrome PWA 1-Click Install Button */
          <div className="my-5">
            <button
              type="button"
              onClick={handleInstallClick}
              disabled={isInstalling}
              className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
            >
              <Download size={18} />
              <span>{isInstalling ? 'Installing...' : 'Install App to Home Screen'}</span>
            </button>
            <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 mt-2 font-medium">
              Installs securely via browser standard PWA · No Google Play required
            </p>
          </div>
        ) : (
          /* Generic Mobile / Desktop Browser Instructions */
          <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 my-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
              <MonitorSmartphone size={14} />
              Add to Home Screen
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              Open your browser menu (tap the <strong className="font-bold">⋮</strong> or <strong className="font-bold">Share</strong> icon) and choose <strong className="text-indigo-600 dark:text-indigo-400 font-bold">"Install app"</strong> or <strong className="text-indigo-600 dark:text-indigo-400 font-bold">"Add to Home screen"</strong>.
            </p>
          </div>
        )}

        {/* Action Footer */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-center"
          >
            Maybe Later
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-95 transition-opacity cursor-pointer text-center flex items-center justify-center gap-1"
          >
            <span>Got It</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
