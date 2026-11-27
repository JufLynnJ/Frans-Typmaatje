import { VOCABULARY } from '../data/vocabulary';
import {
  Direction,
  EvaluationResult,
  ExerciseMode,
  ThemeId,
  UserProgress,
  VocabItem,
} from '../types';

export const LEVEL_INFO: Record<
  1 | 2 | 3 | 4 | 5,
  { title: string; subtitle: string; xpThreshold: number }
> = {
  1: {
    title: 'Niveau 1 · Startende Ster',
    subtitle: 'Basiswoorden en eerste accenten (é, à, ç)',
    xpThreshold: 0,
  },
  2: {
    title: 'Niveau 2 · Groeiende Ster',
    subtitle: 'Woorden met è, ê en korte uitdrukkingen',
    xpThreshold: 80,
  },
  3: {
    title: 'Niveau 3 · Slimme Ster',
    subtitle: 'Uitgebreide woordenschat, trema (ë, ï) en œ',
    xpThreshold: 200,
  },
  4: {
    title: 'Niveau 4 · Sterke Ster',
    subtitle: 'Samenstellingen, tijdswoorden en korte zinnen',
    xpThreshold: 360,
  },
  5: {
    title: 'Niveau 5 · Schitterende Ster',
    subtitle: 'Volledige zinnen · Klaar voor het middelbaar!',
    xpThreshold: 560,
  },
};

export const STORAGE_KEY = 'het-franse-maatje-progress-v1';

export function createInitialProgress(): UserProgress {
  return {
    device: null,
    layout: 'azerty',
    level: 1,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    totalAccentPerfect: 0,
    showAccentHelperButtons: false,
    darkMode: false,
    dyslexiaMode: false,
    recentOutcomes: [],
    wordMastery: {},
    accentStats: {},
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeText(input: string): string {
  return input
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .toLowerCase();
}

function stripDiacritics(input: string): string {
  return input
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function evaluateAnswer(
  item: VocabItem,
  userInput: string,
  mode: ExerciseMode,
  direction: Direction
): EvaluationResult {
  const isFrenchTarget = mode === 'overschrijven' || mode === 'dictee' || direction === 'nl-fr';

  if (!isFrenchTarget) {
    // Target is Dutch translation
    const accepted = [item.nl, ...(item.acceptedNl ?? [])];
    const cleanGiven = normalizeText(userInput);
    const matched = accepted.some((candidate) => normalizeText(candidate) === cleanGiven);

    if (matched) {
      return {
        status: 'correct',
        expected: item.nl,
        given: userInput.trim(),
        missingAccents: [],
        feedbackTitle: 'Knap vertaald!',
        feedbackDetail: `"${item.fr}" betekent inderdaad "${item.nl}".`,
      };
    }

    return {
      status: 'incorrect',
      expected: item.nl,
      given: userInput.trim(),
      missingAccents: [],
      feedbackTitle: 'Nog niet helemaal juist',
      feedbackDetail: `Het juiste antwoord is "${item.nl}". Probeer het volgende woord maar!`,
    };
  }

  // Target is French (accents MUST match!)
  const acceptedFr = [item.fr, ...(item.acceptedFr ?? [])];
  const cleanGiven = normalizeText(userInput);

  // 1. Exact French match (keeping accents intact!)
  const exactMatch = acceptedFr.some((candidate) => normalizeText(candidate) === cleanGiven);
  if (exactMatch) {
    return {
      status: 'correct',
      expected: item.fr,
      given: userInput.trim(),
      missingAccents: [],
      feedbackTitle:
        item.accents.length > 0 ? 'Perfect, alle accenten juist!' : 'Helemaal juist!',
      feedbackDetail:
        item.accents.length > 0
          ? `Je schreef "${item.fr}" foutloos met het juiste accent.`
          : `Mooi geschreven: "${item.fr}".`,
    };
  }

  // 2. Check if letters match when diacritics are stripped (accent-only mistake!)
  const strippedGiven = stripDiacritics(cleanGiven);
  const matchedCandidate = acceptedFr.find(
    (candidate) => stripDiacritics(normalizeText(candidate)) === strippedGiven
  );

  if (matchedCandidate) {
    const missingAccents = Array.from(
      new Set(
        item.accents.filter((acc) => !userInput.toLowerCase().includes(acc.toLowerCase()))
      )
    );
    const accentsToReport = missingAccents.length > 0 ? missingAccents : item.accents;

    return {
      status: 'accent-issue',
      expected: item.fr,
      given: userInput.trim(),
      missingAccents: accentsToReport,
      feedbackTitle: 'Bijna juist! Let op het Franse accent',
      feedbackDetail:
        accentsToReport.length > 0
          ? `Je letters kloppen, maar je mist of verwisselde: ${accentsToReport.join(' · ')}. Bekijk de sneltoets-tip rechts en probeer nog eens!`
          : `Je letters kloppen, maar controleer de juiste accenten voor "${item.fr}".`,
    };
  }

  // 3. Spelling / translation mistake
  return {
    status: 'incorrect',
    expected: item.fr,
    given: userInput.trim(),
    missingAccents: item.accents,
    feedbackTitle: 'Oeps, kijk even goed na',
    feedbackDetail: `Het juiste Frans is "${item.fr}" (${item.nl}).`,
  };
}

export function getFilteredPool(theme: ThemeId): VocabItem[] {
  if (theme === 'alle') return VOCABULARY;
  if (theme === 'accentfocus') return VOCABULARY.filter((v) => v.accents.length > 0);
  return VOCABULARY.filter((v) => v.theme === theme);
}

export function pickNextWord(
  progress: UserProgress,
  theme: ThemeId,
  mode: ExerciseMode,
  lastWordId?: string
): VocabItem {
  let pool = getFilteredPool(theme);

  // In overschrijven mode, prioritize words with accents if available in the selected theme
  if (mode === 'overschrijven') {
    const accentedInPool = pool.filter((v) => v.accents.length > 0);
    if (accentedInPool.length > 0) {
      pool = accentedInPool;
    }
  }

  if (pool.length === 0) {
    pool = VOCABULARY;
  }

  // Filter candidates suitable for current adaptive level (up to level, or +1 stretch if ready)
  const stretchAllowed = progress.streak >= 3 ? Math.min(5, progress.level + 1) : progress.level;
  let candidates = pool.filter((item) => item.level <= stretchAllowed && item.id !== lastWordId);

  if (candidates.length === 0) {
    candidates = pool.filter((item) => item.id !== lastWordId);
  }
  if (candidates.length === 0) {
    candidates = pool;
  }

  // Weighted selection: boost unseen words, words with prior accent errors, and current-level words
  const weighted = candidates.map((item) => {
    const mastery = progress.wordMastery[item.id];
    let weight = 1;

    if (!mastery) {
      weight += 4;
    } else {
      if (mastery.accentErrors > 0) weight += 3;
      if (mastery.streak === 0) weight += 2;
      if (mastery.streak >= 3) weight = Math.max(0.4, weight - 0.6);
    }

    if (item.level === progress.level) weight += 2.5;
    if (item.level === progress.level - 1) weight += 1;

    return { item, weight };
  });

  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let r = Math.random() * totalWeight;
  for (const entry of weighted) {
    r -= entry.weight;
    if (r <= 0) return entry.item;
  }
  return weighted[0].item;
}

export function applyAdaptiveProgress(
  prev: UserProgress,
  item: VocabItem,
  result: EvaluationResult
): { next: UserProgress; levelChanged: 'up' | 'down' | null } {
  const isSuccess = result.status === 'correct';
  const prevMastery = prev.wordMastery[item.id] ?? {
    seen: 0,
    correct: 0,
    accentErrors: 0,
    streak: 0,
    lastPracticedAt: 0,
  };

  const nextMastery = {
    seen: prevMastery.seen + 1,
    correct: prevMastery.correct + (isSuccess ? 1 : 0),
    accentErrors: prevMastery.accentErrors + (result.status === 'accent-issue' ? 1 : 0),
    streak: isSuccess ? prevMastery.streak + 1 : 0,
    lastPracticedAt: Date.now(),
  };

  const nextStreak = isSuccess ? prev.streak + 1 : 0;
  const nextRecent = [...prev.recentOutcomes, isSuccess].slice(-10);

  // Update per-accent stats
  const nextAccentStats = { ...prev.accentStats };
  for (const acc of item.accents) {
    const cur = nextAccentStats[acc] ?? { attempts: 0, errors: 0 };
    nextAccentStats[acc] = {
      attempts: cur.attempts + 1,
      errors: cur.errors + (result.missingAccents.includes(acc) || result.status === 'incorrect' ? 1 : 0),
    };
  }

  const gainedXp = isSuccess ? 15 + Math.min(10, nextStreak * 2) : result.status === 'accent-issue' ? 4 : 2;
  const nextXp = prev.xp + gainedXp;

  // Adaptive level adjustment
  let nextLevel = prev.level;
  let levelChanged: 'up' | 'down' | null = null;

  const recentCount = nextRecent.length;
  const recentSuccesses = nextRecent.filter(Boolean).length;
  const recentAccuracy = recentCount > 0 ? recentSuccesses / recentCount : 1;

  if (nextLevel < 5 && nextStreak >= 4 && recentAccuracy >= 0.75) {
    nextLevel = (nextLevel + 1) as 1 | 2 | 3 | 4 | 5;
    levelChanged = 'up';
  } else if (
    nextLevel > 1 &&
    recentCount >= 5 &&
    recentAccuracy <= 0.4 &&
    !isSuccess
  ) {
    nextLevel = (nextLevel - 1) as 1 | 2 | 3 | 4 | 5;
    levelChanged = 'down';
  }

  return {
    levelChanged,
    next: {
      ...prev,
      level: nextLevel,
      xp: nextXp,
      streak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      totalAnswered: prev.totalAnswered + 1,
      totalCorrect: prev.totalCorrect + (isSuccess ? 1 : 0),
      totalAccentPerfect:
        prev.totalAccentPerfect + (isSuccess && item.accents.length > 0 ? 1 : 0),
      recentOutcomes: levelChanged ? [] : nextRecent,
      wordMastery: {
        ...prev.wordMastery,
        [item.id]: nextMastery,
      },
      accentStats: nextAccentStats,
    },
  };
}
