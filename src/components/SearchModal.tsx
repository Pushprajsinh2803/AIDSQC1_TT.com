import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  X, 
  MapPin, 
  User, 
  ArrowRight, 
  Phone, 
  ShieldCheck, 
  Mail, 
  ChevronDown, 
  ChevronUp, 
  GraduationCap,
  CalendarDays,
  Sparkles
} from 'lucide-react';
import { TIMETABLE_DATA, CSE_AIDS_6_TIMETABLE_DATA, MID_SEM_EXAMS_LIST, DAYS, DAY_NAMES } from '../data/timetable';
import { 
  CALENDAR_EVENTS, 
  IMPORTANT_ACADEMIC_NOTES, 
  CalendarEvent, 
  ImportantNote,
  matchesCalendarQuery 
} from '../data/academicCalendar';
import { TimetableItem, DayKey, GenderMode, ScheduleMode } from '../types';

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
}

export interface ContactPerson {
  id: 'robin' | 'komal' | 'vaibhav';
  name: string;
  role: string;
  roleShort: string;
  department: string;
  phone: string;
  formattedPhone: string;
  email: string;
  avatar: string;
  searchKeywords: string[];
}

export const CONTACT_PEOPLE: ContactPerson[] = [
  {
    id: 'robin',
    name: 'Robin',
    role: 'Class Representative (CR)',
    roleShort: 'Class CR',
    department: 'Section QC 1 (CSE-AIDS)',
    phone: '8985314115',
    formattedPhone: '+91 89853 14115',
    email: 'sriraghava511@gmail.com',
    avatar: 'R',
    searchKeywords: ['robin', 'cr', 'class cr', 'representative', '8985314115', '89853', 'sriraghava', 'sriraghava511@gmail.com'],
  },
  {
    id: 'komal',
    name: 'Komal',
    role: 'Class Representative (CR)',
    roleShort: 'Class CR',
    department: 'Section QC 1 (CSE-AIDS)',
    phone: '7470670577',
    formattedPhone: '+91 74706 70577',
    email: 'komalshinde8719@gmail.com',
    avatar: 'K',
    searchKeywords: ['komal', 'shinde', 'komal shinde', 'cr', 'class cr', 'representative', '7470670577', '74706', 'komalshinde8719@gmail.com'],
  },
  {
    id: 'vaibhav',
    name: 'Vaibhav Joshi Sir',
    role: 'Main Faculty Tutor (MFT)',
    roleShort: 'Class MFT',
    department: 'Section QC 1 (CSE-AIDS)',
    phone: '8983712397',
    formattedPhone: '+91 89837 12397',
    email: 'vaibhav.joshi46894@paruluniversity.ac.in',
    avatar: 'V',
    searchKeywords: ['vaibhav', 'joshi', 'vaibhav joshi', 'mft', 'tutor', 'mentor', '8983712397', '89837', 'vaibhav.joshi46894@paruluniversity.ac.in'],
  },
];

// Authentic WhatsApp icon matching the official brand design with speech bubble & telephone handset
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
  </svg>
);

export const ContactProfileCard: React.FC<{
  person: ContactPerson;
  genderMode?: GenderMode;
  defaultExpanded?: boolean;
}> = ({ person, genderMode = 'male', defaultExpanded = false }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const isFemale = genderMode === 'female';

  return (
    <div 
      id={`contact-card-${person.id}`}
      className={`rounded-2xl border shadow-xs transition-all overflow-hidden ${
        isFemale
          ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-rose-200/80 dark:hover:border-rose-900/50'
          : (person.id === 'vaibhav'
              ? 'bg-linear-to-r from-indigo-50/70 via-blue-50/30 to-white dark:from-indigo-950/30 dark:via-slate-800/80 dark:to-slate-900 border border-indigo-200/70 dark:border-indigo-800/50'
              : person.id === 'komal'
                ? 'bg-linear-to-r from-purple-50/70 via-pink-50/30 to-white dark:from-purple-950/30 dark:via-slate-800/80 dark:to-slate-900 border border-purple-200/70 dark:border-purple-800/50'
                : 'bg-linear-to-r from-emerald-50/70 via-teal-50/30 to-white dark:from-emerald-950/30 dark:via-slate-800/80 dark:to-slate-900 border border-emerald-200/70 dark:border-emerald-800/50')
      }`}
    >
      {/* Clickable Card Header: Shows Name & Title, Expands Contact Details on Click */}
      <button
        type="button"
        id={`toggle-contact-details-${person.id}`}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
        aria-expanded={isExpanded}
        aria-label={`${person.name}, ${person.role}. Click to ${isExpanded ? 'hide' : 'view'} full contact details`}
      >
        {/* Left: Avatar & Title Badge & Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-11 h-11 rounded-2xl text-white flex items-center justify-center font-black text-base shadow-sm shrink-0 tracking-wider ${
            isFemale
              ? 'bg-linear-to-tr from-rose-500 to-pink-500 shadow-rose-500/20'
              : (person.id === 'vaibhav'
                  ? 'bg-linear-to-tr from-indigo-600 to-blue-600 shadow-indigo-500/20'
                  : person.id === 'komal'
                    ? 'bg-linear-to-tr from-purple-600 to-pink-500 shadow-purple-500/20'
                    : 'bg-linear-to-tr from-emerald-600 to-teal-500 shadow-emerald-500/20')
          }`}>
            {person.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                isFemale
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/40'
                  : (person.id === 'vaibhav'
                      ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-300/50 dark:border-indigo-700/50'
                      : person.id === 'komal'
                        ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-300/50 dark:border-purple-700/50'
                        : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300/50 dark:border-emerald-700/50')
              }`}>
                {person.roleShort}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                {person.department}
              </span>
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
              <span>{person.name}</span>
            </h4>
          </div>
        </div>

        {/* Right: Expand / Collapse Indicator Pill */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all flex items-center gap-1 shadow-2xs ${
            isExpanded
              ? (isFemale 
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60' 
                  : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200/80')
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200/80 border border-slate-200/60 dark:border-slate-700'
          }`}>
            <span className="hidden sm:inline">{isExpanded ? 'Hide Details' : 'View Contact Details'}</span>
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </div>
      </button>

      {/* Expandable Contact Details & Action Buttons */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-1 border-t border-slate-200/50 dark:border-slate-800/70">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                {/* Contact Information */}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400">Mobile:</span>
                    <a 
                      href={`tel:${person.phone}`}
                      className={`text-xs font-bold hover:underline inline-flex items-center gap-1 ${
                        isFemale ? 'text-rose-600 dark:text-rose-300' : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      📞 {person.formattedPhone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-bold text-slate-400">Email:</span>
                    <a 
                      href={`mailto:${person.email}`}
                      className={`text-xs font-bold hover:underline inline-flex items-center gap-1 truncate ${
                        isFemale ? 'text-rose-600/90 dark:text-rose-300/90' : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                      title={`Email ${person.name}: ${person.email}`}
                    >
                      <Mail size={12} className={isFemale ? "text-rose-500 shrink-0" : "text-indigo-500 shrink-0"} />
                      <span className="truncate">{person.email}</span>
                    </a>
                  </div>
                </div>

                {/* Direct Action Buttons: Call, WhatsApp, Email */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pt-1 sm:pt-0 flex-wrap">
                  <a
                    id={`contact-call-btn-${person.id}`}
                    href={`tel:${person.phone}`}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-extrabold shadow-sm transition-transform active:scale-95 cursor-pointer ${
                      isFemale
                        ? 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
                    }`}
                    title={`Direct Call to ${person.name}`}
                  >
                    <Phone size={13} />
                    <span>Call</span>
                  </a>
                  <a
                    id={`contact-whatsapp-btn-${person.id}`}
                    href={`https://wa.me/91${person.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-white text-xs font-extrabold shadow-sm transition-transform active:scale-95 cursor-pointer bg-[#25D366] hover:bg-[#20bd5a] shadow-[#25D366]/20"
                    title={`Direct WhatsApp chat with ${person.name}`}
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    id={`contact-email-btn-${person.id}`}
                    href={`mailto:${person.email}`}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-extrabold shadow-sm transition-transform active:scale-95 cursor-pointer ${
                      isFemale
                        ? 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/50'
                        : 'bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/70 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80'
                    }`}
                    title={`Send email to ${person.name} (${person.email})`}
                  >
                    <Mail size={13} className={isFemale ? "text-rose-600 dark:text-rose-400" : "text-indigo-600 dark:text-indigo-400"} />
                    <span>Email</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SearchModal: React.FC<SearchModalProps> = ({ 
  isOpen, 
  onClose, 
  onSelectResult,
  onSelectCalendarEvent,
  genderMode = 'male',
  activeScheduleMode = 'regular_qc1'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isFemale = genderMode === 'female';

  const allScheduleItems: SearchResultItem[] = useMemo(() => {
    const list: SearchResultItem[] = [];

    // If in exam mode, prioritize Mid Sem Exams list
    if (activeScheduleMode === 'exam') {
      MID_SEM_EXAMS_LIST.forEach(exam => {
        const dayIdx = DAYS.findIndex(d => d === exam.day.toLowerCase());
        list.push({
          dayKey: exam.day.toLowerCase() as DayKey,
          dayName: `${exam.day} (${exam.date}) · Mid Sem Exam`,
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
    }

    const targetData = activeScheduleMode === 'cse_aids_6' ? CSE_AIDS_6_TIMETABLE_DATA : TIMETABLE_DATA;
    DAYS.forEach((dayKey, dayIdx) => {
      const items = targetData[dayKey] || [];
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
  }, [activeScheduleMode]);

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

  // Find contacts matching the search query (Robin CR, Komal CR, or Vaibhav Joshi MFT)
  const matchingContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const qTokens = q.split(/\s+/);
    return CONTACT_PEOPLE.filter(person => {
      const keywordMatch = person.searchKeywords.some(kw => {
        if (kw === q || kw.includes(q)) return true;
        // Only allow query tokens to match keywords if keyword has >= 3 chars or is an exact word
        return qTokens.some(token => token === kw || (kw.length >= 3 && token.startsWith(kw)));
      });

      return (
        keywordMatch ||
        person.name.toLowerCase().includes(q) ||
        person.role.toLowerCase().includes(q) ||
        person.roleShort.toLowerCase().includes(q) ||
        person.phone.includes(q) ||
        person.email.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  // Match academic calendar database (all events, tests, holidays, vacations & dean deadlines)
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
                placeholder="Search subject, faculty, Robin CR, Komal CR, Vaibhav Sir..."
                className={`w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-base focus:outline-hidden font-medium ${
                  isFemale ? 'focus:ring-2 focus:ring-rose-400' : 'focus:ring-2 focus:ring-indigo-500'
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

          {/* Quick Suggestions when empty (Robin CR, Komal CR, and Vaibhav Joshi MFT are first) */}
          {!searchQuery.trim() && (
            <div className="py-4 space-y-3 overflow-y-auto pr-1">
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>Quick Search</span>
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Tap to search</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Robin (CR)', 
                    'Komal (CR)',
                    'Vaibhav Joshi (MFT)', 
                    '🎉 Holidays',
                    '🌴 Diwali Vacation',
                    '⚡ Weekly Tests',
                    '📋 Submissions',
                    '🎯 Dean Deadlines',
                    'WD Lab', 
                    'MIS 1', 
                    'EEE', 
                    'PPS', 
                    'PE', 
                    'N-207', 
                    'LAB-213', 
                    'Zankana Joshi', 
                    'QC 1.1', 
                    'QC 1.2'
                  ].map(tag => {
                    const isCR = tag.includes('CR');
                    const isMFT = tag.includes('MFT');
                    const isCal = tag.startsWith('🎉') || tag.startsWith('🌴') || tag.startsWith('⚡') || tag.startsWith('📋') || tag.startsWith('🎯');

                    let chipStyle = isFemale
                      ? 'bg-slate-100 dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300'
                      : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400';

                    if (isCR) {
                      chipStyle = isFemale
                        ? 'bg-rose-50/60 dark:bg-slate-800/90 text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 border border-rose-200/50 dark:border-slate-700 shadow-2xs font-extrabold'
                        : tag.includes('Komal')
                          ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 border border-purple-200/70 dark:border-purple-800/60 shadow-2xs font-extrabold'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200/70 dark:border-emerald-800/60 shadow-2xs font-extrabold';
                    } else if (isMFT) {
                      chipStyle = isFemale
                        ? 'bg-rose-50/60 dark:bg-slate-800/90 text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 border border-rose-200/50 dark:border-slate-700 shadow-2xs font-extrabold'
                        : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200/70 dark:border-indigo-800/60 shadow-2xs font-extrabold';
                    } else if (isCal) {
                      chipStyle = 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 border border-amber-200/60 dark:border-amber-800/40 shadow-2xs font-bold';
                    }

                    return (
                      <button
                        key={tag}
                        id={`quick-search-${tag.toLowerCase().replace(/[\s().-]+/g, '-')}`}
                        type="button"
                        onClick={() => {
                          if (tag === 'Robin (CR)') setSearchQuery('Robin');
                          else if (tag === 'Komal (CR)') setSearchQuery('Komal');
                          else if (tag === 'Vaibhav Joshi (MFT)') setSearchQuery('Vaibhav Joshi');
                          else if (tag === '🎉 Holidays') setSearchQuery('Holiday');
                          else if (tag === '🌴 Diwali Vacation') setSearchQuery('Diwali Vacation');
                          else if (tag === '⚡ Weekly Tests') setSearchQuery('Weekly Test');
                          else if (tag === '📋 Submissions') setSearchQuery('Submission');
                          else if (tag === '🎯 Dean Deadlines') setSearchQuery('Dean');
                          else setSearchQuery(tag);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${chipStyle}`}
                      >
                        {isCR && <ShieldCheck size={13} className={isFemale ? "text-rose-500" : tag.includes('Komal') ? "text-purple-500" : "text-emerald-500"} />}
                        {isMFT && <GraduationCap size={13} className={isFemale ? "text-rose-500" : "text-indigo-500"} />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Results List */}
          {searchQuery.trim() && (
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 mt-2 pr-1 max-h-[60vh] space-y-3">
              {/* 1. Show matching contacts at top */}
              {matchingContacts.length > 0 && (
                <div className="pb-2 space-y-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                    Key Contacts · Tap card to view phone & email
                  </p>
                  {matchingContacts.map(person => (
                    <ContactProfileCard 
                      key={person.id} 
                      person={person} 
                      genderMode={genderMode} 
                    />
                  ))}
                </div>
              )}

              {/* 2. Show matching academic calendar events & deadlines */}
              {matchingCalendarItems.total > 0 && (
                <div className="pt-2 pb-2 space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <CalendarDays size={13} className={isFemale ? "text-rose-500" : "text-indigo-500"} />
                      <span>Academic Calendar ({matchingCalendarItems.total})</span>
                    </p>
                    <span className="text-[10px] text-slate-400 font-semibold">Tap to view in calendar</span>
                  </div>

                  <div className="space-y-1.5">
                    {matchingCalendarItems.events.map((ev) => {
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
                      } else if (ev.type === 'vacation') {
                        icon = '🌴';
                        badgeColor = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
                      } else if (ev.type === 'milestone') {
                        icon = '🎯';
                        badgeColor = 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300';
                      }

                      return (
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
                              <span className="text-base">{icon}</span>
                              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${badgeColor}`}>
                                {ev.badgeText || ev.type}
                              </span>
                              <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                                {ev.date}
                              </span>
                              {ev.weekNumber && (
                                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.2 rounded-md">
                                  Week {ev.weekNumber}
                                </span>
                              )}
                            </div>
                            <h4 className={`text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate ${
                              isFemale ? 'group-hover:text-rose-600' : 'group-hover:text-indigo-600'
                            }`}>
                              {ev.title}
                            </h4>
                            {ev.description && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                {ev.description}
                              </p>
                            )}
                          </div>
                          <ArrowRight size={15} className={`shrink-0 mt-1.5 transition-colors ${
                            isFemale ? 'text-slate-300 group-hover:text-rose-500' : 'text-slate-300 group-hover:text-indigo-500'
                          }`} />
                        </button>
                      );
                    })}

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
                        className="w-full p-3 rounded-2xl bg-purple-50/80 hover:bg-purple-100/70 dark:bg-purple-950/30 dark:hover:bg-purple-950/50 border border-purple-200/60 dark:border-purple-800/40 transition-all text-left flex items-start justify-between gap-2.5 cursor-pointer group active:scale-[0.99]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-base">🎯</span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 dark:bg-purple-900 dark:text-purple-200">
                              Dean Deadline
                            </span>
                            <span className="text-[11px] font-extrabold text-purple-700 dark:text-purple-300">
                              {note.dateText}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate group-hover:text-purple-600">
                            {note.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {note.description}
                          </p>
                        </div>
                        <ArrowRight size={15} className="text-purple-300 group-hover:text-purple-600 shrink-0 mt-1.5 transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Timetable Items */}
              {filteredItems.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                    Timetable & Classes ({filteredItems.length})
                  </p>
                  {filteredItems.map(({ dayKey, dayName, item }, idx) => {
                    const dayIdx = DAYS.indexOf(dayKey);
                    return (
                      <button
                        key={`${dayKey}-${item.subject}-${idx}`}
                        id={`search-result-item-${idx}`}
                        type="button"
                        onClick={() => {
                          onSelectResult(dayIdx, item);
                          onClose();
                        }}
                        className="w-full py-3.5 px-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-all group cursor-pointer active:scale-[0.99]"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                              isFemale
                                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                                : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                            }`}>
                              {dayName}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              {item.start} - {item.end}
                            </span>
                          </div>
                          <p className={`font-bold text-slate-900 dark:text-white text-sm transition-colors truncate ${
                            isFemale ? 'group-hover:text-rose-600 dark:group-hover:text-rose-400' : 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                          }`}>
                            {item.subject}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 truncate">
                            {item.room && (
                              <span className="flex items-center gap-1">
                                <MapPin size={12} className={isFemale ? "text-rose-400 shrink-0" : "text-indigo-400 shrink-0"} /> {item.room}
                              </span>
                            )}
                            {item.teacher && (
                              <span className="flex items-center gap-1 truncate">
                                <User size={12} className="shrink-0" /> {item.teacher}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight size={16} className={`transition-colors shrink-0 ml-2 ${
                          isFemale ? 'text-slate-300 group-hover:text-rose-500' : 'text-slate-300 group-hover:text-indigo-500'
                        }`} />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Empty State */}
              {matchingContacts.length === 0 && matchingCalendarItems.total === 0 && filteredItems.length === 0 && (
                <div className="py-12 text-center text-slate-400 space-y-1">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                    No classes, contacts, or calendar events matching "{searchQuery}"
                  </p>
                  <p className="text-xs text-slate-400">
                    Try searching by subject name (MIS, PPS, EEE), faculty, CRs, holiday, exam, or test.
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
