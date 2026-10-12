import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Sparkles, 
  Award, 
  GraduationCap, 
  BookOpen, 
  Clock, 
  Filter, 
  Search, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Palmtree, 
  Flame, 
  Maximize2, 
  X,
  Compass,
  ArrowRight
} from 'lucide-react';
import { 
  ACADEMIC_YEAR_INFO, 
  IMPORTANT_ACADEMIC_NOTES, 
  CALENDAR_EVENTS, 
  ACADEMIC_WEEKS, 
  CalendarEvent, 
  CalendarEventType,
  getEventsForDate,
  getUpcomingMilestone
} from '../data/academicCalendar';
import { GenderMode } from '../types';

interface AcademicCalendarViewProps {
  genderMode?: GenderMode;
  now?: Date;
}

type CalendarTab = 'grid' | 'weeks' | 'milestones' | 'circular';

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
  now = new Date()
}) => {
  const isFemale = genderMode === 'female';

  // Sub-tabs
  const [activeTab, setActiveTab] = useState<CalendarTab>('grid');

  // Month navigation for Grid view (July 2026 to Jan 2027)
  // Format: { year: number, month: number (0-indexed) }
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    // Default to current date or October 2026
    const n = new Date(now);
    if (n.getFullYear() === 2026 && n.getMonth() >= 6 && n.getMonth() <= 11) {
      return new Date(n.getFullYear(), n.getMonth(), 1);
    }
    if (n.getFullYear() === 2027 && n.getMonth() === 0) {
      return new Date(2027, 0, 1);
    }
    return new Date(2026, 9, 1); // October 2026
  });

  // Filter for events
  const [selectedEventType, setSelectedEventType] = useState<CalendarEventType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ dateIso: string; events: CalendarEvent[] } | null>(null);
  const [isCircularModalOpen, setIsCircularModalOpen] = useState<boolean>(false);

  // Interactive Physics Particles
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextParticleId = useRef(0);

  const triggerPhysicsBurst = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const colors = isFemale 
      ? ['#ec4899', '#f43f5e', '#a855f7', '#fb7185', '#fbbf24'] 
      : ['#6366f1', '#4f46e5', '#06b6d4', '#3b82f6', '#10b981'];

    const newBatch: Particle[] = [];
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5);
      const speed = 40 + Math.random() * 80;
      newBatch.push({
        id: nextParticleId.current++,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 5 + Math.random() * 6
      });
    }

    setParticles(prev => [...prev.slice(-30), ...newBatch]);

    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newBatch.some(nb => nb.id === p.id)));
    }, 1000);
  };

  // Next upcoming milestone info
  const upcomingMilestone = useMemo(() => {
    return getUpcomingMilestone(now);
  }, [now]);

  // Current month details for Grid View
  const monthYearLabel = currentMonthDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const currentYear = currentMonthDate.getFullYear();
  const currentMonth = currentMonthDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonthDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      // Clamp between July 2026 and Jan 2027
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
      // Clamp between July 2026 and Jan 2027
      if (d.getFullYear() > 2027 || (d.getFullYear() === 2027 && d.getMonth() > 0)) {
        return prev;
      }
      return d;
    });
  };

  // Build grid calendar days for current month
  const calendarGridDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sun
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Shift Sunday (0) to end if starting Monday, or standard Sunday-first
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

  // Filtered events for Milestones tab
  const filteredEvents = useMemo(() => {
    return CALENDAR_EVENTS.filter(e => {
      const matchesType = selectedEventType === 'all' || e.type === selectedEventType;
      const matchesSearch = searchQuery.trim() === '' || 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.description && e.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (e.badgeText && e.badgeText.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesType && matchesSearch;
    });
  }, [selectedEventType, searchQuery]);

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
    // Check if within Diwali Vacation (Weeks 16 & 17)
    if (todayIso >= '2026-11-01' && todayIso <= '2026-11-15') {
      return 16;
    }
    return 13; // default mid-October
  }, [now]);

  return (
    <div id="academic-calendar-container" className="space-y-5 animate-in fade-in duration-300">
      {/* Floating Physics Particles Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, x: p.x, y: p.y, scale: 1 }}
            animate={{ 
              opacity: 0, 
              x: p.x + p.vx, 
              y: p.y + p.vy + 40, // gravity effect
              scale: 0.2 
            }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`
            }}
          />
        ))}
      </div>

      {/* Hero Header with 3D Tilt & Physics Glow */}
      <div className="relative overflow-hidden rounded-3xl p-5 sm:p-7 bg-linear-to-br from-indigo-900 via-slate-900 to-slate-950 text-white shadow-xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-60 h-60 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-black uppercase tracking-wider backdrop-blur-md">
              <Sparkles size={13} className={isFemale ? 'text-pink-400' : 'text-indigo-400'} />
              <span>{ACADEMIC_YEAR_INFO.accreditation}</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight leading-tight">
              {ACADEMIC_YEAR_INFO.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              {ACADEMIC_YEAR_INFO.subtitle}
            </p>
            <div className="flex items-center gap-3 pt-1 text-[11px] text-indigo-200/90 flex-wrap">
              <span className="flex items-center gap-1 font-semibold">
                <Compass size={13} className="text-indigo-400" />
                Odd Semester (Term 1)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-semibold">
                <BookOpen size={13} className="text-indigo-400" />
                24 Academic Weeks
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-semibold">
                <GraduationCap size={13} className="text-indigo-400" />
                {ACADEMIC_YEAR_INFO.faculty}
              </span>
            </div>
          </div>

          {/* Quick Circular Button & Milestone Card */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                triggerPhysicsBurst(e);
                setIsCircularModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs font-bold text-white border border-white/20 backdrop-blur-md flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:border-white/40"
            >
              <FileText size={15} className="text-amber-300" />
              <span>View Official Circular</span>
              <ExternalLink size={13} className="opacity-70" />
            </button>

            {upcomingMilestone && (
              <div className="p-3 rounded-2xl bg-indigo-950/70 border border-indigo-500/30 backdrop-blur-md flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-black">
                  <Flame size={18} className="animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-black text-indigo-300 tracking-wider">
                    Next Academic Event
                  </div>
                  <div className="text-xs font-black text-white truncate">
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

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs backdrop-blur-md">
          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('grid');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'grid'
                ? (isFemale
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarIcon size={14} />
            <span>Interactive Month</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('weeks');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'weeks'
                ? (isFemale
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen size={14} />
            <span>24 Academic Weeks</span>
            <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
              activeTab === 'weeks' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              Wk {currentWeekNumber} Active
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('milestones');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'milestones'
                ? (isFemale
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award size={14} />
            <span>Key Milestones & Exams</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              triggerPhysicsBurst(e);
              setActiveTab('circular');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'circular'
                ? (isFemale
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs')
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText size={14} />
            <span>Original Document</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE MONTH GRID */}
      {activeTab === 'grid' && (
        <div className="space-y-4">
          {/* Month Controller */}
          <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white/85 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={currentYear === 2026 && currentMonth === 6}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Previous Month"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="text-center">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {monthYearLabel}
              </h2>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Odd Term 2026-27 • Parul University
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={currentYear === 2027 && currentMonth === 0}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Next Month"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-3 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* Weekday Labels (Mon - Sun) */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
              <div className="text-rose-400 dark:text-rose-500">Sun</div>
            </div>

            {/* Day Cells with Physics Hover */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {calendarGridDays.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div 
                      key={`empty-${idx}`} 
                      className="min-h-16 sm:min-h-24 rounded-2xl bg-slate-50/40 dark:bg-slate-950/20 border border-dashed border-slate-200/40 dark:border-slate-800/40 opacity-50"
                    />
                  );
                }

                const todayIsoKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const isToday = cell.dateIso === todayIsoKey;
                const hasEvents = cell.events.length > 0;

                // Event styling helper
                const primaryEvent = cell.events[0];
                let bgStyle = 'bg-white/80 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-indigo-400';
                
                if (cell.isSunday) {
                  bgStyle = 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200/50 dark:border-slate-900 text-slate-400';
                } else if (primaryEvent) {
                  if (primaryEvent.type === 'holiday' || primaryEvent.type === 'vacation') {
                    bgStyle = 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 shadow-xs';
                  } else if (primaryEvent.type === 'exam') {
                    bgStyle = 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-300/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 shadow-xs';
                  } else if (primaryEvent.type === 'submission') {
                    bgStyle = 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 shadow-xs';
                  } else if (primaryEvent.type === 'weekly_test') {
                    bgStyle = 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-300/80 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 shadow-xs';
                  }
                }

                if (isToday) {
                  bgStyle += ' ring-2 ring-indigo-500 shadow-md shadow-indigo-500/20';
                }

                return (
                  <motion.div
                    key={cell.dateIso}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    onClick={(e) => {
                      if (hasEvents) {
                        triggerPhysicsBurst(e);
                        setSelectedDayEvents({ dateIso: cell.dateIso, events: cell.events });
                      }
                    }}
                    className={`min-h-16 sm:min-h-24 p-1.5 sm:p-2 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between overflow-hidden relative ${bgStyle}`}
                  >
                    {isToday && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                    )}

                    <div className="flex items-center justify-between">
                      <span className={`text-xs sm:text-sm font-black ${isToday ? 'text-indigo-600 dark:text-indigo-400 underline decoration-2' : ''}`}>
                        {cell.dayNumber}
                      </span>
                      {hasEvents && (
                        <span className="text-[10px]">
                          {primaryEvent?.type === 'holiday' ? '🎉' : primaryEvent?.type === 'exam' ? '📝' : primaryEvent?.type === 'submission' ? '📋' : '⚡'}
                        </span>
                      )}
                    </div>

                    {/* Events indicators */}
                    <div className="space-y-1 mt-1">
                      {cell.events.slice(0, 2).map(ev => (
                        <div 
                          key={ev.id}
                          className="text-[9px] sm:text-[10px] font-black truncate px-1 sm:px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10"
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

            {/* Legend */}
            <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-center gap-3 sm:gap-6 flex-wrap text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Holidays & Vacations
              </span>
              <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Mid Sem / ESE Exams
              </span>
              <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Weekly Tests
              </span>
              <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                T/W Submission
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 24 ACADEMIC WEEKS TABLE (EXACT REPLICA OF PARUL TIMETABLE) */}
      {activeTab === 'weeks' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-900/40 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
            <span>Official 24-Week Structure for CSE-AIDS QC 1 (July 2026 to January 2027)</span>
            <span className="font-black px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px]">
              Current Week: {currentWeekNumber}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ACADEMIC_WEEKS.map(week => {
              const isCurrentWeek = week.weekNumber === currentWeekNumber;
              const isPastWeek = week.weekNumber < currentWeekNumber;

              return (
                <motion.div
                  key={`week-${week.weekNumber}`}
                  whileHover={{ y: -2 }}
                  className={`p-4 rounded-3xl border transition-all ${
                    isCurrentWeek 
                      ? 'bg-linear-to-br from-indigo-50/90 to-white dark:from-indigo-950/60 dark:to-slate-900/80 border-indigo-500/80 shadow-md ring-2 ring-indigo-500/30'
                      : isPastWeek
                        ? 'bg-white/60 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 opacity-85'
                        : 'bg-white/90 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                        isCurrentWeek 
                          ? 'bg-indigo-600 text-white shadow-xs' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {String(week.weekNumber).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="font-black text-sm text-slate-900 dark:text-white leading-tight">
                          Week {week.weekNumber}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {week.monthLabel}
                        </span>
                      </div>
                    </div>

                    {isCurrentWeek && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 animate-pulse">
                        Active Now
                      </span>
                    )}
                    {isPastWeek && (
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        Completed
                      </span>
                    )}
                  </div>

                  {/* Special Banner if any (like Diwali Vacation) */}
                  {week.specialBanner ? (
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-black flex items-center gap-2">
                      <Palmtree size={16} className="text-amber-500 shrink-0" />
                      <span>{week.specialBanner.text}</span>
                    </div>
                  ) : (
                    /* Days Row (Mon - Sat) */
                    <div className="grid grid-cols-6 gap-1.5 text-center pt-1">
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
                            className={`p-1.5 rounded-xl border border-transparent hover:border-indigo-400 transition-all cursor-pointer flex flex-col items-center justify-center ${chipBg}`}
                            title={ev ? `${d.day} ${d.dayNumber}: ${ev.title}` : `${d.day} ${d.dayNumber}`}
                          >
                            <span className="text-[9px] font-bold opacity-75">{d.day}</span>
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

      {/* TAB 3: KEY MILESTONES & EXAMS WITH FILTERS */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          {/* Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-3.5 rounded-2xl bg-white/85 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events, exams, holidays..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-white placeholder-slate-400 border border-transparent focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            {/* Event Category Filters */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {(['all', 'exam', 'holiday', 'weekly_test', 'submission', 'milestone'] as (CalendarEventType | 'all')[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedEventType(type)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold capitalize transition-all cursor-pointer whitespace-nowrap ${
                    selectedEventType === type
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {type === 'all' ? 'All' : type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Important Admin Milestones Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-br from-purple-900/90 to-indigo-950/90 text-white border border-purple-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <Award size={18} className="text-amber-400" />
              <h2 className="text-sm sm:text-base font-black">Official Academic Deadlines (From Dean Office)</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {IMPORTANT_ACADEMIC_NOTES.map(note => (
                <div key={note.id} className="p-3 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
                  <span className="text-[10px] uppercase font-black text-amber-300">{note.dateText}</span>
                  <h3 className="font-extrabold text-white text-xs mt-0.5">{note.title}</h3>
                  <p className="text-[11px] text-slate-300 mt-1 leading-snug">{note.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* List of Filtered Events */}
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
                    setSelectedEvent(ev);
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
                    <h3 className="font-black text-sm text-slate-900 dark:text-white leading-tight">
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
        </div>
      )}

      {/* TAB 4: ORIGINAL DOCUMENT PREVIEW */}
      {activeTab === 'circular' && (
        <div className="bg-white/85 dark:bg-slate-900/90 rounded-3xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Original Circular: Parul University Faculty of Engineering & Technology
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official scanned academic timetable circular signed by Dean.
              </p>
            </div>
            <a
              href={ACADEMIC_YEAR_INFO.circularImagePath}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-all"
            >
              <ExternalLink size={14} />
              <span>Open Full Resolution</span>
            </a>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner max-h-[75vh] flex justify-center bg-slate-950">
            <img 
              src={ACADEMIC_YEAR_INFO.circularImagePath} 
              alt="Parul University Academic Calendar 2026-27"
              className="w-full max-w-2xl object-contain rounded-xl hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      )}

      {/* Day Events Popover / Modal */}
      <AnimatePresence>
        {selectedDayEvents && (
          <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
            onClick={() => setSelectedDayEvents(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedDayEvents(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <CalendarIcon size={20} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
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
                      <span className="font-black text-sm text-slate-900 dark:text-white">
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

      {/* Official Circular High-Res Modal */}
      <AnimatePresence>
        {isCircularModalOpen && (
          <div 
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
            onClick={() => setIsCircularModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 rounded-3xl p-4 max-w-3xl w-full shadow-2xl border border-slate-800 relative flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <div className="flex items-center gap-2 text-white">
                  <FileText size={18} className="text-amber-400" />
                  <span className="font-black text-sm sm:text-base">Official Academic Calendar 2026-27</span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={ACADEMIC_YEAR_INFO.circularImagePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                    title="Open full size"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsCircularModalOpen(false)}
                    className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto rounded-2xl bg-black flex items-center justify-center p-2">
                <img 
                  src={ACADEMIC_YEAR_INFO.circularImagePath} 
                  alt="Official Academic Calendar Circular"
                  className="max-h-full max-w-full object-contain rounded-lg"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
