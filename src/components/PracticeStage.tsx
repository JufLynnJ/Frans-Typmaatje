import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Keyboard,
  Laptop,
  Monitor,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getShortcutForChar } from '../data/keyboardShortcuts';
import { THEME_OPTIONS } from '../data/vocabulary';
import {
  DeviceType,
  Direction,
  EvaluationResult,
  ExerciseMode,
  KeyboardLayout,
  ThemeId,
  UserProgress,
  VocabItem,
} from '../types';
import {
  LEVEL_INFO,
  applyAdaptiveProgress,
  evaluateAnswer,
  pickNextWord,
} from '../utils/adaptive';
import { isSpeechSupported, speakText, stopSpeech } from '../utils/speech';
import { MascotMood, StarMascot } from './StarMascot';

interface PracticeStageProps {
  progress: UserProgress;
  selectedTheme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onUpdateProgress: (next: UserProgress) => void;
  onChangeDevice: (device: DeviceType, layout: KeyboardLayout) => void;
}

export const PracticeStage: React.FC<PracticeStageProps> = ({
  progress,
  selectedTheme,
  onThemeChange,
  onUpdateProgress,
  onChangeDevice,
}) => {
  const [mode, setMode] = useState<ExerciseMode>('overschrijven');
  const [direction, setDirection] = useState<Direction>('nl-fr');
  const [currentWord, setCurrentWord] = useState<VocabItem>(() =>
    pickNextWord(progress, selectedTheme, 'overschrijven')
  );
  const [inputValue, setInputValue] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [levelBanner, setLevelBanner] = useState<'up' | 'down' | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showDictationNlHint, setShowDictationNlHint] = useState(false);
  const [showAnswerHint, setShowAnswerHint] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [isTipExpanded, setIsTipExpanded] = useState(false);
  const [isFinalized, setIsFinalized] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const device: DeviceType = progress.device ?? 'chromebook';

  useEffect(() => {
    stopSpeech();
    const nextWord = pickNextWord(progress, selectedTheme, mode, currentWord.id);
    setCurrentWord(nextWord);
    setInputValue('');
    setEvaluation(null);
    setLevelBanner(null);
    setShowDictationNlHint(false);
    setShowAnswerHint(false);
    setAttemptCount(0);
    setIsTipExpanded(false);
    setIsFinalized(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTheme, mode]);

  useEffect(() => {
    if (mode === 'dictee' && isSpeechSupported()) {
      const timer = setTimeout(() => {
        speakText(
          currentWord.fr,
          'fr-FR',
          progress.dyslexiaMode ? 0.82 : 0.9,
          () => setIsSpeaking(true),
          () => setIsSpeaking(false)
        );
      }, 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [currentWord.id, mode, currentWord.fr, progress.dyslexiaMode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentWord.id, mode, direction]);

  const isFrenchInputExpected =
    mode === 'overschrijven' || mode === 'dictee' || direction === 'nl-fr';

  const relevantAccents = useMemo(() => {
    if (evaluation?.status === 'accent-issue' && evaluation.missingAccents.length > 0) {
      return evaluation.missingAccents;
    }
    return currentWord.accents;
  }, [currentWord.accents, evaluation]);

  const shortcutCards = useMemo(() => {
    return relevantAccents.map((ch) => getShortcutForChar(ch, device, progress.layout));
  }, [relevantAccents, device, progress.layout]);

  const mascotMood: MascotMood = useMemo(() => {
    if (levelBanner === 'up') return 'levelup';
    if (isSpeaking) return 'listening';
    if (evaluation?.status === 'correct') return 'happy';
    if (evaluation?.status === 'accent-issue' || evaluation?.status === 'incorrect') {
      return 'thinking';
    }
    return 'idle';
  }, [evaluation, isSpeaking, levelBanner]);

  const mascotMessage = useMemo(() => {
    if (levelBanner === 'up') {
      return `Wauw! Je stijgt naar ${LEVEL_INFO[progress.level].title}. Juf Lynn zou trots zijn!`;
    }
    if (levelBanner === 'down') {
      return 'Geen probleem! We oefenen even een stapje rustiger zodat elk woord weer klikt.';
    }
    if (evaluation?.status === 'correct') {
      if (progress.streak >= 3) {
        return `Superreeks van ${progress.streak} op een rij! Je laat je talent echt schitteren.`;
      }
      return 'Helemaal juist! Op naar de volgende uitdaging.';
    }
    if (evaluation?.status === 'accent-issue') {
      return 'Poging 2: je letters kloppen al! Bekijk nu de toetstip voor het juiste accent en probeer opnieuw.';
    }
    if (evaluation?.status === 'incorrect' && !isFinalized) {
      return 'Poging 2: probeer het nog eens opnieuw — bekijk gerust de toetstip als er een accent in zit.';
    }
    if (evaluation?.status === 'incorrect') {
      return 'Foutjes maken hoort bij leren. Kijk even naar het juiste antwoord en ga door!';
    }
    if (mode === 'overschrijven') {
      return `Poging 1: probeer het Franse woord eerst zelf met je ${
        device === 'chromebook' ? 'Chromebook' : 'laptop'
      }-toetsenbord te typen.`;
    }
    if (mode === 'dictee') {
      return 'Luister goed naar het Frans. Klik op "Traag voorlezen" als je het rustiger wil horen!';
    }
    return direction === 'nl-fr'
      ? 'Poging 1: vertaal naar het Frans en probeer de accenttoetsen eerst zelf.'
      : 'Lees of luister naar het Frans en typ de Nederlandse betekenis.';
  }, [
    device,
    direction,
    evaluation,
    isFinalized,
    levelBanner,
    mode,
    progress.level,
    progress.streak,
  ]);

  const handlePlayAudio = (
    text = currentWord.fr,
    lang: 'fr-FR' | 'nl-BE' = 'fr-FR',
    rate = 0.92
  ) => {
    speakText(
      text,
      lang,
      rate,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
    inputRef.current?.focus();
  };

  const handleCheck = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    if (isFinalized) {
      handleNextWord();
      return;
    }

    const result = evaluateAnswer(currentWord, inputValue, mode, direction);

    if (result.status === 'correct') {
      setEvaluation(result);
      setIsFinalized(true);
      const { next, levelChanged } = applyAdaptiveProgress(progress, currentWord, result);
      onUpdateProgress(next);
      setLevelBanner(levelChanged);
      return;
    }

    if (attemptCount === 0) {
      setAttemptCount(1);
      if (isFrenchInputExpected && currentWord.accents.length > 0) {
        setIsTipExpanded(true);
      }
      if (result.status === 'accent-issue') {
        setEvaluation({
          ...result,
          feedbackTitle: 'Poging 1: bijna juist! Let op het Franse accent',
          feedbackDetail:
            result.missingAccents.length > 0
              ? `Je letters kloppen, maar controleer ${result.missingAccents.join(' · ')}. De toetstip staat nu open voor je 2de poging!`
              : 'Je letters kloppen, maar controleer het accent. De toetstip staat nu open voor je 2de poging!',
        });
        const nextAccentStats = { ...progress.accentStats };
        for (const acc of result.missingAccents) {
          const cur = nextAccentStats[acc] ?? { attempts: 0, errors: 0 };
          nextAccentStats[acc] = {
            attempts: cur.attempts + 1,
            errors: cur.errors + 1,
          };
        }
        onUpdateProgress({
          ...progress,
          accentStats: nextAccentStats,
        });
      } else {
        setEvaluation({
          ...result,
          feedbackTitle: 'Poging 1: nog niet helemaal juist',
          feedbackDetail:
            isFrenchInputExpected && currentWord.accents.length > 0
              ? 'Probeer nog een 2de keer! De toetstip staat nu open om je te helpen.'
              : 'Probeer het nog een 2de keer, of klik op "Toon oplossing".',
        });
      }
      return;
    }

    if (result.status === 'accent-issue') {
      setIsTipExpanded(true);
      setEvaluation(result);
      return;
    }

    setEvaluation(result);
    setIsFinalized(true);
    const { next, levelChanged } = applyAdaptiveProgress(progress, currentWord, result);
    onUpdateProgress(next);
    setLevelBanner(levelChanged);
  };

  const handleNextWord = () => {
    stopSpeech();
    const nextWord = pickNextWord(progress, selectedTheme, mode, currentWord.id);
    setCurrentWord(nextWord);
    setInputValue('');
    setEvaluation(null);
    setLevelBanner(null);
    setShowDictationNlHint(false);
    setShowAnswerHint(false);
    setAttemptCount(0);
    setIsTipExpanded(false);
    setIsFinalized(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSkipAsIncorrect = () => {
    if (!isFinalized) {
      const forcedResult: EvaluationResult = {
        status: 'incorrect',
        expected: isFrenchInputExpected ? currentWord.fr : currentWord.nl,
        given: inputValue.trim(),
        missingAccents: currentWord.accents,
        feedbackTitle: 'Antwoord bekeken',
        feedbackDetail: `Het juiste antwoord is "${
          isFrenchInputExpected ? currentWord.fr : currentWord.nl
        }".`,
      };
      setEvaluation(forcedResult);
      setIsFinalized(true);
      const { next, levelChanged } = applyAdaptiveProgress(progress, currentWord, forcedResult);
      onUpdateProgress(next);
      setLevelBanner(levelChanged);
    }
  };

  const currentThreshold = LEVEL_INFO[progress.level].xpThreshold;
  const nextThreshold =
    progress.level < 5
      ? LEVEL_INFO[(progress.level + 1) as 1 | 2 | 3 | 4 | 5].xpThreshold
      : currentThreshold + 200;
  const levelPct = Math.min(
    100,
    Math.max(
      8,
      Math.round(((progress.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100)
    )
  );

  return (
    <section className="space-y-6" aria-label="Oefenruimte">
      {/* Workspace Toolbar */}
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Mode segmented tabs */}
          <div
            className="inline-flex items-center p-1 bg-[#F5F5F5] dark:bg-slate-800 rounded-xl"
            role="tablist"
            aria-label="Oefenvorm kiezen"
          >
            {(
              [
                { id: 'overschrijven', label: 'Overschrijven' },
                { id: 'vertalen', label: 'Vertalen' },
                { id: 'dictee', label: 'Dictee' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === tab.id
                    ? 'bg-white dark:bg-slate-900 text-[#F25A22] shadow-xs'
                    : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Direction toggle */}
          {mode !== 'overschrijven' && (
            <div
              className="inline-flex items-center p-1 bg-[#F5F5F5] dark:bg-slate-800 rounded-xl"
              role="group"
              aria-label="Taalrichting kiezen"
            >
              <button
                type="button"
                onClick={() => {
                  setDirection('nl-fr');
                  setInputValue('');
                  setEvaluation(null);
                  setAttemptCount(0);
                  setIsTipExpanded(false);
                  setIsFinalized(false);
                }}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  direction === 'nl-fr'
                    ? 'bg-white dark:bg-slate-900 text-[#292928] dark:text-white shadow-xs'
                    : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
                }`}
              >
                {mode === 'dictee' ? 'Luister & Typ Frans' : 'NL → FR'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDirection('fr-nl');
                  setInputValue('');
                  setEvaluation(null);
                  setAttemptCount(0);
                  setIsTipExpanded(false);
                  setIsFinalized(false);
                }}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  direction === 'fr-nl'
                    ? 'bg-white dark:bg-slate-900 text-[#292928] dark:text-white shadow-xs'
                    : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
                }`}
              >
                {mode === 'dictee' ? 'Luister & Vertaal NL' : 'FR → NL'}
              </button>
            </div>
          )}

          {/* Theme Filter */}
          <label className="sr-only" htmlFor="theme-select">
            Kies een thema
          </label>
          <select
            id="theme-select"
            value={selectedTheme}
            onChange={(e) => onThemeChange(e.target.value as ThemeId)}
            className="px-3.5 py-2 text-sm font-medium bg-[#F5F5F5] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[#292928] dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-[#F25A22]/25 cursor-pointer"
          >
            {THEME_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Inline Device & Keyboard Selector */}
        <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
          <span className="text-xs font-medium text-[#707070] dark:text-slate-400 mr-1">Jouw toestel:</span>
          <div className="inline-flex items-center p-1 bg-[#F5F5F5] dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeDevice('chromebook', progress.layout)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                device === 'chromebook'
                  ? 'bg-white dark:bg-slate-900 text-[#0060AA] dark:text-sky-400 shadow-xs'
                  : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Chromebook
            </button>
            <button
              type="button"
              onClick={() => onChangeDevice('laptop', progress.layout)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                device === 'laptop'
                  ? 'bg-white dark:bg-slate-900 text-[#0060AA] dark:text-sky-400 shadow-xs'
                  : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              Laptop
            </button>
          </div>

          <div className="inline-flex items-center p-1 bg-[#F5F5F5] dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeDevice(device, 'azerty')}
              className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                progress.layout === 'azerty'
                  ? 'bg-white dark:bg-slate-900 text-[#292928] dark:text-white shadow-xs'
                  : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
              }`}
            >
              AZERTY
            </button>
            <button
              type="button"
              onClick={() => onChangeDevice(device, 'qwerty')}
              className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                progress.layout === 'qwerty'
                  ? 'bg-white dark:bg-slate-900 text-[#292928] dark:text-white shadow-xs'
                  : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
              }`}
            >
              QWERTY
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (65%): Interactive Stage */}
        <div className="lg:col-span-8 bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#707070] dark:text-slate-400">
              <span className="font-semibold text-[#292928] dark:text-slate-100">{currentWord.sectionLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{LEVEL_INFO[progress.level].title}</span>
              {currentWord.accents.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0060AA] dark:text-sky-400 font-semibold">
                    Accenten: {currentWord.accents.join(' ')}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextWord}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#707070] dark:text-slate-400 hover:text-[#292928] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ander woord
            </button>
          </div>

          {/* Prompt Area */}
          {mode === 'overschrijven' && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#707070] dark:text-slate-300 mb-2">
                    Typ dit Franse woord exact over met je toetsenbord:
                  </p>
                  <div
                    className={`text-3xl sm:text-4xl font-display font-bold tracking-tight leading-snug flex flex-wrap ${
                      progress.dyslexiaMode ? 'gap-x-1.5 gap-y-1' : 'gap-x-0.5'
                    }`}
                    aria-label={currentWord.fr}
                  >
                    {currentWord.fr.split('').map((targetChar, idx) => {
                      const typedChar = inputValue[idx];
                      const isSpecial = currentWord.accents.includes(targetChar);
                      let charColor = isSpecial
                        ? 'text-[#0060AA] dark:text-sky-400'
                        : 'text-[#292928] dark:text-white';

                      if (typedChar !== undefined) {
                        if (typedChar === targetChar) {
                          charColor = 'text-emerald-600 dark:text-emerald-400';
                        } else if (
                          typedChar.toLowerCase() === targetChar.toLowerCase() &&
                          idx === 0
                        ) {
                          charColor = 'text-emerald-600 dark:text-emerald-400';
                        } else {
                          charColor = 'text-[#C60450] dark:text-rose-400 underline decoration-2 underline-offset-4';
                        }
                      }

                      return (
                        <span
                          key={idx}
                          className={`${charColor} ${
                            isSpecial && typedChar === undefined
                              ? 'bg-[#0060AA]/10 dark:bg-sky-500/20 px-1 rounded-md'
                              : ''
                          }`}
                        >
                          {targetChar === ' ' ? '\u00A0' : targetChar}
                        </span>
                      );
                    })}
                  </div>
                  <p className="text-base text-[#707070] dark:text-slate-300 mt-2">
                    Betekenis: <span className="font-semibold text-[#292928] dark:text-white">{currentWord.nl}</span>
                  </p>
                </div>

                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayAudio(
                        currentWord.fr,
                        'fr-FR',
                        progress.dyslexiaMode ? 0.8 : 0.92
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-[#0060AA] dark:text-sky-300 bg-[#0060AA]/10 dark:bg-sky-500/15 hover:bg-[#0060AA]/15 dark:hover:bg-sky-500/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Luister naar de Franse uitspraak"
                  >
                    <Volume2 className="w-4 h-4" />
                    Beluister
                  </button>
                )}
              </div>
            </div>
          )}

          {mode === 'vertalen' && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#707070] dark:text-slate-300 mb-1.5">
                    {direction === 'nl-fr'
                      ? 'Vertaal naar het Frans (let op elk accent):'
                      : 'Vertaal dit Franse woord naar het Nederlands:'}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#292928] dark:text-white tracking-tight text-balance">
                    {direction === 'nl-fr' ? currentWord.nl : currentWord.fr}
                  </h2>
                  {direction === 'nl-fr' && currentWord.accents.length > 0 && (
                    <p className="text-sm text-[#0060AA] dark:text-sky-400 font-medium mt-2">
                      Tip: in het Frans gebruik je hier {currentWord.accents.join(', ')}.
                    </p>
                  )}
                </div>

                {isSpeechSupported() && (direction === 'fr-nl' || progress.dyslexiaMode) && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayAudio(
                        direction === 'fr-nl' ? currentWord.fr : currentWord.nl,
                        direction === 'fr-nl' ? 'fr-FR' : 'nl-BE',
                        progress.dyslexiaMode ? 0.82 : 0.92
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-[#0060AA] dark:text-sky-300 bg-[#0060AA]/10 dark:bg-sky-500/15 hover:bg-[#0060AA]/15 dark:hover:bg-sky-500/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    {direction === 'fr-nl' ? 'Beluister' : 'Lees voor'}
                  </button>
                )}
              </div>

              {currentWord.exampleFr && direction === 'fr-nl' && (
                <p className="text-sm text-[#707070] dark:text-slate-300 bg-[#F5F5F5] dark:bg-slate-900/70 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                  Voorbeeldzin: <span className="font-medium text-[#292928] dark:text-white">{currentWord.exampleFr}</span>
                </p>
              )}
            </div>
          )}

          {mode === 'dictee' && (
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#707070] dark:text-slate-300">
                {direction === 'nl-fr'
                  ? 'Dictee Frans: luister goed en typ het Franse woord of de zin met alle accenten.'
                  : 'Luister-vertaal-dictee: luister naar het Frans en typ de Nederlandse betekenis.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handlePlayAudio(currentWord.fr, 'fr-FR', 0.92)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#F25A22] hover:bg-[#D94814] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  {isSpeaking ? 'Speelt af...' : 'Luister opnieuw'}
                </button>

                <button
                  type="button"
                  onClick={() => handlePlayAudio(currentWord.fr, 'fr-FR', 0.68)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#292928] dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Traag voorlezen
                </button>

                {direction === 'nl-fr' && (
                  <button
                    type="button"
                    onClick={() => setShowDictationNlHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <HelpCircle className="w-4 h-4" />
                    {showDictationNlHint ? 'Verberg betekenis' : 'Toon Nederlandse tip'}
                  </button>
                )}
              </div>

              {!isSpeechSupported() && (
                <p className="text-sm text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3">
                  Jouw browser ondersteunt geen voorleesstem. Gebruik hieronder de tip om te oefenen:
                  <span className="font-semibold ml-1">{currentWord.nl}</span>
                </p>
              )}

              {showDictationNlHint && direction === 'nl-fr' && (
                <p className="text-sm text-[#292928] dark:text-sky-200 bg-[#0060AA]/8 dark:bg-sky-500/15 border border-[#0060AA]/20 dark:border-sky-500/30 rounded-xl px-4 py-2.5">
                  Nederlandse betekenis: <span className="font-semibold">{currentWord.nl}</span>
                </p>
              )}
            </div>
          )}

          {/* Typing Input Form */}
          <form onSubmit={handleCheck} className="space-y-4">
            <div>
              <label htmlFor="practice-input" className="sr-only">
                Jouw antwoord
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={inputRef}
                  id="practice-input"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (evaluation && !isFinalized) {
                      setEvaluation(null);
                    }
                  }}
                  placeholder={
                    isFrenchInputExpected
                      ? 'Typ hier het Frans met je toetsenbord...'
                      : 'Typ hier de Nederlandse vertaling...'
                  }
                  className={`flex-1 px-4 py-3.5 text-xl sm:text-2xl font-medium bg-[#F5F5F5] dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-[#292928] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:ring-3 focus:ring-[#F25A22]/20 focus:border-[#F25A22] transition-colors ${
                    progress.dyslexiaMode ? 'tracking-wider' : ''
                  }`}
                />

                {!isFinalized ? (
                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="px-6 py-3.5 text-base font-semibold text-white bg-[#F25A22] hover:bg-[#D94814] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Controleer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextWord}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Volgende
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Collapsible Inline Keyboard Tip Strip */}
            {isFrenchInputExpected && shortcutCards.length > 0 && (
              <div className="rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#292928] dark:text-slate-200">
                    <Keyboard className="w-4 h-4 text-[#0060AA] dark:text-sky-400 shrink-0" />
                    <span>
                      {isTipExpanded
                        ? `Wat indrukken op jouw ${
                            device === 'chromebook' ? 'Chromebook' : 'Windows-laptop'
                          } (${progress.layout.toUpperCase()}):`
                        : attemptCount === 0
                        ? 'Poging 1: probeer de accenten eerst zelf te typen!'
                        : 'Toetstip beschikbaar (geminimaliseerd)'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsTipExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0060AA] dark:text-sky-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isTipExpanded ? (
                      <>
                        Minimaliseer
                        <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Tip openen
                        <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {isTipExpanded && (
                  <div className="flex flex-wrap gap-3 pt-0.5">
                    {shortcutCards.map((card) => (
                      <div
                        key={card.char}
                        className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs"
                      >
                        <span className="font-display font-bold text-sm text-[#0060AA] dark:text-sky-400">
                          {card.char}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">→</span>
                        <div className="flex flex-wrap items-center gap-1">
                          {card.steps.map((step, sIdx) => (
                            <React.Fragment key={sIdx}>
                              {sIdx > 0 && (
                                <span className="text-[#707070] dark:text-slate-400 font-medium mx-0.5">dan</span>
                              )}
                              {step.keys.map((k, kIdx) => (
                                <React.Fragment key={kIdx}>
                                  {kIdx > 0 && (
                                    <span className="text-slate-400 font-semibold">+</span>
                                  )}
                                  <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-semibold bg-[#F5F5F5] dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-[#292928] dark:text-slate-100">
                                    {k}
                                  </kbd>
                                </React.Fragment>
                              ))}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Answer Hint before finalizing */}
          {!isFinalized && (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowAnswerHint((v) => !v)}
                className="text-xs font-medium text-[#707070] dark:text-slate-400 hover:text-[#292928] dark:hover:text-white cursor-pointer"
              >
                {showAnswerHint ? 'Verberg eerste letter' : 'Geef mij een eerste-letter-tip'}
              </button>

              {showAnswerHint && (
                <span className="text-xs font-mono font-semibold text-[#0060AA] dark:text-sky-300 bg-[#0060AA]/10 dark:bg-sky-500/15 px-2.5 py-1 rounded-md">
                  Begint met: {(isFrenchInputExpected ? currentWord.fr : currentWord.nl).slice(0, 3)}…
                </span>
              )}
            </div>
          )}

          {/* Evaluation Feedback Banner */}
          {evaluation && (
            <div
              role="status"
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                evaluation.status === 'correct'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                  : !isFinalized
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-[#F2AE19] dark:border-amber-700 text-[#292928] dark:text-amber-100'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-[#C60450]/30 dark:border-rose-800 text-[#292928] dark:text-rose-100'
              }`}
            >
              <div className="flex items-start gap-3">
                {evaluation.status === 'correct' && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                )}
                {evaluation.status !== 'correct' && !isFinalized && (
                  <AlertTriangle className="w-5 h-5 text-[#F25A22] shrink-0 mt-0.5" />
                )}
                {evaluation.status === 'incorrect' && isFinalized && (
                  <XCircle className="w-5 h-5 text-[#C60450] dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="font-semibold text-sm">{evaluation.feedbackTitle}</p>
                  <p className="text-sm opacity-90">{evaluation.feedbackDetail}</p>
                  {isFinalized && currentWord.exampleFr && (
                    <p className="text-xs pt-1 opacity-85">
                      <BookOpen className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                      Zin uit de woordenlijst: <span className="font-medium">{currentWord.exampleFr}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-start">
                {isFinalized && isFrenchInputExpected && isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayAudio(
                        currentWord.fr,
                        'fr-FR',
                        progress.dyslexiaMode ? 0.8 : 0.92
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0060AA] dark:text-sky-300 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Beluister
                  </button>
                )}

                {!isFinalized && (
                  <button
                    type="button"
                    onClick={handleSkipAsIncorrect}
                    className="text-xs font-semibold text-[#C60450] dark:text-rose-300 underline hover:no-underline whitespace-nowrap cursor-pointer"
                  >
                    Toon oplossing
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Zone (35%): Star Mascot + Live Shortcut Tip */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Mascot & Adaptive Progress Card */}
          <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <StarMascot mood={mascotMood} size={74} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#F25A22]">
                  Het Franse maatje
                </p>
                <p className="text-sm font-semibold text-[#292928] dark:text-white leading-snug mt-0.5">
                  {LEVEL_INFO[progress.level].title}
                </p>
                <p className="text-xs text-[#707070] dark:text-slate-400 mt-0.5">
                  {LEVEL_INFO[progress.level].subtitle}
                </p>
              </div>
            </div>

            <div className="bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 rounded-xl p-3.5 text-sm text-[#292928] dark:text-slate-200 leading-relaxed">
              {mascotMessage}
            </div>

            {/* Adaptive XP & Streak bar */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-[#707070] dark:text-slate-400 tabular-nums">
                <span className="font-medium">
                  Groei naar {progress.level < 5 ? `niveau ${progress.level + 1}` : 'topniveau'}
                </span>
                <span className="font-mono font-semibold text-[#292928] dark:text-slate-200">
                  {progress.xp} sterpunten · Reeks {progress.streak}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F2AE19] rounded-full transition-all duration-300"
                  style={{ width: `${levelPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Device Shortcut Tip Card (Collapsible, starts minimized on 1st attempt) */}
          <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Keyboard className="w-4 h-4 text-[#0060AA] dark:text-sky-400 shrink-0" />
                <h3 className="text-sm font-bold text-[#292928] dark:text-white truncate">
                  Toetstip ({device === 'chromebook' ? 'Chromebook' : 'Laptop'} ·{' '}
                  {progress.layout.toUpperCase()})
                </h3>
              </div>

              {shortcutCards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsTipExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white bg-[#F5F5F5] dark:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  aria-expanded={isTipExpanded}
                >
                  {isTipExpanded ? (
                    <>
                      Minimaliseer
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      Toon tip
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>

            {shortcutCards.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-sm text-[#707070] dark:text-slate-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#F2AE19] shrink-0 mt-0.5" />
                <span>
                  Dit woord heeft geen Franse accenten. Focus op een vlotte en juiste spelling!
                </span>
              </div>
            ) : !isTipExpanded ? (
              <div className="p-3.5 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-xs text-[#707070] dark:text-slate-300 leading-relaxed">
                {attemptCount === 0
                  ? 'Op je eerste poging probeer je eerst zelf. Maak je een accentfoutje? Dan opent de toetstip automatisch bij je tweede poging!'
                  : 'De toetstip is geminimaliseerd. Klik op "Toon tip" om te zien welke toetsen je moet indrukken.'}
              </div>
            ) : (
              <div className="space-y-3">
                {shortcutCards.map((info) => (
                  <div
                    key={info.char}
                    className="p-3.5 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-lg bg-[#0060AA] text-white font-display font-bold text-xl flex items-center justify-center">
                        {info.char}
                      </span>
                      <span className="text-xs font-semibold text-[#292928] dark:text-white">
                        {info.name}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {info.steps.map((step, sIdx) => (
                        <div key={sIdx} className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {info.steps.length > 1 && (
                              <span className="text-xs font-mono text-[#707070] dark:text-slate-400 mr-0.5">
                                Stap {sIdx + 1}:
                              </span>
                            )}
                            {step.keys.map((k, kIdx) => (
                              <React.Fragment key={kIdx}>
                                {kIdx > 0 && (
                                  <span className="text-xs text-slate-400 font-semibold">+</span>
                                )}
                                <kbd className="px-2 py-1 text-xs font-mono font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-[0_1px_0_0_#CBD5E1] dark:shadow-[0_1px_0_0_#334155] text-[#292928] dark:text-slate-100">
                                  {k}
                                </kbd>
                              </React.Fragment>
                            ))}
                          </div>
                          {step.note && (
                            <p className="text-xs text-[#707070] dark:text-slate-300">{step.note}</p>
                          )}
                        </div>
                      ))}
                    </div>

                    {info.extraTip && (
                      <p className="text-xs text-[#0060AA] dark:text-sky-300 bg-[#0060AA]/8 dark:bg-sky-500/15 px-2.5 py-1.5 rounded-lg">
                        {info.extraTip}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
