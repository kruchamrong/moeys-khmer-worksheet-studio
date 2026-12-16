import { marked } from 'marked';
import { WorksheetRecord } from '../data/moeys';

const STORAGE_KEY = 'moeys_khmer_worksheets_v1';

/**
 * Strips teacher-only Answer Key, Rationale, Rubric, and Model Outline sections
 * and converts {blank} placeholders into dotted lines for the Student Edition.
 */
export function stripAnswerKeyForStudent(markdown: string): string {
  const lines = markdown.split('\n');
  const result: string[] = [];
  let skippingAnswerBlock = false;

  const answerStartRegex =
    /^\s*(?:[-*•]\s*)?(?:\*\*)?(?:ចម្លើយត្រឹមត្រូវ|ការពន្យល់ហេតុផល|Key Answer|Rationale|គោលការណ៍ដាក់ពិន្ទុ|លក្ខណៈវិនិច្ឆ័យដាក់ពិន្ទុ|គម្រោងចម្លើយគំរូ|គំរូចម្លើយ)/i;

  const nextSectionRegex =
    /^\s*(?:#{1,4}\s+|(?:\*\*)?សំណួរទី\s*[០-៩0-9]+|---+\s*$)/;

  for (const line of lines) {
    if (skippingAnswerBlock) {
      if (nextSectionRegex.test(line)) {
        skippingAnswerBlock = false;
        result.push(line);
      }
      continue;
    }

    if (answerStartRegex.test(line)) {
      skippingAnswerBlock = true;
      continue;
    }

    // Replace {បំពេញចន្លោះ} or {...} with dotted writing lines
    const cleanedLine = line.replace(/\{[^}]+\}/g, '........................................');
    result.push(cleanedLine);
  }

  return result.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function renderMarkdownToHtml(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true, breaks: true }) as string;
}

export function exportToWordDoc(options: {
  filename: string;
  renderedHtml: string;
  showMasthead: boolean;
  isStudentMode: boolean;
  schoolName: string;
  academicYear: string;
}) {
  const { filename, renderedHtml, showMasthead, isStudentMode, schoolName, academicYear } = options;

  const mastheadHtml = showMasthead
    ? `
      <table style="width:100%; border:none; border-collapse:collapse; margin-bottom:12px;">
        <tr>
          <td style="width:50%; border:none; text-align:left; vertical-align:top; font-family:'Khmer OS Siemreap','Kantumruy Pro',sans-serif; font-size:11pt;">
            <div><strong>ក្រសួងអប់រំ យុវជន និងកីឡា</strong></div>
            <div>${schoolName || 'វិទ្យាល័យ ........................'}</div>
            <div>ឆ្នាំសិក្សា៖ ${academicYear || '២០២៥-២០២៦'}</div>
          </td>
          <td style="width:50%; border:none; text-align:center; vertical-align:top; font-family:'Khmer OS Muol Light','Noto Serif Khmer',serif; font-size:11pt;">
            <div><strong>ព្រះរាជាណាចក្រកម្ពុជា</strong></div>
            <div><strong>ជាតិ សាសនា ព្រះមហាក្សត្រ</strong></div>
            <div style="font-size:10pt;">~ ~ ~</div>
          </td>
        </tr>
      </table>
    `
    : '';

  const studentBoxHtml = isStudentMode
    ? `
      <div style="border:1px solid #334155; padding:8px 12px; margin-bottom:14px; font-family:'Khmer OS Siemreap','Kantumruy Pro',sans-serif; font-size:11pt;">
        ឈ្មោះសិស្ស៖ ......................................... &nbsp;|&nbsp;
        ថ្នាក់៖ ............. &nbsp;|&nbsp;
        កាលបរិច្ឆេទ៖ ..................... &nbsp;|&nbsp;
        ពិន្ទុ៖ ........ / ២០
      </div>
    `
    : '';

  const fullHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${filename}</title>
        <style>
          @page { size: A4; margin: 1.8cm 1.6cm; }
          body {
            font-family: "Khmer OS Siemreap", "Kantumruy Pro", sans-serif;
            font-size: 11pt;
            line-height: 1.8;
            color: #111827;
          }
          h1, h2, h3 {
            font-family: "Khmer OS Muol Light", "Noto Serif Khmer", serif;
            color: #1e1b4b;
            margin-top: 12px;
            margin-bottom: 6px;
          }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; }
          th { background-color: #f3f0ff; }
          hr { border: none; border-top: 1px dashed #94a3b8; margin: 12px 0; }
        </style>
      </head>
      <body>
        ${mastheadHtml}
        ${studentBoxHtml}
        ${renderedHtml}
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function loadSavedWorksheets(): WorksheetRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWorksheetToStorage(record: WorksheetRecord): WorksheetRecord[] {
  const existing = loadSavedWorksheets();
  const filtered = existing.filter((item) => item.id !== record.id);
  const updated = [record, ...filtered].slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteWorksheetFromStorage(id: string): WorksheetRecord[] {
  const existing = loadSavedWorksheets();
  const updated = existing.filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function buildClientDemoWorksheetMarkdown(input: {
  subjectName: string;
  subjectCode: string;
  gradeKm: string;
  cycleKm: string;
  ageKm: string;
  title: string;
  chapter?: string;
  lessonText?: string;
}): string {
  const snippet =
    (input.lessonText || '')
      .split(/[.។\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15)[0] ||
    `ខ្លឹមសារមេរៀនស្ដីពី «${input.title}»`;

  const chapterLine = input.chapter ? ` (${input.chapter})` : '';

  return `# សន្លឹកកិច្ចការវាយតម្លៃសិស្ស

- **មុខវិជ្ជា៖** ${input.subjectName} (${input.subjectCode})
- **កម្រិតសិក្សា៖** ${input.gradeKm} (${input.cycleKm} · ${input.ageKm})
- **ប្រធានបទ / ចំណងជើងមេរៀន៖** ${input.title}${chapterLine}
- **សេចក្ដីណែនាំទូទៅ និងពិន្ទុសរុប៖** អានខ្លឹមសារមេរៀនដោយយកចិត្តទុកដាក់ រួចឆ្លើយសំណួរទាំង ១០ ខាងក្រោមឱ្យបានត្រឹមត្រូវ។ **(ពិន្ទុសរុប៖ ២០ ពិន្ទុ)**

---

### សំណួរទី១ \`[កម្រិតចងចាំ]\` (១ ពិន្ទុ)
ចូរពិនិត្យឃ្លាខាងក្រោម ហើយគូសសញ្ញា ✓ លើប្រអប់ដែលត្រឹមត្រូវ៖
«${snippet}»

- [ ] ត្រូវ (True)
- [ ] ខុស (False)

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ត្រូវ (True)
**ការពន្យល់ហេតុផល (Rationale)៖** ឃ្លានេះត្រូវបានដកស្រង់ចេញពីខ្លឹមសារដើមនៃមេរៀន «${input.title}» ដោយផ្ទាល់។

---

### សំណួរទី២ \`[កម្រិតចងចាំ]\` (១ ពិន្ទុ)
ចូរបំពេញពាក្យ ឬឃ្លាឱ្យបានត្រឹមត្រូវក្នុងចន្លោះខាងក្រោម៖
ប្រធានបទសំខាន់នៃមេរៀនដែលយើងកំពុងសិក្សាគឺ {${input.title}} ដែលស្ថិតក្នុងមុខវិជ្ជា ${input.subjectName}។

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ${input.title}
**ការពន្យល់ហេតុផល (Rationale)៖** សិស្សត្រូវចងចាំឈ្មោះប្រធានបទ និងបញ្ញត្តិគោលនៃមេរៀនឱ្យបានច្បាស់លាស់។

---

### សំណួរទី៣ \`[កម្រិតយល់ដឹង]\` (១ ពិន្ទុ)
ចូរពិចារណាឃ្លាសង្ខេបខាងក្រោម៖
ការយល់ដឹងអំពីមេរៀន «${input.title}» ជួយឱ្យសិស្សអាចភ្ជាប់ទ្រឹស្ដីទៅនឹងការអនុវត្តជាក់ស្ដែងក្នុងជីវភាពប្រចាំថ្ងៃបាន។

- [ ] ត្រូវ (True)
- [ ] ខុស (False)

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ត្រូវ (True)
**ការពន្យល់ហេតុផល (Rationale)៖** មេរៀននេះមានគោលបំណងបណ្ដុះការយល់ដឹង និងការផ្សារភ្ជាប់ចំណេះដឹងទៅនឹងបរិបទជាក់ស្ដែង។

---

### សំណួរទី៤ \`[កម្រិតយល់ដឹង]\` (១ ពិន្ទុ)
ចូរជ្រើសរើសចម្លើយត្រឹមត្រូវ **តែមួយគត់**៖
តើចំណុចណាមួយដែលបង្ហាញពីខ្លឹមសារស្នូលនៃមេរៀន «${input.title}»?
- ក. ការសិក្សាគោលគំនិតមូលដ្ឋាន និងទំនាក់ទំនងសំខាន់ៗក្នុងមេរៀន
- ខ. ការទន្ទេញចាំមាត់ដោយមិនបាច់យល់ន័យ
- គ. ការបោះបង់ចោលឯកសារមេរៀនដើម
- ឃ. ការប្រើប្រាស់ព័ត៌មានគ្មានប្រភពច្បាស់លាស់

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ក. ការសិក្សាគោលគំនិតមូលដ្ឋាន និងទំនាក់ទំនងសំខាន់ៗក្នុងមេរៀន
**ការពន្យល់ហេតុផល (Rationale)៖** ជម្រើស ក ឆ្លុះបញ្ចាំងពីគោលបំណងសិក្សាពិតប្រាកដនៃអត្ថបទមេរៀន។

---

### សំណួរទី៥ \`[កម្រិតអនុវត្ត]\` (១ ពិន្ទុ)
ចូរជ្រើសរើសចម្លើយត្រឹមត្រូវ **តែមួយគត់** សម្រាប់ស្ថានភាពអនុវត្តខាងក្រោម៖
ប្រសិនបើសិស្សត្រូវបង្ហាញគំរូអនុវត្តជាក់ស្ដែងអំពី «${input.title}» ក្នុងថ្នាក់រៀន តើជំហានដំបូងណាដែលត្រឹមត្រូវជាងគេ?
- ក. កំណត់បញ្ញត្តិសំខាន់ៗពីអត្ថបទមេរៀន រួចរៀបចំឧទាហរណ៍ជាក់ស្ដែង
- ខ. សន្និដ្ឋានលទ្ធផលមុនពេលអានខ្លឹមសារមេរៀន
- គ. ប្រើប្រាស់ទិន្នន័យពីប្រធានបទផ្សេងដែលមិនពាក់ព័ន្ធ
- ឃ. មិនបាច់ពិនិត្យលក្ខខណ្ឌដើមនៃបញ្ហាឡើយ

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ក. កំណត់បញ្ញត្តិសំខាន់ៗពីអត្ថបទមេរៀន រួចរៀបចំឧទាហរណ៍ជាក់ស្ដែង
**ការពន្យល់ហេតុផល (Rationale)៖** ការអនុវត្តត្រូវចាប់ផ្ដើមពីការកំណត់គោលការណ៍ក្នុងមេរៀន មុននឹងយកទៅបកស្រាយលើស្ថានភាពថ្មី។

---

### សំណួរទី៦ \`[កម្រិតវិភាគ]\` (១ ពិន្ទុ)
ចូរជ្រើសរើស **៣ ចម្លើយត្រឹមត្រូវ** (មាន ៣ ជម្រើស \`[ត្រូវ]\` និង ១ ជម្រើស \`[ខុស]\`)៖
ក្នុងការវិភាគខ្លឹមសារ «${input.title}» តើកត្តាណាខ្លះដែលមានទំនាក់ទំនងផ្ទាល់នឹងមេរៀន?
- ក. ការកំណត់ធាតុផ្សំសំខាន់ៗដែលមានចែងក្នុងអត្ថបទមេរៀន
- ខ. ការប្រៀបធៀបហេតុ និងផលផ្អែកលើភស្តុតាងក្នុងមេរៀន
- គ. ការបង្កើតការសន្និដ្ឋានដោយគ្មានទិន្នន័យគាំទ្រពីអត្ថបទ
- ឃ. ការបែងចែកលក្ខណៈខុសគ្នានៃបញ្ញត្តិសំខាន់ៗ

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ក, ខ, ឃ \`[ត្រូវ]\` | គ \`[ខុស]\`
**ការពន្យល់ហេតុផល (Rationale)៖** ជម្រើស ក, ខ និង ឃ សុទ្ធតែជាជំនាញវិភាគផ្អែកលើខ្លឹមសារមេរៀន ចំណែក គ ជាការសន្និដ្ឋានគ្មានមូលដ្ឋាន។

---

### សំណួរទី៧ \`[កម្រិតវាយតម្លៃ]\` (១ ពិន្ទុ)
ចូរជ្រើសរើស **៣ ចម្លើយត្រឹមត្រូវ** (មាន ៣ ជម្រើស \`[ត្រូវ]\` និង ១ ជម្រើស \`[ខុស]\`)៖
តើលក្ខណៈវិនិច្ឆ័យណាខ្លះដែលបង្ហាញពីការវាយតម្លៃត្រឹមត្រូវលើមេរៀន «${input.title}»?
- ក. ផ្ទៀងផ្ទាត់ភាពត្រឹមត្រូវនៃអំណះអំណាងជាមួយអត្ថបទដើម
- ខ. វាយតម្លៃផលប៉ះពាល់ ឬតម្លៃអប់រំនៃខ្លឹមសារមេរៀន
- គ. ផ្ដល់ហេតុផលគរុកោសល្យច្បាស់លាស់គាំទ្រការសម្រេចចិត្ត
- ឃ. ជ្រើសរើសចម្លើយតាមអារម្មណ៍ដោយមិនផ្អែកលើអត្ថបទ

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ក, ខ, គ \`[ត្រូវ]\` | ឃ \`[ខុស]\`
**ការពន្យល់ហេតុផល (Rationale)៖** ការវាយតម្លៃកម្រិត Bloom ទាមទារឱ្យមានលក្ខណៈវិនិច្ឆ័យ និងភស្តុតាងច្បាស់លាស់។

---

### សំណួរទី៨ \`[កម្រិតវាយតម្លៃ]\` (៣ ពិន្ទុ)
ចូរផ្គូផ្គង **ក្រឡោន A** ជាមួយ **ក្រឡោន B** ឱ្យបានត្រឹមត្រូវ៖

| ក្រឡោន A (បញ្ញត្តិ / ចំណុចសំខាន់) | ក្រឡោន B (និយមន័យ / តួនាទី) |
| :--- | :--- |
| ១. គោលគំនិតស្នូលនៃមេរៀន | ក. ការផ្សារភ្ជាប់ចំណេះដឹងទៅនឹងបញ្ហាជីវភាព |
| ២. ភស្តុតាង ឬឧទាហរណ៍ក្នុងអត្ថបទ | ខ. ខ្លឹមសារមូលដ្ឋានដែលត្រូវចងចាំ និងយល់ដឹង |
| ៣. ការអនុវត្តជាក់ស្ដែង | គ. អំណះអំណាងគាំទ្រការបកស្រាយបញ្ញត្តិ |

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖** ១ ➔ ខ , ២ ➔ គ , ៣ ➔ ក
**ការពន្យល់ហេតុផល (Rationale)៖** ការផ្គូផ្គងត្រឹមត្រូវជួយឱ្យសិស្សបញ្ជាក់ពីទំនាក់ទំនងរវាងទ្រឹស្ដី ភស្តុតាង និងការអនុវត្ត។

---

### សំណួរទី៩ \`[កម្រិតបង្កើតថ្មី]\` (៥ ពិន្ទុ)
**សំណួរសរសេរខ្លីបង្កើតគំនិតថ្មី៖**
ផ្អែកលើខ្លឹមសារមេរៀន «${input.title}» ចូរសិស្សស្នើគម្រោងតូចមួយ ឬសកម្មភាពអនុវត្តជាក់ស្ដែង (ប្រវែង ៥–៧ បន្ទាត់) ដែលអាចយកទៅប្រើប្រាស់ក្នុងសាលារៀន ឬសហគមន៍របស់អ្នក។

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖**
- **គោលការណ៍ដាក់ពិន្ទុ (៥ ពិន្ទុ)៖**
  - កំណត់គោលបំណងសកម្មភាពបានច្បាស់លាស់ផ្អែកលើមេរៀន (១.៥ ពិន្ទុ)
  - រៀបរាប់ជំហានអនុវត្តជាក់ស្ដែង និងសមហេតុផល (២ ពិន្ទុ)
  - បង្ហាញលទ្ធផលរំពឹងទុក និងតម្លៃអប់រំ (១.៥ ពិន្ទុ)
**ការពន្យល់ហេតុផល (Rationale)៖** សំណួរនេះវាស់វែងសមត្ថភាពច្នៃប្រឌិត និងការបង្កើតគំនិតថ្មីរបស់សិស្សដោយផ្អែកលើមេរៀន។

---

### សំណួរទី១០ \`[កម្រិតបង្កើតថ្មី]\` (៥ ពិន្ទុ)
**សំណួរសរសេរសំយោគ / បង្កើតដំណោះស្រាយ៖**
ចូរសរសេរអត្ថបទសំយោគខ្លីមួយ (ប្រវែង ១០–១២ បន្ទាត់) ដើម្បីបកស្រាយពីសារៈសំខាន់នៃ «${input.title}» និងស្នើដំណោះស្រាយចំពោះបញ្ហាប្រឈមមួយដែលពាក់ព័ន្ធនឹងខ្លឹមសារមេរៀននេះ។

**ចម្លើយត្រឹមត្រូវ (Key Answer)៖**
- **គំរូចម្លើយ និងលក្ខណៈវិនិច្ឆ័យដាក់ពិន្ទុ (៥ ពិន្ទុ)៖**
  - **សេចក្ដីផ្ដើម (១ ពិន្ទុ)៖** លើកឡើងពីប្រធានបទ និងសារៈសំខាន់នៃមេរៀន។
  - **តួសេចក្ដី (៣ ពិន្ទុ)៖** សំយោគគោលការណ៍មេរៀន រួមជាមួយការវិភាគបញ្ហា និងដំណោះស្រាយជាក់ស្ដែង។
  - **សេចក្ដីបញ្ចប់ (១ ពិន្ទុ)៖** សន្និដ្ឋានសង្ខេប និងសារអប់រំប្រកបដោយអត្ថន័យ។
**ការពន្យល់ហេតុផល (Rationale)៖** វាយតម្លៃសមត្ថភាពសំយោគចំណេះដឹងកម្រិតខ្ពស់ និងការសរសេរប្រកបដោយតក្កវិជ្ជាក្នុងភាសាខ្មែរ។`;
}

