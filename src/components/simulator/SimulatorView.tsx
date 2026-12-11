import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  GripVertical,
  ListOrdered,
  MapPin,
  Printer,
  SlidersHorizontal,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { evaluatePlacement } from '../../services/dataLoader';
import { QualificationCodeBadge } from '../shared/QualificationCodeBadge';

type TierFilter = 'all' | 'high' | 'borderline' | 'low';

export const SimulatorView: React.FC = () => {
  const {
    profile,
    firstName,
    levelConfig,
    currentScore,
    positions,
    preferenceList,
    togglePreference,
    movePreference,
    reorderPreference,
    clearPreferenceList,
  } = useApp();

  const [viewMode, setViewMode] = useState<'simulator' | 'list'>('simulator');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [simScore, setSimScore] = useState<number>(Number(currentScore.toFixed(2)));
  const [includeGeneralCode, setIncludeGeneralCode] = useState<boolean>(true);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [cityFilter, setCityFilter] = useState<string>('Tümü');

  useEffect(() => {
    setSimScore(Number(currentScore.toFixed(2)));
  }, [currentScore]);

  const matchingPositions = useMemo(() => {
    const levelPositions = positions.filter((p) => p.level === profile.level);
    const isGeneralSelected = profile.department.includes(levelConfig.generalCode);

    return levelPositions.filter((p) => {
      if (isGeneralSelected) {
        return (
          p.department.includes(levelConfig.generalCode) ||
          p.qualificationCodes.includes(levelConfig.generalCode)
        );
      }
      const exactDept = p.department === profile.department;
      const isGeneralPos =
        p.department.includes(levelConfig.generalCode) ||
        p.qualificationCodes.includes(levelConfig.generalCode);
      return exactDept || (includeGeneralCode && isGeneralPos);
    });
  }, [positions, profile.level, profile.department, levelConfig.generalCode, includeGeneralCode]);

  const evaluated = useMemo(() => {
    return matchingPositions
      .map((pos) => evaluatePlacement(simScore, pos))
      .sort((a, b) => b.probabilityPercent - a.probabilityPercent);
  }, [matchingPositions, simScore]);

  const cities = useMemo(
    () => ['Tümü', ...Array.from(new Set(evaluated.map((e) => e.position.city))).sort()],
    [evaluated]
  );

  const counts = useMemo(
    () => ({
      high: evaluated.filter((e) => e.tier === 'high').length,
      borderline: evaluated.filter((e) => e.tier === 'borderline').length,
      low: evaluated.filter((e) => e.tier === 'low').length,
    }),
    [evaluated]
  );

  const visibleResults = useMemo(() => {
    return evaluated.filter((item) => {
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      if (cityFilter !== 'Tümü' && item.position.city !== cityFilter) return false;
      return true;
    });
  }, [evaluated, tierFilter, cityFilter]);

  const savedPreferencesEvaluated = useMemo(() => {
    return preferenceList
      .map((id) => positions.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((pos) => evaluatePlacement(simScore, pos));
  }, [preferenceList, positions, simScore]);

  const listRiskBalance = useMemo(
    () => ({
      high: savedPreferencesEvaluated.filter((e) => e.tier === 'high').length,
      borderline: savedPreferencesEvaluated.filter((e) => e.tier === 'borderline').length,
      low: savedPreferencesEvaluated.filter((e) => e.tier === 'low').length,
    }),
    [savedPreferencesEvaluated]
  );

  const handlePrintList = () => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const rowsHtml = savedPreferencesEvaluated
      .map(
        (item, idx) => `
        <tr>
          <td style="padding:8px;border:1px solid #cbd5e1;font-weight:bold;text-align:center;">${idx + 1}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;"><strong>${item.position.institution}</strong><br/><span style="color:#475569;font-size:12px;">${item.position.title} (${item.position.employmentType})</span></td>
          <td style="padding:8px;border:1px solid #cbd5e1;">${item.position.city}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;text-align:right;">${item.position.minScore.toFixed(2)}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${item.position.qualificationCodes.join(', ')}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;">${item.tierLabel} (%${item.probabilityPercent})</td>
        </tr>`
      )
      .join('');

    win.document.write(`
      <html lang="tr">
        <head>
          <title>KPSS Pusula — 30 Tercih Taslak Listem</title>
          <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#0f172a;} table{width:100%;border-collapse:collapse;font-size:13px;margin-top:16px;} th{background:#0f172a;color:#fff;padding:10px;text-align:left;}</style>
        </head>
        <body>
          <h2>KPSS Pusula — 30 Tercih Taslak Listesi</h2>
          <p><strong>Aday:</strong> ${firstName || 'KPSS Adayı'} | <strong>Düzey:</strong> ${levelConfig.label} | <strong>Baz Puan:</strong> ${simScore.toFixed(2)} | <strong>Risk Dengesi:</strong> ${listRiskBalance.high} Yüksek, ${listRiskBalance.borderline} Sınırda, ${listRiskBalance.low} Düşük</p>
          <table>
            <thead>
              <tr><th>Sıra</th><th>Kurum & Kadro</th><th>Şehir</th><th>Taban</th><th>Nitelik Kodları</th><th>Tahmini İhtimal</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            "Puanımla Nereye Yerleşirim?" & 30 Tercih Listem
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {levelConfig.shortLabel} puanınız ve <span className="font-semibold">{profile.department}</span> mezuniyetinizle kadroları simüle edin, 30 tercihlik ÖSYM taslağınızı oluşturun.
          </p>
        </div>

        <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setViewMode('simulator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'simulator'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Tercih Simülatörü
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <ListOrdered className="h-3.5 w-3.5" />
            30 Tercih Listem ({preferenceList.length}/30)
          </button>
        </div>
      </div>

      {viewMode === 'simulator' ? (
        <>
          {/* Interactive Score Control Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Simülasyon {profile.level} Puanı
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={55}
                      max={100}
                      step={0.1}
                      value={simScore}
                      onChange={(e) =>
                        setSimScore(Math.max(55, Math.min(100, Number(e.target.value) || 55)))
                      }
                      className="w-24 text-right rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-base font-extrabold text-navy-900 dark:text-emerald-400 tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setSimScore(Number(currentScore.toFixed(2)))}
                      className="text-[11px] font-semibold text-navy-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Deneme Puanımı Al ({currentScore.toFixed(2)})
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={60}
                  max={98}
                  step={0.2}
                  value={simScore}
                  onChange={(e) => setSimScore(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 lg:pt-0 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeGeneralCode}
                    onChange={(e) => setIncludeGeneralCode(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  Genel kodlu ({levelConfig.generalCode}) kadroları dahil et
                </label>

                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      Şehir: {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tier Summary Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTierFilter(tierFilter === 'high' ? 'all' : 'high')}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                  tierFilter === 'high'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Yerleşme İhtimali Yüksek (%80+)
                    </span>
                    <span className="text-[11px] text-slate-500">Güvenli tercih bandı</span>
                  </div>
                </div>
                <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {counts.high}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTierFilter(tierFilter === 'borderline' ? 'all' : 'borderline')}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                  tierFilter === 'borderline'
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-amber-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Sınırda (%50-%79)
                    </span>
                    <span className="text-[11px] text-slate-500">Tercih listesine eklenebilir</span>
                  </div>
                </div>
                <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                  {counts.borderline}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTierFilter(tierFilter === 'low' ? 'all' : 'low')}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                  tierFilter === 'low'
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <XCircle className="h-5 w-5 text-rose-500" />
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Düşük İhtimal
                    </span>
                    <span className="text-[11px] text-slate-500">Puan artışı gerektirir</span>
                  </div>
                </div>
                <span className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
                  {counts.low}
                </span>
              </button>
            </div>
          </div>

          {/* Results List */}
          {visibleResults.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Seçili bölüm ve filtrelere uygun kadro bulunamadı. Üst bardan farklı bir bölüm seçebilir veya genel kodlu kadroları dahil edebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleResults.map(({ position, tier, tierLabel, probabilityPercent, scoreDiff }) => {
                const inList = preferenceList.includes(position.id);
                const pillClass =
                  tier === 'high'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : tier === 'borderline'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';

                return (
                  <div
                    key={position.id}
                    className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                      inList
                        ? 'border-emerald-500 ring-1 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${pillClass}`}>
                          {tierLabel} • %{probabilityPercent}
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePreference(position.id)}
                          disabled={!inList && preferenceList.length >= 30}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                            inList
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-navy-900 hover:text-white dark:hover:bg-emerald-600'
                          }`}
                        >
                          {inList ? (
                            <>
                              <BookmarkCheck className="h-3.5 w-3.5" />
                              Listede
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" />
                              Listeme Ekle
                            </>
                          )}
                        </button>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2.5">
                        {position.institution}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span className="font-semibold text-navy-700 dark:text-slate-200">
                          {position.title}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {position.city}
                        </span>
                        <span>•</span>
                        <span>{position.employmentType}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Taban Puan</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {position.minScore.toFixed(2)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Farkınız</span>
                        <span
                          className={`font-bold tabular-nums ${
                            scoreDiff >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {scoreDiff >= 0 ? `+${scoreDiff.toFixed(2)}` : scoreDiff.toFixed(2)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Kontenjan</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {position.quota} kişi
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 mr-1">Nitelik Kodları:</span>
                      {position.qualificationCodes.map((code) => (
                        <QualificationCodeBadge key={code} code={code} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* 30 Preference List Builder View */
        <div className="space-y-5">
          {/* Risk Balance Summary & Actions */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  ÖSYM 30 Tercih Risk Dengesi ({savedPreferencesEvaluated.length}/30)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {listRiskBalance.high} Yüksek İhtimal
                </span>
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  {listRiskBalance.borderline} Sınırda
                </span>
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                  {listRiskBalance.low} Düşük İhtimal
                </span>
              </div>
              {savedPreferencesEvaluated.length > 0 && listRiskBalance.high === 0 && (
                <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  Öneri: Açıkta kalmamak için listenizin son sıralarına en az 2-3 adet "Yüksek İhtimal" kadrosu ekleyin.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintList}
                disabled={savedPreferencesEvaluated.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                PDF / Yazdır
              </button>
              <button
                type="button"
                onClick={clearPreferenceList}
                disabled={savedPreferencesEvaluated.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Listeyi Temizle
              </button>
            </div>
          </div>

          {savedPreferencesEvaluated.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Tercih listeniz henüz boş.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tercih Simülatörü veya Taban Puanlar ekranındaki kadrolardan "Listeme Ekle" diyerek 30 tercihlik ÖSYM taslağınızı oluşturabilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('simulator')}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Simülatöre Dön
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedPreferencesEvaluated.map(({ position, tier, tierLabel, probabilityPercent }, idx) => (
                <div
                  key={position.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      reorderPreference(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={`rounded-2xl bg-white dark:bg-slate-900 border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-grab active:cursor-grabbing ${
                    dragIndex === idx
                      ? 'border-emerald-500 opacity-60 scale-[0.99]'
                      : 'border-slate-200 dark:border-slate-800 hover:border-navy-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <GripVertical className="h-5 w-5 text-slate-300 dark:text-slate-600 mt-1.5 shrink-0 hidden sm:block" />
                    <div className="h-8 w-8 rounded-xl bg-navy-900 dark:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {position.institution}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            tier === 'high'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : tier === 'borderline'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {tierLabel} (%{probabilityPercent})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {position.title} • {position.city} • Taban: {position.minScore.toFixed(2)} • Kontenjan: {position.quota}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => movePreference(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Yukarı Taşı"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePreference(idx, 'down')}
                      disabled={idx === savedPreferencesEvaluated.length - 1}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      title="Aşağı Taşı"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePreference(position.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 hover:border-rose-300 cursor-pointer"
                      title="Listeden Çıkar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
