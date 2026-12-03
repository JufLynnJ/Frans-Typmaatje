import { useEffect, useState } from 'react';
import { Eye, Laptop, Monitor, Moon, Sun } from 'lucide-react';
import { AccentGuideView } from './components/AccentGuideView';
import { DeviceSelectorModal } from './components/DeviceSelectorModal';
import { PracticeStage } from './components/PracticeStage';
import { ProgressView } from './components/ProgressView';
import { StarMascot } from './components/StarMascot';
import { WordListView } from './components/WordListView';
import {
  AppTab,
  DeviceType,
  KeyboardLayout,
  ThemeId,
  UserProgress,
} from './types';
import {
  createInitialProgress,
  loadProgress,
  saveProgress,
} from './utils/adaptive';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'oefenen', label: 'Oefenen' },
  { id: 'accentgids', label: 'Accentgids' },
  { id: 'woordenlijst', label: 'Woordenlijst' },
  { id: 'voortgang', label: 'Voortgang' },
];

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>('oefenen');
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('alle');
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', progress.darkMode);
    root.classList.toggle('dyslexia-mode', progress.dyslexiaMode);
  }, [progress.darkMode, progress.dyslexiaMode]);

  const activeDevice: DeviceType = progress.device ?? 'chromebook';

  const handleSelectDevice = (device: DeviceType, layout: KeyboardLayout) => {
    setProgress((prev) => ({
      ...prev,
      device,
      layout,
    }));
    setIsDeviceModalOpen(false);
  };

  const handleToggleDarkMode = () => {
    setProgress((prev) => ({
      ...prev,
      darkMode: !prev.darkMode,
    }));
  };

  const handleToggleDyslexiaMode = () => {
    setProgress((prev) => ({
      ...prev,
      dyslexiaMode: !prev.dyslexiaMode,
    }));
  };

  const handleSetLevel = (level: 1 | 2 | 3 | 4 | 5) => {
    setProgress((prev) => ({
      ...prev,
      level,
      recentOutcomes: [],
    }));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress();
    fresh.device = progress.device;
    fresh.layout = progress.layout;
    fresh.darkMode = progress.darkMode;
    fresh.dyslexiaMode = progress.dyslexiaMode;
    setProgress(fresh);
  };

  const handlePracticeTheme = (theme: ThemeId) => {
    setSelectedTheme(theme);
    setActiveTab('oefenen');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5] dark:bg-[#0F1115] text-[#292928] dark:text-slate-100 transition-colors">
      {/* Strict 3-zone Top Bar */}
      <header className="bg-white dark:bg-[#171B22] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('oefenen');
            }}
            className="text-lg sm:text-xl font-display font-bold tracking-tight text-[#292928] dark:text-white whitespace-nowrap shrink-0"
          >
            Het Franse maatje
          </a>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="Hoofdnavigatie"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#F25A22] text-[#F25A22] font-semibold'
                      : 'border-transparent text-[#707070] dark:text-slate-300 hover:text-[#292928] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDeviceModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#292928] dark:bg-slate-800 hover:bg-[#3e3e3d] dark:hover:bg-slate-700 border border-transparent dark:border-slate-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {activeDevice === 'chromebook' ? (
                <Monitor className="w-4 h-4 text-[#F2AE19]" />
              ) : (
                <Laptop className="w-4 h-4 text-[#F2AE19]" />
              )}
              <span>
                {activeDevice === 'chromebook' ? 'Chromebook' : 'Laptop'} ·{' '}
                {progress.layout.toUpperCase()}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          className="md:hidden border-t border-slate-100 dark:border-slate-800 px-4 flex items-center justify-between gap-2 overflow-x-auto"
          aria-label="Mobiele navigatie"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-2.5 px-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#F25A22] text-[#F25A22]'
                    : 'border-transparent text-[#707070] dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Compact Accessibility & Reading Comfort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#707070] dark:text-slate-400">
            {progress.dyslexiaMode
              ? 'Dyslexie-hulp actief: Lexend-lettertype, extra letterruimte en zachte contrasten'
              : 'Leescomfort & weergave:'}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleDyslexiaMode}
              aria-pressed={progress.dyslexiaMode}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                progress.dyslexiaMode
                  ? 'bg-[#0060AA] text-white border-[#0060AA]'
                  : 'bg-white dark:bg-[#171B22] text-[#292928] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Dyslexie-hulp: {progress.dyslexiaMode ? 'Aan' : 'Uit'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleDarkMode}
              aria-pressed={progress.darkMode}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                progress.darkMode
                  ? 'bg-[#F2AE19] text-[#292928] border-[#F2AE19]'
                  : 'bg-white dark:bg-[#171B22] text-[#292928] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {progress.darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Lichte modus</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Donkere modus</span>
                </>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'oefenen' && (
          <div className="bg-white dark:bg-[#171B22] border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <StarMascot mood="idle" size={58} className="shrink-0" />
              <div>
                <h1 className="text-xl sm:text-2xl font-display font-bold text-[#292928] dark:text-white tracking-tight text-balance">
                  Franse accenten &amp; woordjes eind 6de leerjaar
                </h1>
                <p className="text-sm text-[#707070] dark:text-slate-300 mt-0.5">
                  Elk talent laten schitteren — door juf Lynn · Klaar voor het middelbaar
                </p>
              </div>
            </div>

            {progress.device === null && (
              <div className="flex flex-wrap items-center gap-2 bg-[#F2AE19]/15 dark:bg-[#F2AE19]/10 border border-[#F2AE19]/50 rounded-xl px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#292928] dark:text-amber-200">
                  Kies eerst je toestel:
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectDevice('chromebook', progress.layout)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#292928] dark:text-slate-100 hover:bg-[#0060AA] hover:text-white hover:border-[#0060AA] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Chromebook
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDevice('laptop', progress.layout)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#292928] dark:text-slate-100 hover:bg-[#0060AA] hover:text-white hover:border-[#0060AA] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Laptop className="w-3.5 h-3.5" />
                  Laptop
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'oefenen' && (
          <PracticeStage
            progress={progress}
            selectedTheme={selectedTheme}
            onThemeChange={setSelectedTheme}
            onUpdateProgress={setProgress}
            onChangeDevice={handleSelectDevice}
          />
        )}

        {activeTab === 'accentgids' && (
          <AccentGuideView
            device={activeDevice}
            layout={progress.layout}
            onChangeDevice={handleSelectDevice}
          />
        )}

        {activeTab === 'woordenlijst' && (
          <WordListView
            progress={progress}
            onPracticeTheme={handlePracticeTheme}
          />
        )}

        {activeTab === 'voortgang' && (
          <ProgressView
            progress={progress}
            onSetLevel={handleSetLevel}
            onResetProgress={handleResetProgress}
            onPracticeTheme={handlePracticeTheme}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171B22] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#707070] dark:text-slate-400">
          <p>
            Het Franse maatje · Elk talent laten schitteren — door juf Lynn &copy; 2026 Juf Lynn — Alle rechten voorbehouden.
          </p>
          <p>
            Woordenschat gebaseerd op de Woordenlijst Frans bij de minimumdoelen lager onderwijs
          </p>
        </div>
      </footer>

      <DeviceSelectorModal
        isOpen={isDeviceModalOpen}
        isFirstTime={false}
        currentDevice={progress.device}
        currentLayout={progress.layout}
        onSelect={handleSelectDevice}
        onClose={() => setIsDeviceModalOpen(false)}
      />
    </div>
  );
}
