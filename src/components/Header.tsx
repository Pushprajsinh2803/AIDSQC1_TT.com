import React from 'react';
import { Moon, Sun, Clock, Calendar, Search, Download, Bell } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { GenderMode } from '../types';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  activeTab: 'today' | 'weekly';
  onSelectTab: (tab: 'today' | 'weekly') => void;
  onOpenSearch: () => void;
  onOpenInstall?: () => void;
  onOpenNotifications: () => void;
  notificationsEnabled: boolean;
  isStandalone?: boolean;
  genderMode: GenderMode;
  onChangeGenderMode: (mode: GenderMode) => void;
  onOpenGenderModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenInstall,
  onOpenNotifications,
  notificationsEnabled,
  isStandalone = false,
  genderMode,
  onChangeGenderMode,
  onOpenGenderModal,
}) => {
  return (
    <header id="app-header" className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl sticky top-0 z-40 transition-colors border-b border-slate-200/60 dark:border-slate-800/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.03)] pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        {/* Left: Branding */}
        <div className="flex items-center gap-3">
          <div 
            id="header-app-logo"
            className="shrink-0 drop-shadow-sm hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer"
          >
            <AppLogo size={42} genderMode={genderMode} darkMode={darkMode} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 id="app-title" className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                PU Timetable
              </h1>
              <span className={`w-2 h-2 rounded-full ${genderMode === 'female' ? 'bg-rose-500 shadow-xs shadow-rose-400' : 'bg-emerald-500'} animate-pulse`}></span>
            </div>
            <p id="app-subtitle" className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              CSE-AIDS · Section QC 1
            </p>
          </div>
        </div>

        {/* Center: Desktop Navigation Tabs (Visible on md+ screens) */}
        <nav className="hidden md:flex items-center bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              activeTab === 'today'
                ? (genderMode === 'female'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs border border-rose-200/60 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock size={15} />
            <span>Today</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('weekly')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              activeTab === 'weekly'
                ? (genderMode === 'female'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs border border-rose-200/60 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar size={15} />
            <span>Weekly</span>
          </button>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Install App Button */}
          {!isStandalone && onOpenInstall && (
            <button
              id="header-install-btn"
              type="button"
              onClick={onOpenInstall}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer text-xs font-black shadow-xs ${
                genderMode === 'female'
                  ? 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/70 dark:hover:bg-rose-900/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/80'
                  : 'bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/70 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80'
              }`}
              title="Add PU Timetable to mobile home screen"
            >
              <Download size={14} className={genderMode === 'female' ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400"} />
              <span>Install<span className="hidden sm:inline"> App</span></span>
            </button>
          )}

          {/* Desktop Search Trigger */}
          <button
            id="header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer border border-slate-200/60 dark:border-slate-700 text-xs font-bold"
            title="Search subjects or teachers (Ctrl + K)"
          >
            <Search size={15} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {/* Notification Reminders Trigger */}
          <button
            id="header-notification-btn"
            type="button"
            onClick={onOpenNotifications}
            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer border text-xs font-bold ${
              notificationsEnabled
                ? 'bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200/60 dark:border-slate-700'
                : 'bg-slate-100/50 dark:bg-slate-800/40 text-slate-400 border-dashed border-slate-200 dark:border-slate-700'
            }`}
            title="Class reminders (10m & 5m alerts)"
            aria-label="Class reminders"
          >
            <Bell size={15} className={notificationsEnabled ? (genderMode === 'female' ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400") : "text-slate-400"} />
            {notificationsEnabled && (
              <span className={`w-2 h-2 rounded-full ${genderMode === 'female' ? 'bg-pink-500 shadow-xs shadow-pink-400' : 'bg-emerald-500'} absolute top-1.5 right-1.5 ring-2 ring-white dark:ring-slate-900`}></span>
            )}
            <span className="hidden sm:inline">Alerts</span>
          </button>

          {/* Gender Mode Switcher Button (Male / Female) */}
          <button
            id="gender-toggle-btn"
            type="button"
            onClick={() => onChangeGenderMode(genderMode === 'male' ? 'female' : 'male')}
            aria-label={genderMode === 'female' ? "Switch to Male Mode" : "Switch to Female Mode"}
            title={genderMode === 'female' ? "Female Mode (🌸 Sakura) · Tap to switch to Male Mode (⚡ Thunder)" : "Male Mode (⚡ Thunder) · Tap to switch to Female Mode (🌸 Sakura)"}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer border text-xs font-black shadow-2xs ${
              genderMode === 'female'
                ? 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/70 dark:hover:bg-rose-900/70 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-900/60 ring-1 ring-rose-400/20'
                : 'bg-indigo-50/80 hover:bg-indigo-100/90 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-900/60'
            }`}
          >
            <span className="text-sm">{genderMode === 'female' ? '🌸' : '⚡'}</span>
            <span className="hidden sm:inline">{genderMode === 'female' ? 'Female' : 'Male'}</span>
          </button>

          {/* Theme Switcher Button */}
          <button 
            id="theme-toggle-btn"
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-slate-200/60 dark:border-slate-700 text-xs font-bold"
          >
            {darkMode ? (
              <>
                <Sun size={16} className="text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon size={16} className="text-indigo-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
