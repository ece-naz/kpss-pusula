import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  analyzeBottlenecks,
  ANNOUNCEMENTS,
  calculateExamResult,
  createSampleExams,
  createSampleMistakes,
  DAYS_TR,
  DEFAULT_POSITIONS,
  generateSmartWeeklyPlan,
  getLevelConfig,
  SUBJECTS,
  type BottleneckInsight,
} from '../services/dataLoader';
import type {
  AppNotification,
  ExamRecord,
  KpssLevel,
  LevelConfig,
  MistakeNote,
  NavTabId,
  NotificationSettings,
  PositionRecord,
  QuizStats,
  StudySession,
  UserProfile,
} from '../types/kpss';

const STORAGE_KEYS = {
  profile: 'kpss_pusula_profile_v1',
  theme: 'kpss_pusula_theme_v1',
  exams: 'kpss_pusula_exams_v1',
  completedTopics: 'kpss_pusula_topics_v1',
  weeklyPlan: 'kpss_pusula_plan_v1',
  customPositions: 'kpss_pusula_custom_positions_v1',
  notificationSettings: 'kpss_pusula_notif_settings_v1',
  notifications: 'kpss_pusula_notifications_v1',
  preferenceList: 'kpss_pusula_pref_list_v1',
  mistakeNotes: 'kpss_pusula_mistakes_v1',
  quizStats: 'kpss_pusula_quiz_stats_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getBrowserNotifPermission(): NotificationSettings['browserPermission'] {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function getTodayDayNameTr(): string {
  // JS getDay(): 0=Sunday, 1=Monday...
  const jsDay = new Date().getDay();
  const idx = jsDay === 0 ? 6 : jsDay - 1;
  return DAYS_TR[idx];
}

interface AppContextValue {
  profile: UserProfile;
  firstName: string;
  levelConfig: LevelConfig;
  setLevel: (level: KpssLevel) => void;
  setDepartment: (department: string) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
  calculatorSubTab: 'calc' | 'stopwatch' | 'bottleneck' | 'target';
  setCalculatorSubTab: (tab: 'calc' | 'stopwatch' | 'bottleneck' | 'target') => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;

  exams: ExamRecord[];
  addExam: (exam: ExamRecord) => void;
  deleteExam: (id: string) => void;
  latestExam: ExamRecord | null;
  currentScore: number;
  bottlenecks: BottleneckInsight[];

  positions: PositionRecord[];
  importPositions: (newPositions: PositionRecord[]) => void;

  completedTopics: string[];
  toggleTopic: (topicId: string) => void;

  weeklyPlan: StudySession[];
  regeneratePlan: (hours?: number) => void;
  toggleSessionCompleted: (sessionId: string) => void;
  addSession: (session: Omit<StudySession, 'id'>) => void;
  updateSession: (session: StudySession) => void;
  deleteSession: (sessionId: string) => void;

  notificationSettings: NotificationSettings;
  notifications: AppNotification[];
  unreadCount: number;
  toastNotification: AppNotification | null;
  dismissToast: () => void;
  requestNotificationPermission: () => Promise<NotificationSettings['browserPermission']>;
  updateNotificationSettings: (partial: Partial<NotificationSettings>) => void;
  sendDailyProgramReminderNow: () => void;
  sendAnnouncementAlertNow: (announcementId?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // 30 Preference List
  preferenceList: string[];
  togglePreference: (positionId: string) => void;
  movePreference: (index: number, direction: 'up' | 'down') => void;
  reorderPreference: (fromIndex: number, toIndex: number) => void;
  clearPreferenceList: () => void;

  // Mistake Notebook (Hata Kumbarası)
  mistakeNotes: MistakeNote[];
  addMistakeNote: (note: Omit<MistakeNote, 'id' | 'createdAt' | 'nextReviewDate' | 'reviewCount' | 'mastered'>) => void;
  reviewMistakeNote: (id: string, remembered: boolean) => void;
  deleteMistakeNote: (id: string) => void;

  // Daily Quiz Stats
  quizStats: QuizStats;
  recordQuizResult: (answered: number, correct: number) => void;

  // Backup & Restore
  exportUserData: () => string;
  importUserData: (jsonRaw: string) => { ok: boolean; message: string };
}

const AppContext = createContext<AppContextValue | null>(null);

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  level: 'P3',
  department: 'Herhangi Bir Lisans Bölümü (4001)',
  targetScore: 86,
  dailyStudyHours: 3.5,
  onboardingCompleted: false,
};

const DEFAULT_NOTIF_SETTINGS: NotificationSettings = {
  browserPermission: getBrowserNotifPermission(),
  dailyReminderEnabled: true,
  dailyReminderTime: '09:00',
  announcementAlertsEnabled: true,
  lastDailyReminderDate: '',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...readStorage<Partial<UserProfile>>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
  }));
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    readStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );
  const [activeTab, setActiveTab] = useState<NavTabId>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('tab');
      const valid: NavTabId[] = [
        'dashboard',
        'calculator',
        'simulator',
        'cutoffs',
        'institutions',
        'announcements',
        'planner',
        'studyhub',
      ];
      if (param && valid.includes(param as NavTabId)) return param as NavTabId;
    }
    return 'dashboard';
  });
  const [calculatorSubTab, setCalculatorSubTab] = useState<'calc' | 'stopwatch' | 'bottleneck' | 'target'>('calc');
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !profile.onboardingCompleted);

  const [exams, setExams] = useState<ExamRecord[]>(() =>
    readStorage<ExamRecord[]>(STORAGE_KEYS.exams, createSampleExams(profile.level))
  );
  const [customPositions, setCustomPositions] = useState<PositionRecord[]>(() =>
    readStorage<PositionRecord[]>(STORAGE_KEYS.customPositions, [])
  );
  const [completedTopics, setCompletedTopics] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.completedTopics, [
      'tr-1',
      'tr-3',
      'mat-1',
      'mat-2',
      'tar-1',
      'tar-2',
      'cog-1',
      'cog-2',
      'vat-1',
    ])
  );
  const [weeklyPlan, setWeeklyPlan] = useState<StudySession[]>(() => {
    const saved = readStorage<StudySession[]>(STORAGE_KEYS.weeklyPlan, []);
    if (saved.length > 0) return saved;
    const initialExams = readStorage<ExamRecord[]>(STORAGE_KEYS.exams, createSampleExams('P3'));
    return generateSmartWeeklyPlan(
      DEFAULT_PROFILE.dailyStudyHours,
      analyzeBottlenecks(initialExams),
      ['tr-1', 'tr-3', 'mat-1', 'mat-2', 'tar-1', 'tar-2', 'cog-1', 'cog-2', 'vat-1'],
      DEFAULT_PROFILE.level
    );
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => ({
    ...DEFAULT_NOTIF_SETTINGS,
    ...readStorage<Partial<NotificationSettings>>(
      STORAGE_KEYS.notificationSettings,
      DEFAULT_NOTIF_SETTINGS
    ),
    browserPermission: getBrowserNotifPermission(),
  }));

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = readStorage<AppNotification[]>(STORAGE_KEYS.notifications, []);
    if (saved.length > 0) return saved;
    const firstAnn = ANNOUNCEMENTS[0];
    return [
      {
        id: 'init-notif-1',
        title: 'Yeni ÖSYM Duyurusu',
        body: `${firstAnn.title} — Son başvuru: ${firstAnn.summary4.sonBasvuruTarihi}`,
        type: 'announcement',
        timestamp: new Date().toISOString(),
        read: false,
        targetTab: 'announcements',
        announcementId: firstAnn.id,
      },
    ];
  });

  const [toastNotification, setToastNotification] = useState<AppNotification | null>(null);

  const [preferenceList, setPreferenceList] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.preferenceList, [])
  );

  const [mistakeNotes, setMistakeNotes] = useState<MistakeNote[]>(() =>
    readStorage<MistakeNote[]>(STORAGE_KEYS.mistakeNotes, createSampleMistakes())
  );

  const [quizStats, setQuizStats] = useState<QuizStats>(() =>
    readStorage<QuizStats>(STORAGE_KEYS.quizStats, {
      streakDays: 2,
      lastQuizDate: '',
      totalAnswered: 10,
      totalCorrect: 8,
    })
  );

  const firstName = useMemo(() => {
    const trimmed = profile.fullName.trim();
    if (!trimmed) return '';
    return trimmed.split(/\s+/)[0];
  }, [profile.fullName]);

  const levelConfig = useMemo(() => getLevelConfig(profile.level), [profile.level]);

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.exams, JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.completedTopics, JSON.stringify(completedTopics));
  }, [completedTopics]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.weeklyPlan, JSON.stringify(weeklyPlan));
  }, [weeklyPlan]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customPositions, JSON.stringify(customPositions));
  }, [customPositions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notificationSettings, JSON.stringify(notificationSettings));
  }, [notificationSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.preferenceList, JSON.stringify(preferenceList));
  }, [preferenceList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.mistakeNotes, JSON.stringify(mistakeNotes));
  }, [mistakeNotes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.quizStats, JSON.stringify(quizStats));
  }, [quizStats]);

  // Recalculate exam estimated scores smoothly for the currently selected level
  const levelAdjustedExams = useMemo(() => {
    return exams.map((ex) => {
      if (ex.level === profile.level) return ex;
      const recalculated = calculateExamResult(profile.level, ex.subjects);
      return {
        ...ex,
        ...recalculated,
        level: profile.level,
      };
    });
  }, [exams, profile.level]);

  const latestExam = useMemo(() => {
    if (levelAdjustedExams.length === 0) return null;
    return [...levelAdjustedExams].sort((a, b) => b.date.localeCompare(a.date))[0];
  }, [levelAdjustedExams]);

  const currentScore = latestExam ? latestExam.estimatedScore : 78.5;

  const bottlenecks = useMemo(() => analyzeBottlenecks(levelAdjustedExams), [levelAdjustedExams]);

  const positions = useMemo(
    () => [...customPositions, ...DEFAULT_POSITIONS],
    [customPositions]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const pushNotification = useCallback(
    (payload: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const item: AppNotification = {
        ...payload,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 30));
      setToastNotification(item);

      // Native browser / mobile notification if granted
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(item.title, {
            body: item.body,
            tag: item.type,
          });
        } catch {
          // Ignore environments where Notification constructor is restricted
        }
      }
    },
    []
  );

  // Auto-dismiss toast after 6s
  useEffect(() => {
    if (!toastNotification) return;
    const t = setTimeout(() => setToastNotification(null), 6000);
    return () => clearTimeout(t);
  }, [toastNotification]);

  const sendDailyProgramReminderNow = useCallback(() => {
    const todayName = getTodayDayNameTr();
    const todaySessions = weeklyPlan.filter((s) => s.day === todayName);
    const greet = firstName ? `Merhaba ${firstName}!` : 'Merhaba!';
    const summary =
      todaySessions.length > 0
        ? todaySessions
            .map((s) => {
              const sName = SUBJECTS.find((sub) => sub.key === s.subject)?.name ?? s.subject;
              return `${sName} (${s.durationMinutes} dk)`;
            })
            .join(', ')
        : 'Bugün için henüz ders planlanmamış.';

    pushNotification({
      title: `${greet} ${todayName} Çalışma Programın`,
      body: `Bugünkü planın: ${summary}`,
      type: 'program',
      targetTab: 'planner',
    });

    const todayIso = new Date().toISOString().slice(0, 10);
    setNotificationSettings((prev) => ({ ...prev, lastDailyReminderDate: todayIso }));
  }, [weeklyPlan, firstName, pushNotification]);

  const sendAnnouncementAlertNow = useCallback(
    (announcementId?: string) => {
      const levelAnns = ANNOUNCEMENTS.filter((a) => a.levels.includes(profile.level));
      const picked =
        (announcementId ? ANNOUNCEMENTS.find((a) => a.id === announcementId) : levelAnns[0]) ??
        ANNOUNCEMENTS[0];
      if (!picked) return;
      const greet = firstName ? `${firstName}, yeni duyuru!` : 'Yeni KPSS Duyurusu!';
      pushNotification({
        title: `${greet} ${picked.institution}`,
        body: `${picked.title} (Son başvuru: ${picked.summary4.sonBasvuruTarihi})`,
        type: 'announcement',
        targetTab: 'announcements',
        announcementId: picked.id,
      });
    },
    [profile.level, firstName, pushNotification]
  );

  // Daily scheduler loop (checks every 30s)
  useEffect(() => {
    if (!notificationSettings.dailyReminderEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      if (notificationSettings.lastDailyReminderDate === todayIso) return;

      const [targetH, targetM] = notificationSettings.dailyReminderTime.split(':').map(Number);
      if (
        now.getHours() > targetH ||
        (now.getHours() === targetH && now.getMinutes() >= targetM)
      ) {
        sendDailyProgramReminderNow();
      }
    };

    checkReminder();
    const timer = setInterval(checkReminder, 30000);
    return () => clearInterval(timer);
  }, [
    notificationSettings.dailyReminderEnabled,
    notificationSettings.dailyReminderTime,
    notificationSettings.lastDailyReminderDate,
    sendDailyProgramReminderNow,
  ]);

  const requestNotificationPermission = async (): Promise<
    NotificationSettings['browserPermission']
  > => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationSettings((prev) => ({ ...prev, browserPermission: 'unsupported' }));
      return 'unsupported';
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationSettings((prev) => ({ ...prev, browserPermission: perm }));
      return perm;
    } catch {
      return Notification.permission;
    }
  };

  const updateNotificationSettings = (partial: Partial<NotificationSettings>) => {
    setNotificationSettings((prev) => ({ ...prev, ...partial }));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => setNotifications([]);

  const setLevel = (level: KpssLevel) => {
    const cfg = getLevelConfig(level);
    setProfile((prev) => ({
      ...prev,
      level,
      department: cfg.departments.includes(prev.department)
        ? prev.department
        : cfg.departments[0],
    }));
  };

  const setDepartment = (department: string) => {
    setProfile((prev) => ({ ...prev, department }));
  };

  const updateProfile = (partial: Partial<UserProfile>) => {
    setProfile((prev) => {
      const nextLevel = partial.level ?? prev.level;
      const cfg = getLevelConfig(nextLevel);
      const nextDept =
        partial.department ??
        (cfg.departments.includes(prev.department) ? prev.department : cfg.departments[0]);
      return { ...prev, ...partial, level: nextLevel, department: nextDept };
    });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const addExam = (exam: ExamRecord) => {
    setExams((prev) => [...prev, exam]);
  };

  const deleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  const importPositions = (newPositions: PositionRecord[]) => {
    setCustomPositions((prev) => [...newPositions, ...prev]);
  };

  const toggleTopic = (topicId: string) => {
    setCompletedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const regeneratePlan = (hours?: number) => {
    const targetHours = hours ?? profile.dailyStudyHours;
    if (hours !== undefined) {
      setProfile((prev) => ({ ...prev, dailyStudyHours: hours }));
    }
    const fresh = generateSmartWeeklyPlan(
      targetHours,
      bottlenecks,
      completedTopics,
      profile.level
    );
    setWeeklyPlan(fresh);
  };

  const toggleSessionCompleted = (sessionId: string) => {
    setWeeklyPlan((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, completed: !s.completed } : s))
    );
  };

  const addSession = (session: Omit<StudySession, 'id'>) => {
    const newItem: StudySession = {
      ...session,
      id: `plan-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setWeeklyPlan((prev) => [...prev, newItem]);
  };

  const updateSession = (session: StudySession) => {
    setWeeklyPlan((prev) => prev.map((s) => (s.id === session.id ? session : s)));
  };

  const deleteSession = (sessionId: string) => {
    setWeeklyPlan((prev) => prev.filter((s) => s.id !== sessionId));
  };

  // 30 Preference List actions
  const togglePreference = (positionId: string) => {
    setPreferenceList((prev) => {
      if (prev.includes(positionId)) return prev.filter((id) => id !== positionId);
      if (prev.length >= 30) return prev;
      return [...prev, positionId];
    });
  };

  const movePreference = (index: number, direction: 'up' | 'down') => {
    setPreferenceList((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const reorderPreference = (fromIndex: number, toIndex: number) => {
    setPreferenceList((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const clearPreferenceList = () => setPreferenceList([]);

  // Mistake Notebook actions
  const addMistakeNote = (
    note: Omit<MistakeNote, 'id' | 'createdAt' | 'nextReviewDate' | 'reviewCount' | 'mastered'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: MistakeNote = {
      ...note,
      id: `m-${Date.now()}`,
      createdAt: today,
      nextReviewDate: today,
      reviewCount: 0,
      mastered: false,
    };
    setMistakeNotes((prev) => [created, ...prev]);
  };

  const reviewMistakeNote = (id: string, remembered: boolean) => {
    setMistakeNotes((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextCount = remembered ? m.reviewCount + 1 : 0;
        const daysToAdd = remembered ? (nextCount === 1 ? 3 : nextCount === 2 ? 7 : 14) : 1;
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + daysToAdd);
        return {
          ...m,
          reviewCount: nextCount,
          nextReviewDate: nextDate.toISOString().slice(0, 10),
          mastered: nextCount >= 3,
        };
      })
    );
  };

  const deleteMistakeNote = (id: string) => {
    setMistakeNotes((prev) => prev.filter((m) => m.id !== id));
  };

  // Quiz Stats action
  const recordQuizResult = (answered: number, correct: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setQuizStats((prev) => {
      let nextStreak = prev.streakDays;
      if (prev.lastQuizDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.toISOString().slice(0, 10);
        nextStreak = prev.lastQuizDate === yStr ? prev.streakDays + 1 : Math.max(1, prev.streakDays + (prev.lastQuizDate === '' ? 1 : 0));
        if (prev.lastQuizDate && prev.lastQuizDate !== yStr) nextStreak = 1;
      }
      return {
        streakDays: nextStreak,
        lastQuizDate: today,
        totalAnswered: prev.totalAnswered + answered,
        totalCorrect: prev.totalCorrect + correct,
      };
    });
  };

  // Backup & Restore
  const exportUserData = (): string => {
    const payload = {
      app: 'KPSS Pusula',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        profile,
        theme,
        exams,
        completedTopics,
        weeklyPlan,
        customPositions,
        notificationSettings,
        preferenceList,
        mistakeNotes,
        quizStats,
      },
    };
    return JSON.stringify(payload, null, 2);
  };

  const importUserData = (jsonRaw: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonRaw);
      const d = parsed?.data ?? parsed;
      if (!d || typeof d !== 'object') {
        return { ok: false, message: 'Geçersiz yedek dosyası formatı.' };
      }
      if (d.profile) setProfile({ ...DEFAULT_PROFILE, ...d.profile });
      if (d.theme === 'light' || d.theme === 'dark') setTheme(d.theme);
      if (Array.isArray(d.exams)) setExams(d.exams);
      if (Array.isArray(d.completedTopics)) setCompletedTopics(d.completedTopics);
      if (Array.isArray(d.weeklyPlan)) setWeeklyPlan(d.weeklyPlan);
      if (Array.isArray(d.customPositions)) setCustomPositions(d.customPositions);
      if (d.notificationSettings) {
        setNotificationSettings((prev) => ({ ...prev, ...d.notificationSettings }));
      }
      if (Array.isArray(d.preferenceList)) setPreferenceList(d.preferenceList);
      if (Array.isArray(d.mistakeNotes)) setMistakeNotes(d.mistakeNotes);
      if (d.quizStats) setQuizStats(d.quizStats);
      return { ok: true, message: 'Tüm verileriniz başarıyla geri yüklendi!' };
    } catch {
      return { ok: false, message: 'JSON dosyası okunamadı. Lütfen geçerli bir yedek seçin.' };
    }
  };

  return (
    <AppContext.Provider
      value={{
        profile,
        firstName,
        levelConfig,
        setLevel,
        setDepartment,
        updateProfile,
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        calculatorSubTab,
        setCalculatorSubTab,
        onboardingOpen,
        setOnboardingOpen,
        exams: levelAdjustedExams,
        addExam,
        deleteExam,
        latestExam,
        currentScore,
        bottlenecks,
        positions,
        importPositions,
        completedTopics,
        toggleTopic,
        weeklyPlan,
        regeneratePlan,
        toggleSessionCompleted,
        addSession,
        updateSession,
        deleteSession,
        notificationSettings,
        notifications,
        unreadCount,
        toastNotification,
        dismissToast: () => setToastNotification(null),
        requestNotificationPermission,
        updateNotificationSettings,
        sendDailyProgramReminderNow,
        sendAnnouncementAlertNow,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        preferenceList,
        togglePreference,
        movePreference,
        reorderPreference,
        clearPreferenceList,
        mistakeNotes,
        addMistakeNote,
        reviewMistakeNote,
        deleteMistakeNote,
        quizStats,
        recordQuizResult,
        exportUserData,
        importUserData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
