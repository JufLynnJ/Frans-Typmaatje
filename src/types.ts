export type DeviceType = 'chromebook' | 'laptop';
export type KeyboardLayout = 'azerty' | 'qwerty';

export type ExerciseMode = 'overschrijven' | 'vertalen' | 'dictee';
export type Direction = 'nl-fr' | 'fr-nl';
export type AppTab = 'oefenen' | 'accentgids' | 'woordenlijst' | 'voortgang';

export type ThemeId =
  | 'alle'
  | 'accentfocus'
  | 'bestaan-ruimte'
  | 'tijd-kalender'
  | 'hoeveelheid-kwaliteit'
  | 'persoon-familie'
  | 'huis-natuur'
  | 'vrijetijd-verplaatsing'
  | 'relaties-interactie'
  | 'lichaam-onderwijs'
  | 'winkelen-kleding'
  | 'eten-drinken'
  | 'diensten-taal-weer';

export type AccentGroup =
  | 'alle'
  | 'aigu'       // é
  | 'grave'      // è, à, ù
  | 'circonflexe'// ê, â, î, ô, û
  | 'trema'      // ë, ï
  | 'cedille'    // ç
  | 'ligatuur';  // œ

export interface VocabItem {
  id: string;
  fr: string;
  nl: string;
  acceptedFr?: string[];
  acceptedNl?: string[];
  exampleFr?: string;
  theme: Exclude<ThemeId, 'alle' | 'accentfocus'>;
  sectionLabel: string; // e.g. "1.3.1 Tijdsindeling"
  level: 1 | 2 | 3 | 4 | 5;
  accents: string[]; // e.g. ['é', 'ç']
}

export interface WordMastery {
  seen: number;
  correct: number;
  accentErrors: number;
  streak: number;
  lastPracticedAt: number;
}

export interface UserProgress {
  device: DeviceType | null;
  layout: KeyboardLayout;
  level: 1 | 2 | 3 | 4 | 5;
  xp: number;
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  totalAccentPerfect: number;
  showAccentHelperButtons: boolean;
  darkMode: boolean;
  dyslexiaMode: boolean;
  recentOutcomes: boolean[]; // rolling window of last 12 answers
  wordMastery: Record<string, WordMastery>;
  accentStats: Record<string, { attempts: number; errors: number }>;
}

export interface KeyStep {
  keys: string[];
  note?: string;
}

export interface AccentShortcutInfo {
  char: string;
  name: string;
  category: Exclude<AccentGroup, 'alle'>;
  exampleWord: string;
  exampleMeaning: string;
  steps: KeyStep[];
  extraTip?: string;
}

export type EvaluationStatus = 'correct' | 'accent-issue' | 'incorrect';

export interface EvaluationResult {
  status: EvaluationStatus;
  expected: string;
  given: string;
  missingAccents: string[];
  feedbackTitle: string;
  feedbackDetail: string;
}
