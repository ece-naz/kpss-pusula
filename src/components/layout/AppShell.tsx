import React, { useState } from 'react';
import {
  Brain,
  Building2,
  Calculator,
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  Megaphone,
  Moon,
  MoreHorizontal,
  SearchCheck,
  SlidersHorizontal,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LEVELS } from '../../services/dataLoader';
import type { NavTabId } from '../../types/kpss';
import { NotificationCenter } from './NotificationCenter';
import { InstallAppButton } from './InstallAppButton';

export const NAV_ITEMS: {
  id: NavTabId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Ana Panel', shortLabel: 'Panel', icon: LayoutDashboard },
  { id: 'calculator', label: 'Puan, Süre & Analiz', shortLabel: 'Puan', icon: Calculator },
  { id: 'simulator', label: 'Tercih Simülatörü', shortLabel: 'Tercih', icon: Target },
  { id: 'cutoffs', label: 'Taban Puan & Nitelik', shortLabel: 'Taban', icon: SearchCheck },
  { id: 'institutions', label: 'Kurum Maaş Rehberi', shortLabel: 'Kurumlar', icon: Building2 },
  { id: 'announcements', label: 'Duyurular & Atamalar', shortLabel: 'Duyuru', icon: Megaphone },
  { id: 'planner', label: 'Ders Takip & Program', shortLabel: 'Program', icon: CalendarCheck2 },
  { id: 'studyhub', label: 'Hata Kumbarası & Quiz', shortLabel: 'Quiz', icon: Brain },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    profile,
    firstName,
    levelConfig,
    setLevel,
    setDepartment,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    setOnboardingOpen,
    currentScore,
  } = useApp();

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const MOBILE_PRIMARY_IDS: NavTabId[] = ['dashboard', 'calculator', 'simulator', 'planner'];
  const mobilePrimaryItems = NAV_ITEMS.filter((i) => MOBILE_PRIMARY_IDS.includes(i.id));
  const mobileSecondaryItems = NAV_ITEMS.filter((i) => !MOBILE_PRIMARY_IDS.includes(i.id));
  const isSecondaryActive = mobileSecondaryItems.some((i) => i.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-navy-950 text-slate-100 border-r border-navy-800/80 z-30">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-navy-800/80">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-navy-950 shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white block leading-none">
              KPSS Pusula
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Veri Odaklı Kariyer Rehberi
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-xs'
                    : 'text-slate-300 hover:bg-navy-900 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Status Card */}
        <div className="p-3 border-t border-navy-800/80">
          <div className="rounded-xl bg-navy-900/90 border border-navy-800 p-3.5">
            {firstName && (
              <p className="text-xs font-bold text-emerald-300 mb-1 truncate">
                Merhaba {firstName}
              </p>
            )}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Güncel Tahmini {profile.level}</span>
              <span className="text-emerald-400 font-semibold">Hedef: {profile.targetScore}</span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{currentScore.toFixed(2)}</span>
              <span className="text-xs text-slate-400">puan</span>
            </div>
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Profili Düzenle
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-0">
        {/* Global Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2 lg:hidden">
              <div className="h-8 w-8 rounded-lg bg-navy-900 dark:bg-emerald-600 flex items-center justify-center text-white">
                <Compass className="h-4.5 w-4.5" />
              </div>
              <span className="font-bold text-sm text-navy-950 dark:text-white">KPSS Pusula</span>
            </div>

            {/* Level Switcher Pills */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
              {LEVELS.map((lvl) => {
                const active = profile.level === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setLevel(lvl.id)}
                    className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-navy-900 text-white dark:bg-emerald-600 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lvl.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Right Global Controls: Department + Theme + Profile */}
            <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-[200px]">
              <select
                aria-label="Mezuniyet Bölümü Filtresi"
                value={profile.department}
                onChange={(e) => setDepartment(e.target.value)}
                className="max-w-[210px] sm:max-w-[260px] truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {levelConfig.departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <InstallAppButton />

              <NotificationCenter />

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title={theme === 'light' ? 'Koyu Temaya Geç' : 'Açık Temaya Geç'}
                aria-label="Tema Değiştir"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-amber-400" />}
              </button>

              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                aria-label="Profil Ayarları"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile "Daha Fazla" Bottom Sheet Drawer */}
      {moreMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs flex items-end"
          onClick={() => setMoreMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-5 pb-24 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Diğer Modüller
              </span>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileSecondaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMoreMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    <span className="text-xs font-semibold leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Ergonomic 5-Tab Layout) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMoreMenuOpen(false);
                }}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full px-0.5">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreMenuOpen((o) => !o)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              moreMenuOpen || isSecondaryActive
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <MoreHorizontal className="h-4.5 w-4.5" />
            <span className="text-[10px] font-semibold mt-0.5">Diğer</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
