# MOEYS Studio — Microsoft Edge Extension & WebApp (១០ សំណួរ = ២០ ពិន្ទុ)

កម្មវិធីបន្ថែម **Microsoft Edge Extension (Manifest V3)** និង WebApp AI សម្រាប់គ្រូបង្រៀនកម្រិតមធ្យមសិក្សា (ថ្នាក់ទី៧–១២, MoEYS) បង្កើតសន្លឹកកិច្ចការ ១០ សំណួរតាម **Bloom's Taxonomy** ដោយប្រើ **Google Gemini API**។

## មុខងារពិសេសក្នុង Microsoft Edge Extension
- **បើកប្រើភ្លាមពីជ្រុងខាងលើស្ដាំនៃ Edge**៖ មាន Popup រហ័ស, ផ្ទាំងពេញអេក្រង់ (Full Studio) និង **Side Panel** (អានមេរៀនផង បង្កើតសំណួរផង)។
- **ដកស្រង់អត្ថបទពីទំព័រវេបសាយ (Grab Page / Right-Click)**៖ គូសជ្រើសរើសអត្ថបទលើវេបសាយណាមួយ រួចចុច Right-Click → **«បង្កើតសន្លឹកកិច្ចការ MOEYS ពីអត្ថបទនេះ»**។
- **Gemini AI ពិតប្រាកដ & Demo Mode**៖ បញ្ចូល `GEMINI_API_KEY` របស់អ្នកនៅក្នុងផ្ទាំង **ការកំណត់ (Settings)** ដើម្បីប្រើ Gemini 2.5 Flash / Pro ផ្ទាល់ពី Edge (រក្សាទុកជាសម្ងាត់តែក្នុង Browser របស់អ្នក)។
- **គាំទ្រពហុទម្រង់ (Multi-Modal)**៖ អត្ថបទ, `.txt`, **PDF**, និង **រូបភាពទំព័រសៀវភៅ (PNG, JPG, WebP)**។
- **ច្បាប់គ្រូ ↔ ច្បាប់សិស្ស & នាំចេញ**៖ លាក់ចម្លើយ/ហេតុផល បំប្លែង `{...}` ទៅជាបន្ទាត់ចុចៗ, Copy Markdown, ទាញយក **Word (`.doc`)** និង **បោះពុម្ព A4 / Save PDF**។

## របៀបតម្លើងក្នុង Microsoft Edge (មិនបាច់ប្រើ Terminal)
1. ទាញយកឯកសារ `moeys-studio-edge-extension.zip` ពីផ្នែក **Releases** នៃ Repository នេះ។
2. ចុចស្ដាំលើឯកសារ `.zip` → **Extract All...** ដើម្បីពន្លាជាថត។
3. បើក Microsoft Edge រួចវាយ **`edge://extensions`** ក្នុងប្រអប់អាសយដ្ឋាន។
4. បើកកុងតាក់ **Developer mode** (នៅខាងឆ្វេង)។
5. ចុច **Load unpacked** រួចជ្រើសរើសថតដែលបានពន្លា (ថតដែលមាន `manifest.json`)។
6. ចុចរូប Puzzle នៅជ្រុងខាងលើស្ដាំ Edge រួចចុចភ្នែក/Pin **MOEYS Studio** ឱ្យបង្ហាញលើ Toolbar ជាការស្រេច!

## របៀប Build Extension ដោយខ្លួនឯង (សម្រាប់អ្នកអភិវឌ្ឍន៍)
```bash
npm install
npm run build:extension
# លទ្ធផល Extension នៅក្នុងថត dist-extension/
```
