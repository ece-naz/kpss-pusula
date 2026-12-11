import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  Crosshair,
  PlusCircle,
  Save,
  Timer,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateExamResult, SUBJECTS } from '../../services/dataLoader';
import type { ExamRecord, SubjectKey, SubjectScoreInput } from '../../types/kpss';
import { ExamStopwatch } from './ExamStopwatch';
import { BottleneckAnalysis } from './BottleneckAnalysis';
import { TargetNetPlanner } from './TargetNetPlanner';

type SubTab = 'calc' | 'stopwatch' | 'bottleneck' | 'target';

const INITIAL_INPUTS: Record<SubjectKey, SubjectScoreInput> = {
  turkce: { correct: 24, wrong: 4 },
  matematik: { correct: 17, wrong: 4 },
  tarih: { correct: 20, wrong: 4 },
  cografya: { correct: 14, wrong: 2 },
  vatandaslik: { correct: 7, wrong: 1 },
  guncel: { correct: 4, wrong: 1 },
};

export const CalculatorView: React.FC = () => {
  const { profile, levelConfig, exams, addExam, deleteExam, calculatorSubTab: subTab, setCalculatorSubTab: setSubTab } = useApp();
  const [examName, setExamName] = useState(`Deneme #${exams.length + 1}`);
  const [inputs, setInputs] = useState<Record<SubjectKey, SubjectScoreInput>>(INITIAL_INPUTS);
  const [attachedDurations, setAttachedDurations] = useState<
    Partial<Record<SubjectKey, number>> | undefined
  >(undefined);
  const [attachedTotalSeconds, setAttachedTotalSeconds] = useState<number | undefined>(undefined);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const liveResult = useMemo(
    () => calculateExamResult(profile.level, inputs),
    [profile.level, inputs]
  );

  const handleInputChange = (
    key: SubjectKey,
    field: 'correct' | 'wrong',
    rawVal: string,
    maxQ: number
  ) => {
    const num = Math.max(0, Math.min(maxQ, Number(rawVal) || 0));
    setInputs((prev) => {
      const current = prev[key];
      const otherField = field === 'correct' ? 'wrong' : 'correct';
      const otherVal = Math.min(current[otherField], maxQ - num);
      return {
        ...prev,
        [key]: {
          ...current,
          [field]: num,
          [otherField]: otherVal,
        },
      };
    });
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    const record: ExamRecord = {
      id: `exam-${Date.now()}`,
      name: examName.trim() || `Deneme #${exams.length + 1}`,
      date: new Date().toISOString().slice(0, 10),
      level: profile.level,
      subjects: inputs,
      ...liveResult,
      subjectDurations: attachedDurations,
      totalDurationSeconds: attachedTotalSeconds,
    };
    addExam(record);
    setExamName(`Deneme #${exams.length + 2}`);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Puan Hesaplama, Sınav Kronometresi & Darboğaz Analizi
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            4 yanlış 1 doğruyu götürür kuralı ve güncel {levelConfig.shortLabel} katsayılarıyla hesaplanır.
          </p>
        </div>

        <div className="inline-flex flex-wrap sm:flex-nowrap bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start shrink-0">
          {[
            { id: 'calc' as SubTab, label: 'Net & Puan', icon: Calculator },
            { id: 'stopwatch' as SubTab, label: 'Kronometre', icon: Timer },
            { id: 'bottleneck' as SubTab, label: 'Darboğaz', icon: Activity },
            { id: 'target' as SubTab, label: 'Hedef Net', icon: Crosshair },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  subTab === t.id
                    ? 'bg-navy-900 text-white dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Net & Score Calculator */}
      {subTab === 'calc' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form onSubmit={handleSaveExam} className="xl:col-span-8 space-y-5">
            {(['GY', 'GK'] as const).map((group) => (
              <div
                key={group}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
              >
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {group === 'GY' ? 'Genel Yetenek (60 Soru)' : 'Genel Kültür (60 Soru)'}
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {group === 'GY'
                        ? 'Türkçe (30) ve Matematik (30)'
                        : 'Tarih (27), Coğrafya (18), Vatandaşlık (9), Güncel Bilgiler (6)'}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-navy-50 dark:bg-slate-800 text-xs font-bold text-navy-900 dark:text-emerald-400">
                    {group === 'GY' ? liveResult.gyNet : liveResult.gkNet} Net
                  </span>
                </div>

                <div className="space-y-3">
                  {SUBJECTS.filter((s) => s.group === group).map((subj) => {
                    const val = inputs[subj.key];
                    const blank = subj.questionCount - val.correct - val.wrong;
                    const net = liveResult.nets[subj.key];
                    return (
                      <div
                        key={subj.key}
                        className="grid grid-cols-12 gap-2.5 items-center py-2 px-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40"
                      >
                        <div className="col-span-12 sm:col-span-4">
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {subj.name}
                          </span>
                          <span className="text-[11px] text-slate-400 ml-1.5">
                            ({subj.questionCount} soru)
                          </span>
                        </div>

                        <div className="col-span-4 sm:col-span-3">
                          <label className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 block mb-0.5">
                            Doğru
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={subj.questionCount}
                            value={val.correct}
                            onChange={(e) =>
                              handleInputChange(subj.key, 'correct', e.target.value, subj.questionCount)
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-3">
                          <label className="text-[10px] font-medium text-rose-500 block mb-0.5">
                            Yanlış
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={subj.questionCount}
                            value={val.wrong}
                            onChange={(e) =>
                              handleInputChange(subj.key, 'wrong', e.target.value, subj.questionCount)
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-2 text-right">
                          <span className="text-[10px] text-slate-400 block">
                            Boş: {blank}
                          </span>
                          <span className="text-sm font-extrabold text-navy-900 dark:text-emerald-400 tabular-nums">
                            {net.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Save Exam Bar */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="Deneme adı (örn: Pegem TG-4)"
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {savedFeedback ? 'Kaydedildi!' : 'Denemeyi Kaydet'}
              </button>
            </div>
          </form>

          {/* Right Live Score Card + Exam History */}
          <div className="xl:col-span-4 space-y-5">
            <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-navy-900 text-white p-6 border border-navy-800 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Tahmini {levelConfig.puanTuru} Puanı
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tabular-nums">
                  {liveResult.estimatedScore.toFixed(3)}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 pt-4 border-t border-white/10 text-center">
                <div className="rounded-xl bg-white/8 p-2.5">
                  <span className="text-[10px] text-slate-400 block">GY Net</span>
                  <span className="text-base font-bold tabular-nums">{liveResult.gyNet}</span>
                </div>
                <div className="rounded-xl bg-white/8 p-2.5">
                  <span className="text-[10px] text-slate-400 block">GK Net</span>
                  <span className="text-base font-bold tabular-nums">{liveResult.gkNet}</span>
                </div>
                <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-2.5">
                  <span className="text-[10px] text-emerald-200 block">Toplam</span>
                  <span className="text-base font-bold text-emerald-300 tabular-nums">
                    {liveResult.totalNet}
                  </span>
                </div>
              </div>

              {attachedTotalSeconds && (
                <p className="mt-3 text-[11px] text-emerald-300 flex items-center gap-1.5">
                  <PlusCircle className="h-3.5 w-3.5" />
                  Kronometre süresi ({Math.round(attachedTotalSeconds / 60)} dk) eklendi.
                </p>
              )}
            </div>

            {/* Saved History */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Kayıtlı Denemeler ({exams.length})
              </h3>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {[...exams]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                          {ex.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {ex.date} • {ex.totalNet} net
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold tabular-nums">
                          {ex.estimatedScore.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteExam(ex.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Denemeyi Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 130 Min Exam Stopwatch */}
      {subTab === 'stopwatch' && (
        <ExamStopwatch
          onApplyDurations={(durations, totalSec) => {
            setAttachedDurations(durations);
            setAttachedTotalSeconds(totalSec);
          }}
        />
      )}

      {/* Tab 3: Dynamic Bottleneck Analysis */}
      {subTab === 'bottleneck' && <BottleneckAnalysis />}

      {/* Tab 4: Reverse Target Net Planner */}
      {subTab === 'target' && <TargetNetPlanner />}
    </div>
  );
};
