import React, { useState, useMemo } from 'react';
import { Calendar, Layers, Sparkles, LayoutGrid, List, Clock, MapPin, User, GraduationCap, CheckCircle2 } from 'lucide-react';
import { TimetableCard } from './TimetableCard';
import { 
  TIMETABLE_DATA, 
  CSE_AIDS_6_TIMETABLE_DATA,
  MID_SEM_EXAMS_LIST,
  DAYS, 
  DAY_NAMES, 
  resolveItemForBatch,
  getScheduleForDate,
  getActiveSchedule,
  getSaturdayInfo
} from '../data/timetable';
import { TimetableItem, BatchPreference, ScheduleMode, UploadedSchedule } from '../types';

interface WeeklyViewProps {
  selectedDayIdx: number;
  onSelectDayIdx: (idx: number) => void;
  userBatch: BatchPreference;
  onChangeUserBatch: (batch: BatchPreference) => void;
  onOpenDetails: (item: TimetableItem) => void;
  todayIdx: number;
  activeScheduleMode?: ScheduleMode;
  onOpenEligibilityModal?: () => void;
  uploadedSchedule?: UploadedSchedule | null;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  selectedDayIdx,
  onSelectDayIdx,
  userBatch,
  onChangeUserBatch,
  onOpenDetails,
  todayIdx,
  activeScheduleMode = 'regular_qc1',
  onOpenEligibilityModal,
  uploadedSchedule,
}) => {
  const isExamMode = activeScheduleMode === 'exam';
  const isCseAids6Mode = activeScheduleMode === 'cse_aids_6';
  const isCustomExam = uploadedSchedule?.type === 'exam';
  const effectiveExamMode = isExamMode || isCustomExam;

  // In Exam Mode, default to 'exams' list view or 'day' view
  const [viewMode, setViewMode] = useState<'day' | 'overview' | 'exams'>(() => {
    return effectiveExamMode ? 'exams' : 'day';
  });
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

  const availableBatches = useMemo(() => {
    const batchSet = new Set<string>();
    DAYS.forEach(day => {
      const items = uploadedSchedule?.classes?.[day] || TIMETABLE_DATA[day] || [];
      items.forEach(item => {
        item.batches?.forEach(b => {
          if (b.id) batchSet.add(b.id);
        });
      });
    });
    if (batchSet.size > 0) {
      return ['ALL', ...Array.from(batchSet)];
    }
    return ['ALL', 'Batch 1', 'Batch 2'];
  }, [uploadedSchedule]);

  const currentDayKey = DAYS[selectedDayIdx];

  // Resolve target date for the selected day of the week
  const selectedDayDate = useMemo(() => {
    const d = new Date();
    const currentDay = d.getDay();
    const diff = selectedDayIdx - currentDay;
    d.setDate(d.getDate() + diff);
    return d;
  }, [selectedDayIdx]);

  const schedule = useMemo(() => {
    return getActiveSchedule(currentDayKey, selectedDayDate, activeScheduleMode, forceRegularSaturday, uploadedSchedule);
  }, [currentDayKey, selectedDayDate, activeScheduleMode, forceRegularSaturday, uploadedSchedule]);

  const isSelectedDayToday = selectedDayIdx === todayIdx;

  // Monday through Saturday
  const collegeDays = [1, 2, 3, 4, 5, 6];

  // Calculate day summary metrics
  const lecturesCount = schedule.filter(s => s.type === 'Lecture').length;
  const labsCount = schedule.filter(s => s.type === 'Lab').length;
  const examsCount = schedule.filter(s => s.type === 'Exam').length;
  const isHoliday = schedule.some(s => s.type === 'Holiday');

  return (
    <div id="weekly-view-container" className="space-y-5">
      {/* Top Controls: Header, Filters, and View Switcher */}
      <div className="bg-white/85 backdrop-blur-md dark:bg-slate-900/90 p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-2xl ${
              isExamMode 
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400' 
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
            }`}>
              {isExamMode ? <GraduationCap size={18} /> : <Calendar size={18} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                  {effectiveExamMode 
                    ? (uploadedSchedule?.title || 'Semester Exam Schedule') 
                    : (uploadedSchedule?.title || 'Weekly Class Schedule')}
                </h2>
                {onOpenEligibilityModal && (
                  <button
                    type="button"
                    onClick={onOpenEligibilityModal}
                    className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full"
                    title="Change timetable status"
                  >
                    Switch ↺
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {effectiveExamMode 
                  ? (uploadedSchedule?.notes || 'University Examination Datesheet & Halls') 
                  : (uploadedSchedule?.section || 'Parul University · Universal Timetable')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle: Day View vs Week Grid vs Exam List */}
            <div className="flex items-center bg-slate-100/80 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs w-full sm:w-auto justify-between sm:justify-start">
              {effectiveExamMode && (
                <button
                  type="button"
                  id="weekly-view-mode-exams-btn"
                  onClick={() => setViewMode('exams')}
                  title="List of Mid Sem Exams"
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'exams'
                      ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <GraduationCap size={14} />
                  <span>Exams</span>
                </button>
              )}

              <button
                type="button"
                id="weekly-view-mode-day-btn"
                onClick={() => setViewMode('day')}
                title="Single Day View"
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'day'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <List size={14} />
                <span>Day</span>
              </button>

              <button
                type="button"
                id="weekly-view-mode-overview-btn"
                onClick={() => setViewMode('overview')}
                title="Full Week Matrix"
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'overview'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid size={14} />
                <span>Grid</span>
              </button>
            </div>

            {/* Batch Selector (Hidden in Exam Mode, Active for Regular & CSE-AIDS 6) */}
            {!effectiveExamMode && (
              <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-xs">
                <Layers size={13} className="text-slate-400 ml-1 mr-0.5" />
                {availableBatches.map(b => (
                  <button
                    key={b}
                    id={`batch-filter-${b.toLowerCase().replace(/[\s.]+/g, '-')}`}
                    type="button"
                    onClick={() => onChangeUserBatch(b)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      userBatch === b
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {b === 'ALL' ? 'All' : b}
                  </button>
                ))}
              </div>
            )}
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
                  className={`py-2 px-1 sm:py-2.5 sm:px-2 rounded-2xl font-extrabold text-xs transition-all text-center relative cursor-pointer ${
                    isSelected
                      ? (isExamMode
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25 scale-[1.02]'
                          : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 scale-[1.02]')
                      : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-700/80'
                  }`}
                >
                  <span className="block text-[10px] sm:text-xs tracking-wider uppercase font-black">
                    {name.slice(0, 3)}
                  </span>
                  
                  {isToday && (
                    <span className={`block text-[9px] font-black uppercase mt-0.5 ${
                      isSelected ? 'text-indigo-100 dark:text-rose-100' : 'text-indigo-600 dark:text-indigo-400'
                    }`}>
                      Today
                    </span>
                  )}
                  {isWed && !isExamMode && !isCseAids6Mode && (
                    <span className={`block text-[8px] font-bold ${
                      isSelected ? 'text-indigo-200' : 'text-slate-400'
                    }`}>
                      Off
                    </span>
                  )}
                  {idx === 6 && saturdayInfo.isHoliday && !forceRegularSaturday && !isExamMode && !isCseAids6Mode && (
                    <span className={`block text-[8px] font-bold ${
                      isSelected ? 'text-indigo-200' : 'text-amber-500'
                    }`}>
                      Off
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* VIEW MODE 1: EXAMS LIST (Available in Exam Mode or Custom Exam Schedule) */}
      {viewMode === 'exams' && effectiveExamMode && (() => {
        const examsToRender = (uploadedSchedule?.type === 'exam' && uploadedSchedule.exams && uploadedSchedule.exams.length > 0)
          ? uploadedSchedule.exams
          : MID_SEM_EXAMS_LIST;
        const examTitle = (uploadedSchedule?.type === 'exam' && uploadedSchedule.title)
          ? uploadedSchedule.title
          : 'Semester Examinations';
        const examSubtitle = (uploadedSchedule?.type === 'exam' && uploadedSchedule.notes)
          ? uploadedSchedule.notes
          : 'All examination papers are held from 02:45 PM to 04:15 PM (1 Hour 30 Minutes). Report 30 minutes prior.';
        const paperCount = examsToRender.length;
        const dateRange = (uploadedSchedule?.type === 'exam' && uploadedSchedule.exams && uploadedSchedule.exams.length > 0)
          ? `${examsToRender[0].date} – ${examsToRender[examsToRender.length - 1].date}`
          : '24 Sep – 30 Sep';

        return (
          <div className="space-y-4">
            <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-rose-50/90 via-orange-50/50 to-white/90 dark:bg-none dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 shadow-xs flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  {uploadedSchedule?.type === 'exam' ? 'Synced Examination Timetable' : 'Official PIET Timetable'}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {examTitle}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {examSubtitle}
                </p>
              </div>
              <div className="hidden sm:block text-right">
                <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                  {paperCount} Papers
                </span>
                <p className="text-[10px] font-bold text-slate-400 uppercase">{dateRange}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {examsToRender.map((exam, idx) => (
                <div
                  key={exam.id}
                  onClick={() => onOpenDetails({
                    start: exam.start,
                    end: exam.end,
                    subject: exam.subject,
                    type: 'Exam',
                    code: exam.code,
                    room: exam.room,
                    teacher: exam.faculty,
                    examDate: exam.date,
                    notes: `Mid Sem Examination · Max Duration: 1h 30m`
                  })}
                  className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/60 shadow-xs hover:border-rose-400 dark:hover:border-rose-700 transition-all cursor-pointer group space-y-2.5 sm:space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400 uppercase">
                        {exam.day}, {exam.date}
                      </span>
                    </div>
                    {exam.code && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[10px] font-black border border-slate-200 dark:border-slate-700">
                        {exam.code}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white group-hover:text-rose-600 transition-colors">
                      {exam.subject}
                    </h4>
                    {exam.fullName && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {exam.fullName}
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200">
                      <Clock size={13} className="text-rose-500" />
                      {exam.time}
                    </span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <MapPin size={12} className="text-slate-400" />
                      {exam.room || 'PIET Exam Block'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>📋 Exam Guidelines & Information:</span>
              </p>
              <p>• Students must carry their university ID card and exam hall ticket at all times.</p>
              <p>• Arrive at the examination hall at least 20 minutes prior to the scheduled paper.</p>
              <p>• Electronic devices and smart watches are strictly prohibited in the exam hall.</p>
            </div>
          </div>
        );
      })()}

      {/* VIEW MODE 2: SINGLE DAY VIEW */}
      {viewMode === 'day' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/40 px-4 py-2 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Showing: <strong className="text-slate-900 dark:text-white">{DAY_NAMES[selectedDayIdx]}</strong>
              {isSelectedDayToday && <span className="text-indigo-600 dark:text-indigo-400 ml-1.5">(Today)</span>}
            </span>
            <span className="text-slate-400">
              {schedule.length} session{schedule.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-3.5">
            {schedule.length > 0 ? (
              schedule.map((item, index) => (
                <TimetableCard
                  key={`day-card-${item.start}-${index}`}
                  item={item}
                  status="upcoming"
                  userBatch={userBatch}
                  onChangeUserBatch={onChangeUserBatch}
                  onOpenDetails={onOpenDetails}
                  index={index}
                />
              ))
            ) : (
              <div className="p-12 text-center bg-white/70 dark:bg-slate-900/70 rounded-3xl border border-slate-200/70 dark:border-slate-800">
                <p className="text-base font-bold text-slate-700 dark:text-slate-300">No scheduled sessions</p>
                <p className="text-xs text-slate-400 mt-1">Enjoy your free time!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 3: FULL WEEK MATRIX / OVERVIEW */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
          {collegeDays.map(dayIdx => {
            const dayKey = DAYS[dayIdx];
            const isToday = todayIdx === dayIdx;
            const isWed = dayIdx === 3;
            const isSatHoliday = dayIdx === 6 && saturdayInfo.isHoliday && !forceRegularSaturday && !isExamMode && !isCseAids6Mode;
            
            // Calculate date for this day
            const d = new Date();
            const currDay = d.getDay();
            d.setDate(d.getDate() + (dayIdx - currDay));

            const daySchedule = getActiveSchedule(dayKey, d, activeScheduleMode, forceRegularSaturday, uploadedSchedule);

            return (
              <div
                key={dayKey}
                className={`bg-white/85 backdrop-blur-md dark:bg-slate-900/90 rounded-3xl border transition-all p-4 sm:p-5 space-y-3.5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] ${
                  isToday
                    ? (isExamMode 
                        ? 'border-rose-500/90 dark:border-rose-500 ring-2 ring-rose-500/20' 
                        : 'border-indigo-500/90 dark:border-indigo-500 ring-2 ring-indigo-500/20')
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
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                        isExamMode 
                          ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300' 
                          : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        Today
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectDayIdx(dayIdx);
                      setViewMode('day');
                    }}
                    className={`text-[11px] font-bold hover:underline cursor-pointer ${
                      isExamMode ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    View Day →
                  </button>
                </div>

                {/* Day Schedule Items */}
                <div className="space-y-2">
                  {daySchedule.length === 0 || (daySchedule.length === 1 && daySchedule[0].type === 'Holiday') ? (
                    <div className="py-8 text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                      <Sparkles size={18} className="mx-auto mb-1 text-slate-400" />
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {daySchedule[0]?.subject || 'No classes / Holiday'}
                      </p>
                    </div>
                  ) : (
                    daySchedule.map((item, idx) => {
                      const isBreak = item.type === 'Break';
                      const isSelf = item.type === 'Self';
                      const isExam = item.type === 'Exam';
                      const resolved = resolveItemForBatch(item, userBatch);

                      return (
                        <div
                          key={`week-overview-${dayKey}-${idx}`}
                          onClick={() => !isBreak && !isSelf && onOpenDetails(item)}
                          className={`p-3 rounded-2xl border text-xs transition-all shadow-2xs ${
                            isExam
                              ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300/80 dark:border-rose-900/60 text-rose-950 dark:text-rose-200 cursor-pointer hover:border-rose-500'
                              : isBreak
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
                                  isExam
                                    ? 'bg-rose-600 text-white border-rose-600'
                                    : item.type === 'Lab'
                                      ? 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800/60'
                                      : 'bg-indigo-50/80 text-indigo-700 border-indigo-200/70 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600'
                                }`}>
                                  {isExam ? 'EXAM' : item.type}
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
