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
  GraduationCap 
} from 'lucide-react';
import { TIMETABLE_DATA, DAYS, DAY_NAMES } from '../data/timetable';
import { TimetableItem, DayKey, GenderMode } from '../types';

interface SearchResultItem {
  dayKey: DayKey;
  dayName: string;
  item: TimetableItem;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (dayIdx: number, item: TimetableItem) => void;
  genderMode?: GenderMode;
}

export interface ContactPerson {
  id: 'robin' | 'vaibhav';
  name: string;
  role: string;
  roleShort: string;
  department: string;
  phone: string;
  formattedPhone: string;
  email: string;
  avatar: string;
  avatarFemale: string;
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
    avatarFemale: '🌸',
    searchKeywords: ['robin', 'cr', 'class cr', 'representative', '8985314115', '89853', 'sriraghava', 'sriraghava511@gmail.com'],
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
    avatar: 'VJ',
    avatarFemale: '🌸',
    searchKeywords: ['vaibhav', 'joshi', 'vaibhav joshi', 'mft', 'tutor', 'mentor', '8983712397', '89837', 'vaibhav.joshi46894@paruluniversity.ac.in'],
  },
];

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.24-8.24h.02zm-4.73 4.25c-.14 0-.36.05-.55.26-.19.21-.73.71-.73 1.74s.75 2.02.85 2.16c.1.14 1.44 2.2 3.5 3.08.49.21.87.33 1.17.43.49.16.94.13 1.29.08.4-.06 1.21-.5 1.38-.98.17-.48.17-.89.12-.98-.05-.09-.19-.14-.4-.25s-1.21-.6-1.4-.67c-.19-.07-.33-.1-.47.1-.14.21-.55.7-.67.84-.12.14-.24.16-.45.05-.21-.1-.89-.33-1.69-1.05-.63-.56-1.05-1.25-1.17-1.46-.12-.21-.01-.33.09-.43.1-.1.21-.24.31-.36.1-.12.14-.21.21-.36.07-.14.03-.27-.02-.38-.05-.1-.47-1.14-.65-1.56-.17-.41-.35-.35-.48-.36-.12 0-.27-.01-.41-.01z"/>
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
          ? 'bg-linear-to-r from-pink-50/95 via-rose-50/60 to-white/95 dark:from-pink-950/40 dark:via-slate-800/80 dark:to-slate-900 border-pink-200/80 dark:border-pink-800/60'
          : (person.id === 'vaibhav'
              ? 'bg-linear-to-r from-indigo-50/90 via-blue-50/40 to-white/90 dark:from-indigo-950/40 dark:via-slate-800/80 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-800/60'
              : 'bg-linear-to-r from-emerald-50/90 via-teal-50/50 to-white/90 dark:from-emerald-950/40 dark:via-slate-800/80 dark:to-slate-900 border border-emerald-200/80 dark:border-emerald-800/60')
      }`}
    >
      {/* Clickable Card Header: Shows Name & Title, Expands Contact Details on Click */}
      <button
        type="button"
        id={`toggle-contact-details-${person.id}`}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-white/50 dark:hover:bg-slate-800/40 transition-colors"
        aria-expanded={isExpanded}
        aria-label={`${person.name}, ${person.role}. Click to ${isExpanded ? 'hide' : 'view'} full contact details`}
      >
        {/* Left: Avatar & Title Badge & Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-11 h-11 rounded-2xl text-white flex items-center justify-center font-black text-sm sm:text-base shadow-sm shrink-0 ${
            isFemale
              ? 'bg-linear-to-tr from-rose-500 to-pink-500 shadow-rose-400/30'
              : (person.id === 'vaibhav'
                  ? 'bg-linear-to-tr from-indigo-600 to-blue-600 shadow-indigo-500/20'
                  : 'bg-linear-to-tr from-emerald-600 to-teal-500 shadow-emerald-500/20')
          }`}>
            {isFemale ? person.avatarFemale : person.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                isFemale
                  ? 'bg-pink-100 dark:bg-pink-950/80 text-rose-800 dark:text-pink-300 border-pink-300/60 dark:border-pink-700/60'
                  : (person.id === 'vaibhav'
                      ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-300/50 dark:border-indigo-700/50'
                      : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300/50 dark:border-emerald-700/50')
              }`}>
                {isFemale ? `🌸 ${person.roleShort}` : person.roleShort}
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
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200/80' 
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
                        ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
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
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-white text-xs font-extrabold shadow-sm transition-transform active:scale-95 cursor-pointer ${
                      isFemale
                        ? 'bg-linear-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-pink-500/20'
                        : 'bg-[#25D366] hover:bg-[#20bd5a]'
                    }`}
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
                        ? 'bg-pink-100 dark:bg-pink-950/80 hover:bg-pink-200 dark:hover:bg-pink-900/80 text-rose-800 dark:text-pink-300 border border-pink-300/60 dark:border-pink-800/80'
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

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectResult, genderMode = 'male' }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isFemale = genderMode === 'female';

  const allScheduleItems: SearchResultItem[] = useMemo(() => {
    const list: SearchResultItem[] = [];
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
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return allScheduleItems.filter(({ dayName, item }) => {
      const subjectMatch = item.subject.toLowerCase().includes(q);
      const teacherMatch = item.teacher?.toLowerCase().includes(q);
      const initialsMatch = item.initials?.toLowerCase().includes(q);
      const roomMatch = item.room?.toLowerCase().includes(q);
      const dayMatch = dayName.toLowerCase().includes(q);
      const batchMatch = item.batches?.some(b => 
        b.id.toLowerCase().includes(q) ||
        b.sub.toLowerCase().includes(q) ||
        b.room.toLowerCase().includes(q) ||
        b.teacher.toLowerCase().includes(q)
      );

      return subjectMatch || teacherMatch || initialsMatch || roomMatch || dayMatch || batchMatch;
    });
  }, [allScheduleItems, searchQuery]);

  // Find contacts matching the search query (Robin CR or Vaibhav Joshi MFT)
  const matchingContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return CONTACT_PEOPLE.filter(person => {
      return (
        person.searchKeywords.some(kw => kw.includes(q) || q.includes(kw)) ||
        person.name.toLowerCase().includes(q) ||
        person.role.toLowerCase().includes(q) ||
        person.roleShort.toLowerCase().includes(q) ||
        person.phone.includes(q) ||
        person.email.toLowerCase().includes(q)
      );
    });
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
                placeholder="Search subject, faculty, Robin CR, Vaibhav Sir..."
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

          {/* Quick Suggestions when empty (Robin CR and Vaibhav Joshi MFT are first) */}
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
                    'Vaibhav Joshi (MFT)', 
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

                    let chipStyle = isFemale
                      ? 'bg-slate-100 dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300'
                      : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400';

                    if (isCR) {
                      chipStyle = isFemale
                        ? 'bg-pink-50 dark:bg-pink-950/60 text-rose-700 dark:text-pink-300 hover:bg-pink-100 border border-pink-200/80 dark:border-pink-800/60 shadow-2xs font-extrabold'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200/70 dark:border-emerald-800/60 shadow-2xs font-extrabold';
                    } else if (isMFT) {
                      chipStyle = isFemale
                        ? 'bg-pink-50 dark:bg-pink-950/60 text-rose-700 dark:text-pink-300 hover:bg-pink-100 border border-pink-200/80 dark:border-pink-800/60 shadow-2xs font-extrabold'
                        : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200/70 dark:border-indigo-800/60 shadow-2xs font-extrabold';
                    }

                    return (
                      <button
                        key={tag}
                        id={`quick-search-${tag.toLowerCase().replace(/[\s().-]+/g, '-')}`}
                        type="button"
                        onClick={() => {
                          if (tag === 'Robin (CR)') setSearchQuery('Robin');
                          else if (tag === 'Vaibhav Joshi (MFT)') setSearchQuery('Vaibhav Joshi');
                          else setSearchQuery(tag);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${chipStyle}`}
                      >
                        {isCR && <ShieldCheck size={13} className={isFemale ? "text-rose-500" : "text-emerald-500"} />}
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
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 mt-2 pr-1 max-h-[60vh] space-y-2">
              {/* Show matching contacts at top if query matches Robin or Vaibhav Joshi */}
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

              {/* Timetable Items */}
              {filteredItems.length > 0 ? (
                filteredItems.map(({ dayKey, dayName, item }, idx) => {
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
                })
              ) : matchingContacts.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300">No classes or contacts matching "{searchQuery}"</p>
                  <p className="text-xs mt-1">Try searching by subject name, code, teacher, or classroom.</p>
                </div>
              ) : null}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
