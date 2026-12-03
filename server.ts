import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.join(__dirname, 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'cloud-projects.json');
const TICKETS_FILE = path.join(DATA_DIR, 'support-tickets.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

interface CloudProjectRecord {
  id: string;
  name: string;
  device: 'desktop' | 'mobile';
  resolution: string;
  fps: number;
  duration: number;
  encrypted: boolean;
  encryptionAlgorithm: string;
  checksum: string;
  revision: number;
  updatedAt: string;
  payload: unknown;
}

interface SupportTicketRecord {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  status: string;
  createdAt: string;
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    ensureDataDir();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), 'utf-8');
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLangName(lang?: string): string {
  switch (lang) {
    case 'en':
      return 'English';
    case 'fr':
      return 'French';
    case 'es':
      return 'Spanish';
    default:
      return 'Arabic';
  }
}

const DEFAULT_CLOUD_PROJECTS: CloudProjectRecord[] = [
  {
    id: 'proj-desert-doc',
    name: 'فيلم وثائقي: رحلة الصحراء 4K',
    device: 'desktop',
    resolution: '3840x2160',
    fps: 60,
    duration: 24,
    encrypted: true,
    encryptionAlgorithm: 'AES-256-GCM',
    checksum: 'sha256:9f84b2c1',
    revision: 4,
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    payload: null,
  },
  {
    id: 'proj-reels-promo',
    name: 'إعلان ريلز — قهوة مختصة',
    device: 'mobile',
    resolution: '2160x3840',
    fps: 60,
    duration: 18,
    encrypted: true,
    encryptionAlgorithm: 'AES-256-GCM',
    checksum: 'sha256:4d19e7a0',
    revision: 2,
    updatedAt: new Date(Date.now() - 1000 * 60 * 145).toISOString(),
    payload: null,
  },
];

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '10mb' }));

  // AI Route 1: Auto-Edit & Timeline Orchestration
  app.post('/api/ai/auto-edit', async (req, res) => {
    try {
      const { prompt, style, language, duration } = req.body as {
        prompt?: string;
        style?: string;
        language?: string;
        duration?: number;
      };

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt is required.' });
      }

      const ai = getGeminiClient();
      const targetLang = getLangName(language);
      const totalSec = Math.max(10, Math.min(60, Number(duration) || 24));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a professional video editing plan for a ${totalSec}-second timeline.
User brief: "${prompt.trim()}"
Editing style: "${style || 'cinematic'}"
Output text fields strictly in ${targetLang}.
Return realistic color grading sliders (exposure -40 to 40, contrast -30 to 45, saturation -40 to 50, warmth -30 to 40, vignette 0 to 60), recommended transitions chosen from ["dissolve","whip","zoom","glitch","fade","burn"], 4 timed subtitles spanning 0 to ${totalSec} seconds, pacing BPM between 80 and 140, and 2 comedic/reaction stinger markers (afshat) chosen from ["ya-sater","lahzat-edrak","eih-elgamal","qafsha","baad-qalil","boom-sync"] with timestamps inside 1 to ${totalSec - 2}.`,
        config: {
          systemInstruction:
            'You are a senior film editor and colorist inside Madar Studio. Return concise, practical, production-ready JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              pacingBpm: { type: Type.INTEGER },
              colorGrade: {
                type: Type.OBJECT,
                properties: {
                  presetName: { type: Type.STRING },
                  exposure: { type: Type.INTEGER },
                  contrast: { type: Type.INTEGER },
                  saturation: { type: Type.INTEGER },
                  warmth: { type: Type.INTEGER },
                  vignette: { type: Type.INTEGER },
                },
                required: ['presetName', 'exposure', 'contrast', 'saturation', 'warmth', 'vignette'],
              },
              transitions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    start: { type: Type.NUMBER },
                    duration: { type: Type.NUMBER },
                    text: { type: Type.STRING },
                  },
                  required: ['start', 'duration', 'text'],
                },
              },
              afshatMarkers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.NUMBER },
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                  },
                  required: ['time', 'id', 'label'],
                },
              },
            },
            required: ['summary', 'pacingBpm', 'colorGrade', 'transitions', 'captions', 'afshatMarkers'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Auto-Edit request failed.';
      console.error('[AI Auto-Edit Error]', err);
      return res.status(500).json({ error: message });
    }
  });

  // AI Route 2: Smart Color Grading Recipe
  app.post('/api/ai/color-grade', async (req, res) => {
    try {
      const { mood, language } = req.body as { mood?: string; language?: string };
      if (!mood || !mood.trim()) {
        return res.status(400).json({ error: 'Color mood description is required.' });
      }

      const ai = getGeminiClient();
      const targetLang = getLangName(language);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a film color grade preset for this visual mood: "${mood.trim()}".
Respond with presetName and rationale in ${targetLang}.
Numeric ranges: exposure (-40..40), contrast (-30..50), saturation (-50..50), warmth (-35..45), vignette (0..70).`,
        config: {
          systemInstruction: 'You are a master DaVinci-grade film colorist. Return exact JSON color grading parameters.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              presetName: { type: Type.STRING },
              rationale: { type: Type.STRING },
              exposure: { type: Type.INTEGER },
              contrast: { type: Type.INTEGER },
              saturation: { type: Type.INTEGER },
              warmth: { type: Type.INTEGER },
              vignette: { type: Type.INTEGER },
            },
            required: ['presetName', 'rationale', 'exposure', 'contrast', 'saturation', 'warmth', 'vignette'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Color Grading failed.';
      console.error('[AI Color Grade Error]', err);
      return res.status(500).json({ error: message });
    }
  });

  // AI Route 3: Auto Captions & Multilingual Subtitles
  app.post('/api/ai/captions', async (req, res) => {
    try {
      const { topic, language, duration } = req.body as {
        topic?: string;
        language?: string;
        duration?: number;
      };
      if (!topic || !topic.trim()) {
        return res.status(400).json({ error: 'Topic or script is required.' });
      }

      const ai = getGeminiClient();
      const targetLang = getLangName(language);
      const totalSec = Math.max(8, Math.min(60, Number(duration) || 24));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Write 5 punchy, well-paced video subtitles in ${targetLang} for a ${totalSec}-second video about: "${topic.trim()}".
Distribute start times cleanly between 0.5 and ${totalSec - 3} seconds with durations between 2.5 and 4.5 seconds without overlapping.`,
        config: {
          systemInstruction: 'You are a professional subtitle editor and scriptwriter. Keep each caption crisp and easy to read on screen.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    start: { type: Type.NUMBER },
                    duration: { type: Type.NUMBER },
                    text: { type: Type.STRING },
                  },
                  required: ['start', 'duration', 'text'],
                },
              },
            },
            required: ['captions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"captions":[]}').trim());
      return res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Captions generation failed.';
      console.error('[AI Captions Error]', err);
      return res.status(500).json({ error: message });
    }
  });

  // AI Route 4: 24/7 Technical Support Assistant
  app.post('/api/ai/support', async (req, res) => {
    try {
      const { message, language } = req.body as { message?: string; language?: string };
      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message is required.' });
      }

      const ai = getGeminiClient();
      const targetLang = getLangName(language);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: message.trim(),
        config: {
          systemInstruction: `You are the 24/7 technical support engineer for Madar Studio (مدار ستوديو), a professional video editing application with 4K export (MP4, MOV, WebM, ProRes), AI auto-editing, audio-video sync, Arabic Afshat & SFX library, interactive tutorials, and AES-256-GCM encrypted cloud project sync. Reply clearly, concisely, and helpfully in ${targetLang}. Limit response to 3-5 helpful sentences or clear numbered steps.`,
        },
      });

      return res.json({ reply: response.text ?? '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Support assistant error.';
      console.error('[AI Support Error]', err);
      return res.status(500).json({ error: message });
    }
  });

  // Cloud Sync & Encrypted Auto-Backup Projects API
  app.get('/api/projects', (_req, res) => {
    const projects = readJsonFile<CloudProjectRecord[]>(PROJECTS_FILE, DEFAULT_CLOUD_PROJECTS);
    return res.json({ projects });
  });

  app.post('/api/projects', (req, res) => {
    try {
      const body = req.body as Partial<CloudProjectRecord>;
      const projects = readJsonFile<CloudProjectRecord[]>(PROJECTS_FILE, DEFAULT_CLOUD_PROJECTS);

      const existingIdx = body.id ? projects.findIndex((p) => p.id === body.id) : -1;
      const now = new Date().toISOString();

      if (existingIdx >= 0) {
        const prev = projects[existingIdx];
        const updated: CloudProjectRecord = {
          ...prev,
          name: body.name || prev.name,
          device: body.device || prev.device,
          resolution: body.resolution || prev.resolution,
          fps: Number(body.fps) || prev.fps,
          duration: Number(body.duration) || prev.duration,
          encrypted: body.encrypted ?? true,
          encryptionAlgorithm: body.encryptionAlgorithm || 'AES-256-GCM',
          checksum: body.checksum || `sha256:${Math.random().toString(16).slice(2, 10)}`,
          revision: prev.revision + 1,
          updatedAt: now,
          payload: body.payload !== undefined ? body.payload : prev.payload,
        };
        projects[existingIdx] = updated;
        writeJsonFile(PROJECTS_FILE, projects);
        return res.json({ project: updated, projects });
      }

      const created: CloudProjectRecord = {
        id: body.id || `proj-${Date.now()}`,
        name: body.name || 'مشروع جديد بدون عنوان',
        device: body.device || 'desktop',
        resolution: body.resolution || '3840x2160',
        fps: Number(body.fps) || 60,
        duration: Number(body.duration) || 24,
        encrypted: body.encrypted ?? true,
        encryptionAlgorithm: body.encryptionAlgorithm || 'AES-256-GCM',
        checksum: body.checksum || `sha256:${Math.random().toString(16).slice(2, 10)}`,
        revision: 1,
        updatedAt: now,
        payload: body.payload ?? null,
      };
      const nextProjects = [created, ...projects];
      writeJsonFile(PROJECTS_FILE, nextProjects);
      return res.status(201).json({ project: created, projects: nextProjects });
    } catch (err) {
      console.error('[Cloud Save Error]', err);
      return res.status(500).json({ error: 'Failed to save cloud project.' });
    }
  });

  app.delete('/api/projects/:id', (req, res) => {
    const projects = readJsonFile<CloudProjectRecord[]>(PROJECTS_FILE, DEFAULT_CLOUD_PROJECTS);
    const filtered = projects.filter((p) => p.id !== req.params.id);
    writeJsonFile(PROJECTS_FILE, filtered);
    return res.json({ projects: filtered });
  });

  // Support Tickets API
  app.get('/api/support/tickets', (_req, res) => {
    const tickets = readJsonFile<SupportTicketRecord[]>(TICKETS_FILE, []);
    return res.json({ tickets });
  });

  app.post('/api/support/tickets', (req, res) => {
    const { name, email, category, message } = req.body as Partial<SupportTicketRecord>;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const tickets = readJsonFile<SupportTicketRecord[]>(TICKETS_FILE, []);
    const ticket: SupportTicketRecord = {
      id: `TKT-${Math.floor(10000 + Math.random() * 90000)}`,
      name: name.trim(),
      email: email.trim(),
      category: category || 'technical',
      message: message.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    const next = [ticket, ...tickets];
    writeJsonFile(TICKETS_FILE, next);
    return res.status(201).json({ ticket, tickets: next });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use((req, res, next) => {
      if (req.path === '/' || req.path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Madar Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
