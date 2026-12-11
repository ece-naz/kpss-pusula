import React from 'react';
import {
  CalendarClock,
  ExternalLink,
  FileText,
  ShieldAlert,
  Users,
  Award,
  X,
} from 'lucide-react';
import type { Announcement } from '../../types/kpss';

interface Props {
  announcement: Announcement | null;
  onClose: () => void;
}

export const AnnouncementModal: React.FC<Props> = ({ announcement, onClose }) => {
  if (!announcement) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-navy-950 text-white flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {announcement.category}
              </span>
              <span className="text-xs text-slate-400">
                {announcement.institution} • {announcement.publishedDate}
              </span>
            </div>
            <h3 className="text-lg font-bold leading-snug">{announcement.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* 4-Bullet Summary Box */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              4 Maddelik Hızlı İlan Özeti
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-2.5">
                <CalendarClock className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Son Başvuru Tarihi
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {announcement.summary4.sonBasvuruTarihi}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Award className="h-4 w-4 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    İstenen KPSS Puan Türü
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {announcement.summary4.istenenPuanTuru}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Kontenjan Sayısı
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {announcement.summary4.kontenjanSayisi}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Özel Şartlar
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {announcement.summary4.ozelSartlar}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Full Text */}
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white mb-2">
              <FileText className="h-4 w-4 text-navy-600 dark:text-emerald-400" />
              Tam İlan Metni
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {announcement.fullText}
            </p>
          </div>

          {/* Quota Distribution */}
          {announcement.quotaDistribution.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                Kontenjan Dağılımı
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Kadro / Unvan</th>
                      <th className="px-3.5 py-2.5 font-semibold">Düzey</th>
                      <th className="px-3.5 py-2.5 font-semibold text-right">Kontenjan</th>
                      <th className="px-3.5 py-2.5 font-semibold">Puan / Şart</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {announcement.quotaDistribution.map((row, idx) => (
                      <tr key={idx} className="bg-white dark:bg-slate-900">
                        <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-100">
                          {row.title}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span className="px-2 py-0.5 rounded bg-navy-100 dark:bg-slate-800 text-navy-800 dark:text-slate-200 font-semibold">
                            {row.level}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {row.count.toLocaleString('tr-TR')}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">
                          {row.minScoreRequirement}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Kapat
          </button>
          <a
            href={announcement.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            {announcement.officialUrlLabel ?? 'Resmi Başvuru Sayfasına Git'}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
