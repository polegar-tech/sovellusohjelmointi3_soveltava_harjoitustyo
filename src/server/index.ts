import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { contactSchema, toFieldErrors } from '../shared/contact';
import { sendContactMail } from './mailer';

for (const key of ['SMTP_HOST', 'MAIL_FROM', 'CONTACT_TO'] as const) {
  if (!process.env[key]) {
    console.error(`Missing environment variable ${key}`);
    process.exit(1);
  }
}

const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const submissionSchema = contactSchema.extend({
  website: z.string().optional().default(''), // honeypot
  elapsedMs: z.number().int().nonnegative(), // time spent on the form
});

const app = express();
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    methods: ['POST'],
  }),
);
app.use(express.json({ limit: '20kb' }));

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/contact', limiter, async (req, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, fieldErrors: toFieldErrors(parsed.error) });
    return;
  }

  const { website, elapsedMs, ...data } = parsed.data;

  // Bots: filled the hidden field, or finished faster than a human can.
  // Reply "ok" so they learn nothing.
  if (website || elapsedMs < 3000) {
    res.json({ ok: true });
    return;
  }

  try {
    await sendContactMail(data);
    res.json({ ok: true });
  } catch (err) {
    console.error('Sending contact mail failed:', err);
    res.status(502).json({ ok: false, error: 'mail_failed' });
  }
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`Contact API listening on :${port}`));