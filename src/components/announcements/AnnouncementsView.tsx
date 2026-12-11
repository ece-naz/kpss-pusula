import React, { useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  CalendarClock,
  ExternalLink,
  Filter,
  Megaphone,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ANNOUNCEMENTS } from '../../services/dataLoader';
import type { Announcement, AnnouncementCategory } from '../../types/kpss';
import { AnnouncementModal } from './AnnouncementModal';

const CATEGORIES: ('Tümü' | AnnouncementCategory)[] = [
  'Tümü',
  'ÖSYM Duyurusu',
  'Merkezi Atama',
  'Sözleşmeli Alım',
  'Kılavuz',
];

export const AnnouncementsView: React.FC = () => {
  const { profile, levelConfig, sendAnnouncementAlertNow } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | AnnouncementCategory>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMyLevel, setOnlyMyLevel] = useState(true);
  const [activeAnnouncement, setActiveAnnouncement] = useState<Announcement | null>(null);

  const filtered = useMemo(() => {
    return ANNOUNCEMENTS.filter((ann) => {
      if (onlyMyLevel && !ann.levels.includes(profile.level)) return false;
      if (selectedCategory !== 'Tümü' && ann.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ann.title.toLowerCase().includes(q) ||
          ann.institution.toLowerCase().includes(q) ||
          ann.summary4.ozelSartlar.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [onlyMyLevel, profile.level, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            Güncel Duyurular & Atama Haberleri
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            ÖSYM, merkezi atama ve Kariyer Kapısı sözleşmeli alım ilanlarını 4 maddelik özetle takip edin.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={onlyMyLevel}
            onChange={(e) => setOnlyMyLevel(e.target.checked)}
            className="rounded accent-emerald-600"
          />
          Sadece {levelConfig.shortLabel} ilanlarını göster
        </label>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="h-4 w-4 text-slate-400 mr-1 hidden sm:block" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-navy-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative md:w-64">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kurum veya ilan ara..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Feed */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Seçili filtrelere uygun duyuru bulunamadı.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ann) => (
            <div
              key={ann.id}
              onClick={() => setActiveAnnouncement(ann)}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-navy-400 dark:hover:border-emerald-500/60 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-navy-50 text-navy-800 dark:bg-slate-800 dark:text-emerald-300">
                      {ann.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{ann.publishedDate}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {ann.levels.map((lvl) => (
                      <span
                        key={lvl}
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      >
                        {lvl}
                      </span>
                    ))}
                  </div>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {ann.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {ann.institution}
                </p>

                {/* 4-Bullet Summary */}
                <div className="mt-4 grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-start gap-2">
                    <CalendarClock className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Son Başvuru</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {ann.summary4.sonBasvuruTarihi}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Award className="h-3.5 w-3.5 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">KPSS Puan Türü</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {ann.summary4.istenenPuanTuru}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Kontenjan</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {ann.summary4.kontenjanSayisi}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Özel Şartlar</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {ann.summary4.ozelSartlar}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <a
                  href={ann.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Resmi Sayfa
                  <ExternalLink className="h-3 w-3" />
                </a>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sendAnnouncementAlertNow(ann.id);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                    title="Telefona / Bildirim Merkezine Gönder"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Hatırlat
                  </button>
                  <span className="font-semibold text-navy-700 dark:text-emerald-400">
                    Detay →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnnouncementModal
        announcement={activeAnnouncement}
        onClose={() => setActiveAnnouncement(null)}
      />
    </div>
  );
};
