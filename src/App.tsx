import { useEffect, useState } from 'react';
import { BookMarked, Languages, Moon, Sun } from 'lucide-react';
import { LESSON_META, UI_STRINGS, type SgkItem } from './data/lessonData';
import { runLatexToSpeechTests } from './lib/speech';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { TheoryTab } from './components/TheoryTab';
import { LabTab, type LabToolId } from './components/LabTab';
import { TextbookTab } from './components/TextbookTab';
import { PracticeTab } from './components/PracticeTab';
import { TutorTab } from './components/TutorTab';

type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';

const PREF_LANG = 'conic10_lang';
const PREF_DARK = 'conic10_dark';
const PREF_FONT = 'conic10_font_size';
const PREF_UNDERSTOOD = 'conic10_understood_ids';

export default function App() {
  const [lang, setLang] = useState<'vi' | 'en'>(() => {
    try {
      return localStorage.getItem(PREF_LANG) === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PREF_DARK) === '1';
    } catch {
      return false;
    }
  });
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(PREF_FONT));
      return saved >= 14 && saved <= 20 ? saved : 16;
    } catch {
      return 16;
    }
  });
  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [focusCanvas, setFocusCanvas] = useState<string | null>(null);
  const [focusLabTool, setFocusLabTool] = useState<LabToolId | null>(null);
  const [pendingTutorItem, setPendingTutorItem] = useState<SgkItem | null>(null);

  const [understoodIds, setUnderstoodIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PREF_UNDERSTOOD);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    runLatexToSpeechTests();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(PREF_LANG, lang);
    } catch {
      // ignore
    }
    if (lang === 'vi') setGlossaryOpen(false);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(PREF_DARK, dark ? '1' : '0');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', `${fontSize}px`);
    try {
      localStorage.setItem(PREF_FONT, String(fontSize));
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      localStorage.setItem(PREF_UNDERSTOOD, JSON.stringify(understoodIds));
    } catch {
      // ignore
    }
  }, [understoodIds]);

  const toggleUnderstood = (id: string) => {
    setUnderstoodIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'tab1', label: UI_STRINGS.tab1[lang] },
    { id: 'tab2', label: UI_STRINGS.tab2[lang] },
    { id: 'tab3', label: UI_STRINGS.tab3[lang] },
    { id: 'tab4', label: UI_STRINGS.tab4[lang] },
    { id: 'tab5', label: UI_STRINGS.tab5[lang] },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <h1 className="truncate text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            {LESSON_META.title[lang]}
          </h1>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Key Formulas drawer button */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              aria-label={UI_STRINGS.formulaSheet[lang]}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <BookMarked className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* Glossary button — ONLY in English mode */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2.5 text-xs font-medium text-sky-800 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200 cursor-pointer whitespace-nowrap"
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>{UI_STRINGS.glossary.en}</span>
              </button>
            )}

            {/* Font size A- / A+ */}
            <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                aria-label="Decrease font size"
                className="min-h-[36px] px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-l-lg dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                aria-label="Increase font size"
                className="min-h-[36px] px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-r-lg border-l border-slate-200 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* VI | EN Toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              aria-label="Toggle language Vietnamese / English"
              className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold cursor-pointer dark:border-slate-700 dark:bg-slate-800"
            >
              <span
                className={`rounded px-2 py-1 transition-colors ${
                  lang === 'vi' ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-950 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                VI
              </span>
              <span
                className={`rounded px-2 py-1 transition-colors ${
                  lang === 'en' ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-950 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                EN
              </span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tab Bar — scrollable on mobile */}
        <nav
          aria-label="Lesson sections"
          className="mx-auto max-w-6xl px-3 sm:px-6 flex gap-1 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800"
        >
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative shrink-0 min-h-[42px] px-3 sm:px-4 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-5 sm:py-6">
        {activeTab === 'tab1' && (
          <TheoryTab
            lang={lang}
            focusCanvas={focusCanvas}
            onFocusHandled={() => setFocusCanvas(null)}
          />
        )}
        {activeTab === 'tab2' && (
          <LabTab
            lang={lang}
            focusTool={focusLabTool}
            onFocusHandled={() => setFocusLabTool(null)}
          />
        )}
        {activeTab === 'tab3' && (
          <TextbookTab
            lang={lang}
            understoodIds={understoodIds}
            onToggleUnderstood={toggleUnderstood}
            onJumpToCanvas={(canvas) => {
              setActiveTab('tab1');
              setFocusCanvas(canvas);
            }}
            onJumpToLab={(tool) => {
              setActiveTab('tab2');
              setFocusLabTool(tool);
            }}
            onAskTutor={(item) => {
              setPendingTutorItem(item);
              setActiveTab('tab5');
            }}
          />
        )}
        {activeTab === 'tab4' && <PracticeTab lang={lang} />}
        {activeTab === 'tab5' && (
          <TutorTab
            lang={lang}
            pendingItem={pendingTutorItem}
            onPendingHandled={() => setPendingTutorItem(null)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mx-auto max-w-6xl px-3 sm:px-6 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        {LESSON_META.book[lang]}
      </footer>

      {/* Drawers */}
      <FormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} lang={lang} />
      {lang === 'en' && (
        <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      )}
    </div>
  );
}
