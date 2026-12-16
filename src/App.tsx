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

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [worksheets, setWorksheets] = useState<WorksheetRecord[]>(() => loadSavedWorksheets());
  const [activeWorksheet, setActiveWorksheet] = useState<WorksheetRecord | null>(null);
  const [selectedSample, setSelectedSample] = useState<SampleLesson | null>(null);
  const [focusUpload, setFocusUpload] = useState(false);

  const [aiMode, setAiMode] = useState<'gemini' | 'demo'>('demo');
  const [topSearch, setTopSearch] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [teacherName, setTeacherName] = useState('គ្រូ ចំរុង');
  const [schoolName, setSchoolName] = useState('វិទ្យាល័យ ហ៊ុន សែន');
  const [academicYear, setAcademicYear] = useState('២០២៥-២០២៦');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (data?.aiMode === 'gemini' || data?.aiMode === 'demo') {
          setAiMode(data.aiMode);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleCreateNew = () => {
    setActiveWorksheet(null);
    setSelectedSample(null);
    setFocusUpload(false);
    setActiveTab('workspace');
    setMobileNavOpen(false);
  };

  const handleLoadSample = (sample: SampleLesson) => {
    setActiveWorksheet(null);
    setSelectedSample(sample);
    setFocusUpload(false);
    setActiveTab('workspace');
  };

  const handleOpenWorksheet = (record: WorksheetRecord) => {
    setSelectedSample(null);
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
          teacherName={teacherName}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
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
              teacherName={teacherName}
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
              teacherName={teacherName}
              recentWorksheets={worksheets}
              onStartBlank={handleCreateNew}
              onStartUpload={() => {
                setActiveWorksheet(null);
                setSelectedSample(null);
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
              schoolName={schoolName}
              academicYear={academicYear}
              activeWorksheet={activeWorksheet}
              onSaveWorksheet={handleSaveWorksheet}
              initialSample={selectedSample}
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
              teacherName={teacherName}
              schoolName={schoolName}
              academicYear={academicYear}
              darkMode={darkMode}
              onChangeTeacherName={setTeacherName}
              onChangeSchoolName={setSchoolName}
              onChangeAcademicYear={setAcademicYear}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
