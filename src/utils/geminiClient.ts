export interface ExtensionSettings {
  geminiApiKey: string;
  geminiModel: string;
  teacherName: string;
  schoolName: string;
  academicYear: string;
}

export interface GrabbedPageData {
  title: string;
  url: string;
  text: string;
  grabbedAt: number;
}

export interface DirectGenerateParams {
  apiKey: string;
  model: string;
  subjectName: string;
  subjectCode: string;
  gradeKm: string;
  cycleKm: string;
  ageKm: string;
  title: string;
  chapter?: string;
  notes?: string;
  lessonText?: string;
  files?: Array<{ name: string; mimeType: string; dataBase64: string }>;
  signal?: AbortSignal;
  onChunk: (text: string) => void;
}

const SETTINGS_STORAGE_KEY = 'moeys_studio_settings_v1';

export const DEFAULT_SETTINGS: ExtensionSettings = {
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  teacherName: 'គ្រូ ចំរុង',
  schoolName: 'វិទ្យាល័យ ហ៊ុន សែន',
  academicYear: '២០២៥-២០២៦',
};

export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (លឿន & ឆ្លាត — ណែនាំ)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (វិភាគស៊ីជម្រៅ)' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (សន្សំសំចៃ)' },
];

// Minimal runtime check for Chrome/Edge Extension APIs
interface ChromeStorageArea {
  get: (keys: string | string[], cb: (items: Record<string, unknown>) => void) => void;
  set: (items: Record<string, unknown>, cb?: () => void) => void;
  remove: (keys: string | string[], cb?: () => void) => void;
}

function getChromeStorage(): ChromeStorageArea | null {
  const g = globalThis as unknown as {
    chrome?: { storage?: { local?: ChromeStorageArea }; runtime?: { id?: string } };
  };
  if (g.chrome?.runtime?.id && g.chrome?.storage?.local) {
    return g.chrome.storage.local;
  }
  return null;
}

export function isRunningAsExtension(): boolean {
  const g = globalThis as unknown as { chrome?: { runtime?: { id?: string } } };
  return Boolean(g.chrome?.runtime?.id);
}

export async function loadSettings(): Promise<ExtensionSettings> {
  const storage = getChromeStorage();
  if (storage) {
    return new Promise((resolve) => {
      storage.get([SETTINGS_STORAGE_KEY], (items) => {
        const saved = items?.[SETTINGS_STORAGE_KEY] as Partial<ExtensionSettings> | undefined;
        resolve({ ...DEFAULT_SETTINGS, ...(saved || {}) });
      });
    });
  }

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }

  const storage = getChromeStorage();
  if (storage) {
    await new Promise<void>((resolve) => {
      storage.set({ [SETTINGS_STORAGE_KEY]: settings }, () => resolve());
    });
  }
}

export async function consumeGrabbedPage(): Promise<GrabbedPageData | null> {
  const storage = getChromeStorage();
  if (!storage) return null;

  return new Promise((resolve) => {
    storage.get(['moeys_grabbed_page'], (items) => {
      const data = items?.moeys_grabbed_page as GrabbedPageData | undefined;
      if (data && data.text) {
        storage.remove('moeys_grabbed_page', () => resolve(data));
      } else {
        resolve(null);
      }
    });
  });
}

export function buildMoeysSystemPrompt(ctx: {
  subjectName: string;
  subjectCode: string;
  gradeKm: string;
  cycleKm: string;
  ageKm: string;
}): string {
  return `You are a Senior Pedagogical Technical Assistant for Secondary Education in Cambodia (MoEYS), supporting ${ctx.subjectName} (${ctx.subjectCode}) — ${ctx.gradeKm} (${ctx.cycleKm}, ${ctx.ageKm}).
Rules:
1. Respond strictly in formal, respectful, academic Khmer Unicode. NEVER output Thai script or corrupted characters.
2. Rely EXCLUSIVELY on the provided lesson text, PDF document, or textbook image(s). Do NOT invent facts outside the source material.
3. Output clean Markdown directly (do NOT wrap the whole response in a code fence).
4. Generate a standardized 10-Question Bloom's Taxonomy Assessment Worksheet totaling 20 points:
   - Header Info: មុខវិជ្ជា, កម្រិតសិក្សា, ប្រធានបទ/ចំណងជើងមេរៀន, សេចក្ដីណែនាំទូទៅ និងពិន្ទុសរុប (២០ ពិន្ទុ).
   - សំណួរទី១ [កម្រិតចងចាំ] True/False (១ ពិន្ទុ) with \`[ ] ត្រូវ (True)\` \`[ ] ខុស (False)\`
   - សំណួរទី២ [កម្រិតចងចាំ] Fill-in-the-blank (១ ពិន្ទុ) using \`{បំពេញចន្លោះ}\`
   - សំណួរទី៣ [កម្រិតយល់ដឹង] Comprehension True/False (១ ពិន្ទុ)
   - សំណួរទី៤ [កម្រិតយល់ដឹង] Single-choice MCQ 4 options ក-ឃ (១ ពិន្ទុ)
   - សំណួរទី៥ [កម្រិតអនុវត្ត] Practical scenario Single-choice MCQ 4 options ក-ឃ (១ ពិន្ទុ)
   - សំណួរទី៦ [កម្រិតវិភាគ] Multi-select MCQ 4 options ក-ឃ with 3 [ត្រូវ] and 1 [ខុស] (១ ពិន្ទុ)
   - សំណួរទី៧ [កម្រិតវាយតម្លៃ] Evaluative Multi-select MCQ 4 options ក-ឃ with 3 [ត្រូវ] and 1 [ខុស] (១ ពិន្ទុ)
   - សំណួរទី៨ [កម្រិតវាយតម្លៃ] Matching Markdown table: ក្រឡោន A (១, ២, ៣) and shuffled ក្រឡោន B (ក, ខ, គ) (៣ ពិន្ទុ)
   - សំណួរទី៩ [កម្រិតបង្កើតថ្មី] Short creative response prompt + 5-point rubric (៥ ពិន្ទុ)
   - សំណួរទី១០ [កម្រិតបង្កើតថ្មី] Extended synthesis/solution prompt + model outline & 5-point rubric (៥ ពិន្ទុ)
5. Immediately below EVERY question, include two lines starting with:
   - **ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ...
   - **ការពន្យល់ហេតុផល (Rationale)៖** ...`;
}

function buildEndpoints(model: string, streaming: boolean): string[] {
  const m = encodeURIComponent(model || 'gemini-2.5-flash');
  const suffix = streaming ? ':streamGenerateContent?alt=sse' : ':generateContent';
  return [
    `https://generativelanguage.googleapis.com/v1beta/models/${m}${suffix}`,
    `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${m}${suffix}`,
  ];
}

export async function testGeminiApiKey(
  apiKey: string,
  model = 'gemini-2.5-flash'
): Promise<{ ok: boolean; message: string }> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return { ok: false, message: 'សូមបញ្ចូល Gemini API Key ជាមុនសិន។' };
  }

  const endpoints = buildEndpoints(model, false);
  let lastError = '';

  for (let i = 0; i < endpoints.length; i++) {
    const endpoint = endpoints[i];
    const surfaceName = i === 0 ? 'Google AI Studio' : 'Vertex AI Express';
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmed,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'ឆ្លើយតែពាក្យ «ជោគជ័យ»' }] }],
          generationConfig: { maxOutputTokens: 16 },
        }),
      });

      if (resp.ok) {
        return { ok: true, message: `តភ្ជាប់ជោគជ័យជាមួយ ${model} (${surfaceName})!` };
      }

      const errData = await resp.json().catch(() => null);
      const errMsg = errData?.error?.message || `HTTP ${resp.status}`;
      lastError = `${surfaceName}: ${errMsg}`;

      // If 401/403 on AI Studio and key starts with AQ., try Vertex AI Express endpoint
      if (i === 0 && (resp.status === 401 || resp.status === 403) && trimmed.startsWith('AQ.')) {
        continue;
      }
      return { ok: false, message: `API Key មិនត្រឹមត្រូវ ឬមានបញ្ហា៖ ${errMsg}` };
    } catch (err) {
      lastError = (err as Error).message;
    }
  }

  return {
    ok: false,
    message: `មិនអាចភ្ជាប់ទៅ Google Gemini API៖ ${lastError}`,
  };
}

export async function streamWorksheetFromGeminiDirect(
  params: DirectGenerateParams
): Promise<string> {
  const {
    apiKey,
    model,
    subjectName,
    subjectCode,
    gradeKm,
    cycleKm,
    ageKm,
    title,
    chapter,
    notes,
    lessonText,
    files = [],
    signal,
    onChunk,
  } = params;

  const systemInstruction = buildMoeysSystemPrompt({
    subjectName,
    subjectCode,
    gradeKm,
    cycleKm,
    ageKm,
  });

  const textPrompt = [
    `ចំណងជើង / ប្រធានបទមេរៀន៖ ${title}`,
    chapter ? `ជំពូក / មេរៀនទី៖ ${chapter}` : '',
    notes ? `កំណត់សម្គាល់ពិសេសរបស់គ្រូ៖ ${notes}` : '',
    lessonText ? `\nខ្លឹមសារមេរៀន៖\n${lessonText}` : '',
    files.length > 0
      ? `\nសូមវិភាគឯកសារ/រូបភាពមេរៀនចំនួន ${files.length} ដែលបានភ្ជាប់មកជាមួយ ហើយបង្កើតសន្លឹកកិច្ចការ ១០ សំណួរ (២០ ពិន្ទុ) ដោយផ្អែកលើខ្លឹមសារទាំងនោះ ១០០%។`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const parts: Array<
    { text: string } | { inline_data: { mime_type: string; data: string } }
  > = [{ text: textPrompt }];

  for (const f of files.slice(0, 3)) {
    if (f?.dataBase64 && f?.mimeType) {
      parts.push({
        inline_data: {
          mime_type: f.mimeType,
          data: f.dataBase64,
        },
      });
    }
  }

  const trimmedKey = apiKey.trim();
  const payload = JSON.stringify({
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: 0.35,
    },
  });

  const endpoints = buildEndpoints(model || 'gemini-2.5-flash', true);
  let response: Response | null = null;
  let lastErrMsg = '';

  for (let i = 0; i < endpoints.length; i++) {
    const resp = await fetch(endpoints[i], {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      signal,
      body: payload,
    });

    if (resp.ok && resp.body) {
      response = resp;
      break;
    }

    const errJson = await resp.json().catch(() => null);
    lastErrMsg =
      errJson?.error?.message || `Google Gemini API បដិសេធសំណើ (HTTP ${resp.status})`;

    if (i === 0 && (resp.status === 401 || resp.status === 403) && trimmedKey.startsWith('AQ.')) {
      continue;
    }
    throw new Error(lastErrMsg);
  }

  if (!response || !response.body) {
    throw new Error(lastErrMsg || 'មិនអាចតភ្ជាប់ទៅ Google Gemini API បានទេ');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const candidates = parsed?.candidates;
        const candidateParts = candidates?.[0]?.content?.parts;
        if (Array.isArray(candidateParts)) {
          for (const p of candidateParts) {
            if (typeof p?.text === 'string' && p.text) {
              fullText += p.text;
              onChunk(p.text);
            }
          }
        }
      } catch {
        // ignore partial JSON chunk
      }
    }
  }

  return fullText;
}
