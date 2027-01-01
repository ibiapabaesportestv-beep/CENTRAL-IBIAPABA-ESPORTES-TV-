export const REGISTERED_FLAG_KEY = 'usuario_cadastrado';
const SENT_COUNT_KEY = 'fotos_enviadas';
const PHOTO_LIMIT_KEY = 'limite_fotos';
const LEGACY_SENT_COUNT_KEY = 'galeria_fotos_enviadas';
const LEGACY_PHOTO_LIMIT_KEY = 'galeria_limite_fotos';
const LAST_SENT_TS_KEY = 'galeria_ultimo_envio_ts';
const INVITED_NUMBERS_KEY = 'galeria_numeros_convidados';
const INVITE_PROGRESS_KEY = 'galeria_convites_progresso';

export const INITIAL_FREE_PHOTOS = 3;
export const WHATSAPP_INVITES_REQUIRED = 4;
export const WHATSAPP_BONUS_PHOTOS = 3;
export const GALLERY_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutos

export interface GalleryQuotaState {
  isRegistered: boolean;
  sentCount: number;
  photoLimit: number;
  lastSentAt: number;
  invitedNumbers: string[];
  inviteProgress: number;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

export function isUserRegisteredLocally(): boolean {
  return safeGet(REGISTERED_FLAG_KEY) === 'true';
}

export function markUserAsRegistered(): void {
  safeSet(REGISTERED_FLAG_KEY, 'true');
}

function parseNonNegInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function readInvitedNumbers(): string[] {
  const raw = safeGet(INVITED_NUMBERS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function getGalleryQuotaState(): GalleryQuotaState {
  const isRegistered = isUserRegisteredLocally();
  const sentCount = Math.max(
    parseNonNegInt(safeGet(SENT_COUNT_KEY), 0),
    parseNonNegInt(safeGet(LEGACY_SENT_COUNT_KEY), 0)
  );
  const storedLimit = Math.max(
    parseNonNegInt(safeGet(PHOTO_LIMIT_KEY), INITIAL_FREE_PHOTOS),
    parseNonNegInt(safeGet(LEGACY_PHOTO_LIMIT_KEY), INITIAL_FREE_PHOTOS)
  );
  const photoLimit = Math.max(INITIAL_FREE_PHOTOS, storedLimit);
  const lastSentAt = parseNonNegInt(safeGet(LAST_SENT_TS_KEY), 0);
  const invitedNumbers = readInvitedNumbers();
  const inviteProgress = Math.min(
    WHATSAPP_INVITES_REQUIRED,
    parseNonNegInt(safeGet(INVITE_PROGRESS_KEY), 0)
  );

  return {
    isRegistered,
    sentCount,
    photoLimit,
    lastSentAt,
    invitedNumbers,
    inviteProgress,
  };
}

export function recordGalleryPhotoSent(): GalleryQuotaState {
  const current = getGalleryQuotaState();
  const nextSent = current.sentCount + 1;
  const now = Date.now();
  safeSet(SENT_COUNT_KEY, String(nextSent));
  safeSet(LAST_SENT_TS_KEY, String(now));
  return {
    ...current,
    sentCount: nextSent,
    lastSentAt: now,
  };
}

export function getRemainingCooldownSeconds(lastSentAt: number): number {
  if (!lastSentAt) return 0;
  const remainingMs = lastSentAt + GALLERY_COOLDOWN_MS - Date.now();
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

export function formatCooldown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface NormalizedPhone {
  waNumber: string; // e.g. 5588999999999
  localDigits: string; // e.g. 88999999999
  formatted: string; // e.g. (88) 99999-9999
}

export function normalizeBrazilWhatsApp(raw: string): NormalizedPhone | null {
  const digits = raw.replace(/\D/g, '');
  let local = digits;

  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    local = digits.slice(2);
  }

  if (local.length !== 10 && local.length !== 11) {
    return null;
  }

  const ddd = local.slice(0, 2);
  if (Number(ddd) < 11) return null;

  const formatted =
    local.length === 11
      ? `(${ddd}) ${local.slice(2, 7)}-${local.slice(7)}`
      : `(${ddd}) ${local.slice(2, 6)}-${local.slice(6)}`;

  return {
    waNumber: `55${local}`,
    localDigits: local,
    formatted,
  };
}

export function buildWhatsAppInviteUrl(waNumber: string): string {
  const siteUrl =
    typeof window !== 'undefined' ? window.location.origin + '/' : '';
  const text = `Acompanhe jogos, tabelas, artilharia e o Mural da Torcida dos campeonatos regionais na Central Ibiapaba Esportes TV! Acesse: ${siteUrl}`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

export type InviteResult =
  | {
      ok: false;
      reason: 'invalid' | 'duplicate';
      message: string;
    }
  | {
      ok: true;
      phone: NormalizedPhone;
      waUrl: string;
      progressAfter: number;
      unlockedBonus: boolean;
      nextState: GalleryQuotaState;
    };

export function checkWhatsAppInviteInput(
  raw: string,
  current: GalleryQuotaState
): {valid: true; phone: NormalizedPhone; waUrl: string} | {valid: false; message: string} {
  const phone = normalizeBrazilWhatsApp(raw);
  if (!phone) {
    return {
      valid: false,
      message: 'Informe um número de WhatsApp válido com DDD (10 ou 11 dígitos).',
    };
  }
  if (
    current.invitedNumbers.includes(phone.waNumber) ||
    current.invitedNumbers.includes(phone.localDigits)
  ) {
    return {
      valid: false,
      message: 'Este número já foi convidado, digite outro contato.',
    };
  }
  return {
    valid: true,
    phone,
    waUrl: buildWhatsAppInviteUrl(phone.waNumber),
  };
}

export function commitWhatsAppInvite(phone: NormalizedPhone): InviteResult {
  const current = getGalleryQuotaState();
  if (
    current.invitedNumbers.includes(phone.waNumber) ||
    current.invitedNumbers.includes(phone.localDigits)
  ) {
    return {
      ok: false,
      reason: 'duplicate',
      message: 'Este número já foi convidado, digite outro contato.',
    };
  }

  const nextInvited = [...current.invitedNumbers, phone.waNumber];
  safeSet(INVITED_NUMBERS_KEY, JSON.stringify(nextInvited));

  const nextProgressRaw = current.inviteProgress + 1;
  const unlockedBonus = nextProgressRaw >= WHATSAPP_INVITES_REQUIRED;
  const nextLimit = unlockedBonus
    ? current.photoLimit + WHATSAPP_BONUS_PHOTOS
    : current.photoLimit;
  const storedProgress = unlockedBonus ? 0 : nextProgressRaw;

  safeSet(PHOTO_LIMIT_KEY, String(nextLimit));
  safeSet(INVITE_PROGRESS_KEY, String(storedProgress));

  return {
    ok: true,
    phone,
    waUrl: buildWhatsAppInviteUrl(phone.waNumber),
    progressAfter: nextProgressRaw,
    unlockedBonus,
    nextState: {
      ...current,
      invitedNumbers: nextInvited,
      photoLimit: nextLimit,
      inviteProgress: storedProgress,
    },
  };
}
