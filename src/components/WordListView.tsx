import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, Search, Volume2 } from 'lucide-react';
import { THEME_OPTIONS, VOCABULARY } from '../data/vocabulary';
import { ThemeId, UserProgress } from '../types';
import { isSpeechSupported, speakText } from '../utils/speech';

interface WordListViewProps {
  progress: UserProgress;
  onPracticeTheme: (theme: ThemeId) => void;
}

export const WordListView: React.FC<WordListViewProps> = ({
  progress,
  onPracticeTheme,
}) => {
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState<ThemeId>('alle');
  const [onlyAccents, setOnlyAccents] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOCABULARY.filter((item) => {
      if (theme === 'accentfocus' && item.accents.length === 0) return false;
      if (theme !== 'alle' && theme !== 'accentfocus' && item.theme !== theme) return false;
      if (onlyAccents && item.accents.length === 0) return false;
      if (!q) return true;
      return (
        item.fr.toLowerCase().includes(q) ||
        item.nl.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q) ||
        (item.exampleFr?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [onlyAccents, search, theme]);

  return (
    <section className="space-y-6" aria-label="Officiële woordenlijst eind 6de">
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-[#292928] dark:text-white">
            Woordenlijst Frans · Minimumdoelen eind 6de
          </h2>
          <p className="text-sm text-[#707070] dark:text-slate-300">
            Alle kernwoorden, structuren en voorbeeldzinnen uit het officiële Drempelniveau voor de overstap naar het middelbaar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onPracticeTheme(theme)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#F25A22] hover:bg-[#D94814] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Play className="w-4 h-4" />
          Oefen dit thema
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Zoek een Frans of Nederlands woord..."
            aria-label="Zoek in woordenlijst"
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5F5F5] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#292928] dark:text-white placeholder:text-slate-400 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[#F25A22] focus:ring-2 focus:ring-[#F25A22]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemeId)}
            aria-label="Filter op thema"
            className="px-3.5 py-2 text-sm font-medium bg-[#F5F5F5] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[#292928] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#F25A22]/20 cursor-pointer"
          >
            {THEME_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#292928] dark:text-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAccents}
              onChange={(e) => setOnlyAccents(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#F25A22]"
            />
            Enkel met accenten
          </label>

          <span className="text-xs text-[#707070] dark:text-slate-400 tabular-nums">
            {filtered.length} woorden
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#707070] dark:text-slate-400">
            Geen woorden gevonden voor &ldquo;{search}&rdquo;. Wis je zoekterm om alle woorden terug te zien.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F5F5F5] dark:bg-slate-900/70 text-xs font-semibold text-[#707070] dark:text-slate-300">
                  <th className="py-3 px-4">Frans</th>
                  <th className="py-3 px-4">Nederlands</th>
                  <th className="py-3 px-4 hidden md:table-cell">Voorbeeldzin</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Onderdeel</th>
                  <th className="py-3 px-4 text-right">Voortgang &amp; Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((item) => {
                  const mastery = progress.wordMastery[item.id];
                  const isMastered = (mastery?.streak ?? 0) >= 2;

                  return (
                    <tr key={item.id} className="hover:bg-[#F5F5F5]/60 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#292928] dark:text-white">
                        <div>{item.fr}</div>
                        {item.accents.length > 0 && (
                          <div className="text-xs font-normal text-[#0060AA] dark:text-sky-400 mt-0.5">
                            Accenten: {item.accents.join(' ')}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#292928] dark:text-slate-200">{item.nl}</td>
                      <td className="py-3.5 px-4 text-[#707070] dark:text-slate-300 hidden md:table-cell">
                        {item.exampleFr ?? <span className="text-slate-300 dark:text-slate-600">—</span>}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#707070] dark:text-slate-400 hidden sm:table-cell">
                        <span>{item.sectionLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">Niv. {item.level}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-3">
                          {isMastered ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Gekend
                            </span>
                          ) : mastery && mastery.seen > 0 ? (
                            <span className="text-xs text-[#707070] dark:text-slate-400 tabular-nums">
                              {mastery.correct}/{mastery.seen}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">Nieuw</span>
                          )}

                          {isSpeechSupported() && (
                            <button
                              type="button"
                              onClick={() => speakText(item.fr, 'fr-FR', 0.92)}
                              className="p-2 rounded-lg text-[#707070] dark:text-slate-300 hover:text-[#0060AA] dark:hover:text-sky-400 hover:bg-[#0060AA]/10 dark:hover:bg-sky-500/15 transition-colors cursor-pointer"
                              aria-label={`Beluister ${item.fr}`}
                              title="Beluister uitspraak"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
