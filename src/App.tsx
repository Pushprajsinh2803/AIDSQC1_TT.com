import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, CalendarDays, Clock, Search, Download } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Header } from './components/Header';
import { TodayView } from './components/TodayView';
import { WeeklyView } from './components/WeeklyView';
import { AcademicCalendarView } from './components/AcademicCalendarView';
import { CalendarEvent, ImportantNote } from './data/academicCalendar';
import { SubjectModal } from './components/SubjectModal';
import { SearchModal } from './components/SearchModal';
import { InstallAppModal } from './components/InstallAppModal';
import { InstallBanner } from './components/InstallBanner';
import { NotificationSettingsModal } from './components/NotificationSettingsModal';
import { LiveTimerBanner } from './components/LiveTimerBanner';
import { NotificationPermissionGate } from './components/NotificationPermissionGate';
import { GenderModal } from './components/GenderModal';
import { OnboardingUploadScreen } from './components/OnboardingUploadScreen';
import { CalendarUploadModal } from './components/CalendarUploadModal';
import { UploadedSchedule, UploadedCalendar } from './types';
import { loadUserTimetable, saveUserTimetable, clearUserTimetable } from './utils/timetableParser';
import { loadUserCalendar, saveUserCalendar, clearUserCalendar } from './utils/calendarParser';
import {
  TIMETABLE_DATA,
  DAYS, 
  getCurrentTimeInMinutes, 
  timeToMinutes,
  resolveItemForBatch,
  getScheduleForDate,
  getActiveSchedule,
  isMidSemPeriod,
  isFirstOrThirdSaturday,
  getSaturdayInfo
} from './data/timetable';
import { TimetableItem, BatchPreference, GenderMode, ExamEligibility, ScheduleMode } from './types';
import { playNotificationChime, unlockAudio } from './utils/sound';
import { 
  registerServiceWorker, 
  syncAlertsWithServiceWorker, 
  showPhoneSystemNotification,
  getNotificationPermissionStatus,
  requestPhoneNotificationPermission,
  format12Hour,
  isExemptFromClassAlerts
} from './utils/notifications';
import { subscribeToCloudWebPush } from './utils/webPush';

type ActiveTab = 'today' | 'weekly' | 'calendar';

export default function App() {
  // Theme state persisted in localStorage
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-theme');
      if (saved !== null) {
        return saved === 'dark';
      }
    }
    return false; // Default to clean, modern light theme
  });

  // Gender theme mode ('male' | 'female') persisted in localStorage
  const [genderMode, setGenderMode] = useState<GenderMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-gender-mode');
      if (saved === 'male' || saved === 'female') {
        return saved;
      }
    }
    return 'male'; // Default to Male Mode
  });

  const isFemale = genderMode === 'female';

  // Mid Sem Exam Eligibility state for test simulations
  const [examEligibility, setExamEligibility] = useState<ExamEligibility | null>(null);

  // Modal to select Male or Female mode (shown at start if not yet chosen)
  const [isGenderModalOpen, setIsGenderModalOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pu-timetable-gender-mode') === null;
    }
    return false;
  });

  // Batch preference persisted in localStorage
  const [userBatch, setUserBatch] = useState<BatchPreference>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-batch');
      if (saved === 'QC 1.1' || saved === 'QC 1.2' || saved === 'ALL') {
        return saved;
      }
    }
    return 'ALL';
  });

  // Active view tab: 'today' or 'weekly'
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');

  // Selected day for the weekly timetable view (0 = Sun, 1 = Mon ... 6 = Sat)
  const [weeklySelectedDayIdx, setWeeklySelectedDayIdx] = useState<number>(() => {
    const today = new Date().getDay();
    // Default to today, or Monday if Sunday
    return today === 0 ? 1 : today;
  });

  // Accurate device clock state (updated every second)
  const [now, setNow] = useState<Date>(new Date());
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState<number>(getCurrentTimeInMinutes());

  // Modal states
  const [selectedSubject, setSelectedSubject] = useState<TimetableItem | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // User Uploaded Timetable state (persisted in localStorage)
  const [uploadedSchedule, setUploadedSchedule] = useState<UploadedSchedule | null>(() => {
    return loadUserTimetable();
  });

  // User Uploaded Academic Calendar state
  const [uploadedCalendar, setUploadedCalendar] = useState<UploadedCalendar | null>(() => {
    return loadUserCalendar();
  });

  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);

  // Notification states (persisted in localStorage)
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-notifications');
      if (saved !== null) return saved === 'true';
    }
    return true; // Default ON
  });

  const [notificationSoundEnabled, setNotificationSoundEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-notif-sound');
      if (saved !== null) return saved === 'true';
    }
    return true; // Default ON
  });

  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);
  const notifiedKeysRef = React.useRef<Set<string>>(new Set());

  // First-time download entry gate & old user opening notification prompt
  const [isPermissionGateOpen, setIsPermissionGateOpen] = useState<boolean>(false);
  const [isFirstTimeGate, setIsFirstTimeGate] = useState<boolean>(false);

  // Check notification permission: new users (first download/visit) vs old/returning users
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hasEntered = localStorage.getItem('pu_app_entered') === 'true';
    const permission = getNotificationPermissionStatus();

    // If permission is already granted, user has already allowed notifications
    if (permission === 'granted') {
      if (!hasEntered) {
        localStorage.setItem('pu_app_entered', 'true');
      }
      return;
    }

    // New users (first download/visit) -> Ask them for notification allow before entering
    if (!hasEntered) {
      setIsFirstTimeGate(true);
      // If user hasn't selected their gender mode yet, wait for gender modal selection
      if (localStorage.getItem('pu-timetable-gender-mode') !== null) {
        setIsPermissionGateOpen(true);
      }
      return;
    }

    // Existing/old users: ask them when they open the app
    const sessionDismissed = sessionStorage.getItem('pu_notif_prompt_session_dismissed') === 'true';
    if (!sessionDismissed && permission === 'default') {
      const timer = setTimeout(() => {
        setIsFirstTimeGate(false);
        if (localStorage.getItem('pu-timetable-gender-mode') !== null) {
          setIsPermissionGateOpen(true);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, []);

  // Synchronize document classes and data attributes for dark mode & gender mode
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;

    if (darkMode) {
      root.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
    }

    if (genderMode === 'female') {
      root.classList.add('theme-female');
      root.classList.remove('theme-male');
      document.body.classList.add('theme-female');
      document.body.classList.remove('theme-male');
      root.setAttribute('data-theme', 'female');
    } else {
      root.classList.add('theme-male');
      root.classList.remove('theme-female');
      document.body.classList.add('theme-male');
      document.body.classList.remove('theme-female');
      root.setAttribute('data-theme', 'male');
    }
  }, [darkMode, genderMode]);

  // PWA Install states
  interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
      outcome: 'accepted' | 'dismissed';
      platform: string;
    }>;
    prompt(): Promise<void>;
  }

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isBannerVisible, setIsBannerVisible] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect if running inside native Android/iOS APK or installed standalone PWA
    const isNative = Capacitor.isNativePlatform();
    const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
    const fullscreenMedia = window.matchMedia('(display-mode: fullscreen)').matches;
    const navigatorStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const referrerAndroid = document.referrer?.includes('android-app://');

    const standalone = isNative || standaloneMedia || fullscreenMedia || navigatorStandalone || referrerAndroid;
    setIsStandalone(standalone);

    // Send platform tagging to Google Analytics so traffic count is separated between Web and Native App
    if (typeof (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag === 'function') {
      try {
        (window as unknown as { gtag: (...args: unknown[]) => void }).gtag('set', 'user_properties', {
          app_platform: isNative ? 'android_apk' : (standalone ? 'pwa_standalone' : 'web_browser')
        });
        (window as unknown as { gtag: (...args: unknown[]) => void }).gtag('event', 'app_session_open', {
          platform: isNative ? 'android_apk' : (standalone ? 'pwa_standalone' : 'web_browser')
        });
      } catch (e) {
        // ignore analytics error
      }
    }

    // If running inside native Android APK or standalone PWA, completely hide install prompts
    if (standalone) {
      setIsBannerVisible(false);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const iOS = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iOS);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      const dismissedAt = localStorage.getItem('pu-install-dismissed-at');
      const nowTime = Date.now();
      if (!dismissedAt || nowTime - Number(dismissedAt) > 24 * 60 * 60 * 1000) {
        setIsBannerVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If on web browser and not standalone, show install prompt banner after a short delay
    const timer = setTimeout(() => {
      const dismissedAt = localStorage.getItem('pu-install-dismissed-at');
      const nowTime = Date.now();
      if (!dismissedAt || nowTime - Number(dismissedAt) > 24 * 60 * 60 * 1000) {
        setIsBannerVisible(true);
      }
    }, 2000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleDismissBanner = () => {
    setIsBannerVisible(false);
    localStorage.setItem('pu-install-dismissed-at', Date.now().toString());
  };


  // Sync theme to root class and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('pu-timetable-theme', 'dark');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('pu-timetable-theme', 'light');
    }
  }, [darkMode]);

  // Persist batch preference
  const handleBatchChange = (batch: BatchPreference) => {
    setUserBatch(batch);
    localStorage.setItem('pu-timetable-batch', batch);
  };

  // Keep clock ticking every second for live countdown and class status
  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date();
      setNow(current);
      setCurrentTimeMinutes(getCurrentTimeInMinutes());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Realtime Simulation State (allows testing live lab class happening at any time of day)
  interface SimulationSlot {
    dayIdx: number;
    timeMinutes: number;
    label: string;
  }
  const [simulatedSlot, setSimulatedSlot] = useState<SimulationSlot | null>(null);
  const [showSimulator, setShowSimulator] = useState<boolean>(false);

  const effectiveDayIdx = simulatedSlot ? simulatedSlot.dayIdx : now.getDay();
  const effectiveTimeMinutes = simulatedSlot ? simulatedSlot.timeMinutes : currentTimeMinutes;
  const effectiveNow = useMemo(() => {
    if (!simulatedSlot) return now;
    const d = new Date(now);
    d.setDate(d.getDate() + (simulatedSlot.dayIdx - d.getDay()));
    const hrs = Math.floor(simulatedSlot.timeMinutes / 60);
    const mins = simulatedSlot.timeMinutes % 60;
    d.setHours(hrs, mins, 0, 0);
    return d;
  }, [now, simulatedSlot]);

  const todayDayIdx = effectiveDayIdx;
  const todayKey = DAYS[todayDayIdx];
  const isForceRegularSaturday = simulatedSlot?.label?.includes('Lab') ?? false;

  const isWithinMidSemWindow = useMemo(() => isMidSemPeriod(effectiveNow), [effectiveNow]);

  const activeScheduleMode: ScheduleMode = useMemo(() => {
    // Automatically revert to regular AIDS QC 1 schedule after 2 October 2026!
    if (!isWithinMidSemWindow) {
      return 'regular_qc1';
    }
    if (examEligibility === 'eligible') {
      return 'exam';
    }
    if (examEligibility === 'non-eligible') {
      return 'cse_aids_6';
    }
    return 'exam';
  }, [isWithinMidSemWindow, examEligibility]);

  const todaySchedule = useMemo(() => {
    return getActiveSchedule(todayKey, effectiveNow, activeScheduleMode, isForceRegularSaturday, uploadedSchedule);
  }, [todayKey, effectiveNow, activeScheduleMode, isForceRegularSaturday, uploadedSchedule]);

  // Determine current class happening right now using device clock or active simulation
  const currentClass = useMemo(() => {
    return todaySchedule.find(item => {
      const start = timeToMinutes(item.start);
      const end = timeToMinutes(item.end);
      return effectiveTimeMinutes >= start && effectiveTimeMinutes < end;
    }) || null;
  }, [effectiveTimeMinutes, todaySchedule]);

  // Determine next upcoming class today (excluding breaks, recess, library/self-study, and holidays)
  const nextClass = useMemo(() => {
    return todaySchedule.find(item => 
      timeToMinutes(item.start) > effectiveTimeMinutes && 
      !isExemptFromClassAlerts(item)
    ) || null;
  }, [effectiveTimeMinutes, todaySchedule]);

  // Dynamic class target for alert & countdown simulations (uses next class or today's first lecture)
  const targetSimulationClass = useMemo(() => {
    if (nextClass) return nextClass;
    const firstToday = todaySchedule.find(item => !isExemptFromClassAlerts(item));
    if (firstToday) return firstToday;
    return TIMETABLE_DATA.monday[0];
  }, [nextClass, todaySchedule]);

  const targetSimulationDayIdx = (nextClass || todaySchedule.some(i => !isExemptFromClassAlerts(i))) 
    ? todayDayIdx 
    : 1;
  const targetClassMins = timeToMinutes(targetSimulationClass.start);
  const targetResolved = resolveItemForBatch(targetSimulationClass, userBatch);

  const [calendarSearchQuery, setCalendarSearchQuery] = useState<string>('');

  // Handle selecting result from global search
  const handleSelectSearchResult = (dayIdx: number, item: TimetableItem) => {
    setWeeklySelectedDayIdx(dayIdx);
    setActiveTab('weekly');
    setSelectedSubject(item);
  };

  // Handle selecting academic calendar event from global search
  const handleSelectCalendarEvent = (event: CalendarEvent | ImportantNote) => {
    setCalendarSearchQuery(event.title);
    setActiveTab('calendar');
    setIsSearchOpen(false);
  };

  // Keyboard shortcut (Ctrl + K / Cmd + K) for desktop search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Pre-unlock AudioContext on first tap/click for iOS/iPhone Safari audio compliance
  useEffect(() => {
    const handleFirstInteraction = () => {
      unlockAudio();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  // Register Service Worker on mount for phone lock-screen & background alerts
  useEffect(() => {
    registerServiceWorker();
  }, []);

  // Sync scheduled class alerts with Service Worker so phone triggers background alerts
  useEffect(() => {
    if (notificationsEnabled) {
      syncAlertsWithServiceWorker(todayKey, userBatch, effectiveNow, todaySchedule);
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        subscribeToCloudWebPush(userBatch, false).catch(() => {});
      }
    }
  }, [todayKey, userBatch, notificationsEnabled, activeScheduleMode, todaySchedule, effectiveNow]);

  // Clear sent notification keys when day or simulation slot changes
  useEffect(() => {
    notifiedKeysRef.current.clear();
  }, [simulatedSlot, todayDayIdx]);

  // In-app chime and vibration for active users: only plays gentle sound/haptics in-app
  // Redundant foreground system notification popups are disabled; Cloud Push handles closed/away alerts
  useEffect(() => {
    if (!notificationsEnabled) return;

    for (const item of todaySchedule) {
      // Exclude breaks, recess, library/self-study, and holidays
      if (isExemptFromClassAlerts(item)) {
        continue;
      }

      const [startH, startM] = item.start.split(':').map(Number);
      const targetDate = new Date(effectiveNow);
      targetDate.setHours(startH, startM, 0, 0);

      const diffMs = targetDate.getTime() - effectiveNow.getTime();
      const totalSecs = Math.floor(diffMs / 1000);

      let threshold: 10 | 5 | null = null;
      // 10-minute alert: within 10 minutes (between 301s and 600s)
      if (totalSecs > 300 && totalSecs <= 600) {
        threshold = 10;
      } else if (totalSecs > 0 && totalSecs <= 300) {
        // 5-minute alert: within 5 minutes (between 1s and 300s)
        threshold = 5;
      }

      if (!threshold) continue;

      const alertKey = `${todayKey}-${item.start}-${item.subject}-${threshold}m`;
      if (notifiedKeysRef.current.has(alertKey)) continue;

      notifiedKeysRef.current.add(alertKey);

      if (notificationSoundEnabled) {
        playNotificationChime(threshold === 5 ? 'urgent' : 'standard');
      }

      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(threshold === 5 ? [200, 100, 200] : [150, 80, 150]);
      }

      break;
    }
  }, [effectiveNow, todaySchedule, todayKey, notificationsEnabled, notificationSoundEnabled]);

  const handleToggleNotifications = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    localStorage.setItem('pu-timetable-notifications', String(enabled));
  };

  const handleToggleSound = (enabled: boolean) => {
    setNotificationSoundEnabled(enabled);
    localStorage.setItem('pu-timetable-notif-sound', String(enabled));
  };

  const handleTestNotification = (threshold: 10 | 5) => {
    const sampleClass = todaySchedule.find(i => i.type !== 'Break' && i.type !== 'Holiday') || {
      start: '09:30',
      end: '10:25',
      subject: 'MIS 1',
      type: 'Lecture' as const,
      room: 'N-207',
      teacher: 'Rajesh Narendra Salvi',
    };

    const resolved = resolveItemForBatch(sampleClass as TimetableItem, userBatch);

    if (notificationSoundEnabled) {
      playNotificationChime(threshold === 5 ? 'urgent' : 'standard');
    }

    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(threshold === 5 ? [200, 100, 200] : [150, 80, 150]);
    }

    // Clean, sleek, non-bulky test alert
    const formattedTime = format12Hour(sampleClass.start);
    const isUrgent = threshold === 5;
    showPhoneSystemNotification(
      isUrgent ? `⚡ Class in 5m: ${resolved.subject}` : `⏳ Class in 10m: ${resolved.subject}`,
      `Room ${resolved.room || 'N-207'}${resolved.teacher ? ` • ${resolved.teacher}` : ''} (${formattedTime})`,
      `test-${threshold}m`,
      isUrgent,
      Date.now() + threshold * 60 * 1000
    );
  };

  // Handlers for the First-Time Download Gate and Old User Opening Prompt
  const handleAllowNotificationsFromGate = () => {
    // 1. Mark as entered and close the gate immediately so the user is never blocked or stuck
    localStorage.setItem('pu_app_entered', 'true');
    setIsPermissionGateOpen(false);

    // 2. Pre-unlock audio for iOS and desktop
    unlockAudio();

    // 3. Request native browser notification permission
    requestPhoneNotificationPermission()
      .then((result) => {
        if (result === 'granted') {
          playNotificationChime('standard');
          setNotificationsEnabled(true);
          localStorage.setItem('pu-timetable-notifications', 'true');
          syncAlertsWithServiceWorker(todayKey, userBatch).catch(() => {});
          const alreadySent = localStorage.getItem('pu_cloud_push_activated_sent') === 'true';
          subscribeToCloudWebPush(userBatch, !alreadySent).catch(() => {});
        }
      })
      .catch((err) => {
        console.warn('Permission request error:', err);
      });
  };

  const handleDismissPermissionGate = () => {
    localStorage.setItem('pu_app_entered', 'true');
    sessionStorage.setItem('pu_notif_prompt_session_dismissed', 'true');
    setIsPermissionGateOpen(false);
  };

  const handleSelectGenderMode = (mode: GenderMode) => {
    setGenderMode(mode);
    localStorage.setItem('pu-timetable-gender-mode', mode);
    setIsGenderModalOpen(false);

    // If new user permission prompt was pending, trigger it smoothly
    const hasEntered = localStorage.getItem('pu_app_entered') === 'true';
    if (!hasEntered && getNotificationPermissionStatus() === 'default') {
      setIsFirstTimeGate(true);
      setIsPermissionGateOpen(true);
    }
  };

  const handleToggleGenderMode = (mode: GenderMode) => {
    setGenderMode(mode);
    localStorage.setItem('pu-timetable-gender-mode', mode);
  };

  if (!uploadedSchedule) {
    return (
      <div
        id="timetable-app-root"
        className={`${darkMode ? "dark" : ""} ${genderMode === 'female' ? "theme-female" : "theme-male"}`}
        data-theme={genderMode}
      >
        <div className="min-h-screen light-textured-bg dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors">
          <OnboardingUploadScreen
            onScheduleReady={(schedule) => {
              saveUserTimetable(schedule);
              setUploadedSchedule(schedule);
            }}
            genderMode={genderMode}
            onChangeGenderMode={handleToggleGenderMode}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(prev => !prev)}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      id="timetable-app-root"
      className={`${darkMode ? "dark" : ""} ${genderMode === 'female' ? "theme-female" : "theme-male"}`}
      data-theme={genderMode}
    >
      <div
        id="app-content"
        className="min-h-screen light-textured-bg dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] md:pb-12"
      >
            {/* Top Header with Desktop Navigation & Search */}
            <Header 
              darkMode={darkMode} 
              setDarkMode={setDarkMode}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenInstall={() => setIsInstallModalOpen(true)}
              onOpenNotifications={() => setIsNotificationModalOpen(true)}
              notificationsEnabled={notificationsEnabled}
              isStandalone={isStandalone}
              genderMode={genderMode}
              onChangeGenderMode={handleToggleGenderMode}
              onOpenGenderModal={() => setIsGenderModalOpen(true)}
              examEligibility={examEligibility}
              activeScheduleMode={activeScheduleMode}
              scheduleTitle={uploadedSchedule.title}
              scheduleType={uploadedSchedule.type}
              onChangeScheduleClick={() => {
                clearUserTimetable();
                setUploadedSchedule(null);
              }}
            />

            {/* Main Content Area: Responsive max-w-6xl for PC, full width mobile */}
            <main className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-4 md:pt-6">
              {/* Active Timetable Banner */}
              <div className="mb-4 p-3 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 shadow-xs flex items-center justify-between gap-2 text-xs animate-in fade-in duration-200">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="font-extrabold text-indigo-950 dark:text-indigo-200 truncate">
                    Active Timetable: <strong>{uploadedSchedule.title}</strong> ({uploadedSchedule.type === 'exam' ? 'Exam Datesheet' : 'Class Schedule'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearUserTimetable();
                    setUploadedSchedule(null);
                  }}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-black bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer shrink-0"
                >
                  Change TT ↺
                </button>
              </div>

              {/* Active Simulation Indicator (Only shown when simulating a class or alert) */}
              {simulatedSlot && (
                <div className="mb-4 p-2.5 sm:p-3 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-900/60 shadow-xs flex items-center justify-between gap-2 text-xs animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                    <span className="font-extrabold text-indigo-900 dark:text-indigo-200 truncate">
                      Simulating: {simulatedSlot.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimulatedSlot(null)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black transition-colors cursor-pointer shrink-0 ${
                      genderMode === 'female'
                        ? 'text-pink-600 dark:text-pink-400 bg-white dark:bg-slate-900 hover:bg-pink-50 dark:hover:bg-pink-950/60 border border-pink-200/60 dark:border-pink-900/40'
                        : 'text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/60 border border-rose-200/60 dark:border-rose-900/40'
                    }`}
                  >
                    Reset to Real Time ↺
                  </button>
                </div>
              )}

              {/* Live Activity Countdown Banner (Non-intrusive) */}
              <LiveTimerBanner
                schedule={todaySchedule}
                effectiveNow={effectiveNow}
                userBatch={userBatch}
                onOpenDetails={(item) => setSelectedSubject(item)}
                genderMode={genderMode}
              />

              {/* Mobile-only Segmented View Switcher */}
              <div className="md:hidden mb-4">
                <div className="grid grid-cols-3 p-1 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xs gap-1">
                  <button
                    id="view-tab-today-btn"
                    type="button"
                    onClick={() => setActiveTab('today')}
                    className={`w-full py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 min-w-0 ${
                      activeTab === 'today'
                        ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Clock size={15} className={`shrink-0 ${activeTab === 'today' ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">Today</span>
                    {currentClass && (
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeTab === 'today' ? 'bg-emerald-300 animate-pulse' : 'bg-emerald-500'}`} />
                    )}
                  </button>

                  <button
                    id="view-tab-weekly-btn"
                    type="button"
                    onClick={() => setActiveTab('weekly')}
                    className={`w-full py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 min-w-0 ${
                      activeTab === 'weekly'
                        ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Calendar size={15} className={`shrink-0 ${activeTab === 'weekly' ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">Weekly</span>
                  </button>

                  <button
                    id="view-tab-calendar-btn"
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    className={`w-full py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 min-w-0 ${
                      activeTab === 'calendar'
                        ? (isFemale ? 'bg-rose-500 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs')
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <CalendarDays size={15} className={`shrink-0 ${activeTab === 'calendar' ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">Calendar</span>
                  </button>
                </div>
              </div>

              {/* Conditional View Rendering */}
              {activeTab === 'today' ? (
                <TodayView
                  schedule={todaySchedule}
                  currentClass={currentClass}
                  nextClass={nextClass}
                  currentTimeInMinutes={effectiveTimeMinutes}
                  now={effectiveNow}
                  userBatch={userBatch}
                  onChangeUserBatch={handleBatchChange}
                  onOpenDetails={(item) => setSelectedSubject(item)}
                  genderMode={genderMode}
                  activeScheduleMode={activeScheduleMode}
                />
              ) : activeTab === 'weekly' ? (
                <WeeklyView
                  selectedDayIdx={weeklySelectedDayIdx}
                  onSelectDayIdx={(idx) => setWeeklySelectedDayIdx(idx)}
                  userBatch={userBatch}
                  onChangeUserBatch={handleBatchChange}
                  onOpenDetails={(item) => setSelectedSubject(item)}
                  todayIdx={todayDayIdx}
                  activeScheduleMode={activeScheduleMode}
                  uploadedSchedule={uploadedSchedule}
                />
              ) : (
                <AcademicCalendarView 
                  genderMode={genderMode}
                  now={effectiveNow}
                  initialSearchQuery={calendarSearchQuery}
                  uploadedCalendar={uploadedCalendar}
                  onOpenUploadCalendarModal={() => setIsCalendarModalOpen(true)}
                  onResetCalendar={() => {
                    clearUserCalendar();
                    setUploadedCalendar(null);
                  }}
                />
              )}

              {/* Discreet Test Labs & Live Alerts Trigger */}
              <div className="mt-8 mb-2 flex flex-col items-center">
                <button
                  type="button"
                  id="test-labs-alerts-toggle-btn"
                  onClick={() => setShowSimulator(prev => !prev)}
                  className="px-3.5 py-1.5 rounded-2xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center gap-1.5 border border-slate-200/60 dark:border-slate-800 shadow-2xs"
                >
                  <span>🧪 Test Labs & Live Alerts</span>
                  <span className="text-[10px]">{showSimulator ? '▲' : '▼'}</span>
                </button>

                {showSimulator && (
                  <div className="mt-3 p-4 w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md text-xs animate-in fade-in slide-in-from-bottom-2 duration-200">
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                        <span>🧪 Labs & Alert Simulation</span>
                      </span>
                      {simulatedSlot && (
                        <button
                          type="button"
                          onClick={() => setSimulatedSlot(null)}
                          className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          Reset to Realtime ↺
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-500 dark:text-rose-400 block mb-1.5 font-black">
                          🎯 Simulate Mid Sem Exam Slots (24 Sep – 02 Oct):
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              setExamEligibility('eligible');
                              setSimulatedSlot({ dayIdx: 4, timeMinutes: 14 * 60 + 35, label: 'Thu 24 Sep 2:35 PM (10m Alert: Math for Int. System 1)' });
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900/40 cursor-pointer transition-all"
                          >
                            🎯 Thu 24 Sep: 10m Exam Alert
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExamEligibility('eligible');
                              setSimulatedSlot({ dayIdx: 4, timeMinutes: 14 * 60 + 40, label: 'Thu 24 Sep 2:40 PM (5m Urgent Alert: Math for Int. System 1)' });
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-rose-100 hover:bg-rose-200 dark:bg-rose-900/60 dark:hover:bg-rose-800/60 text-rose-800 dark:text-rose-200 border border-rose-300/80 dark:border-rose-800/60 cursor-pointer transition-all"
                          >
                            ⚡ Thu 24 Sep: 5m Urgent Alert
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExamEligibility('eligible');
                              setSimulatedSlot({ dayIdx: 4, timeMinutes: 15 * 60, label: 'Thu 24 Sep 3:00 PM (Math for Int. System 1 Exam in Progress)' });
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs transition-all"
                          >
                            🎯 Thu 24 Sep: Exam Live
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExamEligibility('non-eligible');
                              setSimulatedSlot({ dayIdx: 4, timeMinutes: 9 * 60 + 45, label: 'Thu 24 Sep 9:45 AM (CSE-AIDS 6 PPS Lecture in Progress)' });
                            }}
                            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-900/40 cursor-pointer transition-all"
                          >
                            📚 Thu 24 Sep: CSE-AIDS 6 PPS
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                          Simulate Realtime Lab:
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setSimulatedSlot({ dayIdx: 2, timeMinutes: 12 * 60 + 35, label: 'Tuesday 12:35 PM (WD / EEE Lab)' })}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              simulatedSlot?.dayIdx === 2
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            Tue (WD/EEE Lab)
                          </button>
                          <button
                            type="button"
                            onClick={() => setSimulatedSlot({ dayIdx: 5, timeMinutes: 12 * 60 + 35, label: 'Friday 12:35 PM (PPS / WD Lab)' })}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              simulatedSlot?.dayIdx === 5
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            Fri (PPS/WD Lab)
                          </button>
                          <button
                            type="button"
                            onClick={() => setSimulatedSlot({ dayIdx: 6, timeMinutes: 10 * 60, label: 'Saturday 10:00 AM (EEE / PPS Lab)' })}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              simulatedSlot?.dayIdx === 6
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            Sat (EEE/PPS Lab)
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                          Simulate Pre-Class Countdown Alerts:
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setSimulatedSlot({ 
                              dayIdx: targetSimulationDayIdx, 
                              timeMinutes: Math.max(0, targetClassMins - 10), 
                              label: `10m before ${targetResolved.subject} (${format12Hour(targetSimulationClass.start)})` 
                            })}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              simulatedSlot?.label?.includes('10m before')
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border border-amber-200/60 dark:border-amber-900/40'
                            }`}
                          >
                            ⏰ 10m Pre-Class Alert
                          </button>
                          <button
                            type="button"
                            onClick={() => setSimulatedSlot({ 
                              dayIdx: targetSimulationDayIdx, 
                              timeMinutes: Math.max(0, targetClassMins - 5), 
                              label: `5m before ${targetResolved.subject} (${format12Hour(targetSimulationClass.start)})` 
                            })}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              simulatedSlot?.label?.includes('5m before')
                                ? (isFemale ? 'bg-pink-600 text-white shadow-xs' : 'bg-rose-600 text-white shadow-xs')
                                : (isFemale 
                                    ? 'bg-pink-50 dark:bg-pink-950/50 text-rose-700 dark:text-rose-300 hover:bg-pink-100 border border-pink-200/60 dark:border-pink-900/40'
                                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200/60 dark:border-rose-900/40')
                            }`}
                          >
                            {isFemale ? '🌸 5m Pre-Class Alert' : '⚡ 5m Urgent Alert'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                          Direct Device Notifications (Lock Screen):
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleTestNotification(10)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              isFemale 
                                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200/60 dark:border-rose-900/40'
                                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/40'
                            }`}
                          >
                            🔔 Send 10m Test Alert
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTestNotification(5)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                              isFemale 
                                ? 'bg-pink-50 dark:bg-pink-950/60 text-rose-700 dark:text-rose-300 hover:bg-pink-100 border border-pink-200/60 dark:border-pink-900/40'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200/60 dark:border-rose-900/40'
                            }`}
                          >
                            {isFemale ? '🌸 Send 5m Alert' : '⚡ Send 5m Urgent Alert'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Creator Attribution */}
              <footer id="app-footer-credit" className="mt-8 mb-6 text-center">
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  Created by <span className="font-bold text-slate-700 dark:text-slate-300">P8</span> · Parul University
                </p>
              </footer>
            </main>

            {/* Thumb-Friendly Mobile Floating Bottom Navigation Bar (Hidden on PC/Tablet) */}
            <nav 
              id="floating-bottom-nav" 
              className={`md:hidden fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 w-[94%] max-w-md backdrop-blur-xl border shadow-[0_12px_36px_-6px_rgba(15,23,42,0.12)] rounded-3xl p-1.5 grid grid-cols-4 items-center z-40 gap-1 ${
                isFemale
                  ? 'bg-white/95 dark:bg-slate-900/95 border-pink-200/60 dark:border-rose-950/60 shadow-pink-500/5'
                  : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <button 
                id="nav-today-btn"
                type="button"
                onClick={() => setActiveTab('today')} 
                className={`w-full py-2 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all cursor-pointer min-w-0 ${
                  activeTab === 'today'
                    ? (isFemale
                        ? "text-rose-600 dark:text-rose-400 font-black bg-rose-50/90 dark:bg-rose-950/60 shadow-xs border border-rose-200/60 dark:border-rose-900/40" 
                        : "text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50/90 dark:bg-indigo-950/60 shadow-xs border border-indigo-100/60 dark:border-transparent")
                    : (isFemale 
                        ? "text-rose-300 dark:text-rose-400/50 hover:text-rose-600 dark:hover:text-rose-200" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200")
                }`}
              >
                <Clock size={19} className="shrink-0" />
                <span className="text-[10px] font-black uppercase truncate max-w-full text-center leading-none">TODAY</span>
              </button>

              <button 
                id="nav-weekly-btn"
                type="button"
                onClick={() => setActiveTab('weekly')} 
                className={`w-full py-2 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all cursor-pointer min-w-0 ${
                  activeTab === 'weekly'
                    ? (isFemale
                        ? "text-rose-600 dark:text-rose-400 font-black bg-rose-50/90 dark:bg-rose-950/60 shadow-xs border border-rose-200/60 dark:border-rose-900/40" 
                        : "text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50/90 dark:bg-indigo-950/60 shadow-xs border border-indigo-100/60 dark:border-transparent")
                    : (isFemale 
                        ? "text-rose-300 dark:text-rose-400/50 hover:text-rose-600 dark:hover:text-rose-200" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200")
                }`}
              >
                <Calendar size={19} className="shrink-0" />
                <span className="text-[10px] font-black uppercase truncate max-w-full text-center leading-none">WEEKLY</span>
              </button>

              <button 
                id="nav-calendar-btn"
                type="button"
                onClick={() => setActiveTab('calendar')} 
                className={`w-full py-2 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all cursor-pointer min-w-0 ${
                  activeTab === 'calendar'
                    ? (isFemale
                        ? "text-rose-600 dark:text-rose-400 font-black bg-rose-50/90 dark:bg-rose-950/60 shadow-xs border border-rose-200/60 dark:border-rose-900/40" 
                        : "text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50/90 dark:bg-indigo-950/60 shadow-xs border border-indigo-100/60 dark:border-transparent")
                    : (isFemale 
                        ? "text-rose-300 dark:text-rose-400/50 hover:text-rose-600 dark:hover:text-rose-200" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200")
                }`}
              >
                <CalendarDays size={19} className="shrink-0" />
                <span className="text-[10px] font-black uppercase truncate max-w-full text-center leading-none">CALENDAR</span>
              </button>

              <button 
                id="nav-search-btn"
                type="button"
                onClick={() => setIsSearchOpen(true)} 
                className={`w-full py-2 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all cursor-pointer min-w-0 ${
                  isFemale
                    ? 'text-rose-400 hover:text-rose-600 dark:text-rose-400/60 dark:hover:text-rose-300'
                    : 'text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                <Search size={19} className="shrink-0" />
                <span className="text-[10px] font-black uppercase truncate max-w-full text-center leading-none">SEARCH</span>
              </button>
            </nav>

            {/* Non-intrusive Floating Install Banner for Mobile */}
            <InstallBanner 
              isVisible={isBannerVisible && !isInstallModalOpen && !isStandalone}
              onOpenModal={() => setIsInstallModalOpen(true)}
              onDismiss={handleDismissBanner}
              isIOS={isIOS}
              genderMode={genderMode}
              darkMode={darkMode}
            />

            {/* Install PWA Guide & 1-Click Popup Modal */}
            <InstallAppModal 
              isOpen={isInstallModalOpen} 
              onClose={() => setIsInstallModalOpen(false)} 
              deferredPrompt={deferredPrompt}
              onInstalled={() => {
                setIsBannerVisible(false);
                setIsInstallModalOpen(false);
              }}
              genderMode={genderMode}
              darkMode={darkMode}
            />

            {/* Subject Details Modal */}
            <SubjectModal 
              subject={selectedSubject} 
              userBatch={userBatch}
              onClose={() => setSelectedSubject(null)} 
            />

            {/* Global Timetable & Academic Calendar Search Modal */}
            <SearchModal 
              isOpen={isSearchOpen} 
              onClose={() => setIsSearchOpen(false)} 
              onSelectResult={handleSelectSearchResult} 
              onSelectCalendarEvent={handleSelectCalendarEvent}
              genderMode={genderMode}
              activeScheduleMode={activeScheduleMode}
            />

            {/* Class Reminders & Notification Settings Modal */}
            <NotificationSettingsModal 
              isOpen={isNotificationModalOpen}
              onClose={() => setIsNotificationModalOpen(false)}
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={handleToggleNotifications}
              soundEnabled={notificationSoundEnabled}
              onToggleSound={handleToggleSound}
              onTestNotification={handleTestNotification}
              simulatedSlot={simulatedSlot}
              onSelectSimulatedSlot={(slot) => setSimulatedSlot(slot)}
              onResetSimulatedSlot={() => setSimulatedSlot(null)}
              genderMode={genderMode}
            />

            {/* First-Time Download Setup Gate & Old User Reopen Notification Modal */}
            <NotificationPermissionGate
              isOpen={isPermissionGateOpen}
              isFirstTime={isFirstTimeGate}
              onAllow={handleAllowNotificationsFromGate}
              onDismiss={handleDismissPermissionGate}
              onOpenInstallModal={() => setIsInstallModalOpen(true)}
              genderMode={genderMode}
              darkMode={darkMode}
            />

            {/* Gender / Theme Selection Modal (Male / Female Mode) */}
            <GenderModal
              isOpen={isGenderModalOpen}
              currentMode={genderMode}
              onSelectMode={handleSelectGenderMode}
              onClose={() => setIsGenderModalOpen(false)}
              isFirstTime={typeof window !== 'undefined' ? localStorage.getItem('pu-timetable-gender-mode') === null : false}
            />

            {/* Academic Calendar Upload Modal */}
            <CalendarUploadModal
              isOpen={isCalendarModalOpen}
              onClose={() => setIsCalendarModalOpen(false)}
              onCalendarUploaded={(calendar) => {
                saveUserCalendar(calendar);
                setUploadedCalendar(calendar);
              }}
              onResetCalendar={() => {
                clearUserCalendar();
                setUploadedCalendar(null);
              }}
              currentCalendar={uploadedCalendar}
              genderMode={genderMode}
            />
      </div>
    </div>
  );
}
