import type {
  Championship,
  ContactCallout,
  DisciplineSheetRecord,
  DisciplineStatus,
  GalleryPhoto,
  LeagueData,
  Match,
  Player,
  PlayerPosition,
  RosterPlayer,
  Sponsor,
  Team,
} from '../types';
import {FUTSAL_BANNER_URL, PITCH_BANNER_URL} from '../data/mockData';

/**
 * =========================================================================
 * CONEXÃO DIRETA COM O GOOGLE PLANILHAS (ID ÚNICO, SEM CACHE)
 * =========================================================================
 * Lê diretamente cada aba (Campeonatos, Times, Jogos e Estatisticas) via
 * Google Visualization CSV endpoint com timestamp para evitar cache.
 */
export const GOOGLE_SPREADSHEET_ID = '1JQB9yFlnBe5tcQsADl9ynDjvrPZ424L_T3wr7EuPsVI';

export const GOOGLE_SHEET_TABS = {
  campeonatos: ['Campeonatos', ' Campeonatos', 'Campeonatos '],
  times: ['Times', ' Times', 'Times '],
  elencos: ['Elencos', ' Elencos', 'Elencos ', 'Elenco', ' Elenco'],
  jogos: ['Jogos', ' Jogos', 'Jogos '],
  estatisticas: ['Estatisticas', 'Estatísticas', ' Estatisticas', 'Estatisticas '],
  disciplina: ['Disciplina', ' Disciplina', 'Disciplina '],
  patrocinadores: ['Patrocinadores', ' Patrocinadores', 'Patrocinadores '],
  contatosTransmissao: [
    'Contatos_Transmissao',
    ' Contatos_Transmissao',
    'Contatos_Transmissao ',
  ],
  metricas: ['Metricas', 'Métricas', ' Metricas', 'Metricas '],
  usuarios: ['Usuarios', 'Usuários', ' Usuarios', 'Usuarios '],
  galeria: ['Galeria', ' Galeria', 'Galeria '],
} as const;

export function buildSheetCsvUrl(sheetName: string): string {
  return `https://docs.google.com/spreadsheets/d/${GOOGLE_SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&t=${Date.now()}`;
}

export const SHEET_SYNC_CONFIG = {
  timeoutMs: 12000,
};

/**
 * URL do Web App do Google Apps Script para gravar fotos da Galeria,
 * novos cadastros e métricas diretamente na planilha oficial.
 */
const DEFAULT_APPS_SCRIPT_DEPLOYMENT_ID =
  'AKfycbytECb39BktZvssF1BaeNKyjj9iUAvio5fbLdUZW_2UNdKL2RpzjobGtC__nvdhdVcZ';

const DEFAULT_APPS_SCRIPT_URL = `https://script.google.com/macros/s/${DEFAULT_APPS_SCRIPT_DEPLOYMENT_ID}/exec`;

function resolveAppsScriptUrl(): string {
  const envUrl = (import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL ?? '').trim();
  if (envUrl && isValidAppsScriptUrl(envUrl)) {
    return envUrl;
  }
  return DEFAULT_APPS_SCRIPT_URL;
}

export const GOOGLE_APPS_SCRIPT_WEBAPP_URL = resolveAppsScriptUrl();

export interface SheetRegistrationPayload {
  name: string;
  email: string;
  phone: string;
  favoriteTeam: string;
  profile: string;
}

function isValidAppsScriptUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/') &&
      parsed.pathname.endsWith('/exec')
    );
  } catch {
    return false;
  }
}

export async function submitRegistrationToAppsScript(
  payload: SheetRegistrationPayload
): Promise<boolean> {
  if (!isValidAppsScriptUrl(GOOGLE_APPS_SCRIPT_WEBAPP_URL)) {
    return false;
  }

  await fetch(GOOGLE_APPS_SCRIPT_WEBAPP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      acao: 'cadastrar',
      nome: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      telefone: payload.phone.trim(),
      time_coracao: payload.favoriteTeam.trim(),
      perfil: payload.profile,
    }),
  });

  return true;
}

export async function sendMetricToAppsScript(
  tipo: 'acessos' | 'downloads_app'
): Promise<boolean> {
  if (!isValidAppsScriptUrl(GOOGLE_APPS_SCRIPT_WEBAPP_URL)) {
    return false;
  }

  try {
    await fetch(GOOGLE_APPS_SCRIPT_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        acao: 'metrica',
        tipo,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export const OFFICIAL_INSTAGRAM_HANDLE = '@ibiapabaesportestv';

export function normalizeInstagramTags(raw: string, includeOfficial = true): string {
  const seen = new Set<string>();
  const handles: string[] = [];

  const pushHandle = (token: string) => {
    const cleaned = token
      .trim()
      .replace(/^[,;]+|[,;]+$/g, '')
      .replace(/^@+/, '')
      .replace(/[^a-zA-Z0-9._]/g, '');
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    handles.push(`@${cleaned}`);
  };

  if (includeOfficial) {
    pushHandle(OFFICIAL_INSTAGRAM_HANDLE);
  }

  raw
    .split(/[\s,;]+/)
    .filter(Boolean)
    .forEach(pushHandle);

  return handles.join(' ');
}

export interface GalleryUploadPayload {
  author: string;
  profile: 'Admin' | 'Torcedor';
  caption: string;
  instagramTags: string;
  imageBase64: string;
  fileType: string;
}

export async function sendGalleryPhotoToAppsScript(
  payload: GalleryUploadPayload
): Promise<void> {
  const normalizedTags = normalizeInstagramTags(payload.instagramTags, true);

  await fetch(GOOGLE_APPS_SCRIPT_WEBAPP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      acao: 'enviar_foto',
      autor: payload.author.trim(),
      perfil: payload.profile,
      legenda: payload.caption.trim(),
      instagram_marcacoes: normalizedTags,
      imagemBase64: payload.imageBase64,
      tipoArquivo: 'image/jpeg',
    }),
  });
}

/**
 * Extrai o primeiro @ digitado pelo usuário ignorando @ibiapabaesportestv.
 */
export function getPrimaryInstagramHandle(raw: string): string | null {
  const officialKey = OFFICIAL_INSTAGRAM_HANDLE.replace(/^@/, '').toLowerCase();
  const tokens = normalizeInstagramTags(raw, false)
    .split(/\s+/)
    .filter(Boolean);
  for (const token of tokens) {
    const key = token.replace(/^@/, '').toLowerCase();
    if (key && key !== officialKey) {
      return `@${key}`;
    }
  }
  return null;
}

/**
 * Conta quantas linhas da aba Galeria (qualquer status) já contêm o @ informado
 * na coluna instagram_marcacoes (leitura direta sem cache).
 */
export async function countGalleryPhotosByHandle(handle: string): Promise<number> {
  const target = handle.trim().replace(/^@+/, '').toLowerCase();
  if (!target) return 0;

  try {
    const rows = await fetchSheetRows(GOOGLE_SHEET_TABS.galeria);
    let count = 0;
    for (const r of rows) {
      const rawTags =
        cell(r, 'instagram_marcacoes') ||
        cell(r, 'marcacoes_instagram') ||
        cell(r, 'instagram') ||
        cell(r, 'arrobas');
      if (!rawTags) continue;
      const normalized = normalizeInstagramTags(rawTags, false);
      const handles = normalized
        .split(/\s+/)
        .map((t) => t.replace(/^@+/, '').toLowerCase())
        .filter(Boolean);
      if (handles.includes(target)) {
        count += 1;
      }
    }
    return count;
  } catch {
    // Se a checagem remota falhar temporariamente, mantém a trava local do navegador
    return 0;
  }
}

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

/**
 * Parser CSV compatível com RFC-4180 com .trim() em todas as células.
 */
export function parseCSV(text: string): Record<string, string>[] {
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

function cell(row: Record<string, string>, key: string): string {
  return (row[key] ?? '').trim();
}

function toNum(val: string, fallback = 0): number {
  const clean = val.trim();
  if (!clean) return fallback;
  const parsed = Number(clean.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toOptionalNum(val: string): number | null {
  const clean = val.trim();
  if (clean === '') return null;
  const parsed = Number(clean.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function slugify(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return parts
    .slice(0, 3)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

/**
 * Converte data_hora ("DD/MM/YYYY HH:mm", "YYYY-MM-DD HH:mm", etc.) em {date, time}.
 */
function parseDateTime(raw: string): {date: string; time: string} {
  const v = raw.trim();
  if (!v) return {date: '', time: ''};

  const parts = v.split(/\s+/);
  const datePart = (parts[0] ?? '').trim();
  const timePart = (parts[1] ?? '').trim().slice(0, 5);

  const br = datePart.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (br) {
    return {
      date: `${br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}`,
      time: timePart,
    };
  }

  // Preserva textos como "A Definir" sem truncar no primeiro espaço
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    return {date: datePart, time: timePart};
  }

  return {date: v, time: ''};
}

function isSafeHttpUrl(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * Normaliza URLs de escudo (incluindo links de compartilhamento do Google Drive).
 */
function normalizeCrestUrl(rawUrl: string): string | undefined {
  const safe = isSafeHttpUrl(rawUrl);
  if (!safe) return undefined;

  const driveFileMatch = safe.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w256`;
  }

  const driveOpenMatch = safe.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (driveOpenMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w256`;
  }

  return safe;
}

/**
 * Extrai o ID de um arquivo a partir de qualquer formato de URL do Google Drive.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | undefined {
  const safe = isSafeHttpUrl(rawUrl);
  if (!safe) return undefined;

  const patterns = [
    /drive\.google\.com\/file\/d\/([^/?#&]+)/i,
    /drive\.google\.com\/thumbnail\?(?:.*&)?id=([^&#]+)/i,
    /drive\.google\.com\/open\?(?:.*&)?id=([^&#]+)/i,
    /drive\.google\.com\/uc\?(?:.*&)?id=([^&#]+)/i,
    /lh3\.googleusercontent\.com\/d\/([^/?#&=]+)/i,
  ];

  for (const regex of patterns) {
    const match = safe.match(regex);
    if (match?.[1]) {
      return match[1];
    }
  }
  return undefined;
}

/**
 * Normaliza URLs de fotos da Galeria em alta definição (incluindo todos os formatos do Google Drive).
 */
function normalizeGalleryPhotoUrl(rawUrl: string): string | undefined {
  const safe = isSafeHttpUrl(rawUrl);
  if (!safe) return undefined;

  const driveId = extractGoogleDriveFileId(safe);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=s1600`;
  }

  return safe;
}

async function fetchSheetRowsSingle(sheetName: string): Promise<Record<string, string>[]> {
  const url = buildSheetCsvUrl(sheetName);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), SHEET_SYNC_CONFIG.timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error(`Erro HTTP ${response.status} ao carregar a aba ${sheetName.trim()}`);
    }
    const csv = await response.text();
    if (/^\s*<!doctype|^\s*<html/i.test(csv)) {
      throw new Error(
        'Não foi possível sincronizar os dados do portal no momento. Tente novamente em instantes.'
      );
    }
    return parseCSV(csv);
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchSheetRows(candidates: readonly string[]): Promise<Record<string, string>[]> {
  let lastError: unknown = null;
  for (const name of candidates) {
    try {
      const rows = await fetchSheetRowsSingle(name);
      if (rows.length > 0) return rows;
    } catch (err) {
      lastError = err;
    }
  }
  if (lastError) throw lastError;
  return [];
}

export function hasConfiguredSheets(): boolean {
  return GOOGLE_SPREADSHEET_ID.trim().length > 0;
}

/**
 * 1. Aba Campeonatos
 * Colunas exatas: id_campeonato,nome,ano,local,status
 */
function mapChampionships(rows: Record<string, string>[]): Championship[] {
  return rows
    .map((r, idx): Championship | null => {
      const id = cell(r, 'id_campeonato') || `camp-${idx + 1}`;
      const name = cell(r, 'nome');
      if (!name) return null;

      const year = cell(r, 'ano') || String(new Date().getFullYear());
      const location = cell(r, 'local');
      const status = cell(r, 'status');

      const nameLower = name.toLowerCase();
      const modality: Championship['modality'] = nameLower.includes('futsal')
        ? 'Futsal'
        : nameLower.includes('veteran') || nameLower.includes('40+')
          ? 'Veteranos'
          : 'Campo';

      const descParts = [location, status].filter(Boolean);

      return {
        id,
        name,
        shortName: name,
        season: year,
        location: location || undefined,
        status: status || undefined,
        modality,
        g4Count: 4,
        z2Count: 2,
        bannerImage: modality === 'Futsal' ? FUTSAL_BANNER_URL : PITCH_BANNER_URL,
        description: descParts.join(' · '),
      };
    })
    .filter((c): c is Championship => c !== null);
}

function splitListCell(raw: string): string[] {
  const clean = raw.trim();
  if (!clean) return [];
  return clean
    .split(/[\r\n;|]+|,\s+(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ])/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * 2. Aba Times
 * Colunas: id_time,id_campeonato,nome,grupo,cidade_comunidade,url_escudo,tecnico,titulos,torneios,historia_do_clube
 */
function mapTeams(rows: Record<string, string>[]): Team[] {
  return rows
    .map((r, idx): Team | null => {
      const name = cell(r, 'nome');
      const id = cell(r, 'id_time') || (name ? slugify(name) : `time-${idx + 1}`);
      if (!name) return null;

      const champId = cell(r, 'id_campeonato');
      const group = cell(r, 'grupo').toUpperCase() || undefined;
      const city = cell(r, 'cidade_comunidade');
      const crestUrl = normalizeCrestUrl(cell(r, 'url_escudo'));
      const mapUrl = isSafeHttpUrl(cell(r, 'link_mapa'));
      const coach = cell(r, 'tecnico') || 'Não informado';
      const titles = splitListCell(cell(r, 'titulos'));
      const tournaments = splitListCell(cell(r, 'torneios'));
      const history =
        cell(r, 'historia_do_clube') ||
        cell(r, 'historia') ||
        'Clube participante dos campeonatos da Central Ibiapaba Esportes TV.';

      return {
        id,
        name,
        shortName: name,
        abbreviation: makeInitials(name),
        group,
        crestUrl,
        neighborhood: group ? `Grupo ${group}` : '',
        city,
        foundedYear: 0,
        coach,
        homeVenue: '',
        homeAddress: city,
        mapUrl,
        primaryColor: '#0C142A',
        secondaryColor: '#FFFFFF',
        accentColor: '#14BE61',
        crestPattern: 'solid',
        championshipIds: champId ? [champId] : [],
        history,
        titles,
        tournaments: tournaments.length > 0 ? tournaments : undefined,
        socials: {},
      };
    })
    .filter((t): t is Team => t !== null);
}

function resolveTeamId(rawRef: string, teams: Team[], championshipId?: string): string {
  const ref = rawRef.trim();
  if (!ref) return '';
  const refSlug = slugify(ref);

  const inChamp = championshipId
    ? teams.filter((t) => t.championshipIds.includes(championshipId))
    : teams;

  const pool = inChamp.length > 0 ? inChamp : teams;
  const matchesTeam = (t: Team) =>
    t.id.toLowerCase() === ref.toLowerCase() ||
    slugify(t.id) === refSlug ||
    slugify(t.name) === refSlug ||
    slugify(t.shortName) === refSlug;

  const found = pool.find(matchesTeam) ?? teams.find(matchesTeam);

  return found ? found.id : ref;
}

/**
 * 2b. Aba Elencos
 * Colunas exatas: time,quadro,numero_camisa,jogador,posicao
 */
function mapRoster(rows: Record<string, string>[], teams: Team[]): RosterPlayer[] {
  return rows
    .map((r, idx): RosterPlayer | null => {
      const teamRaw = cell(r, 'time');
      const name = cell(r, 'jogador');
      if (!teamRaw || !name) return null;

      const teamId = resolveTeamId(teamRaw, teams);
      const squadGroup = cell(r, 'quadro') || undefined;
      const shirtNumber = toNum(cell(r, 'numero_camisa'), 0);
      const position = (cell(r, 'posicao') || 'Linha') as PlayerPosition;

      return {
        id: `el-${slugify(teamId)}-${slugify(squadGroup || 'geral')}-${shirtNumber}-${slugify(name)}-${idx + 1}`,
        teamId,
        teamName: teamRaw,
        squadGroup,
        shirtNumber,
        name,
        position,
      };
    })
    .filter((p): p is RosterPlayer => p !== null);
}

/**
 * 3. Aba Jogos
 * Colunas exatas: id_jogo,id_campeonato,rodada,data_hora,local,time_casa,gols_casa,gols_fora,time_fora,status,link_youtube
 */
function mapMatches(rows: Record<string, string>[], teams: Team[]): Match[] {
  return rows
    .map((r, idx): Match | null => {
      const homeRaw = cell(r, 'time_casa');
      const awayRaw = cell(r, 'time_fora');
      if (!homeRaw || !awayRaw) return null;

      const championshipId = cell(r, 'id_campeonato');
      const homeTeamId = resolveTeamId(homeRaw, teams, championshipId);
      const awayTeamId = resolveTeamId(awayRaw, teams, championshipId);
      const homeTeam = teams.find((t) => t.id === homeTeamId);

      const statusRaw = cell(r, 'status').toLowerCase();
      const isFinished = statusRaw === 'finalizado';

      const homeScore = toOptionalNum(cell(r, 'gols_casa'));
      const awayScore = toOptionalNum(cell(r, 'gols_fora'));

      const roundRaw = cell(r, 'rodada');
      const roundNum = toNum(roundRaw.replace(/\D/g, ''), idx + 1);
      const roundLabel = roundRaw
        ? /^\d+$/.test(roundRaw)
          ? `Rodada ${roundRaw}`
          : roundRaw
        : `Rodada ${roundNum}`;

      const {date, time} = parseDateTime(cell(r, 'data_hora'));
      const venue = cell(r, 'local') || homeTeam?.homeVenue || '';
      const youtubeUrl = isSafeHttpUrl(cell(r, 'link_youtube'));
      const mapUrl = isSafeHttpUrl(cell(r, 'link_mapa'));

      return {
        id: cell(r, 'id_jogo') || `jogo-${idx + 1}`,
        championshipId,
        round: roundNum,
        roundLabel,
        date,
        time,
        venue,
        address: venue || homeTeam?.city || '',
        homeTeamId,
        awayTeamId,
        homeScore: isFinished ? homeScore ?? 0 : homeScore,
        awayScore: isFinished ? awayScore ?? 0 : awayScore,
        status: isFinished ? 'encerrado' : 'agendado',
        youtubeUrl,
        mapUrl,
        events: [],
      };
    })
    .filter((m): m is Match => m !== null);
}

function normalizeDisciplineStatusKey(rawLabel: string): DisciplineStatus {
  const norm = rawLabel
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (norm.includes('suspens')) return 'suspenso';
  if (norm.includes('pendurad')) return 'pendurado';
  if (norm.includes('advertid')) return 'advertido';
  return 'regular';
}

/**
 * 4. Aba Estatísticas
 * Colunas: id_campeonato,jogador,time,quadro,posicao,numero_camisa,gols_feitos,gols_sofridos,jogos,craque_rodada,amarelos,vermelhos
 */
function mapPlayers(rows: Record<string, string>[], teams: Team[]): Player[] {
  return rows
    .map((r, idx): Player | null => {
      const name = cell(r, 'jogador');
      const teamRaw = cell(r, 'time');
      if (!name || !teamRaw) return null;

      const championshipId = cell(r, 'id_campeonato');
      const teamId = resolveTeamId(teamRaw, teams, championshipId);
      const team = teams.find((t) => t.id === teamId);

      const goalsConcededRaw = cell(r, 'gols_sofridos');
      const squadGroup = cell(r, 'quadro') || undefined;
      const position = (cell(r, 'posicao') || 'Linha') as PlayerPosition;
      const shirtNumber = toNum(cell(r, 'numero_camisa'), 0);
      const craqueRaw =
        cell(r, 'craque_rodada') || cell(r, 'craque_da_rodada') || cell(r, 'craques');
      const craqueNum = Number(craqueRaw.replace(',', '.'));
      const isCraqueNumeric = craqueRaw !== '' && Number.isFinite(craqueNum);
      const motmAwards = isCraqueNumeric ? craqueNum : craqueRaw !== '' ? 1 : 0;
      const craqueName = !isCraqueNumeric && craqueRaw !== '' ? craqueRaw : undefined;

      return {
        id: `est-${championshipId}-${slugify(squadGroup || 'geral')}-${slugify(name)}-${idx + 1}`,
        teamId,
        teamName: teamRaw,
        squadGroup,
        championshipIds: championshipId ? [championshipId] : team?.championshipIds ?? [],
        name,
        nickname: name,
        position,
        shirtNumber,
        age: 0,
        gamesPlayed: toNum(cell(r, 'jogos'), 0),
        goals: toNum(cell(r, 'gols_feitos'), 0),
        assists: 0,
        goalsConceded: goalsConcededRaw !== '' ? toNum(goalsConcededRaw, 0) : 0,
        yellowCards: toNum(cell(r, 'amarelos'), 0),
        redCards: toNum(cell(r, 'vermelhos'), 0),
        motmAwards,
        craqueName,
        rating: 0,
        avatarTone: team?.primaryColor || '#0C142A',
      };
    })
    .filter((p): p is Player => p !== null);
}

function deriveDisciplineStatusFromCards(
  yellowCards: number,
  redCards: number
): {statusKey: DisciplineStatus; statusLabel: string} {
  if (redCards > 0 || yellowCards >= 3) {
    return {statusKey: 'suspenso', statusLabel: 'Suspenso'};
  }
  if (yellowCards === 2) {
    return {statusKey: 'pendurado', statusLabel: 'Pendurado'};
  }
  if (yellowCards === 1) {
    return {statusKey: 'advertido', statusLabel: 'Advertido'};
  }
  return {statusKey: 'regular', statusLabel: 'Regular'};
}

function deriveDisciplineFromStats(players: Player[]): DisciplineSheetRecord[] {
  return players
    .filter((p) => p.yellowCards > 0 || p.redCards > 0)
    .map((p, idx): DisciplineSheetRecord => {
      const {statusKey, statusLabel} = deriveDisciplineStatusFromCards(
        p.yellowCards,
        p.redCards
      );
      return {
        id: `disc-est-${p.id}-${idx + 1}`,
        championshipId: p.championshipIds[0] ?? '',
        playerName: p.name,
        teamId: p.teamId,
        teamName: p.teamName ?? p.teamId,
        squadGroup: p.squadGroup,
        position: p.position,
        shirtNumber: p.shirtNumber > 0 ? p.shirtNumber : undefined,
        yellowCards: p.yellowCards,
        redCards: p.redCards,
        statusLabel,
        statusKey,
      };
    });
}

/**
 * 5. Aba Disciplina
 * Colunas: id_campeonato,jogador,time,quadro,posicao,numero_camisa,amarelos,vermelhos,status_disciplina
 */
function mapDiscipline(rows: Record<string, string>[], teams: Team[]): DisciplineSheetRecord[] {
  return rows
    .map((r, idx): DisciplineSheetRecord | null => {
      const playerName = cell(r, 'jogador');
      const teamRaw = cell(r, 'time');
      if (!playerName || !teamRaw) return null;

      const championshipId = cell(r, 'id_campeonato');
      const teamId = resolveTeamId(teamRaw, teams, championshipId);
      const squadGroup = cell(r, 'quadro') || undefined;
      const position = cell(r, 'posicao') || undefined;
      const shirtRaw = cell(r, 'numero_camisa');
      const shirtNumber = shirtRaw !== '' ? toNum(shirtRaw, 0) : undefined;
      const yellowCards = toNum(cell(r, 'amarelos') || cell(r, 'cartoes_amarelos'), 0);
      const redCards = toNum(cell(r, 'vermelhos') || cell(r, 'cartoes_vermelhos'), 0);
      const statusLabel = cell(r, 'status_disciplina') || cell(r, 'status');
      const statusKey = normalizeDisciplineStatusKey(statusLabel);

      return {
        id: `disc-${championshipId || 'geral'}-${slugify(teamId)}-${slugify(playerName)}-${idx + 1}`,
        championshipId,
        playerName,
        teamId,
        teamName: teamRaw,
        squadGroup,
        position,
        shirtNumber,
        yellowCards,
        redCards,
        statusLabel,
        statusKey,
      };
    })
    .filter((d): d is DisciplineSheetRecord => d !== null);
}

function normalizeInstagramUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const safe = isSafeHttpUrl(trimmed);
  if (safe) return safe;
  const handle = trimmed.replace(/^@/, '').trim();
  if (!handle || !/^[a-zA-Z0-9._-]+$/.test(handle)) return undefined;
  return `https://instagram.com/${encodeURIComponent(handle)}`;
}

function normalizeWhatsAppUrl(rawLink: string, rawPhone?: string): string | undefined {
  const linkTrimmed = rawLink.trim();
  if (linkTrimmed) {
    const safe = isSafeHttpUrl(linkTrimmed);
    if (safe) return safe;
    const digits = linkTrimmed.replace(/\D/g, '');
    if (digits.length >= 10) return `https://wa.me/${digits}`;
  }
  const phoneDigits = (rawPhone ?? '').replace(/\D/g, '');
  if (phoneDigits.length >= 10) {
    const withCountry =
      phoneDigits.length <= 11 && !phoneDigits.startsWith('55')
        ? `55${phoneDigits}`
        : phoneDigits;
    return `https://wa.me/${withCountry}`;
  }
  return undefined;
}

/**
 * 6. Aba Patrocinadores
 * Colunas: id_campeonato,nome_empresa,categoria,url_logo,link_instagram,whatsapp,link_site,status
 */
function mapSponsors(rows: Record<string, string>[]): Sponsor[] {
  return rows
    .map((r, idx): Sponsor | null => {
      const name = cell(r, 'nome_empresa') || cell(r, 'nome');
      if (!name) return null;

      const status = cell(r, 'status');
      const statusNorm = status
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (statusNorm !== 'ativo') return null;

      const championshipId = cell(r, 'id_campeonato') || undefined;
      const category = cell(r, 'categoria') || 'Apoiador';
      const logoUrl = normalizeCrestUrl(cell(r, 'url_logo'));
      const instagramUrl = normalizeInstagramUrl(cell(r, 'link_instagram'));
      const whatsappUrl = normalizeWhatsAppUrl(cell(r, 'whatsapp'));
      const websiteUrl = isSafeHttpUrl(cell(r, 'link_site'));

      return {
        id: `pat-${slugify(name)}-${idx + 1}`,
        championshipId,
        name,
        category,
        logoUrl,
        instagramUrl,
        whatsappUrl,
        websiteUrl,
        status,
      };
    })
    .filter((s): s is Sponsor => s !== null);
}

/**
 * 7. Aba Contatos_Transmissao
 * Colunas: tipo_chamada,titulo_chamada,descricao,nome_responsavel,whatsapp,link_whatsapp,link_instagram,texto_botao,ativo
 */
function mapContactCallouts(rows: Record<string, string>[]): ContactCallout[] {
  return rows
    .map((r, idx): ContactCallout | null => {
      const title = cell(r, 'titulo_chamada');
      if (!title) return null;

      const activeRaw = cell(r, 'ativo')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (activeRaw !== 'sim' && activeRaw !== 's' && activeRaw !== 'true' && activeRaw !== 'ativo') {
        return null;
      }

      const type = cell(r, 'tipo_chamada') || 'Contato';
      const description = cell(r, 'descricao');
      const responsibleName = cell(r, 'nome_responsavel') || undefined;
      const whatsappLabel = cell(r, 'whatsapp') || undefined;
      const whatsappUrl = normalizeWhatsAppUrl(cell(r, 'link_whatsapp'), whatsappLabel);
      const instagramUrl = normalizeInstagramUrl(cell(r, 'link_instagram'));
      const buttonText = cell(r, 'texto_botao') || 'Falar no WhatsApp';

      return {
        id: `ct-${slugify(type)}-${idx + 1}`,
        type,
        title,
        description,
        responsibleName,
        whatsappLabel,
        whatsappUrl,
        instagramUrl,
        buttonText,
        active: true,
      };
    })
    .filter((c): c is ContactCallout => c !== null);
}

/**
 * 8. Aba Galeria
 * Colunas: Data, Autor, Perfil, Legenda, url_foto, Status
 * Exibição pública apenas onde Status for exatamente "Aprovado".
 */
function mapGallery(rows: Record<string, string>[]): GalleryPhoto[] {
  const items = rows
    .map((r, idx): GalleryPhoto | null => {
      const status = cell(r, 'status');
      if (status.trim().toLowerCase() !== 'aprovado') return null;

      const photoUrl = normalizeGalleryPhotoUrl(cell(r, 'url_foto') || cell(r, 'foto'));
      if (!photoUrl) return null;

      const author = cell(r, 'autor') || cell(r, 'nome') || 'Torcedor';
      const profileRaw = cell(r, 'perfil').trim().toLowerCase();
      const profile: 'Admin' | 'Torcedor' =
        profileRaw === 'admin' || profileRaw === 'administrador' ? 'Admin' : 'Torcedor';
      const caption = cell(r, 'legenda') || cell(r, 'descricao');
      const date = cell(r, 'data') || cell(r, 'data_envio');
      const rawTags =
        cell(r, 'instagram_marcacoes') ||
        cell(r, 'marcacoes_instagram') ||
        cell(r, 'instagram') ||
        cell(r, 'arrobas');
      const instagramTags = rawTags ? normalizeInstagramTags(rawTags, false) : undefined;

      return {
        id: `gal-${idx + 1}-${slugify(author) || 'foto'}`,
        date,
        author,
        profile,
        caption,
        photoUrl,
        status,
        instagramTags,
      };
    })
    .filter((item): item is GalleryPhoto => item !== null);

  return items.reverse();
}

export function getEmptyLeagueData(
  status: LeagueData['dataSource'] = 'unconfigured',
  errorMessage?: string
): LeagueData {
  return {
    championships: [],
    teams: [],
    roster: [],
    players: [],
    discipline: [],
    matches: [],
    sponsors: [],
    contactCallouts: [],
    gallery: [],
    dataSource: status,
    errorMessage,
    lastUpdated: new Date().toISOString(),
  };
}

export async function loadLeagueData(): Promise<LeagueData> {
  if (!hasConfiguredSheets()) {
    return getEmptyLeagueData('unconfigured');
  }

  try {
    const [
      campRows,
      teamRows,
      rosterRows,
      matchRows,
      statRows,
      disciplineRows,
      sponsorRows,
      contactRows,
      galleryRows,
    ] = await Promise.all([
      fetchSheetRows(GOOGLE_SHEET_TABS.campeonatos),
      fetchSheetRows(GOOGLE_SHEET_TABS.times),
      fetchSheetRows(GOOGLE_SHEET_TABS.elencos).catch(() => [] as Record<string, string>[]),
      fetchSheetRows(GOOGLE_SHEET_TABS.jogos),
      fetchSheetRows(GOOGLE_SHEET_TABS.estatisticas).catch(() => [] as Record<string, string>[]),
      fetchSheetRows(GOOGLE_SHEET_TABS.disciplina).catch(() => [] as Record<string, string>[]),
      fetchSheetRows(GOOGLE_SHEET_TABS.patrocinadores).catch(() => [] as Record<string, string>[]),
      fetchSheetRows(GOOGLE_SHEET_TABS.contatosTransmissao).catch(() => [] as Record<string, string>[]),
      fetchSheetRows(GOOGLE_SHEET_TABS.galeria).catch(() => [] as Record<string, string>[]),
    ]);

    const championships = mapChampionships(campRows);
    const teams = mapTeams(teamRows);
    const roster = mapRoster(rosterRows, teams);
    const matches = mapMatches(matchRows, teams);
    const players = mapPlayers(statRows, teams);
    const sheetDiscipline = mapDiscipline(disciplineRows, teams);
    const discipline =
      sheetDiscipline.length > 0 ? sheetDiscipline : deriveDisciplineFromStats(players);
    const sponsors = mapSponsors(sponsorRows);
    const contactCallouts = mapContactCallouts(contactRows);
    const gallery = mapGallery(galleryRows);

    return {
      championships,
      teams,
      roster,
      players,
      discipline,
      matches,
      sponsors,
      contactCallouts,
      gallery,
      dataSource: 'sheets',
      lastUpdated: new Date().toISOString(),
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Não foi possível carregar os dados do portal no momento.';
    return getEmptyLeagueData('error', msg);
  }
}

export interface SheetAdminStats {
  acessos: number;
  downloadsApp: number;
  totalUsuarios: number;
  torcedores: number;
  jogadores: number;
  dirigentes: number;
  hasMetricasTab: boolean;
  hasUsuariosTab: boolean;
  loadedAt: string;
}

/**
 * Lê exclusivamente os números agregados das abas Metricas e Usuarios
 * para exibição no Painel Administrativo logado (sem expor PII).
 */
export async function fetchSheetAdminStats(): Promise<SheetAdminStats> {
  let acessos = 0;
  let downloadsApp = 0;
  let hasMetricasTab = false;
  let hasUsuariosTab = false;
  let totalUsuarios = 0;
  let torcedores = 0;
  let jogadores = 0;
  let dirigentes = 0;

  const [metricRows, userRows] = await Promise.all([
    fetchSheetRows(GOOGLE_SHEET_TABS.metricas)
      .then((rows) => {
        hasMetricasTab = true;
        return rows;
      })
      .catch(() => [] as Record<string, string>[]),
    fetchSheetRows(GOOGLE_SHEET_TABS.usuarios)
      .then((rows) => {
        hasUsuariosTab = true;
        return rows;
      })
      .catch(() => [] as Record<string, string>[]),
  ]);

  for (const r of metricRows) {
    const tipoRaw = (cell(r, 'tipo') || cell(r, 'metrica') || cell(r, 'nome'))
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const qtd = toNum(cell(r, 'quantidade') || cell(r, 'valor') || cell(r, 'total'), 0);
    if (!tipoRaw) continue;
    if (tipoRaw.includes('acesso') || tipoRaw.includes('visita')) {
      acessos += qtd;
    } else if (
      tipoRaw.includes('download') ||
      tipoRaw.includes('instal') ||
      tipoRaw.includes('app')
    ) {
      downloadsApp += qtd;
    }
  }

  for (const r of userRows) {
    const hasContent =
      Boolean(cell(r, 'nome')) ||
      Boolean(cell(r, 'email')) ||
      Boolean(cell(r, 'telefone')) ||
      Boolean(cell(r, 'time_coracao'));
    if (!hasContent) continue;
    totalUsuarios += 1;
    const roleRaw = (cell(r, 'funcao') || cell(r, 'perfil'))
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (roleRaw.includes('dirigente')) dirigentes += 1;
    else if (roleRaw.includes('jogador') || roleRaw.includes('atleta')) jogadores += 1;
    else torcedores += 1;
  }

  return {
    acessos,
    downloadsApp,
    totalUsuarios,
    torcedores,
    jogadores,
    dirigentes,
    hasMetricasTab,
    hasUsuariosTab,
    loadedAt: new Date().toISOString(),
  };
}

