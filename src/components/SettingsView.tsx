import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface SettingsViewProps {
  teacherName: string;
  schoolName: string;
  academicYear: string;
  darkMode: boolean;
  onChangeTeacherName: (v: string) => void;
  onChangeSchoolName: (v: string) => void;
  onChangeAcademicYear: (v: string) => void;
  onToggleDarkMode: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  teacherName,
  schoolName,
  academicYear,
  darkMode,
  onChangeTeacherName,
  onChangeSchoolName,
  onChangeAcademicYear,
  onToggleDarkMode,
}) => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold font-serif-km text-slate-900 dark:text-white">
          ការកំណត់ព័ត៌មានសាលា និងគ្រូបង្រៀន
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          ព័ត៌មានទាំងនេះនឹងបង្ហាញលើក្បាលឯកសារ A4 និងពេលទាញយកជា Word (.doc)។
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឈ្មោះគ្រូបង្រៀន
          </label>
          <input
            type="text"
            value={teacherName}
            onChange={(e) => onChangeTeacherName(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឈ្មោះសាលារៀន / វិទ្យាល័យ
          </label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => onChangeSchoolName(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            ឆ្នាំសិក្សា
          </label>
          <input
            type="text"
            value={academicYear}
            onChange={(e) => onChangeAcademicYear(e.target.value)}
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
      </div>
    </div>
  );
};
