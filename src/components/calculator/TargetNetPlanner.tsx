import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Crosshair, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateTargetNetPlan } from '../../services/dataLoader';

export const TargetNetPlanner: React.FC = () => {
  const { profile, levelConfig, latestExam, bottlenecks, updateProfile, setActiveTab } = useApp();
  const [desiredScore, setDesiredScore] = useState<number>(profile.targetScore);
  const [savedNotice, setSavedNotice] = useState(false);

  const plan = useMemo(
    () => calculateTargetNetPlan(profile.level, desiredScore, latestExam, bottlenecks),
    [profile.level, desiredScore, latestExam, bottlenecks]
  );

  const handleSaveTarget = () => {
    updateProfile({ targetScore: desiredScore });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white p-6 border border-navy-800 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Crosshair className="h-3.5 w-3.5" />
              Tersine Net Hesaplayıcı ({levelConfig.puanTuru})
            </span>
            <h3 className="text-xl font-bold mt-2">
              "Hedef Puanım İçin Hangi Dersten Kaç Net Artırmalıyım?"
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Darboğaz Analizi verilerinize göre en hızlı net kazanabileceğiniz derslere otomatik ağırlık verilir.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveTarget}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 text-xs font-bold transition-colors shrink-0 cursor-pointer self-start md:self-center"
          >
            {savedNotice ? 'Hedef Kaydedildi ✓' : 'Bu Puanı Hedefim Yap'}
          </button>
        </div>

        {/* Slider & Summary Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center pt-2 border-t border-white/10">
          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Hedef {profile.level} Puanı</span>
              <span className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                {desiredScore.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={68}
              max={98}
              step={0.5}
              value={desiredScore}
              onChange={(e) => setDesiredScore(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>68</span>
              <span>83</span>
              <span>98</span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white/8 border border-white/10 p-3">
              <span className="text-[10px] text-slate-400 block">Mevcut Puan</span>
              <span className="text-xl font-extrabold tabular-nums">
                {plan.currentScore.toFixed(2)}
              </span>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/10 p-3">
              <span className="text-[10px] text-slate-400 block">Gereken Puan Farkı</span>
              <span className="text-xl font-extrabold text-amber-400 tabular-nums">
                +{plan.scoreGap.toFixed(2)}
              </span>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-3">
              <span className="text-[10px] text-emerald-200 block">Gereken Ek Net</span>
              <span className="text-xl font-extrabold text-emerald-300 tabular-nums">
                +{plan.neededTotalNetGain.toFixed(1)} net
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-by-Subject Recommended Gain */}
      {plan.scoreGap <= 0 ? (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                Tebrikler! Mevcut netlerinizle {desiredScore.toFixed(1)} puan hedefinize şimdiden ulaştınız.
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                Hedef puanı daha yukarı çekerek KİT veya merkez kadrolar için yeni bir net senaryosu oluşturabilirsiniz.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Tercihleri Gör
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Önerilen Ders Bazlı Net Artış Senaryosu (1 Net ≈ {plan.avgPointPerNet} Puan)
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plan.suggestions.map((item) => {
              const currentPct = Math.round((item.currentNet / item.maxQuestions) * 100);
              const targetPct = Math.round((item.targetNet / item.maxQuestions) * 100);

              return (
                <div
                  key={item.subject}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {item.subjectName}
                    </span>
                    {item.suggestedGain > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <TrendingUp className="h-3 w-3" />+{item.suggestedGain.toFixed(1)} net
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400">Koru</span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-slate-400 block">Mevcut</span>
                      <span className="text-base font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                        {item.currentNet}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                    <div className="text-right">
                      <span className="text-slate-400 block">Hedef Net</span>
                      <span className="text-base font-extrabold text-navy-900 dark:text-emerald-400 tabular-nums">
                        {item.targetNet} / {item.maxQuestions}
                      </span>
                    </div>
                  </div>

                  {/* Layered Progress Bar */}
                  <div className="relative h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-emerald-400/50"
                      style={{ width: `${Math.min(100, targetPct)}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-navy-700 dark:bg-emerald-500"
                      style={{ width: `${Math.min(100, currentPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
