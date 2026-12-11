import React, { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Compass, Download, GraduationCap, SlidersHorizontal, Upload, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLevelConfig, LEVELS } from '../../services/dataLoader';
import type { KpssLevel } from '../../types/kpss';

export const OnboardingModal: React.FC = () => {
  const {
    profile,
    updateProfile,
    onboardingOpen,
    setOnboardingOpen,
    regeneratePlan,
    exportUserData,
    importUserData,
  } = useApp();

  const [fullName, setFullName] = useState<string>(profile.fullName);
  const [selectedLevel, setSelectedLevel] = useState<KpssLevel>(profile.level);
  const [selectedDepartment, setSelectedDepartment] = useState<string>(profile.department);
  const [targetScore, setTargetScore] = useState<number>(profile.targetScore);
  const [dailyHours, setDailyHours] = useState<number>(profile.dailyStudyHours);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (onboardingOpen) {
      setFullName(profile.fullName);
      setSelectedLevel(profile.level);
      setSelectedDepartment(profile.department);
      setTargetScore(profile.targetScore);
      setDailyHours(profile.dailyStudyHours);
    }
  }, [onboardingOpen, profile]);

  if (!onboardingOpen) return null;

  const activeCfg = getLevelConfig(selectedLevel);

  const handleLevelPick = (lvl: KpssLevel) => {
    setSelectedLevel(lvl);
    const cfg = getLevelConfig(lvl);
    setSelectedDepartment(cfg.departments[0]);
  };

  const handleSave = () => {
    updateProfile({
      fullName: fullName.trim(),
      level: selectedLevel,
      department: selectedDepartment,
      targetScore,
      dailyStudyHours: dailyHours,
      onboardingCompleted: true,
    });
    if (!profile.onboardingCompleted) {
      regeneratePlan(dailyHours);
    }
    setOnboardingOpen(false);
  };

  const handleDownloadBackup = () => {
    const json = exportUserData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kpss-pusula-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('Yedek dosyası indirildi (.json).');
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importUserData(text);
    setBackupStatus(res.message);
    if (backupInputRef.current) backupInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 px-6 py-5 text-white flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">KPSS Pusula Profilini Kişiselleştir</h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Adına, sınav düzeyine ve bölümüne göre tüm veriler ve hatırlatmalar sana özel hazırlanır.
              </p>
            </div>
          </div>
          {profile.onboardingCompleted && (
            <button
              onClick={() => setOnboardingOpen(false)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Name Input */}
          <div>
            <label
              htmlFor="onboarding-name"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
            >
              <User className="h-4 w-4 text-navy-700 dark:text-emerald-400" />
              Adın (Sana Nasıl Hitap Edelim?)
            </label>
            <input
              id="onboarding-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Örn: Ece, Ahmet, Zeynep..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Step 1: Level */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2.5">
              <GraduationCap className="h-4 w-4 text-navy-700 dark:text-emerald-400" />
              1. Sınav Düzeyini Seç
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {LEVELS.map((lvl) => {
                const isSelected = selectedLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleLevelPick(lvl.id)}
                    className={`text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-navy-900 text-white dark:bg-slate-700">
                        {lvl.id}
                      </span>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                    </div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white mt-2">
                      {lvl.shortLabel}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {lvl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Department */}
          <div>
            <label
              htmlFor="onboarding-dept"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
            >
              <Award className="h-4 w-4 text-navy-700 dark:text-emerald-400" />
              2. Mezuniyet Bölümün / Alanın
            </label>
            <select
              id="onboarding-dept"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {activeCfg.departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Step 3: Target Score & Daily Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Hedef {selectedLevel} Puanı
                </span>
                <span className="text-base font-bold text-navy-900 dark:text-emerald-400">
                  {targetScore.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={65}
                max={98}
                step={0.5}
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>65</span>
                <span>80</span>
                <span>98</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Günlük Çalışma Süresi
                </span>
                <span className="text-base font-bold text-navy-900 dark:text-amber-400">
                  {dailyHours} saat/gün
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 sa</span>
                <span>4 sa</span>
                <span>8 sa</span>
              </div>
            </div>
          </div>

          {/* Backup & Device Sync Section */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                  Veri Yedekleme & Cihazlar Arası Aktarım
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Denemelerini, 30 tercih listeni, hata kumbaranı ve programını tek tıkla yedekle veya başka cihaza aktar.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-500" />
                  Yedek İndir
                </button>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleRestoreBackup}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-navy-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-navy-600 dark:text-blue-400" />
                  Geri Yükle
                </button>
              </div>
            </div>
            {backupStatus && (
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {backupStatus}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            Bu ayarları istediğin zaman profil bölümünden güncelleyebilirsin.
          </p>
          <button
            type="button"
            onClick={handleSave}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {fullName.trim() ? `Devam Et, ${fullName.trim().split(/\s+/)[0]}` : 'Paneli Başlat'}
          </button>
        </div>
      </div>
    </div>
  );
};
