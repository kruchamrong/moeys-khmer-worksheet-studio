# MOEYS Studio — ឧបករណ៍បង្កើតសន្លឹកកិច្ចការវាយតម្លៃសិស្ស (១០ សំណួរ = ២០ ពិន្ទុ)

កម្មវិធីវេបសាយ AI សម្រាប់គ្រូបង្រៀនកម្រិតមធ្យមសិក្សា (ថ្នាក់ទី៧–១២, MoEYS) បង្កើតសន្លឹកកិច្ចការ ១០ សំណួរតាម **Bloom's Taxonomy** ដោយប្រើ **Google Gemini API (`@google/genai`)**។

## មុខងារសំខាន់ៗ
- **Dashboard ទំនើបដូច Wayground**៖ មានទំព័រដើម, ផ្ទាំងបង្កើត ២ ជួរឈរ, បណ្ណាល័យសន្លឹកកិច្ចការ, មគ្គុទ្ទេសក៍ Bloom និងការកំណត់សាលា។
- **គាំទ្រពហុទម្រង់ (Multi-Modal)**៖ អត្ថបទមេរៀន, `.txt`, **PDF**, និង **រូបភាពទំព័រសៀវភៅ (PNG, JPG, WebP)**។
- **ច្បាប់គ្រូ ↔ ច្បាប់សិស្ស**៖ លាក់ `ចម្លើយត្រឹមត្រូវ` / `ការពន្យល់ហេតុផល` និងបំប្លែង `{...}` ទៅជាបន្ទាត់ចុចៗដោយស្វ័យប្រវត្តិ។
- **នាំចេញឯកសារ**៖ Copy Markdown, Word (`.doc`) ខ្នាត A4, និង Print / Save PDF។

## របៀបបង្ហោះឡើងអ៊ីនធឺណិត (Deploy Online ដោយឥតគិតថ្លៃលើ Render)
1. ចូលទៅកាន់ [render.com](https://render.com) ហើយភ្ជាប់ជាមួយគណនី GitHub របស់អ្នក។
2. ចុច **New +** → **Blueprint** (ឬ **Web Service**) រួចជ្រើសរើស Repository នេះ (`moeys-khmer-worksheet-studio`)។
3. នៅត្រង់ **Environment Variables** សូមបន្ថែម៖
   - `GEMINI_API_KEY` = កូដ API Key របស់អ្នកពី [Google AI Studio](https://aistudio.google.com/apikey)
4. ចុច **Deploy** ជាការស្រេច! អ្នកនឹងទទួលបានតំណ URL (`https://....onrender.com`) សម្រាប់ប្រើប្រាស់គ្រប់ទីកន្លែង។

## របៀបដំណើរការលើកុំព្យូទ័រផ្ទាល់ (Local)
```bash
npm install
cp .env.example .env   # រួចបញ្ចូល GEMINI_API_KEY ក្នុង .env
npm run dev
```
