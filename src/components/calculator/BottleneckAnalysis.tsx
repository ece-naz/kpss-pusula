import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Minus,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BottleneckAnalysis: React.FC = () => {
  const { exams, bottlenecks, profile, regeneratePlan, setActiveTab } = useApp();

  const trendData = [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e, idx) => ({
      name: e.name.length > 16 ? `Deneme #${idx + 1}` : e.name,
      puan: e.estimatedScore,
      net: e.totalNet,
    }));

  const subjectChartData = bottlenecks.map((b) => ({
    name: b.subjectName,
    verim: b.accuracyPercent,
    ortNet: b.averageNet,
    severity: b.severity,
  }));

  const handleApplyToPlan = () => {
    regeneratePlan();
    setActiveTab('planner');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Banner */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-amber-500" />
            Dinamik "Konu-Net" Darboğaz Analizi
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Kayıtlı {exams.length} deneme sonucunuz incelenerek netlerin tıkandığı dersler otomatik tespit edildi.
          </p>
        </div>
        <button
          type="button"
          onClick={handleApplyToPlan}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          Darboğaza Göre Programı Güncelle
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Score Progression */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            {profile.level} Puan Gelişim Grafiği
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Denemeler arası tahmini puan yükseliş trendiniz
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" />
                <YAxis domain={[55, 100]} tick={{ fontSize: 11 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #334155',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="puan"
                  name={`${profile.level} Puan`}
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Efficiency Bar Chart */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            Ders Bazlı Başarı Verimi (%)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Kırmızı çubuklar netlerin tıkandığı acil müdahale derslerini gösterir
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #334155',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`%${value}`, 'Verim']}
                />
                <Bar dataKey="verim" radius={[8, 8, 0, 0]}>
                  {subjectChartData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        entry.severity === 'critical'
                          ? '#f43f5e'
                          : entry.severity === 'warning'
                          ? '#f59e0b'
                          : '#10b981'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottleneck Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {bottlenecks.map((item) => {
          const badgeStyle =
            item.severity === 'critical'
              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900/60'
              : item.severity === 'warning'
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900/60'
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60';

          const severityLabel =
            item.severity === 'critical'
              ? 'Kritik Darboğaz'
              : item.severity === 'warning'
              ? 'Geliştirilebilir'
              : 'Güçlü Ders';

          return (
            <div
              key={item.subject}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {item.subjectName}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle}`}>
                    {severityLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 block">Ortalama Net</span>
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {item.averageNet} / {item.questionCount}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">Son Trend</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-slate-700 dark:text-slate-200">
                      {item.trend === 'rising' && (
                        <>
                          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                          Yükselişte
                        </>
                      )}
                      {item.trend === 'falling' && (
                        <>
                          <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
                          Düşüşte
                        </>
                      )}
                      {item.trend === 'stagnant' && (
                        <>
                          <Minus className="h-3.5 w-3.5 text-amber-500" />
                          Sabit
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.severity === 'critical'
                        ? 'bg-rose-500'
                        : item.severity === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${item.accuracyPercent}%` }}
                  />
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.severity === 'good' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      item.severity === 'critical' ? 'text-rose-500' : 'text-amber-500'
                    }`}
                  />
                )}
                <span>{item.recommendation}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
