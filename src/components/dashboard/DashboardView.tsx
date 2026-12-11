import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  Pencil,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ANNOUNCEMENTS, CURRICULUM } from '../../services/dataLoader';
import type { Announcement } from '../../types/kpss';
import { AnnouncementModal } from '../announcements/AnnouncementModal';

function getTimeLeft(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export const DashboardView: React.FC = () => {
  const {
    profile,
    firstName,
    levelConfig,
    latestExam,
    currentScore,
    bottlenecks,
    completedTopics,
    weeklyPlan,
    setActiveTab,
    setCalculatorSubTab,
    setOnboardingOpen,
    sendDailyProgramReminderNow,
  } = useApp();

  const [countdown, setCountdown] = useState(() => getTimeLeft(levelConfig.examDate));
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    setCountdown(getTimeLeft(levelConfig.examDate));
    const timer = setInterval(() => {
      setCountdown(getTimeLeft(levelConfig.examDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [levelConfig.examDate]);

  const levelAnnouncements = useMemo(
    () => ANNOUNCEMENTS.filter((a) => a.levels.includes(profile.level)).slice(0, 4),
    [profile.level]
  );

  const levelCurriculum = useMemo(
    () => CURRICULUM.filter((t) => t.levels.includes(profile.level)),
    [profile.level]
  );

  const curriculumPercent = Math.round(
    (levelCurriculum.filter((t) => completedTopics.includes(t.id)).length /
      Math.max(1, levelCurriculum.length)) *
      100
  );

  const completedSessions = weeklyPlan.filter((s) => s.completed).length;
  const totalPlannedMinutes = weeklyPlan.reduce((sum, s) => sum + s.durationMinutes, 0);
  const completedMinutes = weeklyPlan
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const targetProgress = Math.min(100, Math.round((currentScore / profile.targetScore) * 100));
  const scoreGap = Math.round((profile.targetScore - currentScore) * 100) / 100;
  const topBottleneck = bottlenecks[0];

  return (
    <div className="space-y-6">
      {/* Personal Greeting Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {firstName ? `Merhaba ${firstName}` : 'Merhaba Aday'}
            </h1>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Adını ve profilini düzenle"
            >
              <Pencil className="h-3 w-3" />
              {firstName ? 'Düzenle' : 'Adını Ekle'}
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {levelConfig.shortLabel} hedefine doğru bugünkü çalışma durumun ve güncel atama özetin hazır.
          </p>
        </div>

        <button
          type="button"
          onClick={sendDailyProgramReminderNow}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <BellRing className="h-3.5 w-3.5 text-emerald-500" />
          Bugünkü Programımı Hatırlat
        </button>
      </div>

      {/* Hero Countdown & Target Banner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white p-6 border border-navy-800 shadow-sm relative overflow-hidden">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col justify-between h-full gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <Clock className="h-3.5 w-3.5" />
                  {levelConfig.examName}
                </span>
                <h1 className="text-xl sm:text-2xl font-bold mt-2.5 tracking-tight">
                  Sınava Kalan Süre ({levelConfig.shortLabel})
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  Seçili Bölüm: <span className="text-white font-medium">{profile.department}</span>
                </p>
              </div>
            </div>

            {/* Countdown Boxes */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {[
                { label: 'GÜN', value: countdown.days },
                { label: 'SAAT', value: countdown.hours },
                { label: 'DAKİKA', value: countdown.minutes },
                { label: 'SANİYE', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl bg-white/8 border border-white/10 px-2 py-3 text-center backdrop-blur-xs"
                >
                  <div className="text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight text-white">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] font-semibold tracking-widest text-slate-400 mt-1">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Target Progress & Quick Actions */}
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Hedef Puan İlerlemesi ({profile.level})
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                %{targetProgress}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-extrabold text-navy-950 dark:text-white tabular-nums">
                  {currentScore.toFixed(2)}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-1.5">
                  / {profile.targetScore.toFixed(1)} hedef
                </span>
              </div>
              <span
                className={`text-xs font-semibold ${
                  scoreGap <= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {scoreGap <= 0
                  ? 'Hedefe ulaşıldı!'
                  : `Hedefe ${scoreGap.toFixed(2)} puan kaldı`}
              </span>
            </div>

            <div className="mt-3 h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-navy-700 to-emerald-500 transition-all duration-500"
                style={{ width: `${targetProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('calculator')}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Yeni Deneme Gir
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Tercih Simülatörü
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold">Son Deneme Neti</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {latestExam ? latestExam.totalNet.toFixed(2) : '—'}
            </span>
            <span className="text-xs text-slate-500">/ 120 net</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {latestExam
              ? `GY: ${latestExam.gyNet} • GK: ${latestExam.gkNet}`
              : 'Henüz deneme eklenmedi'}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold">Haftalık Çalışma Özeti</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {(completedMinutes / 60).toFixed(1)} sa
            </span>
            <span className="text-xs text-slate-500">
              / {(totalPlannedMinutes / 60).toFixed(1)} sa plan
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {completedSessions}/{weeklyPlan.length} oturum tamamlandı
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold">Müfredat İlerlemesi</span>
            <CheckCircle2 className="h-4 w-4 text-navy-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              %{curriculumPercent}
            </span>
            <span className="text-xs text-slate-500">
              ({completedTopics.length}/{levelCurriculum.length} konu)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-navy-700 dark:bg-blue-500"
              style={{ width: `${curriculumPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
            <span className="text-xs font-semibold">Öncelikli Darboğaz</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {topBottleneck?.subjectName ?? '—'}
            </span>
            {topBottleneck && (
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                %{topBottleneck.accuracyPercent} verim
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setCalculatorSubTab('bottleneck');
              setActiveTab('calculator');
            }}
            className="mt-1 text-[11px] font-semibold text-navy-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Darboğaz analizini incele →
          </button>
        </div>
      </div>

      {/* 4-Bullet Summary Announcement Cards */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Güncel ÖSYM & Kariyer Kapısı İlanları ({levelConfig.shortLabel})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uzun metinler yerine 4 maddelik hızlı bakış kartları — detaylar için karta tıklayın.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('announcements')}
            className="text-xs font-semibold text-navy-700 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            Tümünü Gör
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelAnnouncements.map((ann) => (
            <button
              key={ann.id}
              type="button"
              onClick={() => setSelectedAnnouncement(ann)}
              className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-navy-400 dark:hover:border-emerald-500/60 p-5 shadow-xs hover:shadow-md transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-navy-50 text-navy-800 dark:bg-slate-800 dark:text-emerald-300">
                  {ann.category}
                </span>
                {ann.isUrgent && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    Son Günler
                  </span>
                )}
              </div>

              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-navy-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                {ann.title}
              </h3>

              {/* 4-Bullet Grid */}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-start gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">Son Başvuru</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 block truncate">
                      {ann.summary4.sonBasvuruTarihi}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Award className="h-3.5 w-3.5 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">Puan Türü</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 block truncate">
                      {ann.summary4.istenenPuanTuru}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">Kontenjan</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 block truncate">
                      {ann.summary4.kontenjanSayisi}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">Özel Şartlar</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 block truncate">
                      {ann.summary4.ozelSartlar}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <AnnouncementModal
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />
    </div>
  );
};
