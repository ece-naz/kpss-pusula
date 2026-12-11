import React, { useMemo, useState } from 'react';
import {
  BellRing,
  BookCheck,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CURRICULUM, DAYS_TR, SUBJECTS } from '../../services/dataLoader';
import type { StudySession, SubjectKey } from '../../types/kpss';

interface EditorState {
  mode: 'add' | 'edit';
  id?: string;
  day: string;
  subject: SubjectKey;
  topic: string;
  durationMinutes: number;
  type: StudySession['type'];
  completed: boolean;
  isPriority: boolean;
}

export const PlannerView: React.FC = () => {
  const {
    profile,
    firstName,
    levelConfig,
    bottlenecks,
    completedTopics,
    toggleTopic,
    weeklyPlan,
    regeneratePlan,
    toggleSessionCompleted,
    addSession,
    updateSession,
    deleteSession,
    notificationSettings,
    updateNotificationSettings,
    requestNotificationPermission,
    sendDailyProgramReminderNow,
  } = useApp();

  const [subTab, setSubTab] = useState<'schedule' | 'curriculum'>('schedule');
  const [hoursInput, setHoursInput] = useState<number>(profile.dailyStudyHours);
  const [editor, setEditor] = useState<EditorState | null>(null);

  const levelTopics = useMemo(
    () => CURRICULUM.filter((t) => t.levels.includes(profile.level)),
    [profile.level]
  );

  const totalCompletedTopics = levelTopics.filter((t) => completedTopics.includes(t.id)).length;
  const overallCurriculumPct = Math.round(
    (totalCompletedTopics / Math.max(1, levelTopics.length)) * 100
  );

  const prioritySubjects = bottlenecks.filter(
    (b) => b.severity === 'critical' || b.severity === 'warning'
  );

  const completedSessionCount = weeklyPlan.filter((s) => s.completed).length;
  const planProgressPct = Math.round(
    (completedSessionCount / Math.max(1, weeklyPlan.length)) * 100
  );

  const getSubjectName = (key: string) =>
    SUBJECTS.find((s) => s.key === key)?.name ?? key;

  const openAddModal = (day: string) => {
    setEditor({
      mode: 'add',
      day,
      subject: prioritySubjects[0]?.subject ?? 'turkce',
      topic: '',
      durationMinutes: 60,
      type: 'Konu Çalışma',
      completed: false,
      isPriority: false,
    });
  };

  const openEditModal = (session: StudySession) => {
    setEditor({
      mode: 'edit',
      id: session.id,
      day: session.day,
      subject: session.subject,
      topic: session.topic,
      durationMinutes: session.durationMinutes,
      type: session.type,
      completed: session.completed,
      isPriority: Boolean(session.isPriority),
    });
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const cleanTopic = editor.topic.trim() || `${getSubjectName(editor.subject)} Çalışması`;
    if (editor.mode === 'add') {
      addSession({
        day: editor.day,
        subject: editor.subject,
        topic: cleanTopic,
        durationMinutes: Math.max(15, Math.min(300, editor.durationMinutes)),
        type: editor.type,
        completed: editor.completed,
        isPriority: editor.isPriority,
      });
    } else if (editor.id) {
      updateSession({
        id: editor.id,
        day: editor.day,
        subject: editor.subject,
        topic: cleanTopic,
        durationMinutes: Math.max(15, Math.min(300, editor.durationMinutes)),
        type: editor.type,
        completed: editor.completed,
        isPriority: editor.isPriority,
      });
    }
    setEditor(null);
  };

  const editorTopicSuggestions = useMemo(() => {
    if (!editor) return [];
    return levelTopics.filter((t) => t.subject === editor.subject);
  }, [editor, levelTopics]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            {firstName ? `${firstName} için Ders Takip & Akıllı Program` : 'Ders Takip & Akıllı Çalışma Programı'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {levelConfig.shortLabel} programını otomatik oluşturabilir, istediğin dersi/günü/süreyi düzenleyebilir ve günlük hatırlatma kurabilirsin.
          </p>
        </div>

        <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setSubTab('schedule')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'schedule'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Haftalık Akıllı Program
          </button>
          <button
            type="button"
            onClick={() => setSubTab('curriculum')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'curriculum'
                ? 'bg-navy-900 text-white dark:bg-emerald-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookCheck className="h-3.5 w-3.5" />
            Konu Takip (%{overallCurriculumPct})
          </button>
        </div>
      </div>

      {subTab === 'schedule' ? (
        <div className="space-y-5">
          {/* Smart Generator + Daily Reminder Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex-1 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Günlük Çalışma Hedefi
                  </span>
                  <span className="text-base font-extrabold text-navy-900 dark:text-emerald-400">
                    {hoursInput} saat / gün
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.5}
                  value={hoursInput}
                  onChange={(e) => setHoursInput(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Darboğazdan Ağırlıklandırılan Dersler:
                  </span>
                  {prioritySubjects.slice(0, 3).map((b) => (
                    <span
                      key={b.subject}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        b.severity === 'critical'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {b.subjectName} (%{b.accuracyPercent})
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-[10px] text-slate-400 block">Haftalık Tamamlanma</span>
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                    %{planProgressPct} ({completedSessionCount}/{weeklyPlan.length})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => regeneratePlan(hoursInput)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Akıllı Program Oluştur
                </button>
              </div>
            </div>

            {/* Daily Reminder Settings Strip */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationSettings.dailyReminderEnabled}
                    onChange={(e) =>
                      updateNotificationSettings({ dailyReminderEnabled: e.target.checked })
                    }
                    className="rounded accent-emerald-600"
                  />
                  <BellRing className="h-3.5 w-3.5 text-emerald-500" />
                  Her gün programımı hatırlat
                </label>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Saat:</span>
                  <input
                    type="time"
                    value={notificationSettings.dailyReminderTime}
                    onChange={(e) =>
                      updateNotificationSettings({ dailyReminderTime: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {notificationSettings.browserPermission !== 'granted' && (
                  <button
                    type="button"
                    onClick={requestNotificationPermission}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cihaz Bildirimine İzin Ver
                  </button>
                )}
                <button
                  type="button"
                  onClick={sendDailyProgramReminderNow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <BellRing className="h-3.5 w-3.5 text-emerald-500" />
                  Şimdi Hatırlat
                </button>
              </div>
            </div>
          </div>

          {/* 7-Day Interactive & Editable Schedule Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {DAYS_TR.map((day) => {
              const daySessions = weeklyPlan.filter((s) => s.day === day);
              const dayMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
              return (
                <div
                  key={day}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{day}</h3>
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {(dayMinutes / 60).toFixed(1)} sa
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {daySessions.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic py-3 text-center">
                          Bu gün için ders eklenmemiş.
                        </p>
                      ) : (
                        daySessions.map((session) => (
                          <div
                            key={session.id}
                            className={`p-3 rounded-xl border transition-all ${
                              session.completed
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 opacity-85'
                                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-700/60 hover:border-navy-400 dark:hover:border-emerald-500/50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => toggleSessionCompleted(session.id)}
                                className="flex items-center gap-1.5 text-left cursor-pointer"
                              >
                                {session.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                                )}
                                <span className="text-xs font-bold text-navy-900 dark:text-emerald-300">
                                  {getSubjectName(session.subject)}
                                </span>
                              </button>

                              <div className="flex items-center gap-1 shrink-0">
                                <span className="text-[10px] font-semibold text-slate-500 tabular-nums mr-1">
                                  {session.durationMinutes} dk
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(session)}
                                  className="p-1 rounded-md text-slate-400 hover:text-navy-700 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
                                  title="Dersi Düzenle"
                                  aria-label="Dersi Düzenle"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteSession(session.id)}
                                  className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
                                  title="Dersi Sil"
                                  aria-label="Dersi Sil"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                            <p
                              onClick={() => toggleSessionCompleted(session.id)}
                              className={`text-xs mt-1.5 leading-snug cursor-pointer ${
                                session.completed
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {session.topic}
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-1">
                              <span className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-slate-700">
                                {session.type}
                              </span>
                              {session.isPriority && (
                                <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                                  Öncelikli
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Add Session to Day Button */}
                  <button
                    type="button"
                    onClick={() => openAddModal(day)}
                    className="w-full py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Ders Ekle
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Curriculum Tracker */
        <div className="space-y-5">
          {/* Overall Curriculum Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Genel Müfredat Tamamlanma Oranı ({levelConfig.shortLabel})
              </span>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                %{overallCurriculumPct} ({totalCompletedTopics}/{levelTopics.length} konu)
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-navy-700 to-emerald-500 transition-all duration-300"
                style={{ width: `${overallCurriculumPct}%` }}
              />
            </div>
          </div>

          {/* Subject-by-Subject Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SUBJECTS.map((subj) => {
              const subjTopics = levelTopics.filter((t) => t.subject === subj.key);
              const doneCount = subjTopics.filter((t) => completedTopics.includes(t.id)).length;
              const pct = Math.round((doneCount / Math.max(1, subjTopics.length)) * 100);

              return (
                <div
                  key={subj.key}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {subj.name}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {doneCount} / {subjTopics.length} konu tamamlandı
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-navy-900 dark:text-emerald-400 tabular-nums">
                      %{pct}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="space-y-2">
                    {subjTopics.map((topic) => {
                      const isDone = completedTopics.includes(topic.id);
                      return (
                        <label
                          key={topic.id}
                          className={`flex items-start justify-between gap-3 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/50'
                              : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleTopic(topic.id)}
                              className="mt-0.5 rounded accent-emerald-600 cursor-pointer"
                            />
                            <span
                              className={`text-xs font-medium leading-snug ${
                                isDone
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {topic.title}
                            </span>
                          </div>

                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                              topic.importance === 'Yüksek'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : topic.importance === 'Orta'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {topic.importance}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Session Add / Edit Modal */}
      {editor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          onClick={() => setEditor(null)}
        >
          <form
            onSubmit={handleSaveEditor}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-navy-950 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editor.mode === 'add' ? 'Programa Yeni Ders Ekle' : 'Çalışma Oturumunu Düzenle'}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Gün
                  </label>
                  <select
                    value={editor.day}
                    onChange={(e) => setEditor({ ...editor, day: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    {DAYS_TR.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Ders
                  </label>
                  <select
                    value={editor.subject}
                    onChange={(e) =>
                      setEditor({ ...editor, subject: e.target.value as SubjectKey })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Konu / Çalışma Başlığı
                </label>
                <input
                  type="text"
                  list="topic-suggestions"
                  value={editor.topic}
                  onChange={(e) => setEditor({ ...editor, topic: e.target.value })}
                  placeholder="Örn: Paragraf Hız Denemesi veya Problemler..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <datalist id="topic-suggestions">
                  {editorTopicSuggestions.map((t) => (
                    <option key={t.id} value={t.title} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Süre (Dakika)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={300}
                    step={5}
                    value={editor.durationMinutes}
                    onChange={(e) =>
                      setEditor({ ...editor, durationMinutes: Number(e.target.value) || 45 })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Çalışma Türü
                  </label>
                  <select
                    value={editor.type}
                    onChange={(e) =>
                      setEditor({
                        ...editor,
                        type: e.target.value as StudySession['type'],
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="Konu Çalışma">Konu Çalışma</option>
                    <option value="Soru Çözümü">Soru Çözümü</option>
                    <option value="Deneme / Tekrar">Deneme / Tekrar</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editor.isPriority}
                  onChange={(e) => setEditor({ ...editor, isPriority: e.target.checked })}
                  className="rounded accent-rose-500"
                />
                Öncelikli ders olarak işaretle
              </label>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
