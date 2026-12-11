import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SUBJECTS } from '../../services/dataLoader';
import type { SubjectKey } from '../../types/kpss';

const TOTAL_EXAM_SECONDS = 130 * 60; // 130 dakika
const LAST_15_MIN_SECONDS = 15 * 60;

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playAlertTone(repeat = 2) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    for (let i = 0; i < repeat; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = i % 2 === 0 ? 880 : 660;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.28;
      osc.start(start);
      osc.stop(start + 0.18);
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

interface Props {
  onApplyDurations: (durations: Record<SubjectKey, number>, totalSeconds: number) => void;
}

export const ExamStopwatch: React.FC<Props> = ({ onApplyDurations }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [activeSubject, setActiveSubject] = useState<SubjectKey>('turkce');
  const [elapsedTotal, setElapsedTotal] = useState(0);
  const [subjectDurations, setSubjectDurations] = useState<Record<SubjectKey, number>>({
    turkce: 0,
    matematik: 0,
    tarih: 0,
    cografya: 0,
    vatandaslik: 0,
    guncel: 0,
  });
  const [appliedToast, setAppliedToast] = useState(false);
  const warned15Ref = useRef(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setElapsedTotal((prev) => {
        const next = prev + 1;
        const rem = TOTAL_EXAM_SECONDS - next;
        if (rem === LAST_15_MIN_SECONDS && !warned15Ref.current) {
          warned15Ref.current = true;
          if (soundEnabled) playAlertTone(2);
        }
        if (next >= TOTAL_EXAM_SECONDS) {
          setIsRunning(false);
          if (soundEnabled) playAlertTone(4);
          return TOTAL_EXAM_SECONDS;
        }
        return next;
      });
      setSubjectDurations((prev) => ({
        ...prev,
        [activeSubject]: prev[activeSubject] + 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, activeSubject, soundEnabled]);

  const remaining = Math.max(0, TOTAL_EXAM_SECONDS - elapsedTotal);
  const remainingPercent = Math.round((remaining / TOTAL_EXAM_SECONDS) * 100);

  const handleReset = () => {
    setIsRunning(false);
    setElapsedTotal(0);
    warned15Ref.current = false;
    setSubjectDurations({
      turkce: 0,
      matematik: 0,
      tarih: 0,
      cografya: 0,
      vatandaslik: 0,
      guncel: 0,
    });
  };

  const handleApply = () => {
    onApplyDurations(subjectDurations, elapsedTotal);
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 2500);
  };

  return (
    <div
      className={
        focusMode
          ? 'fixed inset-0 z-50 bg-slate-950 p-4 sm:p-8 overflow-y-auto flex flex-col justify-center'
          : 'space-y-5'
      }
    >
      <div className={focusMode ? 'max-w-5xl w-full mx-auto space-y-6' : 'space-y-5'}>
        {/* Main Stopwatch Card */}
        <div className="rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white p-6 border border-navy-800 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <Timer className="h-3.5 w-3.5" />
                  Gerçek Sınav Provası — 130 Dakika
                </span>
                {remaining <= LAST_15_MIN_SECONDS && remaining > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/25 text-rose-300 border border-rose-400/40 animate-pulse">
                    Son 15 Dakika!
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight">
                  {formatTime(remaining)}
                </span>
                <span className="text-xs text-slate-400">kalan süre</span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5">
                Aktif Ders:{' '}
                <span className="font-bold text-emerald-400">
                  {SUBJECTS.find((s) => s.key === activeSubject)?.name}
                </span>{' '}
                • Toplam Geçen: {formatTime(elapsedTotal)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning ? 'Duraklat' : elapsedTotal > 0 ? 'Devam Et' : 'Sınavı Başlat'}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Sıfırla
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playAlertTone(1);
                }}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                title={soundEnabled ? 'Sesli Uyarı Açık (Son 15 dk & Bitiş)' : 'Sesli Uyarı Kapalı'}
                aria-label="Sesli Uyarı"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
              </button>

              <button
                type="button"
                onClick={() => setFocusMode((f) => !f)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                title={focusMode ? 'Odak Modundan Çık' : 'Tam Ekran Odak Modu'}
              >
                {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                <span className="hidden sm:inline">{focusMode ? 'Çık' : 'Odak Modu'}</span>
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={elapsedTotal === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-700 hover:bg-navy-600 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                {appliedToast ? 'Süreler Aktarıldı!' : 'Süreleri Denemeye Bağla'}
              </button>
            </div>
          </div>

          {/* Remaining Progress Bar */}
          <div className="mt-5 h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remainingPercent < 15
                  ? 'bg-rose-500'
                  : remainingPercent < 35
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${remainingPercent}%` }}
            />
          </div>
        </div>

        {/* Subject Switcher & Per-Subject Time Cards */}
        <div>
          <h3
            className={`text-sm font-bold mb-1 ${
              focusMode ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            Ders Bazlı Süre Takibi
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Deneme çözerken geçtiğiniz derse tıklayın; kronometre o derse harcadığınız süreyi ayrı ayrı kaydeder.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SUBJECTS.map((subj) => {
              const isActive = activeSubject === subj.key;
              const spentSec = subjectDurations[subj.key];
              const recommendedSec = subj.recommendedMinutes * 60;
              const ratio = Math.min(100, Math.round((spentSec / recommendedSec) * 100));
              const isOver = spentSec > recommendedSec;

              return (
                <button
                  key={subj.key}
                  type="button"
                  onClick={() => setActiveSubject(subj.key)}
                  className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 shadow-xs'
                      : focusMode
                      ? 'border-slate-800 bg-slate-900 hover:border-slate-700'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-bold text-sm ${
                        focusMode && !isActive ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {subj.name}
                    </span>
                    {isActive && isRunning ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        Kaydediyor
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">{subj.questionCount} soru</span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span
                      className={`text-2xl font-extrabold tabular-nums ${
                        focusMode && !isActive ? 'text-white' : 'text-navy-950 dark:text-white'
                      }`}
                    >
                      {formatTime(spentSec)}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isOver
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Önerilen: {subj.recommendedMinutes} dk
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
