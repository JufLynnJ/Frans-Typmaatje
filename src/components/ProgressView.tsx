import React, { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, TrendingUp } from 'lucide-react';
import { ALL_GUIDE_ACCENTS } from '../data/keyboardShortcuts';
import { THEME_OPTIONS, VOCABULARY } from '../data/vocabulary';
import { ThemeId, UserProgress } from '../types';
import { LEVEL_INFO } from '../utils/adaptive';
import { StarMascot } from './StarMascot';

interface ProgressViewProps {
  progress: UserProgress;
  onSetLevel: (level: 1 | 2 | 3 | 4 | 5) => void;
  onResetProgress: () => void;
  onPracticeTheme: (theme: ThemeId) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onSetLevel,
  onResetProgress,
  onPracticeTheme,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const masteredWordsCount = VOCABULARY.filter(
    (v) => (progress.wordMastery[v.id]?.streak ?? 0) >= 2
  ).length;

  const readinessPct = Math.round((masteredWordsCount / VOCABULARY.length) * 100);

  const practicedAccents = ALL_GUIDE_ACCENTS.map((ch) => {
    const stat = progress.accentStats[ch];
    if (!stat || stat.attempts === 0) return null;
    const okPct = Math.max(
      0,
      Math.round(((stat.attempts - stat.errors) / stat.attempts) * 100)
    );
    return { char: ch, attempts: stat.attempts, errors: stat.errors, okPct };
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <section className="space-y-6" aria-label="Mijn sterren en voortgang">
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <StarMascot mood={progress.level >= 4 ? 'levelup' : 'happy'} size={84} />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#F25A22]">
              Elk talent laten schitteren — door juf Lynn
            </p>
            <h2 className="text-2xl font-display font-bold text-[#292928] dark:text-white">
              {LEVEL_INFO[progress.level].title}
            </h2>
            <p className="text-sm text-[#707070] dark:text-slate-300">
              {LEVEL_INFO[progress.level].subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 tabular-nums">
          <div>
            <p className="text-xs text-[#707070] dark:text-slate-400">Sterpunten</p>
            <p className="text-2xl font-display font-bold text-[#292928] dark:text-white">{progress.xp}</p>
          </div>
          <div>
            <p className="text-xs text-[#707070] dark:text-slate-400">Nauwkeurigheid</p>
            <p className="text-2xl font-display font-bold text-[#292928] dark:text-white">{accuracy}%</p>
          </div>
          <div>
            <p className="text-xs text-[#707070] dark:text-slate-400">Beste reeks</p>
            <p className="text-2xl font-display font-bold text-[#292928] dark:text-white">{progress.bestStreak}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#F25A22]" />
            <h3 className="text-lg font-display font-bold text-[#292928] dark:text-white">
              Adaptief groeiniveau
            </h3>
          </div>
          <p className="text-sm text-[#707070] dark:text-slate-300">
            Het Franse maatje past je niveau automatisch aan op basis van je reeks en accenten. Wil je zelf een ander niveau kiezen? Dat kan hieronder:
          </p>

          <div className="space-y-2">
            {([1, 2, 3, 4, 5] as const).map((lvl) => {
              const active = progress.level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onSetLevel(lvl)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F25A22]/10 dark:bg-[#F25A22]/15 border-[#F25A22] text-[#292928] dark:text-white'
                      : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-[#292928] dark:text-slate-200 hover:bg-[#F5F5F5] dark:hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">{LEVEL_INFO[lvl].title}</p>
                    <p className="text-xs text-[#707070] dark:text-slate-400">{LEVEL_INFO[lvl].subtitle}</p>
                  </div>
                  {active && <CheckCircle2 className="w-4 h-4 text-[#F25A22] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#F2AE19]" />
                <h3 className="text-lg font-display font-bold text-[#292928] dark:text-white">
                  Klaar voor het middelbaar
                </h3>
              </div>
              <span className="text-sm font-mono font-semibold text-[#292928] dark:text-slate-200 tabular-nums">
                {masteredWordsCount} / {VOCABULARY.length} ({readinessPct}%)
              </span>
            </div>

            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F2AE19] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(3, readinessPct)}%` }}
              />
            </div>

            <p className="text-xs text-[#707070] dark:text-slate-300">
              Een woord is &ldquo;gekend&rdquo; zodra je het twee keer na elkaar foutloos met de juiste accenten typt.
            </p>
          </div>

          <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-[#292928] dark:text-white">
              Jouw accenten-overzicht
            </h3>

            {practicedAccents.length === 0 ? (
              <p className="text-sm text-[#707070] dark:text-slate-300">
                Zodra je enkele woorden met accenten geoefend hebt, zie je hier precies welke accenten al vlot lukken en welke nog extra aandacht verdienen.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {practicedAccents.map((stat) => (
                  <div
                    key={stat.char}
                    className="p-3 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#0060AA] text-white font-display font-bold text-lg flex items-center justify-center">
                      {stat.char}
                    </span>
                    <div className="text-right tabular-nums">
                      <p
                        className={`text-sm font-bold ${
                          stat.okPct >= 80
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : stat.okPct >= 50
                            ? 'text-[#F25A22] dark:text-orange-400'
                            : 'text-[#C60450] dark:text-rose-400'
                        }`}
                      >
                        {stat.okPct}%
                      </p>
                      <p className="text-[11px] text-[#707070] dark:text-slate-400">{stat.attempts}× geoefend</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-display font-bold text-[#292928] dark:text-white">
            Voortgang per thema
          </h3>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#707070] dark:text-slate-400 hover:text-[#C60450] dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Voortgang wissen
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#C60450] dark:text-rose-400 font-medium">Zeker wissen?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold bg-[#C60450] text-white rounded-lg hover:opacity-90 cursor-pointer"
              >
                Ja, wis alles
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 text-xs font-semibold bg-[#F5F5F5] dark:bg-slate-800 text-[#292928] dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Annuleren
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEME_OPTIONS.filter((t) => t.id !== 'alle' && t.id !== 'accentfocus').map(
            (themeOpt) => {
              const items = VOCABULARY.filter((v) => v.theme === themeOpt.id);
              const done = items.filter(
                (v) => (progress.wordMastery[v.id]?.streak ?? 0) >= 2
              ).length;
              const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

              return (
                <button
                  key={themeOpt.id}
                  type="button"
                  onClick={() => onPracticeTheme(themeOpt.id)}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#F25A22] hover:bg-[#F5F5F5]/80 dark:hover:bg-slate-800/60 text-left transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#292928] dark:text-white truncate">
                      {themeOpt.label}
                    </span>
                    <span className="text-xs font-mono text-[#707070] dark:text-slate-400 tabular-nums shrink-0">
                      {done}/{items.length}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0060AA] dark:bg-sky-400 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            }
          )}
        </div>
      </div>
    </section>
  );
};
