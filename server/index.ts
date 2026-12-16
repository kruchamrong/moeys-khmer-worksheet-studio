import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { buildSystemPrompt } from './systemPrompt.js';
import { buildDemoWorksheetMarkdown } from './demoGenerator.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '30mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiMode: process.env.GEMINI_API_KEY ? 'gemini' : 'demo',
  });
});

interface IncomingFilePart {
  name: string;
  mimeType: string;
  dataBase64: string;
}

app.post('/api/generate-worksheet', async (req, res) => {
  const {
    subjectName = 'ភាសាខ្មែរ',
    subjectCode = 'S01',
    gradeKm = 'ថ្នាក់ទី១០',
    cycleKm = 'មធ្យមសិក្សាទុតិយភូមិ',
    ageKm = 'ក្រុមអាយុ ១៥-១៦ ឆ្នាំ',
    title = 'មេរៀនគំរូ',
    chapter = '',
    notes = '',
    lessonText = '',
    files = [],
  } = req.body || {};

  // Setup SSE Headers
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let aborted = false;
  req.on('close', () => {
    aborted = true;
  });

  const sendEvent = (payload: Record<string, unknown>) => {
    if (!aborted) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Hybrid Demo Mode: stream realistic Khmer 10-question worksheet smoothly
    try {
      sendEvent({ type: 'meta', mode: 'demo' });
      const demoMarkdown = buildDemoWorksheetMarkdown({
        subjectName,
        subjectCode,
        gradeKm,
        cycleKm,
        ageKm,
        title,
        chapter,
        lessonText,
      });

      const chunks = demoMarkdown.match(/.{1,48}(\s|$)/gs) || [demoMarkdown];
      for (const chunk of chunks) {
        if (aborted) break;
        sendEvent({ type: 'chunk', text: chunk });
        await new Promise((r) => setTimeout(r, 18));
      }
      if (!aborted) {
        sendEvent({ type: 'done', mode: 'demo' });
      }
    } catch (err) {
      sendEvent({ type: 'error', message: (err as Error).message });
    } finally {
      res.end();
    }
    return;
  }

  // Real Gemini AI Mode via @google/genai SDK
  try {
    sendEvent({ type: 'meta', mode: 'gemini' });
    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = buildSystemPrompt({
      subjectName,
      subjectCode,
      gradeKm,
      cycleKm,
      ageKm,
    });

    const userPromptParts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [];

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

    userPromptParts.push({ text: textPrompt });

    for (const f of (files as IncomingFilePart[]).slice(0, 3)) {
      if (f?.dataBase64 && f?.mimeType) {
        userPromptParts.push({
          inlineData: {
            mimeType: f.mimeType,
            data: f.dataBase64,
          },
        });
      }
    }

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: userPromptParts }],
      config: {
        systemInstruction,
        temperature: 0.35,
      },
    });

    for await (const chunk of responseStream) {
      if (aborted) break;
      const text = chunk.text;
      if (text) {
        sendEvent({ type: 'chunk', text });
      }
    }

    if (!aborted) {
      sendEvent({ type: 'done', mode: 'gemini' });
    }
  } catch (err) {
    console.error('Gemini generation error:', err);
    sendEvent({
      type: 'error',
      message: (err as Error)?.message || 'មានបញ្ហាក្នុងការតភ្ជាប់ទៅ Gemini AI',
    });
  } finally {
    res.end();
  }
});

// Serve built frontend in production
if (process.env.NODE_ENV === 'production' || process.argv.includes('--prod')) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`MoEYS Worksheet Server running on http://localhost:${PORT}`);
});
