import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BellRing,
  CalendarClock,
  CheckCheck,
  Megaphone,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationCenter: React.FC = () => {
  const {
    firstName,
    notificationSettings,
    notifications,
    unreadCount,
    toastNotification,
    dismissToast,
    requestNotificationPermission,
    updateNotificationSettings,
    sendDailyProgramReminderNow,
    sendAnnouncementAlertNow,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setActiveTab,
  } = useApp();

  const [open, setOpen] = useState(false);

  const handlePermission = async () => {
    const res = await requestNotificationPermission();
    if (res === 'granted') {
      sendDailyProgramReminderNow();
    }
  };

  return (
    <>
      {/* Bell Trigger Button */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          title="Bildirimler & Günlük Hatırlatma"
          aria-label="Bildirim Merkezi"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4.5 min-w-4.5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown / Drawer Panel */}
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-12 w-[calc(100vw-24px)] sm:w-96 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3.5 bg-navy-950 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BellRing className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-bold">
                    {firstName ? `${firstName} için Bildirimler` : 'Bildirim Merkezi'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Device / Mobile Push Permission & Daily Schedule Settings */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <Smartphone className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Telefon / Tarayıcı Bildirimleri</span>
                  </div>
                  {notificationSettings.browserPermission === 'granted' ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Açık
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePermission}
                      className="px-2.5 py-1 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      İzin Ver
                    </button>
                  )}
                </div>

                {/* Daily Reminder Time Row */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.dailyReminderEnabled}
                      onChange={(e) =>
                        updateNotificationSettings({ dailyReminderEnabled: e.target.checked })
                      }
                      className="rounded accent-emerald-600"
                    />
                    Günlük program hatırlat
                  </label>
                  <input
                    type="time"
                    value={notificationSettings.dailyReminderTime}
                    onChange={(e) =>
                      updateNotificationSettings({ dailyReminderTime: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Announcement Alerts Row */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.announcementAlertsEnabled}
                      onChange={(e) =>
                        updateNotificationSettings({ announcementAlertsEnabled: e.target.checked })
                      }
                      className="rounded accent-emerald-600"
                    />
                    Yeni haber & duyuru bildirimi
                  </label>
                </div>

                {/* Quick Test Triggers */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={sendDailyProgramReminderNow}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <CalendarClock className="h-3.5 w-3.5 text-emerald-500" />
                    Programı Hatırlat
                  </button>
                  <button
                    type="button"
                    onClick={() => sendAnnouncementAlertNow()}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Megaphone className="h-3.5 w-3.5 text-amber-500" />
                    Duyuru Bildirimi
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="px-4 py-2 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500">
                  Son Bildirimler ({notifications.length})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] text-navy-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Okundu
                  </button>
                  <button
                    type="button"
                    onClick={clearNotifications}
                    className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="Temizle"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Henüz bildirim yok.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.targetTab) setActiveTab(n.targetTab);
                        setOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                        !n.read ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {n.body}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {new Date(n.timestamp).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Live Floating Toast Notification */}
      {toastNotification &&
        createPortal(
          <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 w-[calc(100vw-32px)] max-w-sm rounded-2xl bg-navy-950 text-white border border-emerald-500/40 shadow-2xl p-4 flex items-start gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
              {toastNotification.type === 'program' ? (
                <CalendarClock className="h-4.5 w-4.5" />
              ) : (
                <Megaphone className="h-4.5 w-4.5" />
              )}
            </div>
            <div
              className="flex-1 min-w-0 cursor-pointer"
              onClick={() => {
                if (toastNotification.targetTab) setActiveTab(toastNotification.targetTab);
                dismissToast();
              }}
            >
              <p className="text-xs font-bold text-white leading-snug">{toastNotification.title}</p>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                {toastNotification.body}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>,
          document.body
        )}
    </>
  );
};
