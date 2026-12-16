import React, { useMemo, useState } from 'react';
import { Search, Trash2, Eye, FolderOpen } from 'lucide-react';
import { GRADE_LEVELS, MOEYS_SUBJECTS, WorksheetRecord } from '../data/moeys';

interface LibraryViewProps {
  worksheets: WorksheetRecord[];
  initialSearch?: string;
  onOpenWorksheet: (record: WorksheetRecord) => void;
  onDeleteWorksheet: (id: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  worksheets,
  initialSearch = '',
  onOpenWorksheet,
  onDeleteWorksheet,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return worksheets.filter((w) => {
      const matchesSearch =
        !search.trim() ||
        w.title.toLowerCase().includes(search.toLowerCase()) ||
        w.chapter.toLowerCase().includes(search.toLowerCase());
      const matchesGrade = gradeFilter === 'all' || String(w.gradeId) === gradeFilter;
      const matchesSubject = subjectFilter === 'all' || w.subjectCode === subjectFilter;
      return matchesSearch && matchesGrade && matchesSubject;
    });
  }, [worksheets, search, gradeFilter, subjectFilter]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-serif-km text-slate-900 dark:text-white">
            បណ្ណាល័យសន្លឹកកិច្ចការរបស់ខ្ញុំ
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            រក្សាទុកដោយស្វ័យប្រវត្តិក្នុង LocalStorage ({worksheets.length} សន្លឹកកិច្ចការ)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ស្វែងរកតាមចំណងជើង..."
              className="pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">គ្រប់កម្រិតថ្នាក់</option>
            {GRADE_LEVELS.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.gradeKm}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">គ្រប់មុខវិជ្ជា</option>
            {MOEYS_SUBJECTS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} {s.nameKm}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-2">
          <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            មិនមានសន្លឹកកិច្ចការត្រូវនឹងការស្វែងរកទេ
          </div>
          <div className="text-xs text-slate-400">
            សូមបង្កើតសន្លឹកកិច្ចការថ្មី ឬប្ដូរលក្ខខណ្ឌត្រងខាងលើ។
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const subj = MOEYS_SUBJECTS.find((s) => s.code === item.subjectCode);
            const grade = GRADE_LEVELS.find((g) => g.id === item.gradeId);
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-[#7C3AED] transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: subj?.color || '#7C3AED' }}
                      />
                      {subj?.code} {subj?.nameKm}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {grade?.gradeKm}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 mb-1">
                    {item.title}
                  </h3>
                  {item.chapter && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                      {item.chapter}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400">
                    បង្កើតថ្ងៃទី {new Date(item.createdAt).toLocaleString('km-KH')}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenWorksheet(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold py-2 px-3 rounded-xl cursor-pointer transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    បើកមើល / បោះពុម្ព
                  </button>
                  <button
                    onClick={() => onDeleteWorksheet(item.id)}
                    title="លុបចេញ"
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
