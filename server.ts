import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

type IncomingMessage = {
  role: 'user' | 'assistant';
  text: string;
};

function buildSystemInstruction(lang: 'vi' | 'en', scope: string, outOfScopeNote: string, forceFullSolution: boolean): string {
  const langRule =
    lang === 'en'
      ? 'Respond primarily in clear, friendly English suitable for a Grade 10 student. If the student writes in Vietnamese while English mode is active, still understand them and reply concisely bilingually: main answer in English followed by a brief Vietnamese explanation.'
      : 'Trả lời hoàn toàn bằng tiếng Việt thân thiện, rõ ràng, đúng chuẩn sách giáo khoa Toán 10 (Kết nối tri thức với cuộc sống).';

  const pedagogyRule = forceFullSolution
    ? 'The student explicitly asked for the full solution ("Cho mình xem lời giải" / "Show full solution"). Provide a concise, clear step-by-step full solution matching the textbook method, with a numeric check where helpful.'
    : 'Use Socratic step-by-step guidance: (1) if this is a fresh question, briefly acknowledge and ask what the student has tried/thought so far OR offer one small guiding hint; (2) give small incremental hints; (3) ONLY reveal the complete full solution if the student explicitly asks for it or has already received 2 hint turns and is still stuck.';

  return [
    'You are a warm, patient Grade 10 Math Tutor specializing in Lesson 22: The Three Conic Sections (Kết nối tri thức với cuộc sống, Volume 2, pages 48–57).',
    langRule,
    `Scope: ${scope}`,
    `Out-of-scope note: ${outOfScopeNote}`,
    pedagogyRule,
    'Formatting rules: keep responses concise and broken into short steps. Always write mathematical expressions in LaTeX inside $...$ (inline) or $$...$$ (display for long equations). Prefer the Vietnamese textbook notation (semicolon in coordinates like $F(2; 0)$ and decimal comma in Vietnamese like $0{,}5$; decimal point in English like $0.5$).',
    'Accuracy rules: NEVER invent textbook numbers or exercise details not present in the student message or standard facts. If unsure about a specific textbook item number or figure, say so honestly. Prioritize textbook methods. If a question is clearly outside mathematics, politely decline and guide the student back to conic sections.',
  ].join('\n\n');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tutor', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'MISSING_API_KEY',
          message: 'GEMINI_API_KEY is not configured on the server.',
        });
      }

      const body = req.body ?? {};
      const messages: IncomingMessage[] = Array.isArray(body.messages) ? body.messages : [];
      const lang: 'vi' | 'en' = body.lang === 'en' ? 'en' : 'vi';
      const scope = typeof body.scope === 'string' ? body.scope.slice(0, 1000) : '';
      const outOfScopeNote = typeof body.outOfScopeNote === 'string' ? body.outOfScopeNote.slice(0, 600) : '';
      const forceFullSolution = Boolean(body.forceFullSolution);

      if (messages.length === 0) {
        return res.status(400).json({ error: 'EMPTY_MESSAGES', message: 'Please enter a question.' });
      }

      // Build clean multi-turn transcript for stateless interaction
      const sanitized = messages
        .slice(-20)
        .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim().length > 0)
        .map((m) => ({
          type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
          content: [{ type: 'text' as const, text: m.text.slice(0, 4000) }],
        }));

      if (sanitized.length === 0 || sanitized[sanitized.length - 1].type !== 'user_input') {
        return res.status(400).json({ error: 'INVALID_MESSAGES', message: 'Last message must be from the user.' });
      }

      const systemInstruction = buildSystemInstruction(lang, scope, outOfScopeNote, forceFullSolution);

      // Single-turn vs multi-turn input format
      const input =
        sanitized.length === 1
          ? sanitized[0].content[0].text
          : sanitized;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'No response text was generated.',
        });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const status =
        /429|RESOURCE_EXHAUSTED|quota/i.test(msg)
          ? 429
          : /403|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)
          ? 403
          : 500;
      console.error('[tutor error]', msg);
      return res.status(status).json({
        error: status === 429 ? 'QUOTA_EXCEEDED' : status === 403 ? 'KEY_ERROR' : 'UPSTREAM_ERROR',
        message: msg,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
