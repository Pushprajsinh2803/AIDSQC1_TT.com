import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, MapPin, User, ArrowRight } from 'lucide-react';
import { TIMETABLE_DATA, DAYS, DAY_NAMES } from '../data/timetable';
import { TimetableItem, DayKey } from '../types';

interface SearchResultItem {
  dayKey: DayKey;
  dayName: string;
  item: TimetableItem;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (dayIdx: number, item: TimetableItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectResult }) => {
  const [searchQuery, setSearchQuery] = useState('');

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
                placeholder="Search subject, faculty, room..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-base focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
              />
              {searchQuery && (
                <button
                  id="search-clear-input-btn"
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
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
              className="p-2.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Suggestions when empty */}
          {!searchQuery.trim() && (
            <div className="py-4">
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2.5">Quick Search</p>
              <div className="flex flex-wrap gap-1.5">
                {['WD Lab', 'MIS 1', 'EEE', 'PPS', 'PE', 'N-207', 'LAB-213', 'Zankana Joshi', 'QC 1.1', 'QC 1.2'].map(tag => (
                  <button
                    key={tag}
                    id={`quick-search-${tag.toLowerCase().replace(/[\s.-]+/g, '-')}`}
                    type="button"
                    onClick={() => setSearchQuery(tag)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer active:scale-95"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results List */}
          {searchQuery.trim() && (
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 mt-2 pr-1 max-h-[60vh]">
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
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                            {dayName}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            {item.start} - {item.end}
                          </span>
                        </div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                          {item.subject}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 truncate">
                          {item.room && (
                            <span className="flex items-center gap-1">
                              <MapPin size={12} className="text-indigo-400 shrink-0" /> {item.room}
                            </span>
                          )}
                          {item.teacher && (
                            <span className="flex items-center gap-1 truncate">
                              <User size={12} className="shrink-0" /> {item.teacher}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0 ml-2" />
                    </button>
                  );
                })
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300">No classes matching "{searchQuery}"</p>
                  <p className="text-xs mt-1">Try searching by subject name, code, teacher, or classroom.</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
