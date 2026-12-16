import React, { useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Square,
  Upload,
  X,
  Copy,
  Check,
  FileDown,
  Printer,
  Eye,
  EyeOff,
  Building2,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  MOEYS_SUBJECTS,
  SAMPLE_LESSONS,
  SampleLesson,
  UploadedFilePart,
  WorksheetRecord,
} from '../data/moeys';
import {
  buildClientDemoWorksheetMarkdown,
  exportToWordDoc,
  renderMarkdownToHtml,
  stripAnswerKeyForStudent,
} from '../utils/worksheetHelpers';
import {
  GrabbedPageData,
  isRunningAsExtension,
  streamWorksheetFromGeminiDirect,
} from '../utils/geminiClient';

interface WorksheetWorkspaceProps {
  schoolName: string;
  academicYear: string;
  geminiApiKey: string;
  geminiModel: string;
  activeWorksheet: WorksheetRecord | null;
  onSaveWorksheet: (record: WorksheetRecord) => void;
  onOpenSettings: () => void;
  initialSample?: SampleLesson | null;
  grabbedPage?: GrabbedPageData | null;
  focusUpload?: boolean;
}

export const WorksheetWorkspace: React.FC<WorksheetWorkspaceProps> = ({
  schoolName,
  academicYear,
  geminiApiKey,
  geminiModel,
  activeWorksheet,
  onSaveWorksheet,
  onOpenSettings,
  initialSample,
  grabbedPage,
  focusUpload,
}) => {
  const [gradeId, setGradeId] = useState<number>(activeWorksheet?.gradeId ?? initialSample?.gradeId ?? 10);
  const [subjectCode, setSubjectCode] = useState<string>(
    activeWorksheet?.subjectCode ?? initialSample?.subjectCode ?? 'S01'
  );
  const [title, setTitle] = useState<string>(
    activeWorksheet?.title ?? grabbedPage?.title ?? initialSample?.title ?? ''
  );
  const [chapter, setChapter] = useState<string>(activeWorksheet?.chapter ?? initialSample?.chapter ?? '');
  const [notes, setNotes] = useState<string>(initialSample?.notes ?? '');
  const [lessonText, setLessonText] = useState<string>(
    grabbedPage?.text ?? initialSample?.content ?? ''
  );
  const [files, setFiles] = useState<UploadedFilePart[]>([]);

  const [markdown, setMarkdown] = useState<string>(activeWorksheet?.markdown ?? '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [grabbedBanner, setGrabbedBanner] = useState<string | null>(
    grabbedPage ? grabbedPage.url : null
  );

  const [isStudentMode, setIsStudentMode] = useState(false);
  const [showMasthead, setShowMasthead] = useState(true);
  const [copied, setCopied] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedGrade = useMemo(
    () => GRADE_LEVELS.find((g) => g.id === gradeId) || GRADE_LEVELS[3],
    [gradeId]
  );
  const selectedSubject = useMemo(
    () => MOEYS_SUBJECTS.find((s) => s.code === subjectCode) || MOEYS_SUBJECTS[0],
    [subjectCode]
  );

  // Sync if user opens a saved worksheet from Library
  React.useEffect(() => {
    if (activeWorksheet) {
      setGradeId(activeWorksheet.gradeId);
      setSubjectCode(activeWorksheet.subjectCode);
      setTitle(activeWorksheet.title);
      setChapter(activeWorksheet.chapter);
      setMarkdown(activeWorksheet.markdown);
      setErrorMsg(null);
      setGrabbedBanner(null);
    }
  }, [activeWorksheet]);

  React.useEffect(() => {
    if (initialSample) {
      setGradeId(initialSample.gradeId);
      setSubjectCode(initialSample.subjectCode);
      setTitle(initialSample.title);
      setChapter(initialSample.chapter);
      setNotes(initialSample.notes);
      setLessonText(initialSample.content);
      setGrabbedBanner(null);
    }
  }, [initialSample]);

  React.useEffect(() => {
    if (grabbedPage && grabbedPage.text) {
      setTitle(grabbedPage.title || 'មេរៀនដកស្រង់ពីវេបសាយ');
      setLessonText(grabbedPage.text);
      setChapter('');
      setMarkdown('');
      setErrorMsg(null);
      setGrabbedBanner(grabbedPage.url || 'ទំព័រវេបសាយបច្ចុប្បន្ន');
    }
  }, [grabbedPage]);

  React.useEffect(() => {
    if (focusUpload && fileInputRef.current) {
      fileInputRef.current.focus();
    }
  }, [focusUpload]);

  const handleLoadSample = (sample: SampleLesson) => {
    setGradeId(sample.gradeId);
    setSubjectCode(sample.subjectCode);
    setTitle(sample.title);
    setChapter(sample.chapter);
    setNotes(sample.notes);
    setLessonText(sample.content);
    setErrorMsg(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;
    setErrorMsg(null);

    for (const file of selected) {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text();
        setLessonText((prev) => (prev ? `${prev}\n\n${text}` : text));
        continue;
      }

      if (files.length >= 3) {
        setErrorMsg('អាចបង្ហោះឯកសារ PDF ឬរូបភាពបានអតិបរមា ៣ ឯកសារប៉ុណ្ណោះ។');
        break;
      }

      if (file.size > 8 * 1024 * 1024) {
        setErrorMsg(`ឯកសារ "${file.name}" មានទំហំធំជាង 8MB។`);
        continue;
      }

      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || '');
          resolve(res.split(',')[1] || '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setFiles((prev) => [
        ...prev.slice(0, 2),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'application/pdf',
          size: file.size,
          dataBase64: base64,
        },
      ]);
    }
    e.target.value = '';
  };

  const handleGenerate = async () => {
    if (!title.trim()) {
      setErrorMsg('សូមបញ្ចូល «ចំណងជើង / ប្រធានបទមេរៀន» ជាមុនសិន។');
      return;
    }
    if (!lessonText.trim() && files.length === 0) {
      setErrorMsg('សូមបញ្ចូលអត្ថបទមេរៀន ឬបង្ហោះឯកសារ PDF/រូបភាព យ៉ាងតិច ១។');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    setMarkdown('');
    setIsStudentMode(false);

    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = '';
    let usedMode: 'gemini' | 'demo' = 'demo';

    const streamClientDemo = async () => {
      usedMode = 'demo';
      const fallbackMd = buildClientDemoWorksheetMarkdown({
        subjectName: selectedSubject.nameKm,
        subjectCode: selectedSubject.code,
        gradeKm: selectedGrade.gradeKm,
        cycleKm: selectedGrade.cycleKm,
        ageKm: selectedGrade.ageKm,
        title: title.trim(),
        chapter: chapter.trim(),
        lessonText: lessonText.trim(),
      });
      const chunks = fallbackMd.match(/.{1,60}(\s|$)/gs) || [fallbackMd];
      for (const chunk of chunks) {
        if (controller.signal.aborted) break;
        accumulated += chunk;
        setMarkdown(accumulated);
        await new Promise((r) => setTimeout(r, 15));
      }
    };

    try {
      if (geminiApiKey.trim()) {
        // Direct Google Gemini REST API streaming (works natively in Edge Extension & Web)
        usedMode = 'gemini';
        await streamWorksheetFromGeminiDirect({
          apiKey: geminiApiKey,
          model: geminiModel || 'gemini-2.5-flash',
          subjectName: selectedSubject.nameKm,
          subjectCode: selectedSubject.code,
          gradeKm: selectedGrade.gradeKm,
          cycleKm: selectedGrade.cycleKm,
          ageKm: selectedGrade.ageKm,
          title: title.trim(),
          chapter: chapter.trim(),
          notes: notes.trim(),
          lessonText: lessonText.trim(),
          files: files.map((f) => ({
            name: f.name,
            mimeType: f.mimeType,
            dataBase64: f.dataBase64,
          })),
          signal: controller.signal,
          onChunk: (chunkText) => {
            accumulated += chunkText;
            setMarkdown(accumulated);
          },
        });
      } else if (isRunningAsExtension()) {
        // Standalone Extension without API key yet -> instant Demo Mode
        await streamClientDemo();
      } else {
        // WebApp mode -> try Backend Express Proxy first, fallback to Demo Mode
        const response = await fetch('/api/generate-worksheet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            subjectName: selectedSubject.nameKm,
            subjectCode: selectedSubject.code,
            gradeKm: selectedGrade.gradeKm,
            cycleKm: selectedGrade.cycleKm,
            ageKm: selectedGrade.ageKm,
            title: title.trim(),
            chapter: chapter.trim(),
            notes: notes.trim(),
            lessonText: lessonText.trim(),
            files: files.map((f) => ({
              name: f.name,
              mimeType: f.mimeType,
              dataBase64: f.dataBase64,
            })),
          }),
        });

        if (!response.ok || !response.body) {
          await streamClientDemo();
        } else {
          const reader = response.body.getReader();
          const decoder = new TextDecoder('utf-8');
          let buffer = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const parts = buffer.split('\n\n');
            buffer = parts.pop() || '';

            for (const part of parts) {
              const line = part.trim();
              if (!line.startsWith('data:')) continue;
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;
              try {
                const evt = JSON.parse(jsonStr);
                if (evt.type === 'meta' && evt.mode) {
                  usedMode = evt.mode;
                } else if (evt.type === 'chunk' && evt.text) {
                  accumulated += evt.text;
                  setMarkdown(accumulated);
                } else if (evt.type === 'error') {
                  setErrorMsg(evt.message || 'មានបញ្ហាក្នុងការបង្កើតសន្លឹកកិច្ចការ');
                }
              } catch {
                // ignore partial JSON
              }
            }
          }
        }
      }

      if (accumulated.trim()) {
        onSaveWorksheet({
          id: `ws-${Date.now()}`,
          title: title.trim(),
          chapter: chapter.trim(),
          gradeId,
          subjectCode,
          markdown: accumulated,
          schoolName,
          academicYear,
          createdAt: new Date().toISOString(),
          isDemo: usedMode === 'demo',
        });
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMsg((err as Error).message || 'ការបង្កើតត្រូវបានផ្អាក');
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
  };

  const displayedMarkdown = useMemo(() => {
    if (!markdown) return '';
    return isStudentMode ? stripAnswerKeyForStudent(markdown) : markdown;
  }, [markdown, isStudentMode]);

  const renderedHtml = useMemo(() => {
    if (!displayedMarkdown) return '';
    return renderMarkdownToHtml(displayedMarkdown);
  }, [displayedMarkdown]);

  const handleCopy = async () => {
    if (!displayedMarkdown) return;
    await navigator.clipboard.writeText(displayedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportWord = () => {
    if (!renderedHtml) return;
    const suffix = isStudentMode ? 'ច្បាប់សិស្ស' : 'ច្បាប់គ្រូ';
    exportToWordDoc({
      filename: `${title || 'worksheet'}-${suffix}`,
      renderedHtml,
      showMasthead,
      isStudentMode,
      schoolName,
      academicYear,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (40-42% -> 5 cols): Input Workspace */}
        <div className="no-print lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                បញ្ចូលខ្លឹមសារមេរៀន
              </h2>
              <p className="text-xs text-slate-400">
                បង្កើតសន្លឹកកិច្ចការ ១០ សំណួរ (២០ ពិន្ទុ) តាមលំដាប់ Bloom
              </p>
            </div>
          </div>

          {grabbedBanner && (
            <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2">
              <span className="truncate">
                បានដកស្រង់អត្ថបទពី៖ <strong>{grabbedBanner}</strong>
              </span>
              <button
                type="button"
                onClick={() => setGrabbedBanner(null)}
                className="shrink-0 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!geminiApiKey.trim() && isRunningAsExtension() && (
            <div className="flex items-center justify-between gap-2 text-xs bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
              <span>កំពុងប្រើ Demo Mode (មិនទាន់ដាក់ Gemini API Key)</span>
              <button
                type="button"
                onClick={onOpenSettings}
                className="shrink-0 font-bold underline cursor-pointer"
              >
                ដាក់ API Key
              </button>
            </div>
          )}

          {/* Sample Lesson Quick Pills */}
          <div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#7C3AED]" />
              គំរូមេរៀនស្រាប់ (ចុចដើម្បីបំពេញ)៖
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_LESSONS.map((s) => {
                const subj = MOEYS_SUBJECTS.find((sub) => sub.code === s.subjectCode);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleLoadSample(s)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-[#7C3AED] dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition cursor-pointer"
                  >
                    {subj?.nameKm} · {GRADE_LEVELS.find((g) => g.id === s.gradeId)?.gradeKm}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grade & Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                កម្រិតថ្នាក់ (៧–១២)
              </label>
              <select
                value={gradeId}
                onChange={(e) => setGradeId(Number(e.target.value))}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.gradeKm} ({g.ageKm})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                មុខវិជ្ជា (MoEYS S01–S13)
              </label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              >
                {MOEYS_SUBJECTS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} {s.nameKm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title & Chapter */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                ចំណងជើង / ប្រធានបទមេរៀន <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ឧ. រស្មីសំយោគក្នុងរុក្ខជាតិបៃតង..."
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  ជំពូក / មេរៀនទី (ជម្រើស)
                </label>
                <input
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="ឧ. ជំពូកទី៣ · មេរៀនទី២"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  កំណត់សម្គាល់គ្រូ (ជម្រើស)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ឧ. ផ្ដោតលើរូបមន្ត..."
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                />
              </div>
            </div>
          </div>

          {/* Lesson Text */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              ខ្លឹមសារមេរៀន (បិទភ្ជាប់អត្ថបទ ឬបង្ហោះ .txt)
            </label>
            <textarea
              rows={7}
              value={lessonText}
              onChange={(e) => setLessonText(e.target.value)}
              placeholder="បិទភ្ជាប់ខ្លឹមសារមេរៀននៅទីនេះ... AI នឹងដកស្រង់ចេញពីអត្ថបទនេះ ១០០%។"
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] leading-relaxed"
            />
          </div>

          {/* Multi-modal Upload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                ឯកសារភ្ជាប់ (.txt, PDF, រូបភាព PNG/JPG/WebP)
              </span>
              <span className="text-[11px] text-slate-400">{files.length}/3 ឯកសារ</span>
            </div>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-purple-200 dark:border-purple-900 rounded-xl p-3 text-xs text-slate-500 dark:text-slate-400 hover:border-[#7C3AED] hover:bg-purple-50/40 dark:hover:bg-purple-950/20 cursor-pointer transition">
              <Upload className="w-4 h-4 text-[#7C3AED]" />
              <span>ចុចដើម្បីជ្រើសរើសឯកសារ .txt, PDF ឬរូបភាពទំព័រសៀវភៅ</span>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".txt,.pdf,image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {files.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800"
                  >
                    <span className="truncate font-medium">
                      {f.name} ({(f.size / 1024).toFixed(0)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((item) => item.id !== f.id))}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Generate / Stop Actions */}
          <div className="pt-1 flex gap-2">
            {!isGenerating ? (
              <button
                type="button"
                onClick={handleGenerate}
                className="w-full flex items-center justify-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold py-3 px-4 rounded-xl shadow-sm transition cursor-pointer text-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>បង្កើតសន្លឹកកិច្ចការ ១០ សំណួរ</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl shadow-sm transition cursor-pointer text-sm"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>បញ្ឈប់ការបង្កើត</span>
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (58-60% -> 7 cols): A4 Paper Preview & Export */}
        <div className="lg:col-span-7 space-y-4">
          {/* Action Toolbar */}
          <div className="no-print bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsStudentMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer ${
                  isStudentMode
                    ? 'bg-emerald-600 text-white'
                    : 'bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300'
                }`}
              >
                {isStudentMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{isStudentMode ? 'ច្បាប់សិស្ស (លាក់ចម្លើយ)' : 'ច្បាប់គ្រូ (មានចម្លើយ)'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMasthead((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition cursor-pointer ${
                  showMasthead
                    ? 'border-[#7C3AED] text-[#7C3AED] bg-purple-50/40 dark:bg-purple-950/30'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>ក្បាល MoEYS</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!markdown}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'បានចម្លង' : 'ចម្លង Markdown'}</span>
              </button>

              <button
                type="button"
                disabled={!markdown}
                onClick={handleExportWord}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Word (.doc)</span>
              </button>

              <button
                type="button"
                disabled={!markdown}
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white disabled:opacity-40 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>បោះពុម្ព A4 / PDF</span>
              </button>
            </div>
          </div>

          {/* A4 Paper Sheet */}
          <div className="print-only-sheet bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-8 md:p-10 min-h-[760px]">
            {/* Official MoEYS Masthead */}
            {showMasthead && (
              <div className="grid grid-cols-2 gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-700 text-xs">
                <div className="space-y-0.5 text-slate-700 dark:text-slate-200">
                  <div className="font-bold">ក្រសួងអប់រំ យុវជន និងកីឡា</div>
                  <div>{schoolName}</div>
                  <div>ឆ្នាំសិក្សា៖ {academicYear}</div>
                </div>
                <div className="text-center font-serif-km text-slate-800 dark:text-slate-100 space-y-0.5">
                  <div className="font-bold">ព្រះរាជាណាចក្រកម្ពុជា</div>
                  <div className="font-bold">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
                  <div className="text-slate-400">~ ~ ~</div>
                </div>
              </div>
            )}

            {/* Student Info Box (Auto-shown in Student Edition) */}
            {isStudentMode && (
              <div className="mb-5 p-3 rounded-xl border border-slate-300 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/50">
                <span>ឈ្មោះសិស្ស៖ ...................................</span>
                <span>ថ្នាក់៖ .............</span>
                <span>កាលបរិច្ឆេទ៖ ...................</span>
                <span className="font-bold">ពិន្ទុ៖ ...... / ២០</span>
              </div>
            )}

            {!markdown && !isGenerating ? (
              <div className="h-[520px] flex flex-col items-center justify-center text-center space-y-3 text-slate-400">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-[#7C3AED] flex items-center justify-center">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  ផ្ទាំងក្រដាស A4 បង្ហាញសន្លឹកកិច្ចការ
                </div>
                <p className="text-xs max-w-md leading-relaxed">
                  សូមជ្រើសរើសគំរូមេរៀននៅខាងឆ្វេង ឬបិទភ្ជាប់ខ្លឹមសារមេរៀនរបស់អ្នក រួចចុចប៊ូតុង{' '}
                  <strong className="text-[#7C3AED]">«បង្កើតសន្លឹកកិច្ចការ ១០ សំណួរ»</strong>។
                </p>
              </div>
            ) : (
              <div
                className="khmer-prose text-sm text-slate-800 dark:text-slate-100"
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
