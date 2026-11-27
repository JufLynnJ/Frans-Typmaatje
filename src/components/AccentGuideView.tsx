import React, { useState } from 'react';
import { CheckCircle2, Keyboard, Laptop, Monitor } from 'lucide-react';
import {
  ALL_GUIDE_ACCENTS,
  getShortcutForChar,
} from '../data/keyboardShortcuts';
import { AccentGroup, DeviceType, KeyboardLayout } from '../types';

interface AccentGuideViewProps {
  device: DeviceType;
  layout: KeyboardLayout;
  onChangeDevice: (device: DeviceType, layout: KeyboardLayout) => void;
}

const ACCENT_FILTERS: { id: AccentGroup; label: string }[] = [
  { id: 'alle', label: 'Alle tekens' },
  { id: 'aigu', label: 'Accent aigu (é)' },
  { id: 'grave', label: 'Accent grave (è, à, ù)' },
  { id: 'circonflexe', label: 'Dakje (ê, â, î, ô, û)' },
  { id: 'trema', label: 'Trema (ë, ï)' },
  { id: 'cedille', label: 'Cédille (ç)' },
  { id: 'ligatuur', label: 'Speciaal (œ)' },
];

export const AccentGuideView: React.FC<AccentGuideViewProps> = ({
  device,
  layout,
  onChangeDevice,
}) => {
  const [group, setGroup] = useState<AccentGroup>('alle');
  const [testInputs, setTestInputs] = useState<Record<string, string>>({});

  const cards = ALL_GUIDE_ACCENTS.map((ch) => getShortcutForChar(ch, device, layout)).filter(
    (item) => group === 'alle' || item.category === group
  );

  return (
    <section className="space-y-6" aria-label="Accentgids en sneltoetsen">
      <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-[#292928] dark:text-white">
            Franse accenten typen op jouw {device === 'chromebook' ? 'Chromebook' : 'laptop'}
          </h2>
          <p className="text-sm text-[#707070] dark:text-slate-300">
            Bekijk precies welke toetsen je moet indrukken en test elk teken meteen in het vakje eronder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-[#F5F5F5] dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeDevice('chromebook', layout)}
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
              onClick={() => onChangeDevice('laptop', layout)}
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
                layout === 'azerty'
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
                layout === 'qwerty'
                  ? 'bg-white dark:bg-slate-900 text-[#292928] dark:text-white shadow-xs'
                  : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
              }`}
            >
              QWERTY
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {ACCENT_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setGroup(f.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              group === f.id
                ? 'bg-[#F25A22] text-white'
                : 'text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((item) => {
          const val = testInputs[item.char] ?? '';
          const isMatched = val.includes(item.char);

          return (
            <div
              key={item.char}
              className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-xl bg-[#0060AA] text-white font-display font-bold text-2xl flex items-center justify-center shrink-0">
                    {item.char}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#292928] dark:text-white">{item.name}</h3>
                    <p className="text-xs text-[#707070] dark:text-slate-300 mt-0.5">
                      Bv. <span className="font-semibold text-[#292928] dark:text-slate-100">{item.exampleWord}</span> ({item.exampleMeaning})
                    </p>
                  </div>
                </div>

                <div className="bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
                  {item.steps.map((step, sIdx) => (
                    <div key={sIdx} className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.steps.length > 1 && (
                          <span className="text-xs font-mono text-[#707070] dark:text-slate-400">
                            {sIdx + 1}.
                          </span>
                        )}
                        {step.keys.map((k, kIdx) => (
                          <React.Fragment key={kIdx}>
                            {kIdx > 0 && (
                              <span className="text-xs text-slate-400 font-semibold">+</span>
                            )}
                            <kbd className="px-2 py-0.5 text-xs font-mono font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-[0_1px_0_0_#CBD5E1] dark:shadow-[0_1px_0_0_#334155] text-[#292928] dark:text-slate-100">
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
                  {item.extraTip && (
                    <p className="text-xs text-[#0060AA] dark:text-sky-300 bg-[#0060AA]/8 dark:bg-sky-500/15 px-2.5 py-1.5 rounded-lg">
                      {item.extraTip}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-1">
                <div className="relative">
                  <Keyboard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setTestInputs((prev) => ({ ...prev, [item.char]: e.target.value }))
                    }
                    placeholder={`Oefen ${item.char} hier...`}
                    aria-label={`Oefenvak voor ${item.char}`}
                    className={`w-full pl-9 pr-9 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition-colors ${
                      isMatched
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 focus:ring-emerald-500/20'
                        : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-[#292928] dark:text-white focus:border-[#F25A22] focus:ring-[#F25A22]/20'
                    }`}
                  />
                  {isMatched && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
