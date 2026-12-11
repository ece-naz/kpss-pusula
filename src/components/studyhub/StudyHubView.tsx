import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FLASHCARDS, QUIZ_QUESTIONS, SUBJECTS } from '../../services/dataLoader';
import type { SubjectKey } from '../../types/kpss';

type HubTab = 'mistakes' | 'flashcards' | 'quiz';

export const StudyHubView: React.FC = () => {
  const {
    firstName,
    mistakeNotes,
    addMistakeNote,
    reviewMistakeNote,
    deleteMistakeNote,
    quizStats,
    recordQuizResult,
  } = useApp();

  const [activeSub, setActiveSub] = useState<HubTab>('mistakes');

  // Mistake form state
  const [mSubject, setMSubject] = useState<SubjectKey>('tarih');
  const [mTopic, setMTopic] = useState('');
  const [mSummary, setMSummary] = useState('');
  const [mCorrect, setMCorrect] = useState('');
  const [mistakeFilter, setMistakeFilter] = useState<'due' | 'all'>('due');

  // Flashcard state
  const [cardSubject, setCardSubject] = useState<'all' | SubjectKey>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Daily 5-question quiz state
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);

  const dueMistakes = useMemo(
    () => mistakeNotes.filter((m) => !m.mastered && m.nextReviewDate <= todayStr),
    [mistakeNotes, todayStr]
  );

  const visibleMistakes = mistakeFilter === 'due' ? dueMistakes : mistakeNotes;

  const filteredCards = useMemo(
    () =>
      cardSubject === 'all'
        ? FLASHCARDS
        : FLASHCARDS.filter((c) => c.subject === cardSubject),
    [cardSubject]
  );

  const activeCard = filteredCards[cardIndex % Math.max(1, filteredCards.length)];

  const dailyQuizSet = useMemo(() => {
    const start = (quizSeed * 5) % QUIZ_QUESTIONS.length;
    const list = [];
    for (let i = 0; i < 5; i++) {
      list.push(QUIZ_QUESTIONS[(start + i) % QUIZ_QUESTIONS.length]);
    }
    return list;
  }, [quizSeed]);

  const currentQuestion = dailyQuizSet[quizIndex];

  const getSubjectName = (k: SubjectKey) =>
    SUBJECTS.find((s) => s.key === k)?.name ?? k;

  const handleAddMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mSummary.trim() || !mCorrect.trim()) return;
    addMistakeNote({
      subject: mSubject,
      topic: mTopic.trim() || getSubjectName(mSubject),
      questionSummary: mSummary.trim(),
      correctInfo: mCorrect.trim(),
    });
    setMTopic('');
    setMSummary('');
    setMCorrect('');
  };

  const handleOptionPick = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setQuizCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex < dailyQuizSet.length - 1) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      recordQuizResult(dailyQuizSet.length, quizCorrectCount);
    }
  };

  const handleRestartQuiz = () => {
    setQuizSeed((s) => s + 1);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizCorrectCount(0);
    setQuizFinished(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Streak */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="h-5 w-5 text-navy-700 dark:text-emerald-400" />
            Hata Kumbarası, Bilgi Kartları & Günlük Quiz
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {firstName ? `${firstName}, ` : ''}yanlışlarını aralıklı tekrarla kalıcı bilgiye dönüştür, molalarda 5 soruluk mini quiz ile serini koru.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs font-bold text-amber-800 dark:text-amber-300">
            <Flame className="h-4 w-4 text-amber-500" />
            {quizStats.streakDays} Günlük Seri
          </div>

          <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {[
              { id: 'mistakes' as HubTab, label: `Hata Kumbarası (${dueMistakes.length})`, icon: BookMarked },
              { id: 'flashcards' as HubTab, label: 'Bilgi Kartları', icon: Layers },
              { id: 'quiz' as HubTab, label: 'Günlük 5 Soru', icon: Sparkles },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveSub(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeSub === t.id
                      ? 'bg-navy-900 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB 1: Hata Kumbarası */}
      {activeSub === 'mistakes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add New Mistake Form */}
          <form
            onSubmit={handleAddMistake}
            className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5 self-start shadow-xs"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-emerald-500" />
              Yeni Yanlış / Not Ekle
            </h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Ders
                </label>
                <select
                  value={mSubject}
                  onChange={(e) => setMSubject(e.target.value as SubjectKey)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-slate-900 dark:text-white"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Konu
                </label>
                <input
                  type="text"
                  value={mTopic}
                  onChange={(e) => setMTopic(e.target.value)}
                  placeholder="Örn: İnkılap Tarihi"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                Neyi Yanlış Yaptım / Karıştırdım?
              </label>
              <textarea
                rows={2}
                required
                value={mSummary}
                onChange={(e) => setMSummary(e.target.value)}
                placeholder="Örn: Lozan'da çözülemeyen tek konu..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="text-xs">
              <label className="font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">
                Doğru Bilgi / Altın Not
              </label>
              <textarea
                rows={3}
                required
                value={mCorrect}
                onChange={(e) => setMCorrect(e.target.value)}
                placeholder="Doğru cevabı ve akılda kalıcı ipucunu yaz..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Kumbaraya Kaydet
            </button>
          </form>

          {/* Mistake Review List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setMistakeFilter('due')}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    mistakeFilter === 'due'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Bugün Tekrar Et ({dueMistakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMistakeFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    mistakeFilter === 'all'
                      ? 'bg-navy-900 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Tüm Notlar ({mistakeNotes.length})
                </button>
              </div>
            </div>

            {visibleMistakes.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-8 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Bugün tekrar etmen gereken hata notu kalmadı!
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                  Yeni yanlışlarını soldaki formdan ekleyebilir veya Bilgi Kartları ile devam edebilirsin.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleMistakes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-navy-900 text-white dark:bg-slate-800 text-[11px] font-bold">
                          {getSubjectName(note.subject)}
                        </span>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {note.topic}
                        </span>
                        {note.mastered && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            Öğrenildi ✓
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteMistakeNote(note.id)}
                        className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Notu Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/20 p-3 rounded-xl border border-rose-100 dark:border-rose-900/40">
                      <span className="font-bold">Hata: </span>
                      {note.questionSummary}
                    </p>

                    <p className="text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/40 leading-relaxed">
                      <span className="font-bold">Doğrusu: </span>
                      {note.correctInfo}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <span className="text-slate-400">
                        Tekrar: {note.reviewCount} kez • Sonraki tekrar: {note.nextReviewDate}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reviewMistakeNote(note.id, false)}
                          className="px-3 py-1 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-semibold hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                        >
                          Yarın Tekrar Sor
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewMistakeNote(note.id, true)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                        >
                          Hatırladım ✓
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Flashcards */}
      {activeSub === 'flashcards' && activeCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {(['all', 'tarih', 'cografya', 'vatandaslik', 'guncel', 'turkce'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setCardSubject(s);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  cardSubject === s
                    ? 'bg-navy-900 text-white dark:bg-emerald-600'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s === 'all' ? 'Tüm Dersler' : getSubjectName(s)}
              </button>
            ))}
          </div>

          {/* Interactive Card */}
          <div
            onClick={() => setFlipped((f) => !f)}
            className="min-h-[260px] rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white p-7 border border-navy-700 shadow-lg flex flex-col justify-between cursor-pointer select-none transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {getSubjectName(activeCard.subject)}
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                {(cardIndex % filteredCards.length) + 1} / {filteredCards.length} •{' '}
                {flipped ? 'CEVAP' : 'SORU'}
              </span>
            </div>

            <div className="my-6 text-center space-y-3">
              {!flipped ? (
                <p className="text-lg sm:text-xl font-bold leading-relaxed">{activeCard.front}</p>
              ) : (
                <>
                  <p className="text-lg sm:text-xl font-extrabold text-emerald-300 leading-relaxed">
                    {activeCard.back}
                  </p>
                  {activeCard.tip && (
                    <p className="text-xs text-slate-300 bg-white/8 rounded-xl p-3 max-w-lg mx-auto">
                      İpucu: {activeCard.tip}
                    </p>
                  )}
                </>
              )}
            </div>

            <p className="text-center text-[11px] text-slate-400">
              {flipped ? 'Soruya dönmek için karta dokun' : 'Cevabı görmek için karta dokun'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Önceki Kart
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              {flipped ? 'Soruyu Göster' : 'Cevabı Çevir'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % filteredCards.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer"
            >
              Sonraki Kart
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Daily 5-Question Mini Quiz */}
      {activeSub === 'quiz' && (
        <div className="max-w-2xl mx-auto">
          {quizFinished ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4 shadow-xs">
              <div className="h-14 w-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <Flame className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {firstName ? `Harika iş, ${firstName}!` : 'Mini Quiz Tamamlandı!'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                5 soruda <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{quizCorrectCount} doğru</span> yaptın. Güncel serin: <strong>{quizStats.streakDays} gün</strong>.
              </p>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Yeni 5 Soru Çöz
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-navy-50 dark:bg-slate-800 text-navy-800 dark:text-emerald-300 text-xs font-bold">
                  {getSubjectName(currentQuestion.subject)}
                </span>
                <span className="text-xs font-bold text-slate-400">
                  Soru {quizIndex + 1} / {dailyQuizSet.length}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let btnStyle =
                    'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:border-navy-400 dark:hover:border-emerald-500';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isPicked) {
                      btnStyle =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOptionPick(idx)}
                      disabled={selectedOption !== null}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${btnStyle}`}
                    >
                      <span>
                        <strong className="mr-2">{String.fromCharCode(65 + idx)})</strong>
                        {opt}
                      </span>
                      {selectedOption !== null && isCorrect && (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                      )}
                      {selectedOption !== null && isPicked && !isCorrect && (
                        <XCircle className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong>Açıklama: </strong>
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    {quizIndex < dailyQuizSet.length - 1 ? 'Sonraki Soru →' : 'Sonucu Gör'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
