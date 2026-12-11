import levelsRaw from '../data/levels.json';
import positionsRaw from '../data/positions.json';
import qualificationCodesRaw from '../data/qualificationCodes.json';
import institutionsRaw from '../data/institutions.json';
import announcementsRaw from '../data/announcements.json';
import curriculumRaw from '../data/curriculum.json';
import studyCardsRaw from '../data/studyCards.json';

import type {
  Announcement,
  CurriculumTopic,
  ExamRecord,
  FlashcardItem,
  InstitutionGuide,
  KpssLevel,
  LevelConfig,
  MistakeNote,
  PositionRecord,
  QualificationCode,
  QuizQuestion,
  StudySession,
  SubjectKey,
  SubjectMeta,
  SubjectScoreInput,
} from '../types/kpss';

export const SUBJECTS: SubjectMeta[] = [
  { key: 'turkce', name: 'Türkçe', group: 'GY', questionCount: 30, recommendedMinutes: 35, color: '#2563eb' },
  { key: 'matematik', name: 'Matematik', group: 'GY', questionCount: 30, recommendedMinutes: 42, color: '#7c3aed' },
  { key: 'tarih', name: 'Tarih', group: 'GK', questionCount: 27, recommendedMinutes: 22, color: '#d97706' },
  { key: 'cografya', name: 'Coğrafya', group: 'GK', questionCount: 18, recommendedMinutes: 15, color: '#059669' },
  { key: 'vatandaslik', name: 'Vatandaşlık', group: 'GK', questionCount: 9, recommendedMinutes: 10, color: '#0891b2' },
  { key: 'guncel', name: 'Güncel Bilgiler', group: 'GK', questionCount: 6, recommendedMinutes: 6, color: '#e11d48' },
];

export const DAYS_TR = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];

export const LEVELS: LevelConfig[] = levelsRaw as LevelConfig[];
export const DEFAULT_POSITIONS: PositionRecord[] = positionsRaw as PositionRecord[];
export const QUALIFICATION_CODES: QualificationCode[] = qualificationCodesRaw as QualificationCode[];
export const INSTITUTIONS: InstitutionGuide[] = institutionsRaw as InstitutionGuide[];
export const ANNOUNCEMENTS: Announcement[] = (announcementsRaw as Announcement[]).filter(
  (a) => a.verifiedSource !== false && /^https:\/\/.+/.test(a.officialUrl)
);
export const CURRICULUM: CurriculumTopic[] = curriculumRaw as CurriculumTopic[];
export const FLASHCARDS: FlashcardItem[] = (studyCardsRaw as { flashcards: FlashcardItem[] }).flashcards;
export const QUIZ_QUESTIONS: QuizQuestion[] = (studyCardsRaw as { quizQuestions: QuizQuestion[] }).quizQuestions;

export function createSampleMistakes(): MistakeNote[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: 'm-1',
      subject: 'tarih',
      topic: 'Osmanlı Kültür ve Medeniyeti',
      questionSummary: 'Divan-ı Hümayun üyelerinden mali işlere bakan görevliyi Nişancı ile karıştırdım.',
      correctInfo: 'Mali işlere Defterdar bakar. Nişancı padişahın tuğrasını çeker ve tapu-tahrir (dirlik) defterlerini tutar.',
      createdAt: today,
      nextReviewDate: today,
      reviewCount: 0,
      mastered: false,
    },
    {
      id: 'm-2',
      subject: 'cografya',
      topic: 'Türkiye Madenleri',
      questionSummary: 'Krom ve Bakır çıkarılan iller sorusunda Elazığ-Guleman ile Artvin-Murgul karıştı.',
      correctInfo: 'Elazığ (Guleman) ve Muğla (Fethiye-Köyceğiz) Krom; Artvin (Murgul), Kastamonu (Küre) ve Elazığ (Maden) Bakır merkezidir.',
      createdAt: today,
      nextReviewDate: today,
      reviewCount: 0,
      mastered: false,
    },
    {
      id: 'm-3',
      subject: 'vatandaslik',
      topic: '1982 Anayasası - Yasama',
      questionSummary: 'TBMM üye tamsayısının salt çoğunluğu ile toplantı yeter sayısını karıştırdım.',
      correctInfo: 'Toplantı yeter sayısı üye tamsayısının 1/3’ü (200 milletvekili), karar yeter sayısı toplantıya katılanların salt çoğunluğudur (ancak 151’den az olamaz).',
      createdAt: today,
      nextReviewDate: today,
      reviewCount: 1,
      mastered: false,
    },
  ];
}

export interface TargetNetSuggestion {
  subject: SubjectKey;
  subjectName: string;
  currentNet: number;
  maxQuestions: number;
  suggestedGain: number;
  targetNet: number;
}

export function calculateTargetNetPlan(
  level: KpssLevel,
  targetScore: number,
  latestExam: ExamRecord | null,
  bottlenecks: BottleneckInsight[]
): {
  currentScore: number;
  scoreGap: number;
  neededTotalNetGain: number;
  avgPointPerNet: number;
  suggestions: TargetNetSuggestion[];
} {
  const cfg = getLevelConfig(level);
  const avgPointPerNet = (cfg.coefficients.gyWeight + cfg.coefficients.gkWeight) / 2;
  const currentScore = latestExam ? latestExam.estimatedScore : 75;
  const scoreGap = Math.max(0, Math.round((targetScore - currentScore) * 100) / 100);
  const neededTotalNetGain =
    scoreGap <= 0 ? 0 : Math.ceil((scoreGap / avgPointPerNet) * 2) / 2;

  // Distribute needed net gain prioritizing bottleneck subjects with available headroom
  const remainingBySubject = SUBJECTS.map((s) => {
    const currentNet = latestExam ? latestExam.nets[s.key] ?? 0 : Math.round(s.questionCount * 0.55);
    const headroom = Math.max(0, s.questionCount - 1 - currentNet);
    const b = bottlenecks.find((item) => item.subject === s.key);
    const weight = b?.severity === 'critical' ? 3 : b?.severity === 'warning' ? 2 : 1;
    return { s, currentNet, headroom, weight, allocated: 0 };
  });

  let remainingToAllocate = neededTotalNetGain;
  for (let round = 0; round < 60 && remainingToAllocate > 0.25; round++) {
    const eligible = remainingBySubject.filter((r) => r.headroom - r.allocated >= 0.5);
    if (eligible.length === 0) break;
    const totalW = eligible.reduce((sum, r) => sum + r.weight, 0);
    for (const item of eligible) {
      if (remainingToAllocate <= 0) break;
      const share = Math.max(0.5, Math.round(((remainingToAllocate * item.weight) / totalW) * 2) / 2);
      const step = Math.min(0.5, item.headroom - item.allocated, remainingToAllocate, share);
      item.allocated = Math.round((item.allocated + step) * 2) / 2;
      remainingToAllocate = Math.round((remainingToAllocate - step) * 2) / 2;
    }
  }

  const suggestions: TargetNetSuggestion[] = remainingBySubject.map((r) => ({
    subject: r.s.key,
    subjectName: r.s.name,
    currentNet: Math.round(r.currentNet * 100) / 100,
    maxQuestions: r.s.questionCount,
    suggestedGain: r.allocated,
    targetNet: Math.round((r.currentNet + r.allocated) * 100) / 100,
  }));

  return {
    currentScore,
    scoreGap,
    neededTotalNetGain,
    avgPointPerNet: Math.round(avgPointPerNet * 1000) / 1000,
    suggestions,
  };
}

export function getLevelConfig(level: KpssLevel): LevelConfig {
  return LEVELS.find((l) => l.id === level) ?? LEVELS[0];
}

export function getQualificationCode(code: string): QualificationCode | undefined {
  return QUALIFICATION_CODES.find((q) => q.code === code.trim());
}

export function calculateNet(correct: number, wrong: number): number {
  const net = correct - wrong / 4;
  return Math.round(net * 100) / 100;
}

export function calculateExamResult(
  level: KpssLevel,
  subjects: Record<SubjectKey, SubjectScoreInput>
): {
  nets: Record<SubjectKey, number>;
  gyNet: number;
  gkNet: number;
  totalNet: number;
  estimatedScore: number;
} {
  const nets = {} as Record<SubjectKey, number>;
  let gyNet = 0;
  let gkNet = 0;

  for (const subj of SUBJECTS) {
    const input = subjects[subj.key] ?? { correct: 0, wrong: 0 };
    const net = calculateNet(input.correct, input.wrong);
    nets[subj.key] = net;
    if (subj.group === 'GY') gyNet += net;
    else gkNet += net;
  }

  gyNet = Math.round(gyNet * 100) / 100;
  gkNet = Math.round(gkNet * 100) / 100;
  const totalNet = Math.round((gyNet + gkNet) * 100) / 100;

  const cfg = getLevelConfig(level);
  const rawScore =
    cfg.coefficients.base +
    gyNet * cfg.coefficients.gyWeight +
    gkNet * cfg.coefficients.gkWeight;

  const estimatedScore = Math.max(40, Math.min(100, Math.round(rawScore * 1000) / 1000));

  return { nets, gyNet, gkNet, totalNet, estimatedScore };
}

export interface BottleneckInsight {
  subject: SubjectKey;
  subjectName: string;
  questionCount: number;
  averageNet: number;
  latestNet: number;
  accuracyPercent: number;
  trend: 'rising' | 'stagnant' | 'falling';
  severity: 'critical' | 'warning' | 'good';
  recommendation: string;
}

const SUBJECT_RECOMMENDATIONS: Record<SubjectKey, { critical: string; warning: string; good: string }> = {
  turkce: {
    critical: 'Paragraf hız ve sözel mantık tablosu kurma pratiğinde tıkanma var. Her sabah 25 süreli paragraf sorusu çözün.',
    warning: 'Dil bilgisi ve yazım kurallarındaki yanlışlar netinizi törpülüyor. Haftalık 2 karma dil bilgisi denemesi ekleyin.',
    good: 'Türkçe netiniz istikrarlı. Hızınızı korumak için haftada 3 gün süreli paragraf rutinine devam edin.',
  },
  matematik: {
    critical: 'Matematik netleri kritik eşikte. Temel kavramlar ve problem kalıplarına günlük en az 60 dk ağırlık verin.',
    warning: 'İşlem hızı ve sayısal mantık sorularında puan kaybı oluşuyor. Problem branş denemeleriyle süre yönetiminizi geliştirin.',
    good: 'Matematik performansınız güçlü. Geometri ve sayısal mantıkta zorluk seviyesi yüksek sorularla fark yaratabilirsiniz.',
  },
  tarih: {
    critical: 'Osmanlı Kültür-Medeniyet ve İnkılap Tarihi kronolojisinde ciddi bilgi boşluğu görünüyor. Harita/kronoloji tekrarları yapın.',
    warning: 'Tarih netleriniz orta bantta sabitlenmiş. Yanlış yaptığınız soru kalıplarını konu özet kartlarına dönüştürün.',
    good: 'Tarih hakimiyetiniz çok iyi. Sadece Çağdaş Türk-Dünya Tarihi ve genel tekrar testleriyle formu koruyun.',
  },
  cografya: {
    critical: 'Harita okuma (dağlar, akarsular, madenler) eksikliği net kaybına yol açıyor. Dilsiz Türkiye haritası üzerinde çalışın.',
    warning: 'Ekonomik coğrafya ve tarım-sanayi dağılımında yanlışlar çıkıyor. Görsel şema ve çıkmış soru taraması yapın.',
    good: 'Coğrafya netleriniz hedefe yakın. Güncel TÜİK verileri ve harita tekrarlarıyla fullemeye yaklaşabilirsiniz.',
  },
  vatandaslik: {
    critical: 'Anayasa organları (Yasama-Yürütme-Yargı) ve İdare Hukuku kavramları karışıyor. Karşılaştırmalı tablolarla çalışın.',
    warning: 'Küçük detay sorularında yanlışlar var. 657 DMK ve 1982 Anayasası değişikliklerini kısa notlarla tekrar edin.',
    good: 'Vatandaşlık dersinde yüksek başarı yakaladınız. Haftalık 15 dakikalık kavram tekrarı yeterli olacaktır.',
  },
  guncel: {
    critical: 'Güncel bilgiler ve uluslararası kuruluşlar ihmal edilmiş. Aylık güncel özet kartları ve UNESCO listesini inceleyin.',
    warning: 'Güncel bilgilerde istikrar artırmak için haftada 2 kez kısa güncel bilgi testi çözün.',
    good: 'Güncel bilgilerde güçlü bir tabanınız var; sınav yaklaştıkça son 1 yılın özetlerini gözden geçirin.',
  },
};

export function analyzeBottlenecks(exams: ExamRecord[]): BottleneckInsight[] {
  if (exams.length === 0) {
    return SUBJECTS.map((s) => ({
      subject: s.key,
      subjectName: s.name,
      questionCount: s.questionCount,
      averageNet: 0,
      latestNet: 0,
      accuracyPercent: 0,
      trend: 'stagnant',
      severity: 'warning',
      recommendation: 'Analiz için ilk deneme sonucunuzu kaydedin.',
    }));
  }

  const sorted = [...exams].sort((a, b) => a.date.localeCompare(b.date));

  return SUBJECTS.map((s) => {
    const nets = sorted.map((e) => e.nets[s.key] ?? 0);
    const avg = nets.reduce((acc, v) => acc + v, 0) / nets.length;
    const latest = nets[nets.length - 1];
    const prev = nets.length >= 2 ? nets[nets.length - 2] : latest;
    const diff = latest - prev;

    const accuracyPercent = Math.max(0, Math.min(100, Math.round((avg / s.questionCount) * 100)));

    let trend: 'rising' | 'stagnant' | 'falling' = 'stagnant';
    if (nets.length >= 2) {
      if (diff >= 1) trend = 'rising';
      else if (diff <= -1) trend = 'falling';
    }

    let severity: 'critical' | 'warning' | 'good' = 'good';
    if (accuracyPercent < 55 || (accuracyPercent < 68 && trend === 'falling')) {
      severity = 'critical';
    } else if (accuracyPercent < 74) {
      severity = 'warning';
    }

    return {
      subject: s.key,
      subjectName: s.name,
      questionCount: s.questionCount,
      averageNet: Math.round(avg * 100) / 100,
      latestNet: Math.round(latest * 100) / 100,
      accuracyPercent,
      trend,
      severity,
      recommendation: SUBJECT_RECOMMENDATIONS[s.key][severity],
    };
  }).sort((a, b) => a.accuracyPercent - b.accuracyPercent);
}

export interface PlacementMatch {
  position: PositionRecord;
  tier: 'high' | 'borderline' | 'low';
  tierLabel: string;
  probabilityPercent: number;
  scoreDiff: number;
}

export function evaluatePlacement(userScore: number, position: PositionRecord): PlacementMatch {
  const diff = Math.round((userScore - position.minScore) * 100) / 100;

  if (diff >= 1.2) {
    const prob = Math.min(98, Math.round(84 + diff * 3.2));
    return {
      position,
      tier: 'high',
      tierLabel: 'Yerleşme İhtimali Yüksek (%80+)',
      probabilityPercent: prob,
      scoreDiff: diff,
    };
  }
  if (diff >= -1.8) {
    const prob = Math.max(50, Math.min(79, Math.round(66 + diff * 7.5)));
    return {
      position,
      tier: 'borderline',
      tierLabel: 'Sınırda (%50-%79)',
      probabilityPercent: prob,
      scoreDiff: diff,
    };
  }
  const prob = Math.max(8, Math.min(44, Math.round(42 + (diff + 1.8) * 6)));
  return {
    position,
    tier: 'low',
    tierLabel: 'Düşük İhtimal',
    probabilityPercent: prob,
    scoreDiff: diff,
  };
}

export function generateSmartWeeklyPlan(
  dailyHours: number,
  bottlenecks: BottleneckInsight[],
  completedTopics: string[],
  level: KpssLevel
): StudySession[] {
  const levelTopics = CURRICULUM.filter((t) => t.levels.includes(level));
  const uncompletedBySubject: Record<SubjectKey, CurriculumTopic[]> = {
    turkce: [],
    matematik: [],
    tarih: [],
    cografya: [],
    vatandaslik: [],
    guncel: [],
  };

  for (const t of levelTopics) {
    if (!completedTopics.includes(t.id)) {
      uncompletedBySubject[t.subject].push(t);
    }
  }

  // Weight subjects based on bottleneck severity
  const weightedSubjects: { key: SubjectKey; weight: number; isPriority: boolean }[] = SUBJECTS.map(
    (s) => {
      const b = bottlenecks.find((item) => item.subject === s.key);
      let weight = s.questionCount >= 25 ? 3 : s.questionCount >= 15 ? 2 : 1;
      let isPriority = false;
      if (b?.severity === 'critical') {
        weight += 3;
        isPriority = true;
      } else if (b?.severity === 'warning') {
        weight += 1;
      }
      return { key: s.key, weight, isPriority };
    }
  );

  // Build weighted rotation pool
  const pool: { key: SubjectKey; isPriority: boolean }[] = [];
  for (const ws of weightedSubjects) {
    for (let i = 0; i < ws.weight; i++) {
      pool.push({ key: ws.key, isPriority: ws.isPriority });
    }
  }

  const sessions: StudySession[] = [];
  const totalDailyMinutes = Math.max(60, Math.round(dailyHours * 60));
  const sessionsPerDay = dailyHours >= 4.5 ? 3 : dailyHours >= 2.5 ? 2 : 1;
  const baseBlock = Math.round(totalDailyMinutes / sessionsPerDay);

  let poolIdx = 0;
  const topicCounters: Record<SubjectKey, number> = {
    turkce: 0,
    matematik: 0,
    tarih: 0,
    cografya: 0,
    vatandaslik: 0,
    guncel: 0,
  };

  DAYS_TR.forEach((day, dayIdx) => {
    if (dayIdx === 6) {
      // Pazar: Genel Deneme + Darboğaz Tekrarı
      const topWeak = bottlenecks[0];
      sessions.push({
        id: `plan-${dayIdx}-0`,
        day,
        subject: topWeak ? topWeak.subject : 'turkce',
        topic: 'Tam Süreli (130 dk) KPSS Deneme Sınavı & Analizi',
        durationMinutes: Math.min(130, totalDailyMinutes),
        type: 'Deneme / Tekrar',
        completed: false,
        isPriority: true,
      });
      if (totalDailyMinutes > 130) {
        sessions.push({
          id: `plan-${dayIdx}-1`,
          day,
          subject: topWeak ? topWeak.subject : 'matematik',
          topic: `${topWeak ? topWeak.subjectName : 'Zayıf Ders'} Yanlış Soru Defteri Tekrarı`,
          durationMinutes: totalDailyMinutes - 130,
          type: 'Deneme / Tekrar',
          completed: false,
          isPriority: true,
        });
      }
      return;
    }

    for (let s = 0; s < sessionsPerDay; s++) {
      const pick = pool[poolIdx % pool.length];
      poolIdx += 2; // spread subjects nicely across days

      const pending = uncompletedBySubject[pick.key];
      const allForSubj = levelTopics.filter((t) => t.subject === pick.key);
      const sourceList = pending.length > 0 ? pending : allForSubj;
      const tIdx = topicCounters[pick.key] % Math.max(1, sourceList.length);
      topicCounters[pick.key] += 1;

      const chosenTopic = sourceList[tIdx]?.title ?? 'Genel Tekrar ve Soru Çözümü';
      const sessionType: StudySession['type'] =
        s === 0 ? 'Konu Çalışma' : s === 1 ? 'Soru Çözümü' : 'Deneme / Tekrar';

      sessions.push({
        id: `plan-${dayIdx}-${s}`,
        day,
        subject: pick.key,
        topic: chosenTopic,
        durationMinutes: baseBlock,
        type: sessionType,
        completed: false,
        isPriority: pick.isPriority,
      });
    }
  });

  return sessions;
}

/**
 * Extensible parser to import external ÖSYM .json or .csv position datasets at runtime.
 */
export function parseExternalPositions(
  content: string,
  format: 'json' | 'csv'
): PositionRecord[] {
  if (format === 'json') {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) throw new Error('JSON verisi bir dizi (array) olmalıdır.');
    return parsed.map((row, idx) => ({
      id: String(row.id ?? `ext-${Date.now()}-${idx}`),
      institution: String(row.institution ?? 'Bilinmeyen Kurum'),
      institutionShort: String(row.institutionShort ?? row.institution ?? 'Kurum').slice(0, 14),
      city: String(row.city ?? 'Ankara'),
      title: String(row.title ?? 'Memur'),
      level: (['P3', 'P93', 'P94'].includes(row.level) ? row.level : 'P3') as KpssLevel,
      department: String(row.department ?? 'Herhangi Bir Bölüm'),
      minScore: Number(row.minScore ?? 75),
      maxScore: Number(row.maxScore ?? 85),
      quota: Number(row.quota ?? 1),
      assignmentPeriod: String(row.assignmentPeriod ?? 'ÖSYM Dış Veri'),
      qualificationCodes: Array.isArray(row.qualificationCodes)
        ? row.qualificationCodes.map(String)
        : String(row.qualificationCodes ?? '')
            .split(/[;|,]/)
            .map((s) => s.trim())
            .filter(Boolean),
      employmentType: row.employmentType ?? 'Kadrolu (4/A)',
    }));
  }

  // CSV format: institution,city,title,level,department,minScore,maxScore,quota,codes
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) throw new Error('CSV en az bir başlık ve bir veri satırı içermelidir.');

  return lines.slice(1).map((line, idx) => {
    const cols = line.split(',').map((c) => c.trim());
    return {
      id: `csv-${Date.now()}-${idx}`,
      institution: cols[0] || 'Kamu Kurumu',
      institutionShort: (cols[0] || 'Kurum').slice(0, 14),
      city: cols[1] || 'Ankara',
      title: cols[2] || 'Memur',
      level: (['P3', 'P93', 'P94'].includes(cols[3]) ? cols[3] : 'P3') as KpssLevel,
      department: cols[4] || 'Herhangi Bir Bölüm',
      minScore: Number(cols[5]) || 78,
      maxScore: Number(cols[6]) || 84,
      quota: Number(cols[7]) || 5,
      assignmentPeriod: 'CSV İçe Aktarım',
      qualificationCodes: (cols[8] || '4001')
        .split(';')
        .map((c) => c.trim())
        .filter(Boolean),
      employmentType: 'Kadrolu (4/A)',
    };
  });
}

export function createSampleExams(level: KpssLevel): ExamRecord[] {
  const presets: {
    id: string;
    name: string;
    date: string;
    subjects: Record<SubjectKey, SubjectScoreInput>;
  }[] = [
    {
      id: 'sample-1',
      name: 'TG Deneme #1 (Başlangıç)',
      date: '2026-11-12',
      subjects: {
        turkce: { correct: 22, wrong: 5 },
        matematik: { correct: 14, wrong: 6 },
        tarih: { correct: 18, wrong: 6 },
        cografya: { correct: 13, wrong: 3 },
        vatandaslik: { correct: 6, wrong: 2 },
        guncel: { correct: 3, wrong: 2 },
      },
    },
    {
      id: 'sample-2',
      name: 'TG Deneme #2 (Kasım Sonu)',
      date: '2026-11-24',
      subjects: {
        turkce: { correct: 24, wrong: 4 },
        matematik: { correct: 15, wrong: 5 },
        tarih: { correct: 20, wrong: 5 },
        cografya: { correct: 14, wrong: 2 },
        vatandaslik: { correct: 7, wrong: 1 },
        guncel: { correct: 4, wrong: 1 },
      },
    },
    {
      id: 'sample-3',
      name: 'TG Deneme #3 (Güncel)',
      date: '2026-12-05',
      subjects: {
        turkce: { correct: 25, wrong: 3 },
        matematik: { correct: 14, wrong: 5 },
        tarih: { correct: 21, wrong: 4 },
        cografya: { correct: 15, wrong: 2 },
        vatandaslik: { correct: 7, wrong: 2 },
        guncel: { correct: 4, wrong: 1 },
      },
    },
  ];

  return presets.map((p) => {
    const res = calculateExamResult(level, p.subjects);
    return {
      ...p,
      level,
      ...res,
      totalDurationSeconds: 7440,
      subjectDurations: {
        turkce: 2220,
        matematik: 2460,
        tarih: 1200,
        cografya: 840,
        vatandaslik: 480,
        guncel: 240,
      },
    };
  });
}
