import React from 'react';
import { Moon, Sun, Clock, Calendar, CalendarDays, Search, Download, Bell, Sparkles } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { GenderMode, ExamEligibility, ScheduleMode } from '../types';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  activeTab: 'today' | 'weekly' | 'calendar';
  onSelectTab: (tab: 'today' | 'weekly' | 'calendar') => void;
  onOpenSearch: () => void;
  onOpenInstall?: () => void;
  onOpenNotifications: () => void;
  notificationsEnabled: boolean;
  isStandalone?: boolean;
  genderMode: GenderMode;
  onChangeGenderMode: (mode: GenderMode) => void;
  onOpenGenderModal?: () => void;
  examEligibility?: ExamEligibility | null;
  activeScheduleMode?: ScheduleMode;
  onOpenEligibilityModal?: () => void;
  scheduleTitle?: string;
  scheduleType?: 'class' | 'exam';
  onChangeScheduleClick?: () => void;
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
  examEligibility,
  activeScheduleMode = 'regular_qc1',
  onOpenEligibilityModal,
  scheduleTitle,
  scheduleType,
  onChangeScheduleClick,
}) => {
  const isFemale = genderMode === 'female';

  return (
    <header 
      id="app-header" 
      className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-xl sticky top-0 z-40 transition-colors border-b border-slate-200/60 dark:border-slate-800/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.03)] pt-[env(safe-area-inset-top,0px)]"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex justify-between items-center gap-1.5 sm:gap-2">
        {/* Left: Branding & Timetable Mode */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
          <div 
            id="header-app-logo"
            className="shrink-0 drop-shadow-sm hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer"
            onClick={onOpenGenderModal}
            title="PU Timetable · Tap to customize theme"
          >
            <div className="sm:hidden">
              <AppLogo size={32} genderMode={genderMode} darkMode={darkMode} />
            </div>
            <div className="hidden sm:block">
              <AppLogo size={38} genderMode={genderMode} darkMode={darkMode} />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-nowrap">
              <h1 id="app-title" className="text-sm sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                PU Timetable
              </h1>
              {onOpenEligibilityModal && (
                <button
                  type="button"
                  id="header-timetable-mode-badge"
                  onClick={onOpenEligibilityModal}
                  className={`text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-full border cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center gap-1 shrink-0 ${
                    activeScheduleMode === 'exam'
                      ? 'bg-rose-500 text-white border-rose-500 shadow-2xs'
                      : activeScheduleMode === 'cse_aids_6'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                  title="Tap to switch between Exam, Division, or Regular schedule"
                >
                  <span className="sm:hidden">
                    {activeScheduleMode === 'exam' ? '🎯 Exams' : activeScheduleMode === 'cse_aids_6' ? '📚 Div 6' : 'QC 1'}
                  </span>
                  <span className="hidden sm:inline">
                    {activeScheduleMode === 'exam' ? '🎯 Mid Sem' : activeScheduleMode === 'cse_aids_6' ? '📚 CSE-AIDS 6' : 'QC 1'}
                  </span>
                  <span className="text-[7px] sm:text-[8px] opacity-75">▼</span>
                </button>
              )}
            </div>

            <p id="app-subtitle" className="hidden xs:block text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {scheduleTitle || (activeScheduleMode === 'exam' 
                ? 'Mid Sem Exams (24 Sep – 02 Oct)' 
                : activeScheduleMode === 'cse_aids_6' 
                  ? 'Division 1B_CSE-AIDS 6' 
                  : 'CSE-AIDS · Section QC 1')}
            </p>
          </div>
        </div>

        {/* Center: Desktop Navigation Tabs (Visible on md+ screens) */}
        <nav className="hidden md:flex items-center bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              activeTab === 'today'
                ? (isFemale
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs border border-rose-200/60 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock size={14} />
            <span>Today</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('weekly')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              activeTab === 'weekly'
                ? (isFemale
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs border border-rose-200/60 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar size={14} />
            <span>Weekly</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('calendar')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              activeTab === 'calendar'
                ? (isFemale
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs border border-rose-200/60 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarDays size={14} />
            <span>Calendar</span>
          </button>
        </nav>

        {/* Right: Actions Group */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Desktop Search Trigger Bar */}
          <button
            id="header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/90 text-slate-500 dark:text-slate-400 transition-all cursor-pointer border border-slate-200/60 dark:border-slate-700/60 text-xs font-medium shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 group"
            title="Search subjects or teachers (Ctrl + K)"
          >
            <Search size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors shrink-0" />
            <span className="hidden md:inline text-[11px]">Search timetable...</span>
            <span className="md:hidden text-[11px]">Search</span>
            <kbd className="hidden lg:inline-flex items-center text-[10px] font-mono px-1 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {/* Mobile Search Icon Button */}
          <button
            id="header-search-btn-mobile"
            type="button"
            onClick={onOpenSearch}
            className="sm:hidden p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer border border-slate-200/60 dark:border-slate-700 shadow-2xs active:scale-95 flex items-center justify-center"
            title="Search timetable"
            aria-label="Search"
          >
            <Search size={15} />
          </button>

          {/* Desktop Install App Button (Visible on lg+ screens) */}
          {!isStandalone && onOpenInstall && (
            <button
              id="header-install-btn"
              type="button"
              onClick={onOpenInstall}
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer text-xs font-extrabold shadow-2xs border ${
                isFemale
                  ? 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/80'
                  : 'bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80'
              }`}
              title="Add PU Timetable to home screen"
            >
              <Download size={13} className={isFemale ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400"} />
              <span>Install</span>
            </button>
          )}

          {/* Change Timetable Trigger */}
          {onChangeScheduleClick && (
            <button
              id="header-change-tt-btn"
              type="button"
              onClick={onChangeScheduleClick}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer text-xs font-black shadow-2xs border ${
                isFemale
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
              }`}
              title="Upload another timetable photo/PDF or switch schedule"
            >
              <Sparkles size={13} className={isFemale ? "text-rose-500" : "text-amber-500"} />
              <span className="hidden sm:inline">Change TT</span>
              <span className="sm:hidden">Change</span>
            </button>
          )}

          {/* Notification Reminders Trigger */}
          <button
            id="header-notification-btn"
            type="button"
            onClick={onOpenNotifications}
            className={`p-1.5 sm:p-2 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer border shadow-2xs flex items-center justify-center ${
              notificationsEnabled
                ? (isFemale
                    ? 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-900/60'
                    : 'bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border-indigo-200/80 dark:border-indigo-800/80')
                : 'bg-slate-100/60 dark:bg-slate-800/50 text-slate-400 border-dashed border-slate-200 dark:border-slate-700'
            }`}
            title={notificationsEnabled ? "Class reminders active (10m & 5m alerts)" : "Class reminders off"}
            aria-label="Class reminders"
          >
            <Bell size={15} />
          </button>

          {/* Compact Unified System Pill: [ Gender Mode ⚡/🌸 | Theme Mode ☀️/🌙 ] */}
          <div 
            id="header-preferences-pill" 
            className="flex items-center bg-slate-100/90 dark:bg-slate-800/90 p-0.5 rounded-xl border border-slate-200/70 dark:border-slate-700/60 shadow-2xs"
          >
            {/* Theme Style Toggle (Thunder ⚡ / Sakura 🌸) */}
            <button
              id="theme-style-toggle-btn"
              type="button"
              onClick={() => onChangeGenderMode(genderMode === 'male' ? 'female' : 'male')}
              aria-label={isFemale ? "Switch to Thunder Theme" : "Switch to Sakura Theme"}
              title={isFemale ? "Sakura Theme (🌸) · Tap to switch to Thunder (⚡)" : "Thunder Theme (⚡) · Tap to switch to Sakura (🌸)"}
              className={`p-1 sm:px-2 sm:py-1 rounded-lg transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1 ${
                isFemale
                  ? 'bg-rose-100/90 dark:bg-rose-950/90 text-rose-700 dark:text-rose-300 shadow-2xs font-extrabold'
                  : 'bg-indigo-100/90 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-300 shadow-2xs font-extrabold'
              }`}
            >
              <span className="text-xs leading-none">{isFemale ? '🌸' : '⚡'}</span>
              <span className="hidden xl:inline text-[11px] font-bold">
                {isFemale ? 'Sakura' : 'Thunder'}
              </span>
            </button>

            {/* Subtle Vertical Divider */}
            <div className="w-px h-3 bg-slate-200 dark:bg-slate-700 mx-0.5" />

            {/* Theme Toggle */}
            <button 
              id="theme-toggle-btn"
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Dark mode active · Tap to switch to Light mode" : "Light mode active · Tap to switch to Dark mode"}
              className="p-1 sm:px-2 sm:py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1"
            >
              {darkMode ? (
                <Sun size={13} className="text-amber-400" />
              ) : (
                <Moon size={13} className="text-indigo-600" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
