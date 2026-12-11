import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Check,
  Clock,
  MapPin,
  Search,
  Star,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INSTITUTIONS } from '../../services/dataLoader';

function formatCurrency(val: number): string {
  return `${val.toLocaleString('tr-TR')} ₺`;
}

export const InstitutionsView: React.FC = () => {
  const { profile, levelConfig } = useApp();
  const [search, setSearch] = useState('');
  const [onlyMyLevel, setOnlyMyLevel] = useState(true);
  const [compareIds, setCompareIds] = useState<string[]>(['inst-dhmi', 'inst-gib', 'inst-saglik']);

  const filtered = useMemo(() => {
    return INSTITUTIONS.filter((inst) => {
      if (onlyMyLevel && !inst.levels.includes(profile.level)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          inst.name.toLowerCase().includes(q) ||
          inst.sector.toLowerCase().includes(q) ||
          inst.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [onlyMyLevel, profile.level, search]);

  const comparedInstitutions = useMemo(
    () => INSTITUTIONS.filter((i) => compareIds.includes(i.id)),
    [compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            Kurum Maaş & Çalışma Şartları Karşılaştırma Rehberi
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tercih döneminde kurumların başlangıç maaşlarını, nöbet/vardiya düzenini, tayin kolaylığını ve yükselme imkanlarını yan yana kıyaslayın.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={onlyMyLevel}
            onChange={(e) => setOnlyMyLevel(e.target.checked)}
            className="rounded accent-emerald-600"
          />
          {levelConfig.shortLabel} alımı yapan kurumlar
        </label>
      </div>

      {/* Side-by-Side Comparison Table */}
      {comparedInstitutions.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-navy-200 dark:border-emerald-900/50 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-navy-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-bold">
                Yan Yana Kurum Karşılaştırması ({comparedInstitutions.length}/4)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Temizle
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 w-44">
                    Kriter
                  </th>
                  {comparedInstitutions.map((inst) => (
                    <th key={inst.id} className="px-4 py-3 min-w-[180px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {inst.shortName}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(inst.id)}
                          className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 cursor-pointer"
                          aria-label="Karşılaştırmadan çıkar"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] font-normal text-slate-500 block">
                        {inst.sector}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Başlangıç Maaş Aralığı
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td
                      key={inst.id}
                      className="px-4 py-3 font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums"
                    >
                      {formatCurrency(inst.salaryMin)} – {formatCurrency(inst.salaryMax)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Nöbet / Vardiya Durumu
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td key={inst.id} className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      {inst.shiftStatus}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Tayin / Yer Değiştirme
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td key={inst.id} className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          inst.transferEase === 'Kolay'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : inst.transferEase === 'Orta'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {inst.transferEase}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Kurum İçi Yükselme
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td key={inst.id} className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {inst.promotionOpportunity}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Çalışma Huzuru
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td key={inst.id} className="px-4 py-3 font-bold text-amber-500">
                      ★ {inst.workLifeScore.toFixed(1)} / 5.0
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                    Öne Çıkan İmkanlar
                  </td>
                  {comparedInstitutions.map((inst) => (
                    <td key={inst.id} className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {inst.perks.map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-700 dark:text-slate-300"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Kurum veya sektör ara (örn: DHMİ, KİT, Sağlık, Maliye)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Institution Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((inst) => {
          const isCompared = compareIds.includes(inst.id);
          return (
            <div
              key={inst.id}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 shadow-xs flex flex-col justify-between gap-4 transition-all ${
                isCompared
                  ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-navy-600 dark:text-emerald-400">
                      {inst.sector}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
                      {inst.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 text-xs font-bold shrink-0">
                    <Star className="h-3 w-3 fill-current" />
                    {inst.workLifeScore.toFixed(1)}
                  </span>
                </div>

                {/* Key Metrics */}
                <div className="mt-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5 text-emerald-500" />
                      Başlangıç Maaş
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(inst.salaryMin)} – {formatCurrency(inst.salaryMax)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-navy-500" />
                      Çalışma Düzeni
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {inst.shiftStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-500" />
                      Tayin Kolaylığı
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {inst.transferEase}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <TrendingUp className="h-3.5 w-3.5 text-indigo-500" />
                      Yükselme İmkanı
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {inst.promotionOpportunity}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                  {inst.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleCompare(inst.id)}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Karşılaştırma Tablosunda
                  </>
                ) : (
                  <>
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Karşılaştırmaya Ekle
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
