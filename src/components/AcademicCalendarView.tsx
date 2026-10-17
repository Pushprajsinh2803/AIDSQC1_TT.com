import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Sparkles, 
  Award, 
  BookOpen, 
  Clock, 
  Search, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Palmtree, 
  Flame, 
  X,
  Compass,
  ArrowRight,
  TrendingUp,
  Download,
  CalendarDays,
  Target
} from 'lucide-react';
import { 
  ACADEMIC_YEAR_INFO, 
  IMPORTANT_ACADEMIC_NOTES, 
  CALENDAR_EVENTS, 
  ACADEMIC_WEEKS, 
  CalendarEvent, 
  getEventsForDate,
  getUpcomingMilestone,
  matchesCalendarQuery
} from '../data/academicCalendar';
import { GenderMode, UploadedCalendar } from '../types';
import { playNotificationChime } from '../utils/sound';

interface AcademicCalendarViewProps {
  genderMode?: GenderMode;
  now?: Date;
  initialSearchQuery?: string;
  uploadedCalendar?: UploadedCalendar | null;
  onOpenUploadCalendarModal?: () => void;
  onResetCalendar?: () => void;
}

type CalendarTab = 'grid' | 'weeks' | 'milestones';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

export const AcademicCalendarView: React.FC<AcademicCalendarViewProps> = ({
  genderMode = 'male',
  now = new Date(),
  initialSearchQuery,
  uploadedCalendar,
  onOpenUploadCalendarModal,
  onResetCalendar,
}) => {
  const isFemale = genderMode === 'female';

  // Sub-tabs
  const [activeTab, setActiveTab] = useState<CalendarTab>('grid');

  // Month navigation for Grid view (July 2026 to Jan 2027)
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    const n = new Date(now);
    if (n.getFullYear() === 2026 && n.getMonth() >= 6 && n.getMonth() <= 11) {
      return new Date(n.getFullYear(), n.getMonth(), 1);
    }
    if (n.getFullYear() === 2027 && n.getMonth() === 0) {
      return new Date(2027, 0, 1);
    }
    return new Date(2026, 9, 1); // October 2026 default
  });

  // Selected date on calendar (for mobile agenda card)
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  // Search for events in Milestones tab
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery || '');
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ dateIso: string; events: CalendarEvent[] } | null>(null);

  // Sync initialSearchQuery when triggered from external search
  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
      setActiveTab('milestones');
    }
  }, [initialSearchQuery]);

  // Interactive Physics Particles
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextParticleId = useRef(0);

  const triggerPhysicsBurst = (e: React.MouseEvent<HTMLElement>) => {
    try {
      playNotificationChime('standard');
    } catch {}

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const colors = isFemale 
      ? ['#ec4899', '#f43f5e', '#a855f7', '#fb7185', '#fbbf24', '#38bdf8'] 
      : ['#6366f1', '#4f46e5', '#06b6d4', '#3b82f6', '#10b981', '#f59e0b'];

    const newBatch: Particle[] = [];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.5;
      const speed = 45 + Math.random() * 90;
      newBatch.push({
        id: nextParticleId.current++,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 5 + Math.random() * 5
      });
    }

    setParticles(prev => [...prev.slice(-35), ...newBatch]);

    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newBatch.some(nb => nb.id === p.id)));
    }, 900);
  };

  // Next upcoming milestone info
  const upcomingMilestone = useMemo(() => {
    return getUpcomingMilestone(now);
  }, [now]);

  // Semester Progress Calculation
  const semesterProgress = useMemo(() => {
    const startDate = new Date('2026-07-20T00:00:00').getTime();
    const endDate = new Date('2027-01-02T23:59:59').getTime();
    const currentTime = now.getTime();

    const totalDuration = endDate - startDate;
    const elapsed = Math.max(0, currentTime - startDate);
    const percentage = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));

    const daysRemaining = Math.max(0, Math.ceil((endDate - currentTime) / (1000 * 60 * 60 * 24)));

    return {
      percentage,
      daysRemaining,
      totalWeeks: 24
    };
  }, [now]);

  // Current month details for Grid View
  const monthYearLabel = currentMonthDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const currentYear = currentMonthDate.getFullYear();
  const currentMonth = currentMonthDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonthDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      if (d.getFullYear() < 2026 || (d.getFullYear() === 2026 && d.getMonth() < 6)) {
        return prev;
      }
      return d;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      if (d.getFullYear() > 2027 || (d.getFullYear() === 2027 && d.getMonth() > 0)) {
        return prev;
      }
      return d;
    });
  };

  const handleJumpToToday = (e: React.MouseEvent<HTMLElement>) => {
    triggerPhysicsBurst(e);
    const n = new Date(now);
    setCurrentMonthDate(new Date(n.getFullYear(), n.getMonth(), 1));
    const y = n.getFullYear();
    const m = String(n.getMonth() + 1).padStart(2, '0');
    const d = String(n.getDate()).padStart(2, '0');
    setSelectedDateIso(`${y}-${m}-${d}`);
  };

  // Build grid calendar days for current month
  const calendarGridDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sun
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Parul University timetable is Mon-Sat, Sunday holiday
    const leadingEmptyDays = (firstDayOfMonth + 6) % 7; // Monday = 0, Sunday = 6

    const days = [];
    for (let i = 0; i < leadingEmptyDays; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateIso = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const events = getEventsForDate(dateIso);
      const isSunday = new Date(currentYear, currentMonth, day).getDay() === 0;
      days.push({
        dayNumber: day,
        dateIso,
        events,
        isSunday
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Selected date events details for inline mobile agenda
  const selectedDateEvents = useMemo(() => {
    return getEventsForDate(selectedDateIso);
  }, [selectedDateIso]);

  // Filtered notes & events for Milestones tab using matchesCalendarQuery
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return IMPORTANT_ACADEMIC_NOTES;
    return IMPORTANT_ACADEMIC_NOTES.filter(n => matchesCalendarQuery(n, searchQuery));
  }, [searchQuery]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return CALENDAR_EVENTS;
    return CALENDAR_EVENTS.filter(e => matchesCalendarQuery(e, searchQuery));
  }, [searchQuery]);

  const totalMilestoneMatches = filteredNotes.length + filteredEvents.length;

  // Determine current active academic week
  const currentWeekNumber = useMemo(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const todayIso = `${y}-${m}-${d}`;

    for (const week of ACADEMIC_WEEKS) {
      if (week.dates.some(dt => dt.dateIso === todayIso)) {
        return week.weekNumber;
      }
    }
    if (todayIso >= '2026-11-01' && todayIso <= '2026-11-15') {
      return 16;
    }
    return 13;
  }, [now]);

  return (
    <div id="academic-calendar-container" className="space-y-4 sm:space-y-6 pb-24 sm:pb-12 animate-in fade-in duration-300">
      {/* Floating Physics Particles Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, x: p.x, y: p.y, scale: 1 }}
            animate={{ 
              opacity: 0, 
              x: p.x + p.vx, 
              y: p.y + p.vy + 50,
              scale: 0.15 
            }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`
            }}
          />
        ))}
      </div>

      {/* Hero Header: Optimized for Mobile, Tablet & Desktop */}
      <div className="relative overflow-hidden rounded-3xl p-4 sm:p-6 md:p-8 bg-linear-to-br from-indigo-950 via-slate-900 to-slate-950 text-white shadow-xl border border-indigo-500/25">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-56 sm:w-72 h-56 sm:h-72 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[10px] sm:text-xs font-black uppercase tracking-wider backdrop-blur-md">
                <Sparkles size={12} className={isFemale ? 'text-pink-400' : 'text-indigo-400'} />
                <span>Parul University · NAAC A++</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-black uppercase">
                Odd Term 2026-27
              </span>
            </div>

            <h1 className="text-lg sm:text-2xl md:text-3xl font-black tracking-tight leading-tight text-white">
              Academic Calendar & Term Timetable
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">
              Faculty of Engineering & Technology — 1B_CSE-AIDS QC 1 (Semester I & Lateral Entry III)
            </p>

            {/* Semester Progress Bar */}
            <div className="pt-2 max-w-lg space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-300">
                <span className="flex items-center gap-1 text-indigo-300">
                  <TrendingUp size={13} className="text-indigo-400" />
                  Semester Progress: {semesterProgress.percentage}%
                </span>
                <span className="text-amber-300 font-bold">
                  Week {currentWeekNumber} of 24 · {semesterProgress.daysRemaining} days left
                </span>
              </div>
              <div className="h-2 w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/60 shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${semesterProgress.percentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    isFemale 
                      ? 'bg-linear-to-r from-pink-500 via-rose-500 to-amber-400 shadow-[0_0_10px_rgba(244,63,94,0.6)]' 
                      : 'bg-linear-to-r from-indigo-500 via-blue-500 to-emerald-400 shadow-[0_0_10px_rgba(99,102,241,0.6)]'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Quick Milestone Card */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 pt-1 md:pt-0">

            {onOpenUploadCalendarModal && (
              <button
                type="button"
                onClick={onOpenUploadCalendarModal}
                className="p-3 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 backdrop-blur-md flex items-center justify-between gap-3 shadow-md transition-all hover:scale-[1.02] cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-black text-indigo-300 tracking-wider">
                      Academic Circular
                    </div>
                    <div className="text-xs font-black text-white">
                      {uploadedCalendar ? uploadedCalendar.title : 'Upload Academic Calendar'}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-indigo-300 font-bold">Upload →</span>
              </button>
            )}

            {upcomingMilestone && (
              <div className="p-3 rounded-2xl bg-indigo-950/80 border border-indigo-500/40 backdrop-blur-md flex items-center gap-3 shadow-md">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-black">
                  <Flame size={18} className="animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-black text-indigo-300 tracking-wider">
                    Next Academic Event
                  </div>
                  <div className="text-xs font-black text-white truncate max-w-[200px]">
                    {upcomingMilestone.event.title}
                  </div>
                  <div className="text-[10px] text-amber-300 font-bold">
                    {upcomingMilestone.daysLeft === 0 ? 'Today!' : `in ${upcomingMilestone.daysLeft} days (${upcomingMilestone.event.date})`}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs: Mobile Responsive Carousel/Pills */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs backdrop-blur-md w-full sm:w-auto">
          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('grid');
            }}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'grid'
                ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarIcon size={14} />
            <span>Month Grid</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('weeks');
            }}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'weeks'
                ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen size={14} />
            <span>24 Weeks</span>
            <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full hidden xs:inline ${
              activeTab === 'weeks' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              Wk {currentWeekNumber}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('milestones');
            }}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'milestones'
                ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award size={14} />
            <span>Milestones</span>
          </button>

        </div>

        {/* Jump to Today Button */}
        <button
          type="button"
          onClick={handleJumpToToday}
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all cursor-pointer shrink-0"
        >
          <Target size={14} className="text-indigo-600 dark:text-indigo-400" />
          <span>Jump to Today</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE MONTH GRID (OPTIMIZED FOR MOBILE & TABLETS) */}
      {activeTab === 'grid' && (
        <div className="space-y-4">
          {/* Month Controller with Quick Controls */}
          <div className="flex items-center justify-between p-3 sm:p-4 rounded-2xl bg-white/85 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={currentYear === 2026 && currentMonth === 6}
              className="p-2 sm:p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors active:scale-95"
              title="Previous Month"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="text-center">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {monthYearLabel}
              </h2>
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Parul University Odd Term 2026-27
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleJumpToToday}
                className="sm:hidden px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-[10px] font-black border border-indigo-200/60 dark:border-indigo-800/60"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                disabled={currentYear === 2027 && currentMonth === 0}
                className="p-2 sm:p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors active:scale-95"
                title="Next Month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Month Calendar Grid */}
          <div className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-2.5 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* Weekday Headers: Mon - Sun */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <div><span className="sm:hidden">M</span><span className="hidden sm:inline">Mon</span></div>
              <div><span className="sm:hidden">T</span><span className="hidden sm:inline">Tue</span></div>
              <div><span className="sm:hidden">W</span><span className="hidden sm:inline">Wed</span></div>
              <div><span className="sm:hidden">T</span><span className="hidden sm:inline">Thu</span></div>
              <div><span className="sm:hidden">F</span><span className="hidden sm:inline">Fri</span></div>
              <div><span className="sm:hidden">S</span><span className="hidden sm:inline">Sat</span></div>
              <div className="text-rose-500 dark:text-rose-400"><span className="sm:hidden">S</span><span className="hidden sm:inline">Sun</span></div>
            </div>

            {/* Day Cells: Highly optimized for mobile touch targets */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {calendarGridDays.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div 
                      key={`empty-${idx}`} 
                      className="min-h-12 sm:min-h-20 md:min-h-24 rounded-xl sm:rounded-2xl bg-slate-50/40 dark:bg-slate-950/20 border border-dashed border-slate-200/40 dark:border-slate-800/40 opacity-40"
                    />
                  );
                }

                const todayIsoKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const isToday = cell.dateIso === todayIsoKey;
                const isSelected = cell.dateIso === selectedDateIso;
                const hasEvents = cell.events.length > 0;
                const primaryEvent = cell.events[0];

                let bgStyle = 'bg-white/80 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-indigo-400';
                
                if (cell.isSunday) {
                  bgStyle = 'bg-slate-50/60 dark:bg-slate-950/40 border-slate-200/50 dark:border-slate-900 text-slate-400';
                } else if (primaryEvent) {
                  if (primaryEvent.type === 'holiday' || primaryEvent.type === 'vacation') {
                    bgStyle = 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 shadow-2xs';
                  } else if (primaryEvent.type === 'exam') {
                    bgStyle = 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-300/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 shadow-2xs';
                  } else if (primaryEvent.type === 'submission') {
                    bgStyle = 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 shadow-2xs';
                  } else if (primaryEvent.type === 'weekly_test') {
                    bgStyle = 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-300/80 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 shadow-2xs';
                  }
                }

                if (isSelected) {
                  bgStyle += ' ring-2 ring-indigo-600 dark:ring-indigo-400 border-indigo-600 shadow-md';
                } else if (isToday) {
                  bgStyle += ' ring-2 ring-amber-400 dark:ring-amber-400';
                }

                return (
                  <motion.div
                    key={cell.dateIso}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    onClick={(e) => {
                      triggerPhysicsBurst(e);
                      setSelectedDateIso(cell.dateIso);
                      if (hasEvents) {
                        setSelectedDayEvents({ dateIso: cell.dateIso, events: cell.events });
                      }
                    }}
                    className={`min-h-12 sm:min-h-20 md:min-h-24 p-1 sm:p-2 rounded-xl sm:rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between overflow-hidden relative ${bgStyle}`}
                  >
                    {isToday && (
                      <span className="absolute top-1 right-1 w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-amber-500 animate-ping" />
                    )}

                    <div className="flex items-center justify-between">
                      <span className={`text-xs sm:text-sm font-black ${isToday ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
                        {cell.dayNumber}
                      </span>
                      {hasEvents && (
                        <span className="text-[10px] sm:text-xs">
                          {primaryEvent?.type === 'holiday' ? '🎉' : primaryEvent?.type === 'exam' ? '📝' : primaryEvent?.type === 'submission' ? '📋' : '⚡'}
                        </span>
                      )}
                    </div>

                    {/* Mobile Dot Indicators (<sm) */}
                    <div className="flex sm:hidden items-center gap-1 justify-center mt-1">
                      {cell.events.map(ev => (
                        <span 
                          key={ev.id} 
                          className={`w-1.5 h-1.5 rounded-full ${
                            ev.type === 'holiday' || ev.type === 'vacation' ? 'bg-emerald-500' :
                            ev.type === 'exam' ? 'bg-indigo-600' :
                            ev.type === 'submission' ? 'bg-amber-500' : 'bg-sky-500'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Tablet/Desktop Text Badges (sm+) */}
                    <div className="hidden sm:block space-y-1 mt-1">
                      {cell.events.slice(0, 2).map(ev => (
                        <div 
                          key={ev.id}
                          className="text-[9px] md:text-[10px] font-black truncate px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10"
                          title={ev.title}
                        >
                          {ev.badgeText || ev.title}
                        </div>
                      ))}
                      {cell.events.length > 2 && (
                        <div className="text-[8px] font-bold text-slate-500">
                          +{cell.events.length - 2} more
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile & Tablet Interactive Legend */}
            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-center gap-2.5 sm:gap-6 flex-wrap text-[10px] sm:text-[11px] font-bold">
              <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Holidays
              </span>
              <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-300">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Exams
              </span>
              <span className="flex items-center gap-1 text-sky-700 dark:text-sky-300">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                Weekly Tests
              </span>
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Submissions
              </span>
            </div>
          </div>

          {/* Inline Day Agenda Card: Shows selected day's events immediately */}
          <div className="p-4 rounded-3xl bg-linear-to-r from-indigo-50/90 via-white to-indigo-50/80 dark:from-slate-900 dark:via-slate-900/90 dark:to-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/50 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-indigo-600 dark:text-indigo-400" />
                <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
                  Schedule for {selectedDateIso}
                </span>
              </div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                {selectedDateEvents.length} Event{selectedDateEvents.length === 1 ? '' : 's'}
              </span>
            </div>

            {selectedDateEvents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {selectedDateEvents.map(ev => (
                  <div key={ev.id} className="p-3 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
                        {ev.title}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                        {ev.badgeText || ev.type}
                      </span>
                    </div>
                    {ev.description && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        {ev.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                No special academic exams or holidays scheduled on this day. Standard classes and lab sessions run according to your Section QC 1 timetable.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 24 ACADEMIC WEEKS (RESPONSIVE GRID FOR TABLETS & MOBILES) */}
      {activeTab === 'weeks' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 sm:p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-900/40 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
            <span className="leading-snug">Official 24-Week Structure for CSE-AIDS QC 1 (July 2026 to January 2027)</span>
            <span className="self-start sm:self-auto font-black px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[10px] shadow-2xs">
              Current Week: {currentWeekNumber} Active
            </span>
          </div>

          {/* Responsive 1-col on mobile, 2-col on tablet/desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {ACADEMIC_WEEKS.map(week => {
              const isCurrentWeek = week.weekNumber === currentWeekNumber;
              const isPastWeek = week.weekNumber < currentWeekNumber;

              return (
                <motion.div
                  key={`week-${week.weekNumber}`}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                  className={`p-3.5 sm:p-4 rounded-3xl border transition-all ${
                    isCurrentWeek 
                      ? 'bg-linear-to-br from-indigo-50/90 to-white dark:from-indigo-950/70 dark:to-slate-900/90 border-indigo-500 shadow-md ring-2 ring-indigo-500/30'
                      : isPastWeek
                        ? 'bg-white/60 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 opacity-90'
                        : 'bg-white/90 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                        isCurrentWeek 
                          ? 'bg-indigo-600 text-white shadow-xs' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {String(week.weekNumber).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white leading-tight">
                          Week {week.weekNumber}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {week.monthLabel}
                        </span>
                      </div>
                    </div>

                    {isCurrentWeek ? (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 animate-pulse">
                        Active Week
                      </span>
                    ) : isPastWeek ? (
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        Completed
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400">
                        Upcoming
                      </span>
                    )}
                  </div>

                  {/* Special Banner (e.g. Diwali Vacation) */}
                  {week.specialBanner ? (
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-black flex items-center gap-2">
                      <Palmtree size={16} className="text-amber-500 shrink-0" />
                      <span className="leading-tight">{week.specialBanner.text}</span>
                    </div>
                  ) : (
                    /* Days Row (Mon - Sat) */
                    <div className="grid grid-cols-6 gap-1 sm:gap-1.5 text-center pt-1">
                      {week.dates.map(d => {
                        const hasEvent = d.events.length > 0;
                        const ev = d.events[0];
                        let chipBg = 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300';
                        if (ev) {
                          if (ev.type === 'holiday') chipBg = 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black';
                          if (ev.type === 'exam') chipBg = 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-black';
                          if (ev.type === 'weekly_test') chipBg = 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-black';
                          if (ev.type === 'submission') chipBg = 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-black';
                        }

                        return (
                          <div 
                            key={d.dateIso}
                            onClick={(e) => {
                              if (hasEvent) {
                                triggerPhysicsBurst(e);
                                setSelectedDayEvents({ dateIso: d.dateIso, events: d.events });
                              }
                            }}
                            className={`p-1 sm:p-1.5 rounded-xl border border-transparent hover:border-indigo-400 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[44px] ${chipBg}`}
                            title={ev ? `${d.day} ${d.dayNumber}: ${ev.title}` : `${d.day} ${d.dayNumber}`}
                          >
                            <span className="text-[8px] sm:text-[9px] font-bold opacity-75">{d.day}</span>
                            <span className="text-xs font-black">{d.dayNumber}</span>
                            {ev && (
                              <span className="text-[7px] font-black uppercase mt-0.5 truncate w-full px-0.5 text-center">
                                {ev.badgeText || 'Event'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: KEY MILESTONES & EXAMS WITH SEARCH */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          {/* Instant Search Bar */}
          <div className="flex items-center gap-2.5 p-3 sm:p-3.5 rounded-2xl bg-white/85 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search milestones, exams, holidays, submissions..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-white placeholder-slate-400 border border-transparent focus:border-indigo-500 focus:outline-hidden"
              />
            </div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-bold transition-colors cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          {/* Active Search Result Summary Indicator */}
          {searchQuery.trim() && (
            <div className="flex items-center justify-between text-xs px-1 text-slate-500 dark:text-slate-400 font-bold">
              <span>
                Found {totalMilestoneMatches} result{totalMilestoneMatches === 1 ? '' : 's'} for "{searchQuery}"
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer text-xs font-extrabold"
              >
                Reset Search
              </button>
            </div>
          )}

          {/* Official Administrative Milestones Card */}
          {(!searchQuery.trim() || filteredNotes.length > 0) && (
            <div className="p-4 sm:p-6 rounded-3xl bg-linear-to-br from-purple-900/90 via-indigo-950 to-slate-950 text-white border border-purple-500/30 shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Award size={18} className="text-amber-400 shrink-0" />
                  <h2 className="text-xs sm:text-base font-black">Official Academic Deadlines (From Dean Office)</h2>
                </div>
                {searchQuery.trim() && (
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                    {filteredNotes.length} matching
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {filteredNotes.map(note => (
                  <div key={note.id} className="p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md space-y-1">
                    <span className="text-[10px] uppercase font-black text-amber-300">{note.dateText}</span>
                    <h3 className="font-extrabold text-white text-xs leading-tight">{note.title}</h3>
                    <p className="text-[11px] text-slate-300 leading-snug">{note.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filtered Events Grid */}
          {totalMilestoneMatches === 0 ? (
            <div className="p-8 text-center rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs space-y-2">
              <p className="font-bold text-slate-700 dark:text-slate-300">No milestones or events matching "{searchQuery}"</p>
              <p className="text-[11px] text-slate-400">Try searching for "holiday", "exam", "test", "submission", "vacation", or a month like "November".</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline cursor-pointer pt-1"
              >
                Clear search to view all {CALENDAR_EVENTS.length + IMPORTANT_ACADEMIC_NOTES.length} milestones
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredEvents.map(ev => {
                let icon = '📅';
                let badgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
                if (ev.type === 'holiday') {
                  icon = '🎉';
                  badgeColor = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                } else if (ev.type === 'exam') {
                  icon = '📝';
                  badgeColor = 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300';
                } else if (ev.type === 'weekly_test') {
                  icon = '⚡';
                  badgeColor = 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300';
                } else if (ev.type === 'submission') {
                  icon = '📋';
                  badgeColor = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                } else if (ev.type === 'milestone') {
                  icon = '🎯';
                  badgeColor = 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300';
                }

                return (
                  <motion.div
                    key={ev.id}
                    whileHover={{ y: -2 }}
                    onClick={(e) => {
                      triggerPhysicsBurst(e);
                      setSelectedDayEvents({ dateIso: ev.date, events: [ev] });
                    }}
                    className="p-4 rounded-3xl bg-white/85 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-indigo-400 transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xl">{icon}</span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${badgeColor}`}>
                          {ev.badgeText || ev.type}
                        </span>
                      </div>
                      <h3 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white leading-tight">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {ev.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {ev.date}
                      </span>
                      {ev.weekNumber && (
                        <span className="text-indigo-600 dark:text-indigo-400">
                          Week {ev.weekNumber}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}



      {/* Day Events Popover / Modal (Responsive Mobile Bottom-Sheet & Tablet Dialog) */}
      <AnimatePresence>
        {selectedDayEvents && (
          <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
            onClick={() => setSelectedDayEvents(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              className="bg-white dark:bg-slate-900 rounded-t-[2rem] sm:rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 relative pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />

              <button
                type="button"
                onClick={() => setSelectedDayEvents(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <CalendarIcon size={20} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  Events on {selectedDayEvents.dateIso}
                </h3>
              </div>

              <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
                {selectedDayEvents.events.map(ev => (
                  <div 
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
                        {ev.title}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                        {ev.badgeText || ev.type}
                      </span>
                    </div>
                    {ev.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ev.description}
                      </p>
                    )}
                    {ev.weekNumber && (
                      <div className="text-[11px] font-bold text-slate-400 pt-1">
                        Week {ev.weekNumber} of Semester 1
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
