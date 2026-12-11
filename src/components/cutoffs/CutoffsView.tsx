import React, { useMemo, useRef, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, BookOpen, Search, SearchCheck, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { parseExternalPositions, QUALIFICATION_CODES } from '../../services/dataLoader';
import { QualificationCodeBadge } from '../shared/QualificationCodeBadge';

export const CutoffsView: React.FC = () => {
  const { profile, levelConfig, positions, importPositions, preferenceList, togglePreference } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'cutoffs' | 'codes'>('cutoffs');

  // Cutoff filters
  const [searchInst, setSearchInst] = useState('');
  const [city, setCity] = useState('Tümü');
  const [title, setTitle] = useState('Tümü');
  const [department, setDepartment] = useState('Tümü');
  const [minScore, setMinScore] = useState<number>(60);
  const [maxScore, setMaxScore] = useState<number>(100);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Code resolver filters
  const [codeQuery, setCodeQuery] = useState('');
  const [codeCategory, setCodeCategory] = useState<string>('Tümü');

  const levelPositions = useMemo(
    () => positions.filter((p) => p.level === profile.level),
    [positions, profile.level]
  );

  const cities = useMemo(
    () => ['Tümü', ...Array.from(new Set(levelPositions.map((p) => p.city))).sort()],
    [levelPositions]
  );
  const titles = useMemo(
    () => ['Tümü', ...Array.from(new Set(levelPositions.map((p) => p.title))).sort()],
    [levelPositions]
  );
  const departments = useMemo(
    () => ['Tümü', ...Array.from(new Set(levelPositions.map((p) => p.department))).sort()],
    [levelPositions]
  );

  const filteredPositions = useMemo(() => {
    return levelPositions.filter((p) => {
      if (city !== 'Tümü' && p.city !== city) return false;
      if (title !== 'Tümü' && p.title !== title) return false;
      if (department !== 'Tümü' && p.department !== department) return false;
      if (p.minScore < minScore || p.minScore > maxScore) return false;
      if (searchInst.trim()) {
        const q = searchInst.toLowerCase();
        return (
          p.institution.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.qualificationCodes.some((c) => c.includes(q))
        );
      }
      return true;
    });
  }, [levelPositions, city, title, department, minScore, maxScore, searchInst]);

  const filteredCodes = useMemo(() => {
    return QUALIFICATION_CODES.filter((item) => {
      if (codeCategory !== 'Tümü' && item.category !== codeCategory) return false;
      if (codeQuery.trim()) {
        const q = codeQuery.toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [codeQuery, codeCategory]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const format = file.name.endsWith('.json') ? 'json' : 'csv';
      const parsed = parseExternalPositions(text, format);
      importPositions(parsed);
      setImportMsg(`${parsed.length} yeni kadro verisi başarıyla içe aktarıldı.`);
      setTimeout(() => setImportMsg(null), 4000);
    } catch (err) {
      setImportMsg(`İçe aktarma hatası: ${(err as Error).message}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SearchCheck className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            Taban Puanlar, Kontenjan & Nitelik Kodu Çözücü
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {levelConfig.shortLabel} geçmiş atama verilerini filtreleyin; nitelik kodlarının üzerine gelerek sade açıklamalarını görün.
          </p>
        </div>

        <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setActiveSubTab('cutoffs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'cutoffs'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Taban Puan & Kontenjan ({levelPositions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('codes')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'codes'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Nitelik Kodu Çözücü ({QUALIFICATION_CODES.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'cutoffs' ? (
        <>
          {/* Advanced Filter Panel */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInst}
                  onChange={(e) => setSearchInst(e.target.value)}
                  placeholder="Kurum, unvan veya kod (7225)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    Şehir: {c}
                  </option>
                ))}
              </select>

              <select
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                {titles.map((t) => (
                  <option key={t} value={t}>
                    Unvan: {t}
                  </option>
                ))}
              </select>

              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    Bölüm: {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Taban Puan Aralığı:
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={minScore}
                    onChange={(e) => setMinScore(Number(e.target.value) || 50)}
                    className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-center font-semibold"
                  />
                  <span className="text-slate-400">—</span>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={maxScore}
                    onChange={(e) => setMaxScore(Number(e.target.value) || 100)}
                    className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-center font-semibold"
                  />
                </div>
              </div>

              {/* Extensible ÖSYM CSV/JSON Import */}
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-emerald-500" />
                  ÖSYM CSV / JSON Yükle
                </button>
              </div>
            </div>

            {importMsg && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {importMsg}
              </p>
            )}
          </div>

          {/* Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Kurum & Kadro</th>
                    <th className="px-4 py-3 font-semibold">Şehir</th>
                    <th className="px-4 py-3 font-semibold">Mezuniyet Alanı</th>
                    <th className="px-4 py-3 font-semibold text-right">Taban / Tavan</th>
                    <th className="px-4 py-3 font-semibold text-right">Kontenjan</th>
                    <th className="px-4 py-3 font-semibold">Nitelik Kodları (Üzerine Gelin)</th>
                    <th className="px-4 py-3 font-semibold text-right">Tercih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPositions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        Filtrelere uygun kadro bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    filteredPositions.map((pos) => (
                      <tr
                        key={pos.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {pos.institution}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {pos.title} • {pos.employmentType}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                          {pos.city}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 max-w-[200px]">
                          {pos.department}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">
                          <span className="font-extrabold text-navy-900 dark:text-emerald-400">
                            {pos.minScore.toFixed(2)}
                          </span>
                          <span className="text-slate-400 block text-[10px]">
                            Tavan: {pos.maxScore.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-slate-800 dark:text-slate-200">
                          {pos.quota}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {pos.qualificationCodes.map((c) => (
                              <QualificationCodeBadge key={c} code={c} />
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {(() => {
                            const inList = preferenceList.includes(pos.id);
                            return (
                              <button
                                type="button"
                                onClick={() => togglePreference(pos.id)}
                                disabled={!inList && preferenceList.length >= 30}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                                  inList
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-navy-900 hover:text-white'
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
                                    Ekle
                                  </>
                                )}
                              </button>
                            );
                          })()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Qualification Code Dictionary */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={codeQuery}
                onChange={(e) => setCodeQuery(e.target.value)}
                placeholder="Nitelik kodu (örn: 4001, 3001, 7225, 6225) veya anahtar kelime ara..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Tümü', 'Mezuniyet', 'Sertifika & Belge', 'Özel Şart', 'Dil & Ehliyet'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCodeCategory(cat)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      codeCategory === cat
                        ? 'bg-navy-900 text-white dark:bg-emerald-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCodes.map((item) => (
              <div
                key={item.code}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white dark:bg-emerald-600 text-xs font-extrabold tracking-wide">
                      {item.code}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2.5 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 mr-1">Geçerli Düzey:</span>
                  {item.levels.map((l) => (
                    <span
                      key={l}
                      className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-navy-50 dark:bg-slate-800 text-navy-700 dark:text-slate-300"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
