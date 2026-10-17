import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Share, 
  PlusSquare, 
  X, 
  CheckCircle2, 
  Sparkles, 
  MonitorSmartphone, 
  Bell, 
  Apple, 
  Laptop, 
  Monitor, 
  Layers, 
  MoreVertical 
} from 'lucide-react';
import { requestPhoneNotificationPermission } from '../utils/notifications';
import { AppLogo } from './AppLogo';
import { GenderMode } from '../types';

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
  genderMode?: GenderMode;
  darkMode?: boolean;
}

type PlatformTab = 'all' | 'ios' | 'macos' | 'android' | 'windows';

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstalled,
  genderMode,
  darkMode,
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformTab>('all');
  const [detectedOS, setDetectedOS] = useState<string>('other');
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect User Operating System
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMacDevice = /macintosh|mac os x/i.test(userAgent) && !isIOSDevice;
    const isWinDevice = /windows|win32/i.test(userAgent);
    const isAndroidDevice = /android/i.test(userAgent);

    if (isIOSDevice) {
      setDetectedOS('ios');
      setSelectedPlatform('ios');
    } else if (isMacDevice) {
      setDetectedOS('macos');
      setSelectedPlatform('macos');
    } else if (isWinDevice) {
      setDetectedOS('windows');
      setSelectedPlatform('windows');
    } else if (isAndroidDevice) {
      setDetectedOS('android');
      setSelectedPlatform('android');
    } else {
      setDetectedOS('other');
      setSelectedPlatform('all');
    }

    // Detect if already installed/standalone
    const standaloneMode = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standaloneMode);
  }, [isOpen]);

  if (!isOpen || isStandalone) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        try {
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
            await requestPhoneNotificationPermission();
          }
        } catch (e) {
          // ignore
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/70 dark:bg-black/85 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        id="install-modal-card"
        className="w-full sm:max-w-lg bg-white dark:bg-slate-900 border-t sm:border border-slate-200/90 dark:border-slate-800 rounded-t-[2rem] sm:rounded-3xl p-4 sm:p-6 shadow-2xl relative flex flex-col max-h-[92dvh] sm:max-h-[90dvh] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden shrink-0" />

        {/* Ambient Glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install prompt"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Header: App Icon & Badge */}
        <div className="flex items-center gap-3 mb-3 shrink-0">
          <AppLogo size={46} genderMode={genderMode} darkMode={darkMode} className="shrink-0 drop-shadow-md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Add to Home Screen
              </h2>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                <Sparkles size={10} />
                Fast Shortcut
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              Parul University · Universal Timetable & Exam Sync
            </p>
          </div>
        </div>

        {/* Platform Selector Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 overflow-x-auto no-scrollbar shrink-0 mb-3">
          <button
            type="button"
            onClick={() => setSelectedPlatform('all')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedPlatform === 'all'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers size={12} />
            <span>All</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlatform('ios')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedPlatform === 'ios'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Apple size={12} />
            <span>iOS (iPhone/iPad)</span>
            {detectedOS === 'ios' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlatform('macos')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedPlatform === 'macos'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Laptop size={12} />
            <span>macOS</span>
            {detectedOS === 'macos' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlatform('android')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedPlatform === 'android'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone size={12} />
            <span>Android</span>
            {detectedOS === 'android' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlatform('windows')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
              selectedPlatform === 'windows'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Monitor size={12} />
            <span>Windows</span>
            {detectedOS === 'windows' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </button>
        </div>

        {/* Scrollable Downloads Area */}
        <div className="overflow-y-auto overscroll-contain pr-1 -mr-1 space-y-3 flex-1">
          {/* 1. APPLE iOS SECTION */}
          {(selectedPlatform === 'all' || selectedPlatform === 'ios') && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-rose-50/90 to-purple-50/60 dark:from-rose-950/40 dark:to-purple-950/30 border border-rose-300/70 dark:border-rose-900/60 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white shadow-xs">
                    <Apple size={11} />
                    Apple iOS
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    iPhone &amp; iPad
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Safari Shortcut
                </span>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  Add to iPhone / iPad Home Screen
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Creates a full-screen app icon on your home screen. Opens with 0 MB storage, offline timetable access, and class reminder alerts.
                </p>
              </div>

              {/* Safari Step-by-Step Instructions */}
              <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl p-3 border border-rose-200/60 dark:border-rose-900/40 text-xs">
                <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <span>📱 Add via Safari in 3 Taps:</span>
                </p>
                <ol className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span>Tap the <strong className="text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-0.5">Share <Share size={11} className="inline" /></strong> button in Safari's bottom toolbar.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span>Scroll down and tap <strong className="text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-0.5">Add to Home Screen <PlusSquare size={11} className="inline" /></strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span>Tap <strong className="text-rose-600 dark:text-rose-400 font-bold">Add</strong> at top-right to launch PU Timetable directly!</span>
                  </li>
                </ol>
              </div>

              <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                Instant setup · No App Store needed · Zero download size
              </p>
            </div>
          )}

          {/* 2. APPLE macOS SECTION */}
          {(selectedPlatform === 'all' || selectedPlatform === 'macos') && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-slate-100 to-indigo-50/70 dark:from-slate-800/80 dark:to-indigo-950/30 border border-slate-300/80 dark:border-slate-700/80 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs">
                    <Laptop size={11} />
                    Apple macOS
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    MacBook / iMac
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  Dock &amp; Desktop
                </span>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  Add to Mac Dock &amp; Launchpad
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Runs PU Timetable in a clean, distraction-free desktop window on your Mac without browser address bars.
                </p>
              </div>

              {/* 1-Tap Direct Install Button if supported by Chrome/Edge on Mac */}
              {deferredPrompt && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={isInstalling}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-extrabold text-xs tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                  >
                    <Laptop size={15} />
                    <span>{isInstalling ? 'Adding to Applications...' : 'Add to Mac Applications (1-Tap)'}</span>
                  </button>
                  <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 mt-1">
                    Direct browser install · Adds app icon to Launchpad &amp; Dock
                  </p>
                </div>
              )}

              {/* macOS Shortcut Methods */}
              <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl p-3 border border-slate-200/60 dark:border-slate-700 text-xs space-y-2">
                <div>
                  <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span>🍏 Safari on macOS Sonoma (14+):</span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    In Safari menu bar, click <strong className="font-bold text-slate-900 dark:text-white">File &gt; Add to Dock</strong>. It instantly installs as a native macOS web app icon in your Dock!
                  </p>
                </div>
                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <span>🌐 Chrome or Edge on Mac:</span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Click the <strong className="font-bold text-slate-900 dark:text-white">Install</strong> icon in the right side of the address bar, or click <strong className="font-bold text-slate-900 dark:text-white">⋮ &gt; Save and share &gt; Install PU Timetable</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3. ANDROID SECTION (HOME SCREEN SHORTCUT / PWA) */}
          {(selectedPlatform === 'all' || selectedPlatform === 'android') && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 to-teal-50/60 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-300/70 dark:border-emerald-900/60 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white shadow-xs">
                    <Smartphone size={11} />
                    Android Shortcut
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    Samsung, Pixel, OnePlus, Xiaomi
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Instant 1-Tap
                </span>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  Add to Android Home Screen
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Adds PU Timetable directly to your phone screen. Launches instantly in full-screen with offline support and class reminders!
                </p>
              </div>

              {/* 1-Tap Direct Install Button if supported by Chrome */}
              {deferredPrompt && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={isInstalling}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs tracking-wide shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                  >
                    <Smartphone size={15} />
                    <span>{isInstalling ? 'Adding to Home Screen...' : 'Add to Home Screen (1-Tap)'}</span>
                  </button>
                  <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 mt-1">
                    Direct installation · 0 MB storage · No package download needed
                  </p>
                </div>
              )}

              {/* Step-by-Step Chrome Guide */}
              <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl p-3 border border-emerald-200/60 dark:border-emerald-900/40 text-xs">
                <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <span>⚡ Quick 3-Tap Shortcut via Chrome:</span>
                </p>
                <ol className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span>Tap the <strong className="text-emerald-700 dark:text-emerald-400 font-bold inline-flex items-center gap-0.5">Three Dots <MoreVertical size={11} className="inline" /></strong> menu at top-right of Chrome.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span>Select <strong className="text-emerald-700 dark:text-emerald-400 font-bold">"Add to Home screen"</strong> or <strong className="text-emerald-700 dark:text-emerald-400 font-bold">"Install app"</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span>Tap <strong className="text-emerald-700 dark:text-emerald-400 font-bold">Add</strong>. The icon will appear on your Home Screen immediately!</span>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* 4. WINDOWS PC SECTION */}
          {(selectedPlatform === 'all' || selectedPlatform === 'windows') && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-blue-50/90 to-indigo-50/60 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-300/70 dark:border-blue-900/60 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white shadow-xs">
                    <Monitor size={11} />
                    Windows PC
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    Windows 10 &amp; 11
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  Desktop &amp; Taskbar
                </span>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  Add to Windows Desktop &amp; Taskbar
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Runs PU Timetable in a clean, standalone desktop window without browser tabs or address bars.
                </p>
              </div>

              {/* 1-Tap Direct Install Button if supported by Chrome/Edge on Windows */}
              {deferredPrompt && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={isInstalling}
                    className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-wide shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                  >
                    <Monitor size={15} />
                    <span>{isInstalling ? 'Adding to Desktop...' : 'Add Shortcut to Windows (1-Tap)'}</span>
                  </button>
                  <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 mt-1">
                    Direct installation · Instant Desktop shortcut &amp; Taskbar icon
                  </p>
                </div>
              )}

              {/* Windows Chrome/Edge Step-by-Step Instructions */}
              <div className="bg-white/90 dark:bg-slate-900/90 rounded-xl p-3 border border-blue-200/60 dark:border-blue-900/40 text-xs">
                <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <span>💻 Quick Shortcut via Chrome or Edge:</span>
                </p>
                <ol className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span>In Chrome or Edge, click the <strong className="text-blue-600 dark:text-blue-400 font-bold">Install icon</strong> at the right side of the address bar.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span>Or click the menu <strong className="text-blue-600 dark:text-blue-400 font-bold">(⋮ or …) &gt; "Install PU Timetable"</strong> (or "Create shortcut").</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span>Click <strong className="text-blue-600 dark:text-blue-400 font-bold">Install</strong>. A desktop shortcut will be added immediately!</span>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* 5. DIRECT PWA INSTALL FOR ALL (IF SUPPORTED AND ON ALL TAB) */}
          {deferredPrompt && selectedPlatform === 'all' && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleInstallClick}
                disabled={isInstalling}
                className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
              >
                <MonitorSmartphone size={15} />
                <span>{isInstalling ? 'Adding to Home Screen...' : 'Add 1-Click Home Screen / Desktop Shortcut'}</span>
              </button>
            </div>
          )}

          {/* Benefits Summary Badges */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-[11px]">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">1-Tap Launch</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-[11px]">
              <Bell size={13} className="text-indigo-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">10m Class Alerts</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-[11px]">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">No Distractions</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-[11px]">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">Offline Access</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-black bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer text-center"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
