import React, { useState } from 'react';
import {
  Moon,
  Sun,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
  Save,
} from 'lucide-react';
import { GEMINI_MODELS, testGeminiApiKey } from '../utils/geminiClient';

interface SettingsViewProps {
  geminiApiKey: string;
  geminiModel: string;
  teacherName: string;
  schoolName: string;
  academicYear: string;
  darkMode: boolean;
  onSaveSettings: (next: {
    geminiApiKey: string;
    geminiModel: string;
    teacherName: string;
    schoolName: string;
    academicYear: string;
  }) => Promise<void>;
  onToggleDarkMode: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  geminiApiKey,
  geminiModel,
  teacherName,
  schoolName,
  academicYear,
  darkMode,
  onSaveSettings,
  onToggleDarkMode,
}) => {
  const [apiKeyDraft, setApiKeyDraft] = useState(geminiApiKey);
  const [modelDraft, setModelDraft] = useState(geminiModel);
  const [teacherDraft, setTeacherDraft] = useState(teacherName);
  const [schoolDraft, setSchoolDraft] = useState(schoolName);
  const [yearDraft, setYearDraft] = useState(academicYear);

  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  React.useEffect(() => {
    setApiKeyDraft(geminiApiKey);
    setModelDraft(geminiModel);
    setTeacherDraft(teacherName);
    setSchoolDraft(schoolName);
    setYearDraft(academicYear);
  }, [geminiApiKey, geminiModel, teacherName, schoolName, academicYear]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings({
      geminiApiKey: apiKeyDraft.trim(),
      geminiModel: modelDraft,
      teacherName: teacherDraft.trim() || 'គ្រូ ចំរុង',
      schoolName: schoolDraft.trim() || 'វិទ្យាល័យ ហ៊ុន សែន',
      academicYear: yearDraft.trim() || '២០២៥-២០២៦',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testGeminiApiKey(apiKeyDraft, modelDraft);
    setTestResult(res);
    setTesting(false);
    if (res.ok) {
      await onSaveSettings({
        geminiApiKey: apiKeyDraft.trim(),
        geminiModel: modelDraft,
        teacherName: teacherDraft.trim() || 'គ្រូ ចំរុង',
        schoolName: schoolDraft.trim() || 'វិទ្យាល័យ ហ៊ុន សែន',
        academicYear: yearDraft.trim() || '២០២៥-២០២៦',
      });
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold font-serif-km text-slate-900 dark:text-white">
          ការកំណត់ Gemini AI និងព័ត៌មានសាលា
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          កំណត់ API Key សម្រាប់ប្រើ Gemini AI ពិតប្រាកដនៅក្នុង Microsoft Edge Extension និងព័ត៌មានក្បាលឯកសារ A4។
        </p>
      </div>

      {/* Gemini API Key Section */}
      <div className="bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/60 rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-[#7C3AED] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Google Gemini API Key
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                រក្សាទុកជាសម្ងាត់តែក្នុង Browser Edge របស់អ្នកផ្ទាល់ (មិនផ្ញើទៅ Server ភាគីទី៣ ឡើយ)។
              </p>
            </div>
          </div>

          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
          >
            <span>យក API Key ឥតគិតថ្លៃ</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              GEMINI_API_KEY
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="AQ.... ឬ AIzaSy... (ទុកទទេ ដើម្បីប្រើ Demo Mode)"
                className="w-full text-xs font-mono pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showKey ? 'លាក់' : 'បង្ហាញ'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              ម៉ូដែល Gemini AI
            </label>
            <select
              value={modelDraft}
              onChange={(e) => setModelDraft(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={testing}
              onClick={handleTestKey}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#7C3AED] text-[#7C3AED] hover:bg-purple-50 dark:hover:bg-purple-950/50 text-xs font-semibold cursor-pointer disabled:opacity-50 transition"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>{testing ? 'កំពុងសាកល្បង...' : 'សាកល្បងតភ្ជាប់ API Key'}</span>
            </button>

            {apiKeyDraft.trim() && (
              <button
                type="button"
                onClick={async () => {
                  setApiKeyDraft('');
                  setTestResult(null);
                  await onSaveSettings({
                    geminiApiKey: '',
                    geminiModel: modelDraft,
                    teacherName: teacherDraft,
                    schoolName: schoolDraft,
                    academicYear: yearDraft,
                  });
                }}
                className="text-xs text-slate-500 hover:text-red-600 px-2 py-1 cursor-pointer"
              >
                លុប Key (ត្រឡប់ទៅ Demo Mode)
              </button>
            )}
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2 text-xs rounded-xl p-3 border ${
                testResult.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>
      </div>

      {/* School Info Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          ព័ត៌មានសាលា និងក្បាលឯកសារ MoEYS
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឈ្មោះគ្រូបង្រៀន
          </label>
          <input
            type="text"
            value={teacherDraft}
            onChange={(e) => setTeacherDraft(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឈ្មោះសាលារៀន / វិទ្យាល័យ
          </label>
          <input
            type="text"
            value={schoolDraft}
            onChange={(e) => setSchoolDraft(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឆ្នាំសិក្សា
          </label>
          <input
            type="text"
            value={yearDraft}
            onChange={(e) => setYearDraft(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              ទម្រង់ពន្លឺ (Light / Dark Mode)
            </div>
            <div className="text-xs text-slate-400">ប្ដូរពណ៌ផ្ទៃខាងក្រោយសម្រាប់ផាសុកភាពភ្នែក</div>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300 text-xs font-semibold cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm cursor-pointer transition"
          >
            <Save className="w-4 h-4" />
            <span>រក្សាទុកការកំណត់</span>
          </button>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              បានរក្សាទុកការកំណត់ជោគជ័យ!
            </span>
          )}
        </div>
      </div>
    </form>
  );
};
