import React from 'react';
import { Download, X, Sparkles, Smartphone } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { AppLogo } from './AppLogo';

import { GenderMode } from '../types';

interface InstallBannerProps {
  isVisible: boolean;
  onOpenModal: () => void;
  onDismiss: () => void;
  isIOS: boolean;
  genderMode?: GenderMode;
  darkMode?: boolean;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({
  isVisible,
  onOpenModal,
  onDismiss,
  isIOS,
  genderMode,
  darkMode,
}) => {
  if (!isVisible || (typeof window !== 'undefined' && Capacitor.isNativePlatform())) return null;

  const userAgent = typeof window !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isWindows = /windows|win32/i.test(userAgent);
  const isMac = /macintosh|mac os x/i.test(userAgent) && !isIOS;

  return (
    <aside
      aria-label="Install mobile app prompt"
      id="install-mobile-banner"
      className="fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom,0px))] md:bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md z-45 animate-in slide-in-from-bottom-5 duration-300"
    >
      <div className="bg-slate-900/95 dark:bg-slate-900/95 backdrop-blur-md text-white p-3 sm:p-3.5 rounded-2xl shadow-2xl border border-indigo-500/30 flex items-center justify-between gap-3">
        {/* Left: Icon & Text */}
        <div 
          className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
          onClick={onOpenModal}
        >
          <AppLogo size={40} genderMode={genderMode} darkMode={darkMode} className="shrink-0 drop-shadow-sm" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-tight truncate">
                Install PU Timetable
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-black bg-indigo-500/40 text-indigo-200 border border-indigo-400/30">
                <Sparkles size={8} />
                App
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate font-medium">
              {isIOS 
                ? 'Download for iPhone / iPad or Add to Home Screen' 
                : isMac
                  ? 'Download macOS App (.ZIP) or Add to Dock'
                  : isWindows 
                    ? 'Download Windows App (.EXE) or Web App' 
                    : 'Download for Android, iOS, Mac, or Windows'}
            </p>
          </div>
        </div>

        {/* Right: Install & Dismiss Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenModal}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
          >
            <Download size={13} />
            <span>Get App</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install prompt"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
};
