import crypto from 'crypto';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SPREADSHEET_ID = '1JQB9yFlnBe5tcQsADl9ynDjvrPZ424L_T3wr7EuPsVI';
const ADMINS_TAB_CANDIDATES = ['Admins', ' Admins', 'Admins '];
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;

interface AdminSession {
  email: string;
  name: string;
  role: string;
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, AdminSession>();
const loginAttempts = new Map<string, RateLimitEntry>();

function normalizeKey(raw: string): string {
  return raw
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function parseCSV(text: string): Record<string, string>[] {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return [];

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((c) => c !== '')) rows.push(row);

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => normalizeKey(h));
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) record[h] = (cols[idx] ?? '').trim();
    });
    return record;
  });
}

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < RATE_LIMIT_MAX_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

function clearFailedAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (now > session.expiresAt) {
      sessions.delete(token);
    }
  }
}

async function fetchAdminsFromSheet(): Promise<
  {email: string; password: string; name: string; role: string}[]
> {
  for (const tabName of ADMINS_TAB_CANDIDATES) {
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      tabName
    )}&t=${Date.now()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {'Cache-Control': 'no-store'},
      });
      if (!response.ok) continue;
      const csv = await response.text();
      if (/^\s*<!doctype|^\s*<html/i.test(csv)) continue;
      const rows = parseCSV(csv);
      if (rows.length > 0) {
        return rows
          .map((r) => ({
            email: (r.email ?? '').trim().toLowerCase(),
            password: (r.senha ?? r.password ?? '').trim(),
            name: (r.nome ?? r.name ?? 'Administrador').trim() || 'Administrador',
            role: (r.permissao ?? r.role ?? 'administrador').trim() || 'administrador',
          }))
          .filter((a) => a.email && a.password);
      }
    } catch {
      // Try next candidate tab name
    } finally {
      clearTimeout(timer);
    }
  }
  return [];
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length >= 32 ? token : null;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '16kb'}));

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        error: 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const passwordRaw = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (
      !emailRaw ||
      !passwordRaw ||
      emailRaw.length > 160 ||
      passwordRaw.length > 200 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)
    ) {
      recordFailedAttempt(ip);
      res.status(400).json({error: 'Informe um e-mail e uma senha válidos.'});
      return;
    }

    const admins = await fetchAdminsFromSheet();
    if (admins.length === 0) {
      res.status(503).json({
        error: 'Não foi possível validar na aba Admins agora. Tente entrar com Google.',
      });
      return;
    }

    const matched = admins.find(
      (admin) => safeEqual(admin.email, emailRaw) && safeEqual(admin.password, passwordRaw)
    );

    if (!matched) {
      recordFailedAttempt(ip);
      res.status(401).json({error: 'E-mail ou senha incorretos.'});
      return;
    }

    clearFailedAttempts(ip);
    pruneExpiredSessions();

    const token = crypto.randomBytes(32).toString('hex');
    const session: AdminSession = {
      email: matched.email,
      name: matched.name,
      role: matched.role,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    sessions.set(token, session);

    res.json({
      token,
      admin: {
        email: session.email,
        name: session.name,
        role: session.role,
      },
    });
  });

  app.get('/api/admin/me', (req: Request, res: Response) => {
    pruneExpiredSessions();
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({error: 'Sessão inválida.'});
      return;
    }
    const session = sessions.get(token);
    if (!session) {
      res.status(401).json({error: 'Sessão expirada.'});
      return;
    }
    res.json({
      admin: {
        email: session.email,
        name: session.name,
        role: session.role,
      },
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ok: true});
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // Vite 8 client unconditionally opens an HMR WebSocket even when hmr/ws are false,
    // which fails behind the single-port HTTPS preview proxy. Skip only the WS connect call.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          'transport.send = async () => {}; transport.invoke = async () => undefined; /* HMR WebSocket disabled in single-port preview environment */'
        );
        res.setHeader('Cache-Control', 'no-cache');
        res.type('application/javascript').send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('App build not found');
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Central Ibiapaba Esportes TV server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
