import React, { useState } from 'react';
import { Laptop, Monitor, Check, X } from 'lucide-react';
import { DeviceType, KeyboardLayout } from '../types';
import { StarMascot } from './StarMascot';

interface DeviceSelectorModalProps {
  isOpen: boolean;
  isFirstTime: boolean;
  currentDevice: DeviceType | null;
  currentLayout: KeyboardLayout;
  onSelect: (device: DeviceType, layout: KeyboardLayout) => void;
  onClose: () => void;
}

export const DeviceSelectorModal: React.FC<DeviceSelectorModalProps> = ({
  isOpen,
  isFirstTime,
  currentDevice,
  currentLayout,
  onSelect,
  onClose,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>(
    currentDevice ?? 'chromebook'
  );
  const [selectedLayout, setSelectedLayout] = useState<KeyboardLayout>(currentLayout);
  const [testValue, setTestValue] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onSelect(selectedDevice, selectedLayout);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#171B22] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <StarMascot mood="happy" size={56} />
            <div>
              <h2
                id="device-modal-title"
                className="text-xl font-bold text-[#292928] dark:text-white tracking-tight"
              >
                Waarop ben je vandaag aan het oefenen?
              </h2>
              <p className="text-sm text-[#707070] dark:text-slate-300 mt-0.5">
                Dan geeft Het Franse maatje je meteen de juiste toetstips voor jouw toetsenbord.
              </p>
            </div>
          </div>
          {!isFirstTime && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-[#292928] dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Sluiten"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm font-semibold text-[#292928] dark:text-slate-100 mb-3">
              1. Kies je toestel
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedDevice('chromebook')}
                className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDevice === 'chromebook'
                    ? 'border-[#0060AA] dark:border-sky-400 bg-[#0060AA]/8 dark:bg-sky-500/15 ring-2 ring-[#0060AA]/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-[#F5F5F5] dark:hover:bg-slate-800'
                }`}
              >
                <div
                  className={`p-2.5 rounded-lg shrink-0 ${
                    selectedDevice === 'chromebook'
                      ? 'bg-[#0060AA] text-white'
                      : 'bg-[#F5F5F5] dark:bg-slate-700 text-[#707070] dark:text-slate-300'
                  }`}
                >
                  <Monitor className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#292928] dark:text-white">Chromebook</span>
                    {selectedDevice === 'chromebook' && (
                      <Check className="w-4 h-4 text-[#0060AA] dark:text-sky-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#707070] dark:text-slate-300 mt-1">
                    School-Chromebook (tips met Zoek-toets, Ctrl + Shift + U en ChromeOS-instelling).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDevice('laptop')}
                className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDevice === 'laptop'
                    ? 'border-[#0060AA] dark:border-sky-400 bg-[#0060AA]/8 dark:bg-sky-500/15 ring-2 ring-[#0060AA]/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-[#F5F5F5] dark:hover:bg-slate-800'
                }`}
              >
                <div
                  className={`p-2.5 rounded-lg shrink-0 ${
                    selectedDevice === 'laptop'
                      ? 'bg-[#0060AA] text-white'
                      : 'bg-[#F5F5F5] dark:bg-slate-700 text-[#707070] dark:text-slate-300'
                  }`}
                >
                  <Laptop className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#292928] dark:text-white">Laptop (Windows)</span>
                    {selectedDevice === 'laptop' && (
                      <Check className="w-4 h-4 text-[#0060AA] dark:text-sky-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#707070] dark:text-slate-300 mt-1">
                    Windows-laptop of desktop (tips met Caps Lock, Windows + . en Alt-codes).
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#292928] dark:text-slate-100 mb-2">
              2. Welke letters staan bovenaan links op je toetsenbord?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedLayout('azerty')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedLayout === 'azerty'
                    ? 'border-[#0060AA] dark:border-sky-400 bg-[#0060AA]/8 dark:bg-sky-500/15 ring-2 ring-[#0060AA]/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-[#292928] dark:text-white">
                    AZERTY (België)
                  </span>
                  <kbd className="text-xs font-mono px-2 py-0.5 bg-[#F5F5F5] dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 text-[#292928] dark:text-slate-200">
                    A Z E R T Y
                  </kbd>
                </div>
                <p className="text-xs text-[#707070] dark:text-slate-300 mt-1">
                  Cijfers 2 = é, 7 = è, 9 = ç, 0 = à
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedLayout('qwerty')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedLayout === 'qwerty'
                    ? 'border-[#0060AA] dark:border-sky-400 bg-[#0060AA]/8 dark:bg-sky-500/15 ring-2 ring-[#0060AA]/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-[#292928] dark:text-white">
                    QWERTY (Internationaal)
                  </span>
                  <kbd className="text-xs font-mono px-2 py-0.5 bg-[#F5F5F5] dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 text-[#292928] dark:text-slate-200">
                    Q W E R T Y
                  </kbd>
                </div>
                <p className="text-xs text-[#707070] dark:text-slate-300 mt-1">
                  Apostrof &apos; + e = é, ` + e = è, ^ + e = ê
                </p>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F5F5] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <label
              htmlFor="quick-test-accent"
              className="block text-xs font-semibold text-[#292928] dark:text-slate-200 mb-1.5"
            >
              Snelle proef: probeer hier al eens een <span className="text-[#0060AA] dark:text-sky-400 font-bold">é</span> of <span className="text-[#0060AA] dark:text-sky-400 font-bold">è</span> te typen
            </label>
            <input
              id="quick-test-accent"
              type="text"
              value={testValue}
              onChange={(e) => setTestValue(e.target.value)}
              placeholder={
                selectedLayout === 'azerty'
                  ? 'Druk op 2 voor é, of op 7 voor è...'
                  : "Typ ' gevolgd door e voor é..."
              }
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#292928] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F25A22]/25 focus:border-[#F25A22]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#F5F5F5] dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-[#707070] dark:text-slate-400">
            Je kan je toestel later altijd nog wisselen rechtsboven.
          </p>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#F25A22] hover:bg-[#D94814] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Start met oefenen
          </button>
        </div>
      </div>
    </div>
  );
};
