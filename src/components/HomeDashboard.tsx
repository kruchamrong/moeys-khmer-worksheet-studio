import React from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  FolderOpen,
  ArrowRight,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  BLOOM_BLUEPRINT,
  GRADE_LEVELS,
  MOEYS_SUBJECTS,
  SAMPLE_LESSONS,
  SampleLesson,
  WorksheetRecord,
} from '../data/moeys';

interface HomeDashboardProps {
  teacherName: string;
  recentWorksheets: WorksheetRecord[];
  onStartBlank: () => void;
  onStartUpload: () => void;
  onLoadSample: (sample: SampleLesson) => void;
  onOpenLibrary: () => void;
  onOpenWorksheet: (record: WorksheetRecord) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  teacherName,
  recentWorksheets,
  onStartBlank,
  onStartUpload,
  onLoadSample,
  onOpenLibrary,
  onOpenWorksheet,
}) => {
  const quickActions = [
    {
      title: 'បង្កើតពីអត្ថបទមេរៀន',
      desc: 'បិទភ្ជាប់ខ្លឹមសារមេរៀន ដើម្បីបង្កើតសំណួរ ១០ លំដាប់ Bloom ភ្លាមៗ',
      icon: <FileText className="w-5 h-5 text-[#7C3AED]" />,
      bg: 'bg-purple-50 dark:bg-purple-950/40',
      action: onStartBlank,
      cta: 'ចាប់ផ្ដើមបង្កើត',
    },
    {
      title: 'បង្ហោះ PDF / រូបភាពសៀវភៅ',
      desc: 'ថតរូបទំព័រសៀវភៅពុម្ព ឬបង្ហោះ PDF អតិបរមា ៣ ឯកសារ',
      icon: <Upload className="w-5 h-5 text-blue-600" />,
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      action: onStartUpload,
      cta: 'បង្ហោះឯកសារ',
    },
    {
      title: 'សាកល្បងគំរូមេរៀនស្រាប់',
      desc: 'ជ្រើសរើសមេរៀនគំរូ ភាសាខ្មែរ ជីវវិទ្យា រូបវិទ្យា ឬប្រវត្តិវិទ្យា',
      icon: <Sparkles className="w-5 h-5 text-amber-600" />,
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      action: () => onLoadSample(SAMPLE_LESSONS[0]),
      cta: 'សាកល្បងឥឡូវ',
    },
    {
      title: 'បើកបណ្ណាល័យសន្លឹកកិច្ចការ',
      desc: 'គ្រប់គ្រង ស្វែងរក បោះពុម្ព A4 ឬទាញយកជា Word (.doc)',
      icon: <FolderOpen className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      action: onOpenLibrary,
      cta: 'មើលបណ្ណាល័យ',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Greeting Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white p-7 shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-purple-200 mb-1">
            កម្មវិធីសិក្សា MoEYS · ថ្នាក់ទី៧ – ទី១២
          </div>
          <h1 className="text-2xl md:text-3xl font-bold font-serif-km">
            សួស្ដី {teacherName}! តើថ្ងៃនេះយើងបង្កើតសន្លឹកកិច្ចការអ្វី?
          </h1>
          <p className="text-sm text-purple-100 mt-1.5 max-w-2xl">
            បង្កើតសន្លឹកកិច្ចការវាយតម្លៃសិស្ស ១០ សំណួរ (២០ ពិន្ទុ) តាម Bloom&apos;s Taxonomy មានទាំងច្បាប់គ្រូ និងច្បាប់សិស្ស ព្រមទាំងនាំចេញជា Word (.doc) និង A4 PDF។
          </p>
        </div>
        <button
          onClick={onStartBlank}
          className="shrink-0 bg-white text-[#7C3AED] hover:bg-purple-50 font-semibold px-5 py-3 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition text-sm"
        >
          <span>បង្កើតសន្លឹកកិច្ចការថ្មី</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Actions Grid (Wayground Style) */}
      <section>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-3.5">
          សកម្មភាពរហ័ស (Quick Actions)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((qa) => (
            <div
              key={qa.title}
              onClick={qa.action}
              className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 hover:border-[#7C3AED] hover:shadow-md transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className={`w-11 h-11 rounded-xl ${qa.bg} flex items-center justify-center mb-3.5`}>
                  {qa.icon}
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                  {qa.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {qa.desc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#7C3AED] dark:text-purple-400">
                <span>{qa.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Lessons Strip */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#7C3AED]" />
            គំរូមេរៀនស្រាប់សម្រាប់សាកល្បង
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SAMPLE_LESSONS.map((sample) => {
            const subj = MOEYS_SUBJECTS.find((s) => s.code === sample.subjectCode);
            const grade = GRADE_LEVELS.find((g) => g.id === sample.gradeId);
            return (
              <div
                key={sample.id}
                onClick={() => onLoadSample(sample)}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 hover:border-[#7C3AED] transition cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: subj?.color || '#7C3AED' }}
                    />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {subj?.code} {subj?.nameKm} · {grade?.gradeKm}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {sample.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate">{sample.chapter}</div>
                </div>
                <span className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300">
                  ប្រើគំរូនេះ
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Worksheets + Blueprint Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7C3AED]" />
              សន្លឹកកិច្ចការថ្មីៗ
            </h2>
            {recentWorksheets.length > 0 && (
              <button
                onClick={onOpenLibrary}
                className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
              >
                មើលទាំងអស់
              </button>
            )}
          </div>
          {recentWorksheets.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              មិនទាន់មានសន្លឹកកិច្ចការដែលបានរក្សាទុកនៅឡើយទេ។ សូមចាប់ផ្ដើមបង្កើតសន្លឹកកិច្ចការដំបូងរបស់អ្នក!
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentWorksheets.slice(0, 4).map((w) => {
                const subj = MOEYS_SUBJECTS.find((s) => s.code === w.subjectCode);
                const grade = GRADE_LEVELS.find((g) => g.id === w.gradeId);
                return (
                  <div
                    key={w.id}
                    onClick={() => onOpenWorksheet(w)}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {w.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {subj?.nameKm} · {grade?.gradeKm} · {new Date(w.createdAt).toLocaleDateString('km-KH')}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">
            សង្ខេបប្លង់ Bloom&apos;s Taxonomy (១០ សំណួរ = ២០ ពិន្ទុ)
          </h2>
          <div className="space-y-1.5 text-xs">
            {BLOOM_BLUEPRINT.slice(0, 5).map((row) => (
              <div
                key={row.q}
                className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {row.q} · <span className="text-[#7C3AED]">{row.level}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400">{row.pts}</span>
              </div>
            ))}
            <div className="pt-2 text-xs text-slate-400">
              ... និងសំណួរទី៦–១០ (វិភាគ, វាយតម្លៃ, បង្កើតថ្មី) សរុប ២០ ពិន្ទុពេញ។
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
