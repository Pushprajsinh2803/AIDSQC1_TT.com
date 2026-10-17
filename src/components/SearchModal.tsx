import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  X, 
  MapPin, 
  User, 
  ArrowRight, 
  CalendarDays,
  Sparkles,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { DAYS, DAY_NAMES, TIMETABLE_DATA, MID_SEM_EXAMS_LIST, extractTeachersFromSchedule } from '../data/timetable';
import { 
  CALENDAR_EVENTS, 
  IMPORTANT_ACADEMIC_NOTES, 
  CalendarEvent, 
  ImportantNote,
  matchesCalendarQuery 
} from '../data/academicCalendar';
import { TimetableItem, DayKey, GenderMode, ScheduleMode, UploadedSchedule, ExtractedTeacher } from '../types';

interface SearchResultItem {
  dayKey: DayKey;
  dayName: string;
  item: TimetableItem;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (dayIdx: number, item: TimetableItem) => void;
  onSelectCalendarEvent?: (event: CalendarEvent | ImportantNote) => void;
  genderMode?: GenderMode;
  activeScheduleMode?: ScheduleMode;
  uploadedSchedule?: UploadedSchedule | null;
}

export const SearchModal: React.FC<SearchModalProps> = ({ 
  isOpen, 
  onClose, 
  onSelectResult,
  onSelectCalendarEvent,
  genderMode = 'male',
  activeScheduleMode = 'regular',
  uploadedSchedule = null
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isFemale = genderMode === 'female';

  // 1. Gather all schedule items dynamically from uploaded schedule or base timetable
  const allScheduleItems: SearchResultItem[] = useMemo(() => {
    const list: SearchResultItem[] = [];

    if (uploadedSchedule) {
      if (uploadedSchedule.type === 'class' && uploadedSchedule.classes) {
        DAYS.forEach((dayKey, dayIdx) => {
          const items = uploadedSchedule.classes?.[dayKey] || [];
          items.forEach(item => {
            if (item.type !== 'Holiday' && item.type !== 'Break') {
              list.push({
                dayKey,
                dayName: DAY_NAMES[dayIdx],
                item,
              });
            }
          });
        });
        return list;
      }

      if (uploadedSchedule.type === 'exam' && uploadedSchedule.exams) {
        uploadedSchedule.exams.forEach(exam => {
          const dayIdx = DAYS.findIndex(d => d === exam.day.toLowerCase());
          list.push({
            dayKey: (exam.day.toLowerCase() as DayKey) || 'monday',
            dayName: `${exam.day} (${exam.date}) · Examination`,
            item: {
              start: exam.start,
              end: exam.end,
              subject: exam.subject,
              type: 'Exam',
              code: exam.code,
              room: exam.room,
              teacher: exam.faculty,
              examDate: exam.date,
              notes: exam.fullName
            },
          });
        });
        return list;
      }
    }

    // Default: Base timetable
    DAYS.forEach((dayKey, dayIdx) => {
      const items = TIMETABLE_DATA[dayKey] || [];
      items.forEach(item => {
        if (item.type !== 'Holiday' && item.type !== 'Break') {
          list.push({
            dayKey,
            dayName: DAY_NAMES[dayIdx],
            item,
          });
        }
      });
    });
    return list;
  }, [uploadedSchedule, activeScheduleMode]);

  // 2. Synchronize all teachers and faculty dynamically from the uploaded timetable
  const allTeachers: ExtractedTeacher[] = useMemo(() => {
    return extractTeachersFromSchedule(uploadedSchedule);
  }, [uploadedSchedule]);

  // 3. Match teachers based on search query
  const matchingTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allTeachers.filter(t => 
      t.name.toLowerCase().includes(q) ||
      t.subjects.some(s => s.toLowerCase().includes(q))
    );
  }, [allTeachers, searchQuery]);

  // 4. Match timetable lectures/exams
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return allScheduleItems.filter(({ dayName, item }) => {
      const subjectMatch = item.subject.toLowerCase().includes(q);
      const codeMatch = item.code?.toLowerCase().includes(q);
      const teacherMatch = item.teacher?.toLowerCase().includes(q);
      const initialsMatch = item.initials?.toLowerCase().includes(q);
      const roomMatch = item.room?.toLowerCase().includes(q);
      const dayMatch = dayName.toLowerCase().includes(q);
      const notesMatch = item.notes?.toLowerCase().includes(q);
      const batchMatch = item.batches?.some(b => 
        b.id.toLowerCase().includes(q) ||
        b.sub.toLowerCase().includes(q) ||
        b.room.toLowerCase().includes(q) ||
        b.teacher.toLowerCase().includes(q)
      );

      return subjectMatch || codeMatch || teacherMatch || initialsMatch || roomMatch || dayMatch || notesMatch || batchMatch;
    });
  }, [allScheduleItems, searchQuery]);

  // 5. Match academic calendar database (events, exams, holidays & vacations)
  const matchingCalendarItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { events: [], notes: [], total: 0 };

    const matchedEvents = CALENDAR_EVENTS.filter(e => matchesCalendarQuery(e, q));
    const matchedNotes = IMPORTANT_ACADEMIC_NOTES.filter(n => matchesCalendarQuery(n, q));

    return {
      events: matchedEvents,
      notes: matchedNotes,
      total: matchedEvents.length + matchedNotes.length
    };
  }, [searchQuery]);

  // Top distinct subjects for quick chips
  const quickSubjects = useMemo(() => {
    const set = new Set<string>();
    allScheduleItems.forEach(({ item }) => {
      if (item.subject && !set.has(item.subject)) {
        set.add(item.subject);
      }
    });
    return Array.from(set).slice(0, 5);
  }, [allScheduleItems]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="search-modal-backdrop"
        className="fixed inset-0 bg-slate-950/45 dark:bg-black/65 backdrop-blur-md z-50 flex items-start sm:items-center justify-center p-3 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] sm:pt-4 animate-in fade-in duration-200"
        onClick={onClose}
      >
        <motion.div 
          id="search-modal-content"
          initial={{ opacity: 0, y: -15, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -15, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl w-full max-w-lg rounded-[2.25rem] p-5 sm:p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] border border-slate-200/60 dark:border-slate-800/70 overflow-hidden flex flex-col max-h-[85vh]"
          onClick={e => e.stopPropagation()}
        >
          {/* Search Header */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                id="search-query-input"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search subject, teacher name, room, or event..."
                className={`w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-base focus:outline-hidden font-medium ${
                  isFemale ? 'focus:ring-2 focus:ring-rose-400' : 'focus:ring-2 focus:ring-emerald-500'
                }`}
              />
              {searchQuery && (
                <button
                  id="search-clear-input-btn"
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              id="search-close-btn"
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="p-2.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Suggestions when empty (Dynamic Teachers & Subjects from Timetable) */}
          {!searchQuery.trim() && (
            <div className="py-4 space-y-4 overflow-y-auto pr-1">
              {/* Dynamic Teacher Suggestions from Timetable */}
              {allTeachers.length > 0 && (
                <div>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <GraduationCap size={13} className="text-emerald-500" />
                      <span>Teachers in Timetable</span>
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Synced from schedule</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {allTeachers.slice(0, 5).map(t => (
                      <button
                        key={t.name}
                        type="button"
                        onClick={() => setSearchQuery(t.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 border shadow-2xs ${
                          isFemale
                            ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/40'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/40'
                        }`}
                      >
                        <User size={12} className={isFemale ? "text-rose-500" : "text-emerald-600"} />
                        <span>{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic Subject Suggestions */}
              {quickSubjects.length > 0 && (
                <div>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <BookOpen size={13} className="text-cyan-500" />
                    <span>Subjects</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickSubjects.map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSearchQuery(sub)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-all cursor-pointer active:scale-95 border border-slate-200/60 dark:border-slate-700/60"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Academic Calendar Events */}
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-amber-500" />
                  <span>Academic Calendar</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '🎉 Holidays',
                    '🌴 Diwali Vacation',
                    '⚡ Weekly Tests',
                    '📋 Submissions',
                    '🎯 Dean Deadlines'
                  ].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (tag === '🎉 Holidays') setSearchQuery('Holiday');
                        else if (tag === '🌴 Diwali Vacation') setSearchQuery('Diwali Vacation');
                        else if (tag === '⚡ Weekly Tests') setSearchQuery('Weekly Test');
                        else if (tag === '📋 Submissions') setSearchQuery('Submission');
                        else if (tag === '🎯 Dean Deadlines') setSearchQuery('Dean');
                        else setSearchQuery(tag);
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 border border-amber-200/60 dark:border-amber-800/40 shadow-2xs transition-all cursor-pointer active:scale-95"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Results List */}
          {searchQuery.trim() && (
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 mt-2 pr-1 max-h-[60vh] space-y-3">
              {/* 1. Show matching Teachers synced from timetable */}
              {matchingTeachers.length > 0 && (
                <div className="pb-2 space-y-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1.5">
                    <GraduationCap size={13} className="text-emerald-500" />
                    <span>Faculty & Teachers ({matchingTeachers.length})</span>
                  </p>
                  <div className="space-y-1.5">
                    {matchingTeachers.map(teacher => (
                      <div 
                        key={teacher.name}
                        onClick={() => setSearchQuery(teacher.name)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isFemale
                            ? 'bg-rose-50/50 hover:bg-rose-50 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border-rose-200/70 dark:border-rose-900/50'
                            : 'bg-emerald-50/50 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-900/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs text-white ${
                              isFemale ? 'bg-rose-600' : 'bg-emerald-600'
                            }`}>
                              {teacher.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-tight">
                                {teacher.name}
                              </h4>
                              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                Instructor · {teacher.itemCount} lecture{teacher.itemCount > 1 ? 's' : ''} in timetable
                              </p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isFemale ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            View Lectures →
                          </span>
                        </div>

                        {/* Subjects & Rooms */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {teacher.subjects.map(s => (
                            <span key={s} className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                              📚 {s}
                            </span>
                          ))}
                          {teacher.rooms.map(r => (
                            <span key={r} className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
                              📍 {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Show matching Academic Calendar events & deadlines */}
              {matchingCalendarItems.total > 0 && (
                <div className="pt-2 pb-2 space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-amber-500" />
                      <span>Academic Calendar ({matchingCalendarItems.total})</span>
                    </p>
                    <span className="text-[10px] text-slate-400 font-semibold">Tap to view in calendar</span>
                  </div>

                  <div className="space-y-1.5">
                    {matchingCalendarItems.events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          onSelectCalendarEvent?.(ev);
                          onClose();
                        }}
                        className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/90 dark:bg-slate-800/50 dark:hover:bg-slate-800 transition-all text-left flex items-start justify-between gap-2.5 cursor-pointer group active:scale-[0.99] border border-slate-200/60 dark:border-slate-800"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-base">{ev.type === 'holiday' ? '🎉' : ev.type === 'exam' ? '📝' : '📅'}</span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                              {ev.badgeText || ev.type}
                            </span>
                            <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                              {ev.date}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                            {ev.title}
                          </h4>
                          {ev.description && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                              {ev.description}
                            </p>
                          )}
                        </div>
                        <ArrowRight size={15} className="shrink-0 mt-1.5 text-slate-400" />
                      </button>
                    ))}

                    {matchingCalendarItems.notes.map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => {
                          onSelectCalendarEvent?.({
                            id: note.id,
                            title: note.title,
                            date: note.dateIso || '2026-11-28',
                            type: 'milestone',
                            badgeText: 'Dean Deadline',
                            description: note.description
                          });
                          onClose();
                        }}
                        className="w-full p-3 rounded-2xl bg-amber-50/80 hover:bg-amber-100/70 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 border border-amber-200/60 dark:border-amber-800/40 transition-all text-left flex items-start justify-between gap-2.5 cursor-pointer group active:scale-[0.99]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-base">🎯</span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-200">
                              Dean Deadline
                            </span>
                            <span className="text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                              {note.deadline}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                            {note.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {note.description}
                          </p>
                        </div>
                        <ArrowRight size={15} className="shrink-0 mt-1.5 text-amber-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Show matching Timetable items */}
              <div className="pt-2 space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                  Classes & Exam Slots ({filteredItems.length})
                </p>

                {filteredItems.length === 0 && matchingTeachers.length === 0 && matchingCalendarItems.total === 0 ? (
                  <div className="py-8 text-center text-slate-400">
                    <p className="text-sm font-semibold">No lectures or events found for "{searchQuery}"</p>
                    <p className="text-xs mt-1 text-slate-400">Try searching by subject name, teacher name, or room number.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {filteredItems.map(({ dayKey, dayName, item }, idx) => {
                      const dayIdx = DAYS.findIndex(d => d === dayKey);
                      return (
                        <button
                          key={`${dayKey}-${idx}`}
                          type="button"
                          onClick={() => {
                            onSelectResult(dayIdx !== -1 ? dayIdx : 0, item);
                            onClose();
                          }}
                          className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/90 dark:bg-slate-800/50 dark:hover:bg-slate-800 transition-all text-left flex items-start justify-between gap-2.5 cursor-pointer group active:scale-[0.99] border border-slate-200/60 dark:border-slate-800"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                                {dayName}
                              </span>
                              <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                                {item.start} — {item.end}
                              </span>
                              {item.code && (
                                <span className="font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-700">
                                  {item.code}
                                </span>
                              )}
                            </div>
                            <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                              {item.subject}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                              {item.room && (
                                <span className="flex items-center gap-1 font-bold">
                                  <MapPin size={12} className="text-emerald-500" /> {item.room}
                                </span>
                              )}
                              {item.teacher && (
                                <span className="flex items-center gap-1">
                                  <User size={12} className="text-slate-400" /> {item.teacher}
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight size={15} className="shrink-0 mt-1.5 text-slate-400" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
