import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, PlayCircle, Clock } from 'lucide-react';
import type { AppLang } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';
import { INTERACTIVE_TUTORIALS, type TutorialLesson } from '../data/studioCatalog';

interface TutorialsViewProps {
  t: TranslationPack;
  lang: AppLang;
  onPracticeInStudio: (tab: TutorialLesson['targetTab']) => void;
}

const STORAGE_KEY = 'madar_completed_tutorials';

export const TutorialsView: React.FC<TutorialsViewProps> = ({ t, lang, onPracticeInStudio }) => {
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [activeLessonId, setActiveLessonId] = useState<string>(INTERACTIVE_TUTORIALS[0].id);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // ignore storage errors
    }
  }, [completed]);

  const activeLesson =
    INTERACTIVE_TUTORIALS.find((l) => l.id === activeLessonId) || INTERACTIVE_TUTORIALS[0];

  const toggleComplete = (id: string) => {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const progressPct = Math.round((completed.length / INTERACTIVE_TUTORIALS.length) * 100);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F6F7F9] dark:bg-[#0B0D11] text-neutral-900 dark:text-neutral-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-neutral-200 dark:border-white/8 pb-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-neutral-950 dark:text-white">
              {t.tutorials.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              {t.tutorials.lead}
            </p>
          </div>

          <div className="w-full sm:w-64">
            <div className="flex items-center justify-between text-xs font-medium mb-1.5">
              <span className="text-neutral-500 dark:text-neutral-400">{t.tutorials.completedCount}</span>
              <span className="font-mono-tabular text-amber-600 dark:text-amber-400">
                {completed.length} / {INTERACTIVE_TUTORIALS.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Lesson List */}
          <div className="lg:col-span-5 space-y-3">
            {INTERACTIVE_TUTORIALS.map((lesson, idx) => {
              const isDone = completed.includes(lesson.id);
              const isSelected = activeLesson.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`w-full text-start rounded-xl border p-5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-amber-500 bg-white dark:bg-[#141923]'
                      : 'border-neutral-200 dark:border-white/8 bg-white/70 dark:bg-[#10141B] hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
                        0{idx + 1} · {lang === 'ar' ? lesson.levelAr : lesson.levelEn} · {lesson.durationMin}{' '}
                        {lang === 'ar' ? 'دقائق' : 'min'}
                      </p>
                      <h2 className="mt-1.5 font-display text-base font-bold text-neutral-950 dark:text-white">
                        {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                      </h2>
                    </div>
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-neutral-400 dark:text-neutral-600 shrink-0 mt-0.5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Lesson Interactive Guide */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-white/8 pb-5">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ar' ? activeLesson.levelAr : activeLesson.levelEn} · {activeLesson.durationMin}{' '}
                      {lang === 'ar' ? 'دقائق تطبيق عملي' : 'min hands-on practice'}
                    </span>
                  </p>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-white">
                    {lang === 'ar' ? activeLesson.titleAr : activeLesson.titleEn}
                  </h2>
                </div>
              </div>

              <p className="mt-5 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {lang === 'ar' ? activeLesson.descAr : activeLesson.descEn}
              </p>

              <div className="mt-7">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  {t.tutorials.stepsTitle}
                </h3>
                <ol className="mt-4 space-y-3">
                  {(lang === 'ar' ? activeLesson.stepsAr : activeLesson.stepsEn).map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3.5 rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0D1016] p-4 text-sm text-neutral-800 dark:text-neutral-200"
                    >
                      <span className="font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-xs font-bold text-amber-600 dark:text-amber-400">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 pt-6 border-t border-neutral-200 dark:border-white/8">
                <button
                  type="button"
                  onClick={() => onPracticeInStudio(activeLesson.targetTab)}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>{t.tutorials.tryInStudio}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleComplete(activeLesson.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    completed.includes(activeLesson.id)
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-neutral-300 dark:border-white/12 text-neutral-700 dark:text-neutral-300 hover:border-amber-500/50'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completed.includes(activeLesson.id) ? t.tutorials.doneLabel : t.tutorials.markDone}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
