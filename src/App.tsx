import React, { useEffect, useState } from 'react';
import { Moon, Sun, Search, Menu, X } from 'lucide-react';
import { Sidebar, NavTab } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { WorksheetWorkspace } from './components/WorksheetWorkspace';
import { LibraryView } from './components/LibraryView';
import { BlueprintView } from './components/BlueprintView';
import { SettingsView } from './components/SettingsView';
import { SampleLesson, WorksheetRecord } from './data/moeys';
import {
  deleteWorksheetFromStorage,
  loadSavedWorksheets,
  saveWorksheetToStorage,
} from './utils/worksheetHelpers';
import {
  consumeGrabbedPage,
  DEFAULT_SETTINGS,
  ExtensionSettings,
  GrabbedPageData,
  isRunningAsExtension,
  loadSettings,
  saveSettings,
} from './utils/geminiClient';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'workspace' || tab === 'library' || tab === 'blueprint' || tab === 'settings') {
      return tab;
    }
    return 'home';
  });

  const [worksheets, setWorksheets] = useState<WorksheetRecord[]>(() => loadSavedWorksheets());
  const [activeWorksheet, setActiveWorksheet] = useState<WorksheetRecord | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const openId = params.get('open');
    if (openId) {
      return loadSavedWorksheets().find((w) => w.id === openId) || null;
    }
    return null;
  });

  const [selectedSample, setSelectedSample] = useState<SampleLesson | null>(null);
  const [grabbedPage, setGrabbedPage] = useState<GrabbedPageData | null>(null);
  const [focusUpload, setFocusUpload] = useState(false);

  const [serverAiMode, setServerAiMode] = useState<'gemini' | 'demo'>('demo');
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [topSearch, setTopSearch] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Effective AI mode: personal API Key OR backend Gemini proxy
  const aiMode: 'gemini' | 'demo' = settings.geminiApiKey.trim() ? 'gemini' : serverAiMode;

  useEffect(() => {
    loadSettings().then((loaded) => setSettings(loaded));

    // If launched from Edge Extension popup with grabbed webpage text
    consumeGrabbedPage().then((grabbed) => {
      if (grabbed && grabbed.text) {
        setGrabbedPage(grabbed);
        setActiveWorksheet(null);
        setSelectedSample(null);
        setActiveTab('workspace');
      }
    });

    // Listen for live grabbed page updates (e.g. while Side Panel is already open)
    const g = globalThis as unknown as {
      chrome?: {
        storage?: {
          onChanged?: {
            addListener: (cb: (changes: Record<string, { newValue?: unknown }>) => void) => void;
            removeListener: (cb: (changes: Record<string, { newValue?: unknown }>) => void) => void;
          };
        };
      };
    };

    const handleStorageChange = (changes: Record<string, { newValue?: unknown }>) => {
      const grabbedChange = changes?.moeys_grabbed_page?.newValue as GrabbedPageData | undefined;
      if (grabbedChange && grabbedChange.text) {
        consumeGrabbedPage().then((grabbed) => {
          if (grabbed) {
            setGrabbedPage(grabbed);
            setActiveWorksheet(null);
            setSelectedSample(null);
            setActiveTab('workspace');
          }
        });
      }
    };

    g.chrome?.storage?.onChanged?.addListener(handleStorageChange);

    // Only probe local Express backend when NOT running as a standalone Edge Extension
    if (!isRunningAsExtension()) {
      fetch('/api/health')
        .then((r) => r.json())
        .then((data) => {
          if (data?.aiMode === 'gemini' || data?.aiMode === 'demo') {
            setServerAiMode(data.aiMode);
          }
        })
        .catch(() => {});
    }

    return () => {
      g.chrome?.storage?.onChanged?.removeListener(handleStorageChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleSaveSettings = async (next: ExtensionSettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  const handleCreateNew = () => {
    setActiveWorksheet(null);
    setSelectedSample(null);
    setGrabbedPage(null);
    setFocusUpload(false);
    setActiveTab('workspace');
    setMobileNavOpen(false);
  };

  const handleLoadSample = (sample: SampleLesson) => {
    setActiveWorksheet(null);
    setGrabbedPage(null);
    setSelectedSample(sample);
    setFocusUpload(false);
    setActiveTab('workspace');
  };

  const handleOpenWorksheet = (record: WorksheetRecord) => {
    setSelectedSample(null);
    setGrabbedPage(null);
    setActiveWorksheet(record);
    setActiveTab('workspace');
  };

  const handleSaveWorksheet = (record: WorksheetRecord) => {
    const updated = saveWorksheetToStorage(record);
    setWorksheets(updated);
  };

  const handleDeleteWorksheet = (id: string) => {
    const updated = deleteWorksheetFromStorage(id);
    setWorksheets(updated);
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('library');
  };

  return (
    <div className="min-h-screen flex bg-[#F8F7FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onCreateNew={handleCreateNew}
          savedCount={worksheets.length}
          aiMode={aiMode}
          teacherName={settings.teacherName}
        />
      </div>

      {/* Mobile / Side-Panel Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden no-print">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10">
            <Sidebar
              activeTab={activeTab}
              onSelectTab={(t) => {
                setActiveTab(t);
                setMobileNavOpen(false);
              }}
              onCreateNew={handleCreateNew}
              savedCount={worksheets.length}
              aiMode={aiMode}
              teacherName={settings.teacherName}
            />
          </div>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="relative z-10 m-3 h-9 w-9 rounded-full bg-white text-slate-800 flex items-center justify-center shadow"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Wayground-style Top Search Bar */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleTopSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="ស្វែងរកសន្លឹកកិច្ចការក្នុងបណ្ណាល័យ..."
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-100/80 dark:bg-slate-800 border border-transparent focus:border-[#7C3AED] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('settings')}
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border cursor-pointer transition ${
                aiMode === 'gemini'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  aiMode === 'gemini' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {aiMode === 'gemini' ? 'Gemini Active' : 'ដាក់ API Key'}
            </button>

            <button
              onClick={() => setActiveTab('library')}
              className="hidden sm:inline-flex items-center text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              បណ្ណាល័យ ({worksheets.length})
            </button>

            <button
              onClick={() => setDarkMode((d) => !d)}
              title="ប្ដូរ Light / Dark Mode"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1">
          {activeTab === 'home' && (
            <HomeDashboard
              teacherName={settings.teacherName}
              recentWorksheets={worksheets}
              onStartBlank={handleCreateNew}
              onStartUpload={() => {
                setActiveWorksheet(null);
                setSelectedSample(null);
                setGrabbedPage(null);
                setFocusUpload(true);
                setActiveTab('workspace');
              }}
              onLoadSample={handleLoadSample}
              onOpenLibrary={() => setActiveTab('library')}
              onOpenWorksheet={handleOpenWorksheet}
            />
          )}

          {activeTab === 'workspace' && (
            <WorksheetWorkspace
              schoolName={settings.schoolName}
              academicYear={settings.academicYear}
              geminiApiKey={settings.geminiApiKey}
              geminiModel={settings.geminiModel}
              activeWorksheet={activeWorksheet}
              onSaveWorksheet={handleSaveWorksheet}
              onOpenSettings={() => setActiveTab('settings')}
              initialSample={selectedSample}
              grabbedPage={grabbedPage}
              focusUpload={focusUpload}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView
              worksheets={worksheets}
              initialSearch={topSearch}
              onOpenWorksheet={handleOpenWorksheet}
              onDeleteWorksheet={handleDeleteWorksheet}
            />
          )}

          {activeTab === 'blueprint' && <BlueprintView />}

          {activeTab === 'settings' && (
            <SettingsView
              geminiApiKey={settings.geminiApiKey}
              geminiModel={settings.geminiModel}
              teacherName={settings.teacherName}
              schoolName={settings.schoolName}
              academicYear={settings.academicYear}
              darkMode={darkMode}
              onSaveSettings={handleSaveSettings}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
