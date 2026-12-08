import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import nodemailer from 'nodemailer';

const port = Number(process.env.PORT || 3001);
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'https://aura-residencies.vercel.app')
  .split(',')
  .map((origin) => new URL(origin.trim()).origin);
const vercelPreviewOrigin = /^https:\/\/aura-residencies-[a-z0-9-]+\.vercel\.app$/;
const smtpPort = Number(process.env.SMTP_PORT || 465);
const configuredSmtpSecure = process.env.SMTP_SECURE?.trim().toLowerCase();
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error('SMTP_PORT must be a valid port number.');
}
if (configuredSmtpSecure && !['true', 'false'].includes(configuredSmtpSecure)) {
  throw new Error('SMTP_SECURE must be either true or false.');
}
const smtpSecure = configuredSmtpSecure ? configuredSmtpSecure === 'true' : smtpPort === 465;

const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_TO'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.warn(`[mail] Missing configuration: ${missing.join(', ')}. Email endpoint will return a configuration error.`);
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpSecure,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  connectionTimeout: 12_000,
  greetingTimeout: 12_000,
  socketTimeout: 20_000,
});

const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 10 * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 5;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of hits) if (entry.resetAt < now) hits.delete(ip);
}, 60_000).unref();

const app = new Elysia()
  .use(cors({
    origin: [...allowedOrigins, vercelPreviewOrigin],
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }))
  .get('/health', () => ({ ok: true, service: 'aura-api' }))
  .post('/api/viewings', async ({ body, request, set }) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip)) {
      set.status = 429;
      return { ok: false, message: 'Too many requests. Please try again in a few minutes.' };
    }

    // Honeypot: bots fill this hidden field; respond successfully without sending mail.
    if (body.website) return { ok: true, message: 'Your request has been received.' };

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.CONTACT_TO) {
      set.status = 503;
      return { ok: false, message: 'Email is not configured yet. Please contact the sales office directly.' };
    }

    const safe = (value: string) => value.replace(/[<>]/g, '').trim();
    const name = safe(body.name);
    const email = safe(body.email);
    const phone = safe(body.phone);
    const preferredDate = safe(body.preferredDate || 'Flexible');
    const message = safe(body.message || 'No additional message');
    const subject = `Viewing request — ${name}`;

    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO,
        replyTo: email,
        subject,
        text: [
          'A new Aura Residences viewing request has arrived.',
          `Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`,
          `Preferred date: ${preferredDate}`, '', 'Message:', message,
        ].join('\n'),
      });
      return { ok: true, message: 'Thank you. Your viewing request has been sent.' };
    } catch (error) {
      console.error('[mail] Delivery failed:', error);
      set.status = 502;
      return { ok: false, message: 'We could not send your request right now. Please try again or contact the sales office.' };
    }
  }, {
    body: t.Object({
      name: t.String({ minLength: 2, maxLength: 100 }),
      email: t.String({ format: 'email', maxLength: 254 }),
      phone: t.String({ minLength: 7, maxLength: 30 }),
      preferredDate: t.Optional(t.String({ maxLength: 40 })),
      message: t.Optional(t.String({ maxLength: 2000 })),
      website: t.Optional(t.String({ maxLength: 200 })),
    }),
  })
  .listen(port);

console.log(`Aura API listening on http://localhost:${app.server?.port}`);
