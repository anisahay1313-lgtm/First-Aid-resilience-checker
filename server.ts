/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface ScenarioSummaryPayload {
  skillLabel: string;
  settingLabel: string;
  answeredBoth: boolean;
  recognitionAligned: boolean;
  responseAligned: boolean;
  confidence?: number;
  keySignsSummary: string;
  keyActionSummary: string;
  whenToCall999: string;
}

interface SummaryRequestPayload {
  contextSetting: string;
  completedScenarios: number;
  totalScenarios: number;
  initialConfidence: number | null;
  averageScenarioConfidence: number | null;
  endConfidence: number | null;
  initialConcerns: string[];
  identifiedBarriers: { barrier: string; guidanceTip: string }[];
  bystanderInfluenceResponse: string | null;
  scenarios: ScenarioSummaryPayload[];
}

const SUMMARY_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    headline: {
      type: 'string',
      description:
        'A warm, clear one-sentence headline takeaway tailored to the user or group (maximum 18 words).'
    },
    overallReflection: {
      type: 'string',
      description:
        'Two to three warm, plain-English sentences summarising what they explored, any shift in confidence, and encouraging what they already spotted.'
    },
    keyNextFocus: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Two to three concise, everyday bullet points focusing on practical reminders for situations they found tricky, felt less confident about, or have not checked yet.'
    },
    steppingInTip: {
      type: 'string',
      description:
        'One to two reassuring, practical sentences responding to the specific barriers or bystander hesitation they shared.'
    },
    contextAction: {
      type: 'string',
      description:
        'One practical next step or discussion starter tailored directly to how they took the checker (individual, community group, volunteer leader, or workplace/club).'
    }
  },
  required: [
    'headline',
    'overallReflection',
    'keyNextFocus',
    'steppingInTip',
    'contextAction'
  ]
};

const SYSTEM_INSTRUCTION = `You write warm, practical, everyday first aid summaries for adults in the UK using the British Red Cross Ready, set, prepare: First Aid checker.

Strict rules:
- Write in clear, accessible UK English using plain everyday words (British spelling such as recognise, practise).
- Never use ampersands (&); always write the word "and".
- Never write "BRC"; always write "British Red Cross" if referring to the organisation.
- Never present this as a pass/fail test, grade, score, or clinical qualification.
- Never invent or add medical treatments, medications, or clinical steps beyond the British Red Cross facts provided in the prompt:
  * Always check you are safe first. Even calling 999 and following the operator's instructions is helping.
  * Across the UK, the law recognises people acting reasonably and in good faith in an emergency.
  * Unresponsive and not breathing (shopping centre): check responsiveness and normal breathing, call 999, ask someone to fetch an AED, give chest compressions and follow AED prompts.
  * Choking (workplace canteen): if someone cannot cough, breathe, or speak, give up to 5 firm back blows between the shoulder blades, then up to 5 abdominal thrusts, and call 999 if choking does not stop.
  * Suspected heart attack (family home): spot signs like central chest pain/tightness spreading to arm, jaw, neck, or back, shortness of breath, nausea, sweating; help them sit comfortably (such as the W position with knees bent), keep calm, and call 999 immediately.
- Tailor the voice and action directly to the user's selected context:
  * "Completing this for myself": personal, calm, encouraging self-reflection.
  * "Community hub or group activity": speaks to "your group", emphasising empathy, shared confidence, and a discussion point.
  * "Volunteer or community leader": helps them reassure volunteers or community members and build a supportive culture.
  * "Workplace or local club": helps colleagues or club members overcome awkwardness, share roles calmly, and back each other up.`;

function getStatusCode(err: unknown): number {
  if (err && typeof err === 'object') {
    const maybe = err as { status?: unknown; code?: unknown };
    if (typeof maybe.status === 'number') return maybe.status;
    if (typeof maybe.code === 'number') return maybe.code;
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Unknown error';
}

async function createSummaryWithRetry(ai: GoogleGenAI, userPrompt: string) {
  let attempt = 0;
  let lastError: unknown;

  while (attempt < 2) {
    try {
      return await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: SYSTEM_INSTRUCTION,
        input: userPrompt,
        store: false,
        generation_config: {
          thinking_level: 'low'
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SUMMARY_RESPONSE_SCHEMA
        }
      });
    } catch (err) {
      lastError = err;
      const status = getStatusCode(err);
      if (attempt === 0 && (status >= 500 || status === 429)) {
        attempt += 1;
        await new Promise(resolve => setTimeout(resolve, 650));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function formatPayloadForPrompt(payload: SummaryRequestPayload): string {
  const scenarioLines = payload.scenarios
    .map((s, idx) => {
      const status = !s.answeredBoth
        ? 'Not completed yet'
        : s.recognitionAligned && s.responseAligned
        ? 'Spotted both warning signs and first step'
        : !s.recognitionAligned && !s.responseAligned
        ? 'Could use a quick reminder on signs and first step'
        : !s.recognitionAligned
        ? 'Could use a quick reminder on warning signs'
        : 'Could use a quick reminder on what to do first';
      const conf =
        typeof s.confidence === 'number' ? `${s.confidence}/5` : 'Not rated';
      return `${idx + 1}. ${s.settingLabel} (${s.skillLabel}) — Status: ${status}; Confidence: ${conf}. Key signs: ${s.keySignsSummary}. First step: ${s.keyActionSummary}. Call 999: ${s.whenToCall999}`;
    })
    .join('\n');

  const barriersList =
    payload.identifiedBarriers.length > 0
      ? payload.identifiedBarriers
          .map(b => `- ${b.barrier} (Guidance: ${b.guidanceTip})`)
          .join('\n')
      : '- None selected';

  const initialConcerns =
    payload.initialConcerns.length > 0
      ? payload.initialConcerns.join('; ')
      : 'No major concerns selected at the start';

  return `Create a tailored Everyday First Aid summary for this checker session:

How they completed this checker: ${payload.contextSetting}
Situations looked at: ${payload.completedScenarios} of ${payload.totalScenarios}
Confidence before starting: ${payload.initialConfidence !== null ? `${payload.initialConfidence}/5` : 'Not answered'}
Average confidence across situations: ${payload.averageScenarioConfidence !== null ? `${payload.averageScenarioConfidence}/5` : 'Not answered'}
Confidence at the end: ${payload.endConfidence !== null ? `${payload.endConfidence}/5` : 'Not answered yet'}
Initial concerns noted on profile: ${initialConcerns}
Reflection on stepping in around others: ${payload.bystanderInfluenceResponse ?? 'Not answered'}

Situations:
${scenarioLines}

Barriers noted across the checker:
${barriersList}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/summary', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'AI summary is not available right now because the Gemini API key has not been added in Settings > Secrets.'
      });
      return;
    }

    const body = req.body as Partial<SummaryRequestPayload> | undefined;
    if (
      !body ||
      typeof body.contextSetting !== 'string' ||
      !Array.isArray(body.scenarios)
    ) {
      res.status(400).json({ error: 'Invalid summary request payload.' });
      return;
    }

    const payload: SummaryRequestPayload = {
      contextSetting: body.contextSetting,
      completedScenarios: Number(body.completedScenarios) || 0,
      totalScenarios: Number(body.totalScenarios) || 3,
      initialConfidence:
        typeof body.initialConfidence === 'number' ? body.initialConfidence : null,
      averageScenarioConfidence:
        typeof body.averageScenarioConfidence === 'number'
          ? body.averageScenarioConfidence
          : null,
      endConfidence:
        typeof body.endConfidence === 'number' ? body.endConfidence : null,
      initialConcerns: Array.isArray(body.initialConcerns)
        ? body.initialConcerns.slice(0, 10)
        : [],
      identifiedBarriers: Array.isArray(body.identifiedBarriers)
        ? body.identifiedBarriers.slice(0, 15)
        : [],
      bystanderInfluenceResponse:
        typeof body.bystanderInfluenceResponse === 'string'
          ? body.bystanderInfluenceResponse
          : null,
      scenarios: body.scenarios.slice(0, 6)
    };

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const interaction = await createSummaryWithRetry(
        ai,
        formatPayloadForPrompt(payload)
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Could not generate a summary just now. Please try again.'
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const status = getStatusCode(err);
      const message = getErrorMessage(err);

      if (status === 403 || status === 400 || message.includes('API_KEY_INVALID')) {
        res.status(status).json({
          error:
            'Your Gemini API key appears invalid or lacks permission. Please check it in Settings > Secrets.'
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          error:
            'Too many summary requests right now. Please wait a moment and try again.'
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to generate your AI summary right now. Please try again.'
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
