import { AccentGroup, AccentShortcutInfo, DeviceType, KeyboardLayout } from '../types';

export const FRENCH_SPECIAL_CHARS = [
  'é',
  'è',
  'ê',
  'ë',
  'à',
  'â',
  'ç',
  'î',
  'ï',
  'ô',
  'û',
  'ù',
  'œ',
  'É',
  'À',
  'Ç',
] as const;

interface AccentMeta {
  name: string;
  category: Exclude<AccentGroup, 'alle'>;
  exampleWord: string;
  exampleMeaning: string;
}

const ACCENT_META: Record<string, AccentMeta> = {
  é: {
    name: 'accent aigu (é)',
    category: 'aigu',
    exampleWord: 'une école',
    exampleMeaning: 'een school',
  },
  è: {
    name: 'accent grave (è)',
    category: 'grave',
    exampleWord: 'un frère',
    exampleMeaning: 'een broer',
  },
  ê: {
    name: 'accent circonflexe (ê)',
    category: 'circonflexe',
    exampleWord: 'une fenêtre',
    exampleMeaning: 'een raam',
  },
  ë: {
    name: 'trema (ë)',
    category: 'trema',
    exampleWord: 'Joyeux Noël!',
    exampleMeaning: 'Vrolijk kerstfeest!',
  },
  à: {
    name: 'accent grave (à)',
    category: 'grave',
    exampleWord: 'à droite',
    exampleMeaning: 'rechtsaf',
  },
  â: {
    name: 'accent circonflexe (â)',
    category: 'circonflexe',
    exampleWord: 'un âge',
    exampleMeaning: 'een leeftijd',
  },
  ç: {
    name: 'cédille (ç)',
    category: 'cedille',
    exampleWord: 'le français',
    exampleMeaning: 'het Frans',
  },
  î: {
    name: 'accent circonflexe (î)',
    category: 'circonflexe',
    exampleWord: 'connaître',
    exampleMeaning: 'kennen (1990: connaitre)',
  },
  ï: {
    name: 'trema (ï)',
    category: 'trema',
    exampleWord: 'Aïsha / Laïla',
    exampleMeaning: 'voornaam in voorbeeldzinnen',
  },
  ô: {
    name: 'accent circonflexe (ô)',
    category: 'circonflexe',
    exampleWord: 'un hôpital',
    exampleMeaning: 'een ziekenhuis',
  },
  û: {
    name: 'accent circonflexe (û)',
    category: 'circonflexe',
    exampleWord: 'août',
    exampleMeaning: 'augustus (1990: aout)',
  },
  ù: {
    name: 'accent grave (ù)',
    category: 'grave',
    exampleWord: 'où?',
    exampleMeaning: 'waar?',
  },
  œ: {
    name: 'ligatuur (œ)',
    category: 'ligatuur',
    exampleWord: 'une sœur / un œuf',
    exampleMeaning: 'een zus / een ei',
  },
  É: {
    name: 'hoofdletter É',
    category: 'aigu',
    exampleWord: "rue de l'École",
    exampleMeaning: 'Schoolstraat',
  },
  À: {
    name: 'hoofdletter À',
    category: 'grave',
    exampleWord: 'À table!',
    exampleMeaning: 'Aan tafel!',
  },
  Ç: {
    name: 'hoofdletter Ç',
    category: 'cedille',
    exampleWord: 'Ça va bien?',
    exampleMeaning: 'Gaat het goed?',
  },
};

export function getShortcutForChar(
  char: string,
  device: DeviceType,
  layout: KeyboardLayout
): AccentShortcutInfo {
  const meta = ACCENT_META[char] ?? {
    name: `speciaal teken (${char})`,
    category: 'aigu' as const,
    exampleWord: char,
    exampleMeaning: '',
  };

  if (layout === 'azerty') {
    switch (char) {
      case 'é':
        return {
          char,
          ...meta,
          steps: [{ keys: ['2'], note: 'Druk op cijfer 2 bovenaan (zonder Shift)' }],
          extraTip:
            device === 'chromebook'
              ? 'Op Chromebook: druk gewoon kort op 2 (boven A/Z).'
              : 'Op Windows-laptop: druk gewoon op 2 (boven A/Z, niet op het cijferblok rechts).',
        };
      case 'è':
        return {
          char,
          ...meta,
          steps: [{ keys: ['7'], note: 'Druk op cijfer 7 bovenaan (zonder Shift)' }],
        };
      case 'ç':
        return {
          char,
          ...meta,
          steps: [{ keys: ['9'], note: 'Druk op cijfer 9 bovenaan (zonder Shift)' }],
        };
      case 'à':
        return {
          char,
          ...meta,
          steps: [{ keys: ['0'], note: 'Druk op cijfer 0 bovenaan (zonder Shift)' }],
        };
      case 'ù':
        return {
          char,
          ...meta,
          steps: [{ keys: ['ù / %'], note: 'Druk op de ù-toets rechts naast de letter M' }],
        };
      case 'ê':
      case 'â':
      case 'î':
      case 'ô':
      case 'û': {
        const base = { ê: 'e', â: 'a', î: 'i', ô: 'o', û: 'u' }[char] ?? 'e';
        return {
          char,
          ...meta,
          steps: [
            { keys: ['^'], note: 'Druk 1× op ^ (rechts naast P) en laat los' },
            { keys: [base], note: `Typ daarna de letter ${base}` },
          ],
          extraTip:
            device === 'chromebook'
              ? 'Op Chromebook zie je na ^ soms een klein onderstreept dakje; zodra je de klinker typt wordt het één letter.'
              : 'Op een laptop zie je na ^ nog niets verschijnen — dat is normaal! Zodra je de klinker typt verschijnt het dakje.',
        };
      }
      case 'ë':
      case 'ï': {
        const base = char === 'ë' ? 'e' : 'i';
        return {
          char,
          ...meta,
          steps: [
            { keys: ['Shift', '¨'], note: 'Houd Shift in, druk op ¨ (rechts naast P) en laat beide los' },
            { keys: [base], note: `Typ daarna de letter ${base}` },
          ],
          extraTip: 'De twee puntjes verschijnen pas zodra je de klinker typt.',
        };
      }
      case 'œ':
        return device === 'chromebook'
          ? {
              char,
              ...meta,
              steps: [
                { keys: ['Ctrl', 'Shift', 'U'], note: 'Druk deze 3 toetsen samen in (je ziet een onderstreepte u)' },
                { keys: ['0153', 'Enter'], note: 'Typ 0153 en druk op Enter' },
              ],
              extraTip: 'Speciaal voor Chromebook: via Ctrl + Shift + U kan je elk Frans teken maken.',
            }
          : {
              char,
              ...meta,
              steps: [
                { keys: ['Windows', '.'], note: 'Druk Windows-toets + punt (.) en kies œ bij symbolen' },
                { keys: ['Alt', '0156'], note: 'Of houd Alt in + 0156 op het numeriek klavier rechts' },
              ],
              extraTip: 'Op een Windows-laptop zonder apart cijferblok is Windows + . (punt) het makkelijkst!',
            };
      case 'É':
      case 'À':
      case 'Ç': {
        const keyMap: Record<string, string> = { É: '2', À: '0', Ç: '9' };
        const altMap: Record<string, string> = { É: '0201', À: '0192', Ç: '0199' };
        const uniMap: Record<string, string> = { É: '00C9', À: '00C0', Ç: '00C7' };
        return device === 'chromebook'
          ? {
              char,
              ...meta,
              steps: [
                { keys: ['Alt', 'Zoeken'], note: `Zet Caps Lock aan op je Chromebook, druk op ${keyMap[char]}, en zet Caps Lock weer uit` },
                { keys: ['Ctrl', 'Shift', 'U'], note: `Of typ ${uniMap[char]} + Enter` },
              ],
              extraTip: 'Op een Chromebook heeft de Caps Lock geen eigen lampje — vergeet dus niet opnieuw Alt + Zoeken te drukken!',
            }
          : {
              char,
              ...meta,
              steps: [
                { keys: ['Caps Lock', keyMap[char]], note: `Zet Caps Lock aan, druk op toets ${keyMap[char]}, en zet Caps Lock weer uit` },
              ],
              extraTip: `Of op een laptop met cijferblok: houd Alt in en typ ${altMap[char]}.`,
            };
      }
      default:
        return {
          char,
          ...meta,
          steps: [{ keys: [char], note: 'Typ het teken rechtstreeks' }],
        };
    }
  }

  // QWERTY Internationaal — duidelijke splitsing tussen Chromebook en Windows Laptop
  switch (char) {
    case 'é':
      return {
        char,
        ...meta,
        steps: [
          { keys: ["'"], note: "Druk 1× op apostrof (') naast Enter en laat los" },
          { keys: ['e'], note: 'Typ daarna de letter e' },
        ],
        extraTip:
          device === 'chromebook'
            ? 'Chromebook: staat je toetsenbord op US? Wissel naar INTL met Zoek + Spatie (of Ctrl + Spatie).'
            : 'Laptop: zorg dat Windows op "VS (Internationaal)" staat (wissel met Windows + Spatie).',
      };
    case 'è':
    case 'à':
    case 'ù': {
      const base = { è: 'e', à: 'a', ù: 'u' }[char] ?? 'e';
      return {
        char,
        ...meta,
        steps: [
          { keys: ['`'], note: 'Druk 1× op ` (toets links naast 1) en laat los' },
          { keys: [base], note: `Typ daarna de letter ${base}` },
        ],
      };
    }
    case 'ç':
      return {
        char,
        ...meta,
        steps: [
          { keys: ["'"], note: "Druk 1× op apostrof (') en laat los" },
          { keys: ['c'], note: 'Typ daarna de letter c (of gebruik AltGr + ,)' },
        ],
      };
    case 'ê':
    case 'â':
    case 'î':
    case 'ô':
    case 'û': {
      const base = { ê: 'e', â: 'a', î: 'i', ô: 'o', û: 'u' }[char] ?? 'e';
      return {
        char,
        ...meta,
        steps: [
          { keys: ['Shift', '6'], note: 'Druk Shift + 6 voor ^ en laat los' },
          { keys: [base], note: `Typ daarna de letter ${base}` },
        ],
      };
    }
    case 'ë':
    case 'ï': {
      const base = char === 'ë' ? 'e' : 'i';
      return {
        char,
        ...meta,
        steps: [
          { keys: ['Shift', "'"], note: 'Druk Shift + apostrof voor " en laat los' },
          { keys: [base], note: `Typ daarna de letter ${base}` },
        ],
      };
    }
    case 'œ':
      return device === 'chromebook'
        ? {
            char,
            ...meta,
            steps: [
              { keys: ['Ctrl', 'Shift', 'U'], note: 'Druk samen in' },
              { keys: ['0153', 'Enter'], note: 'Typ 0153 en druk op Enter' },
            ],
          }
        : {
            char,
            ...meta,
            steps: [
              { keys: ['Windows', '.'], note: 'Druk Windows-toets + punt (.) en kies œ' },
              { keys: ['Alt', '0156'], note: 'Of houd Alt in + 0156 op het numeriek klavier' },
            ],
          };
    case 'É':
    case 'À':
    case 'Ç': {
      const deadKey = char === 'À' ? '`' : "'";
      const base = { É: 'E', À: 'A', Ç: 'C' }[char] ?? 'E';
      return {
        char,
        ...meta,
        steps: [
          { keys: [deadKey], note: `Druk eerst op ${deadKey} en laat los` },
          { keys: ['Shift', base.toLowerCase()], note: `Typ daarna de hoofdletter ${base}` },
        ],
      };
    }
    default:
      return {
        char,
        ...meta,
        steps: [{ keys: [char], note: 'Typ het teken rechtstreeks' }],
      };
  }
}

export function extractFrenchAccents(text: string): string[] {
  const seen = new Set<string>();
  for (const ch of text) {
    if ((FRENCH_SPECIAL_CHARS as readonly string[]).includes(ch)) {
      seen.add(ch);
    }
  }
  return Array.from(seen);
}

export const ALL_GUIDE_ACCENTS = [
  'é',
  'è',
  'ê',
  'ë',
  'à',
  'â',
  'ç',
  'î',
  'ï',
  'ô',
  'û',
  'ù',
  'œ',
  'É',
  'À',
  'Ç',
];
