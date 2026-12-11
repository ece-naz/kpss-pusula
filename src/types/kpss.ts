export type KpssLevel = 'P3' | 'P93' | 'P94';

export type SubjectKey =
  | 'turkce'
  | 'matematik'
  | 'tarih'
  | 'cografya'
  | 'vatandaslik'
  | 'guncel';

export type NavTabId =
  | 'dashboard'
  | 'calculator'
  | 'simulator'
  | 'cutoffs'
  | 'institutions'
  | 'announcements'
  | 'planner'
  | 'studyhub';

export interface LevelConfig {
  id: KpssLevel;
  label: string;
  shortLabel: string;
  puanTuru: string;
  description: string;
  examDate: string; // ISO string
  examName: string;
  coefficients: {
    base: number;
    gyWeight: number;
    gkWeight: number;
  };
  departments: string[];
  generalCode: string; // 4001, 3001, 2001
}

export interface SubjectMeta {
  key: SubjectKey;
  name: string;
  group: 'GY' | 'GK';
  questionCount: number;
  recommendedMinutes: number;
  color: string;
}

export interface SubjectScoreInput {
  correct: number;
  wrong: number;
}

export interface ExamRecord {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  level: KpssLevel;
  subjects: Record<SubjectKey, SubjectScoreInput>;
  nets: Record<SubjectKey, number>;
  gyNet: number;
  gkNet: number;
  totalNet: number;
  estimatedScore: number;
  subjectDurations?: Partial<Record<SubjectKey, number>>; // seconds spent per subject
  totalDurationSeconds?: number;
}

export interface PositionRecord {
  id: string;
  institution: string;
  institutionShort: string;
  city: string;
  title: string;
  level: KpssLevel;
  department: string; // specific department or "Herhangi Bir Bölüm"
  minScore: number;
  maxScore: number;
  quota: number;
  assignmentPeriod: string; // e.g., "KPSS 2026/1"
  qualificationCodes: string[];
  employmentType: 'Kadrolu (4/A)' | 'Sözleşmeli (4/B)' | 'KİT (399)';
}

export interface QualificationCode {
  code: string;
  title: string;
  description: string;
  category: 'Mezuniyet' | 'Sertifika & Belge' | 'Özel Şart' | 'Dil & Ehliyet';
  levels: KpssLevel[];
}

export interface InstitutionGuide {
  id: string;
  name: string;
  shortName: string;
  sector: string;
  levels: KpssLevel[];
  salaryMin: number;
  salaryMax: number;
  salaryNote: string;
  shiftStatus: 'Mesai Saatleri (08:30-17:30)' | 'Vardiyalı / Nöbetli' | 'Esnek / Saha Görevi';
  transferEase: 'Kolay' | 'Orta' | 'Zor';
  promotionOpportunity: 'Yüksek' | 'Orta' | 'Sınırlı';
  perks: string[];
  workLifeScore: number; // 1-5
  summary: string;
}

export type AnnouncementCategory =
  | 'ÖSYM Duyurusu'
  | 'Merkezi Atama'
  | 'Sözleşmeli Alım'
  | 'Kılavuz';

export interface AnnouncementQuotaRow {
  title: string;
  level: KpssLevel;
  count: number;
  minScoreRequirement: string;
}

export interface Announcement {
  id: string;
  title: string;
  institution: string;
  category: AnnouncementCategory;
  levels: KpssLevel[];
  publishedDate: string;
  isUrgent?: boolean;
  verifiedSource?: boolean;
  summary4: {
    sonBasvuruTarihi: string;
    istenenPuanTuru: string;
    kontenjanSayisi: string;
    ozelSartlar: string;
  };
  fullText: string;
  quotaDistribution: AnnouncementQuotaRow[];
  officialUrl: string;
  officialUrlLabel?: string;
}

export interface CurriculumTopic {
  id: string;
  subject: SubjectKey;
  title: string;
  levels: KpssLevel[];
  importance: 'Yüksek' | 'Orta' | 'Düşük';
  estimatedHours: number;
}

export interface StudySession {
  id: string;
  day: string; // Pazartesi..Pazar
  subject: SubjectKey;
  topic: string;
  durationMinutes: number;
  type: 'Konu Çalışma' | 'Soru Çözümü' | 'Deneme / Tekrar';
  completed: boolean;
  isPriority?: boolean;
}

export interface UserProfile {
  fullName: string;
  level: KpssLevel;
  department: string;
  targetScore: number;
  dailyStudyHours: number;
  onboardingCompleted: boolean;
}

export interface NotificationSettings {
  browserPermission: 'default' | 'granted' | 'denied' | 'unsupported';
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // "HH:MM", e.g. "09:00"
  announcementAlertsEnabled: boolean;
  lastDailyReminderDate: string; // "YYYY-MM-DD"
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'program' | 'announcement';
  timestamp: string;
  read: boolean;
  targetTab?: NavTabId;
  announcementId?: string;
}

export interface MistakeNote {
  id: string;
  subject: SubjectKey;
  topic: string;
  questionSummary: string;
  correctInfo: string;
  createdAt: string; // YYYY-MM-DD
  nextReviewDate: string; // YYYY-MM-DD
  reviewCount: number;
  mastered: boolean;
}

export interface FlashcardItem {
  id: string;
  subject: SubjectKey;
  front: string;
  back: string;
  tip?: string;
}

export interface QuizQuestion {
  id: string;
  subject: SubjectKey;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizStats {
  streakDays: number;
  lastQuizDate: string; // YYYY-MM-DD
  totalAnswered: number;
  totalCorrect: number;
}
