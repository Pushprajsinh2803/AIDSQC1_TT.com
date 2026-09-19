import React, { useState, useMemo } from 'react';
import { Calendar, Layers, Sparkles, LayoutGrid, List, Clock, MapPin, User } from 'lucide-react';
import { TimetableCard } from './TimetableCard';
import { 
  TIMETABLE_DATA, 
  DAYS, 
  DAY_NAMES, 
  resolveItemForBatch,
  getScheduleForDate,
  getSaturdayInfo
} from '../data/timetable';
import { TimetableItem, BatchPreference } from '../types';

interface WeeklyViewProps {
  selectedDayIdx: number;
  onSelectDayIdx: (idx: number) => void;
  userBatch: BatchPreference;
  onChangeUserBatch: (batch: BatchPreference) => void;
  onOpenDetails: (item: TimetableItem) => void;
  todayIdx: number;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  selectedDayIdx,
  onSelectDayIdx,
  userBatch,
  onChangeUserBatch,
  onOpenDetails,
  todayIdx,
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'overview'>('day');
  const [forceRegularSaturday, setForceRegularSaturday] = useState(false);

  // Calculate the date of this week's Saturday
  const saturdayDate = useMemo(() => {
    const d = new Date();
    const currentDay = d.getDay();
    const diff = 6 - currentDay;
    d.setDate(d.getDate() + diff);
    return d;
  }, []);

  const saturdayInfo = useMemo(() => {
    return getSaturdayInfo(saturdayDate);
  }, [saturdayDate]);

  const currentDayKey = DAYS[selectedDayIdx];
  const schedule = useMemo(() => {
    if (currentDayKey === 'saturday') {
      return getScheduleForDate('saturday', saturdayDate, forceRegularSaturday);
    }
    return TIMETABLE_DATA[currentDayKey] || [];
  }, [currentDayKey, saturdayDate, forceRegularSaturday]);

  const isSelectedDayToday = selectedDayIdx === todayIdx;

  // Monday through Saturday
  const collegeDays = [1, 2, 3, 4, 5, 6];

  // Calculate day summary metrics
  const lecturesCount = schedule.filter(s => s.type === 'Lecture').length;
  const labsCount = schedule.filter(s => s.type === 'Lab').length;
  const isHoliday = schedule.some(s => s.type === 'Holiday');

  return (
    <div id="weekly-view-container" className="space-y-5">
      {/* Top Controls: Day Selector, Batch Filter & View Toggle */}
      <div className="bg-white/85 backdrop-blur-md dark:bg-slate-900/90 p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Calendar size={18} />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                Weekly Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                CSE-AIDS · Section QC 1 (Mon – Sat)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle (Day-by-Day vs Full Week Grid) */}
            <div className="flex items-center bg-slate-100/80 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs">
              <button
                type="button"
                onClick={() => setViewMode('day')}
                title="Single Day View"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'day'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <List size={14} />
                <span>Day View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('overview')}
                title="Full Week Matrix"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'overview'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid size={14} />
                <span>Week Grid</span>
              </button>
            </div>

            {/* Batch Selector */}
            <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs">
              <Layers size={13} className="text-slate-400 ml-1 mr-0.5" />
              {(['ALL', 'QC 1.1', 'QC 1.2'] as BatchPreference[]).map(b => (
                <button
                  key={b}
                  id={`batch-filter-${b.toLowerCase().replace(/[\s.]+/g, '-')}`}
                  type="button"
                  onClick={() => onChangeUserBatch(b)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    userBatch === b
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {b === 'ALL' ? 'All' : b}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal Days Selector (Active in Day View) */}
        {viewMode === 'day' && (
          <div className="grid grid-cols-6 gap-1 sm:gap-2.5 pt-1">
            {collegeDays.map(idx => {
              const name = DAY_NAMES[idx];
              const isSelected = selectedDayIdx === idx;
              const isToday = todayIdx === idx;
              const isWed = idx === 3;

              return (
                <button
                  key={name}
                  id={`weekly-day-tab-${name.toLowerCase()}`}
                  type="button"
                  onClick={() => onSelectDayIdx(idx)}
                  className={`relative py-2.5 sm:py-3.5 px-0.5 sm:px-2 rounded-xl sm:rounded-2xl font-bold transition-all cursor-pointer flex flex-col items-center justify-center gap-1 active:scale-95 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none ring-2 ring-indigo-400/40'
                      : 'bg-white/80 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 shadow-2xs'
                  }`}
                >
                  <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider">
                    <span className="sm:hidden">{name.substring(0, 3)}</span>
                    <span className="hidden sm:inline">{name}</span>
                  </span>
                  
                  {isWed || (idx === 6 && saturdayInfo.isHoliday) ? (
                    <span className={`text-[8px] sm:text-[9px] font-black px-1 sm:px-1.5 py-0.2 rounded ${
                      isSelected ? 'bg-indigo-800/80 text-indigo-100' : 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60'
                    }`}>
                      <span className="sm:hidden">Off</span>
                      <span className="hidden sm:inline">Holiday</span>
                    </span>
                  ) : (
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      isSelected 
                        ? 'bg-white' 
                        : isToday 
                          ? 'bg-emerald-500' 
                          : 'bg-transparent'
                    }`} />
                  )}

                  {isToday && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[7px] sm:text-[8px] font-black px-1 sm:px-1.5 py-0.2 rounded-full bg-emerald-500 text-white shadow-xs">
                      TODAY
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* VIEW MODE 1: SINGLE DAY DETAILED VIEW (Grid on PC) */}
      {viewMode === 'day' && (
        <div className="space-y-4">
          {/* Day Overview Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 pt-1">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {DAY_NAMES[selectedDayIdx]}
                </h3>
                {isSelectedDayToday && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold uppercase">
                    Today
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isHoliday 
                  ? (selectedDayIdx === 6 ? `${saturdayInfo.label} (1st & 3rd Sat Off)` : "Mid-week official college holiday")
                  : `${lecturesCount} Lectures · ${labsCount} Labs · College Hours: 09:30 - 16:20`}
              </p>
            </div>

            {/* Actions: Jump to Today OR Toggle Regular Saturday Schedule */}
            <div className="flex items-center gap-2 flex-wrap">
              {selectedDayIdx === 6 && saturdayInfo.isHoliday && (
                <button
                  type="button"
                  id="toggle-regular-saturday-btn"
                  onClick={() => setForceRegularSaturday(prev => !prev)}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 px-3 py-2 rounded-xl transition-colors cursor-pointer border border-indigo-200/50 dark:border-indigo-800/60"
                >
                  {forceRegularSaturday ? "← Back to Holiday Notice" : "View Regular Working Saturday Timetable →"}
                </button>
              )}

              {!isSelectedDayToday && todayIdx >= 1 && todayIdx <= 6 && (
                <button
                  id="weekly-jump-today-btn"
                  type="button"
                  onClick={() => onSelectDayIdx(todayIdx)}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 border border-indigo-200/50 dark:border-indigo-800/60"
                >
                  <Sparkles size={14} />
                  <span>Jump to Today</span>
                </button>
              )}
            </div>
          </div>

          {/* Schedule List - 2 Columns on Desktop */}
          <div id="weekly-schedule-list" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {schedule.length > 0 ? (
              schedule.map((item, i) => (
                <TimetableCard
                  key={`${currentDayKey}-${item.start}-${i}`}
                  item={item}
                  status={isSelectedDayToday ? 'upcoming' : 'upcoming'}
                  userBatch={userBatch}
                  onChangeUserBatch={onChangeUserBatch}
                  onOpenDetails={onOpenDetails}
                  index={i}
                />
              ))
            ) : (
              <div className="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/70 dark:border-slate-800 text-slate-400">
                <Calendar size={36} className="mx-auto mb-2 opacity-30 text-indigo-500" />
                <p className="font-bold text-slate-700 dark:text-slate-300">No classes scheduled</p>
                <p className="text-xs text-slate-400 mt-1">Free day</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: FULL WEEK MATRIX / OVERVIEW (Ideal for PC/Desktop) */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
          {collegeDays.map(dayIdx => {
            const dayKey = DAYS[dayIdx];
            const isToday = todayIdx === dayIdx;
            const isWed = dayIdx === 3;
            const isSatHoliday = dayIdx === 6 && saturdayInfo.isHoliday && !forceRegularSaturday;
            const daySchedule = dayIdx === 6
              ? getScheduleForDate('saturday', saturdayDate, forceRegularSaturday)
              : (TIMETABLE_DATA[dayKey] || []);

            return (
              <div
                key={dayKey}
                className={`bg-white/85 backdrop-blur-md dark:bg-slate-900/90 rounded-3xl border transition-all p-4 sm:p-5 space-y-3.5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] ${
                  isToday
                    ? 'border-indigo-500/90 dark:border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {/* Day Card Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      {DAY_NAMES[dayIdx]}
                    </h4>
                    {isToday && (
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                        Today
                      </span>
                    )}
                    {dayIdx === 6 && saturdayInfo.isHoliday && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
                        Off
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectDayIdx(dayIdx);
                      setViewMode('day');
                    }}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    View Day →
                  </button>
                </div>

                {/* Day Schedule Items */}
                <div className="space-y-2">
                  {isWed || isSatHoliday ? (
                    <div className="py-8 text-center bg-indigo-50/60 dark:bg-indigo-950/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/40">
                      <Sparkles size={20} className="mx-auto mb-1.5 text-indigo-500" />
                      <p className="text-xs font-black text-slate-800 dark:text-white">
                        {dayIdx === 6 ? saturdayInfo.label : "Official Holiday"}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {dayIdx === 6 ? "Every 1st & 3rd Saturday is off" : "No lectures scheduled"}
                      </p>
                      {dayIdx === 6 && (
                        <button
                          type="button"
                          onClick={() => {
                            setForceRegularSaturday(true);
                            onSelectDayIdx(6);
                            setViewMode('day');
                          }}
                          className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          View Regular Schedule →
                        </button>
                      )}
                    </div>
                  ) : (
                    daySchedule.map((item, idx) => {
                      const isBreak = item.type === 'Break';
                      const isSelf = item.type === 'Self';
                      const resolved = resolveItemForBatch(item, userBatch);

                      return (
                        <div
                          key={`week-overview-${dayKey}-${idx}`}
                          onClick={() => !isBreak && !isSelf && onOpenDetails(item)}
                          className={`p-3 rounded-2xl border text-xs transition-all shadow-2xs ${
                            isBreak
                              ? 'bg-amber-50/70 dark:bg-amber-950/20 border-dashed border-amber-300/80 dark:border-amber-900/40 text-amber-800 dark:text-amber-300'
                              : isSelf
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                                : 'bg-white/90 dark:bg-slate-800/60 hover:bg-indigo-50/70 dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-700 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Clock size={11} /> {item.start} - {item.end}
                            </span>
                            <div className="flex items-center gap-1">
                              {resolved.batchId && (
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                                  {resolved.batchId}
                                </span>
                              )}
                              {item.type && !isBreak && (
                                <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                                  item.type === 'Lab'
                                    ? 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800/60'
                                    : 'bg-indigo-50/80 text-indigo-700 border-indigo-200/70 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600'
                                }`}>
                                  {item.type}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="font-extrabold text-slate-900 dark:text-white text-xs truncate">
                            {resolved.subject}
                          </p>
                          {resolved.room && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                              <MapPin size={10} /> {resolved.room} {resolved.teacher ? `· ${resolved.teacher}` : ''}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
