import type {
  Championship,
  LeagueData,
  Match,
  MatchEvent,
  Player,
  PlayerPosition,
  Sponsor,
  StandingOverride,
  Team,
} from '../types';
import {
  FUTSAL_BANNER_URL,
  MOCK_CHAMPIONSHIPS,
  MOCK_MATCHES,
  MOCK_PLAYERS,
  MOCK_SPONSORS,
  MOCK_TEAMS,
  PITCH_BANNER_URL,
} from '../data/mockData';

/**
 * =========================================================================
 * CONFIGURAÇÃO DO GOOGLE PLANILHAS (PUBLICAR NA WEB > CSV)
 * =========================================================================
 *
 * Para conectar os dados ao vivo da sua liga sem precisar de servidor:
 * 1. No Google Planilhas, crie abas para:
 *    - campeonatos
 *    - times
 *    - jogadores
 *    - jogos
 *    - eventos (gols e cartões de cada jogo)
 *    - classificacao (opcional — se vazio, é calculada pelos jogos encerrados)
 *    - patrocinadores (opcional)
 *
 * 2. Vá em: Arquivo > Compartilhar > Publicar na Web
 *    - Escolha a aba desejada
 *    - Selecione o formato: "Valores separados por vírgula (.csv)"
 *    - Clique em "Publicar" e cole o link abaixo.
 *
 * IMPORTANTE: Enquanto os links abaixo estiverem vazios (""), o aplicativo
 * exibirá automaticamente os dados de demonstração realistas da região.
 */
export const GOOGLE_SHEETS_CSV_URLS = {
  campeonatos: '',
  times: '',
  jogadores: '',
  jogos: '',
  eventos: '',
  classificacao: '',
  patrocinadores: '',
} as const;

export const SHEET_SYNC_CONFIG = {
  /** Tempo máximo de espera por aba antes de cair para os dados locais (ms) */
  timeoutMs: 7000,
  /** Ativa cache local da última leitura bem-sucedida para uso offline */
  enableOfflineCache: true,
  cacheKey: 'liga_regional_sheets_cache_v1',
};

/**
 * Parser CSV compatível com RFC-4180:
 * - Remove BOM UTF-8 exportado pelo Google Planilhas
 * - Respeita vírgulas dentro de aspas duplas ("Rua A, 123")
 * - Respeita aspas escapadas ("")
 * - Aceita quebras de linha CRLF (\r\n) e LF (\n)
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

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) record[h] = cols[idx] ?? '';
    });
    return record;
  });
}

function toNum(val: string | undefined, fallback = 0): number {
  if (!val) return fallback;
  const parsed = Number(val.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function splitList(val: string | undefined): string[] {
  if (!val) return [];
  return val
    .split(/[;|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

async function fetchSheetRows(url: string): Promise<Record<string, string>[]> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), SHEET_SYNC_CONFIG.timeoutMs);
  try {
    const response = await fetch(url, {signal: controller.signal, cache: 'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csv = await response.text();
    return parseCSV(csv);
  } finally {
    window.clearTimeout(timer);
  }
}

export function hasConfiguredSheets(): boolean {
  return Object.values(GOOGLE_SHEETS_CSV_URLS).some((url) => url.trim().length > 0);
}

function mapChampionships(rows: Record<string, string>[]): Championship[] {
  return rows
    .filter((r) => r.id && r.nome)
    .map((r) => {
      const modalityRaw = (r.modalidade || 'Campo').toLowerCase();
      const modality: Championship['modality'] = modalityRaw.includes('futsal')
        ? 'Futsal'
        : modalityRaw.includes('vet')
          ? 'Veteranos'
          : 'Campo';
      return {
        id: r.id,
        name: r.nome,
        shortName: r.nome_curto || r.nome,
        season: r.temporada || '2026',
        modality,
        g4Count: toNum(r.g4, 4),
        z2Count: toNum(r.z2, 2),
        bannerImage: modality === 'Futsal' ? FUTSAL_BANNER_URL : PITCH_BANNER_URL,
        description: r.descricao || '',
      };
    });
}

function mapTeams(rows: Record<string, string>[]): Team[] {
  return rows
    .filter((r) => r.id && r.nome)
    .map((r) => ({
      id: r.id,
      name: r.nome,
      shortName: r.nome_curto || r.nome,
      abbreviation: (r.sigla || r.nome.slice(0, 3)).toUpperCase(),
      neighborhood: r.bairro || '',
      city: r.cidade || '',
      foundedYear: toNum(r.fundacao, 2000),
      coach: r.tecnico || 'A definir',
      president: r.presidente || undefined,
      homeVenue: r.campo || r.estadio || '',
      homeAddress: r.endereco || '',
      primaryColor: r.cor_primaria || '#064E3B',
      secondaryColor: r.cor_secundaria || '#FFFFFF',
      accentColor: r.cor_destaque || '#F59E0B',
      crestPattern: (['stripes', 'sash', 'halves', 'chevron', 'cross', 'solid'].includes(r.padrao_escudo)
        ? r.padrao_escudo
        : 'stripes') as Team['crestPattern'],
      championshipIds: splitList(r.campeonatos),
      history: r.historia || 'Clube participante dos campeonatos da Central Ibiapaba Esportes TV.',
      titles: splitList(r.titulos),
      socials: {
        instagram: r.instagram || undefined,
        whatsapp: r.whatsapp || undefined,
        facebook: r.facebook || undefined,
      },
    }));
}

function mapPlayers(rows: Record<string, string>[]): Player[] {
  return rows
    .filter((r) => r.id && r.nome && r.time_id)
    .map((r) => ({
      id: r.id,
      teamId: r.time_id,
      championshipIds: splitList(r.campeonatos),
      name: r.nome,
      nickname: r.apelido || r.nome.split(' ')[0],
      position: (r.posicao || 'Atacante') as PlayerPosition,
      shirtNumber: toNum(r.numero, 0),
      age: toNum(r.idade, 25),
      gamesPlayed: toNum(r.jogos, 0),
      goals: toNum(r.gols, 0),
      assists: toNum(r.assistencias, 0),
      goalsConceded: r.gols_sofridos ? toNum(r.gols_sofridos, 0) : undefined,
      yellowCards: toNum(r.amarelos, 0),
      redCards: toNum(r.vermelhos, 0),
      motmAwards: toNum(r.craques, 0),
      rating: toNum(r.nota, 7.0),
      avatarTone: r.cor_avatar || '#064E3B',
    }));
}

function mapMatches(
  matchRows: Record<string, string>[],
  eventRows: Record<string, string>[]
): Match[] {
  const eventsByMatch = new Map<string, MatchEvent[]>();
  eventRows.forEach((ev, idx) => {
    const matchId = ev.jogo_id;
    if (!matchId) return;
    const typeRaw = (ev.tipo || 'gol').toLowerCase();
    const type: MatchEvent['type'] = typeRaw.includes('vermelh')
      ? 'vermelho'
      : typeRaw.includes('amarel')
        ? 'amarelo'
        : typeRaw.includes('penalt')
          ? 'penalti'
          : typeRaw.includes('contra')
            ? 'gol_contra'
            : 'gol';
    const list = eventsByMatch.get(matchId) ?? [];
    list.push({
      id: ev.id || `ev-${matchId}-${idx}`,
      minute: toNum(ev.minuto, 0),
      type,
      teamId: ev.time_id || '',
      playerId: ev.jogador_id || undefined,
      playerName: ev.jogador_nome || 'Atleta',
      detail: ev.detalhe || undefined,
    });
    eventsByMatch.set(matchId, list);
  });

  return matchRows
    .filter((r) => r.id && r.mandante_id && r.visitante_id)
    .map((r) => {
      const statusRaw = (r.status || 'agendado').toLowerCase();
      const status: Match['status'] =
        statusRaw === 'encerrado' || statusRaw === 'finalizado' ? 'encerrado' : 'agendado';
      return {
        id: r.id,
        championshipId: r.campeonato_id || '',
        round: toNum(r.rodada, 1),
        roundLabel: r.rodada_label || `Rodada ${toNum(r.rodada, 1)}`,
        date: r.data || '',
        time: r.hora || '15:30',
        venue: r.campo || '',
        address: r.endereco || '',
        homeTeamId: r.mandante_id,
        awayTeamId: r.visitante_id,
        homeScore: r.placar_mandante !== '' ? toNum(r.placar_mandante, 0) : null,
        awayScore: r.placar_visitante !== '' ? toNum(r.placar_visitante, 0) : null,
        status,
        referee: r.arbitro || undefined,
        mvpPlayerName: r.craque || undefined,
        events: (eventsByMatch.get(r.id) ?? []).sort((a, b) => a.minute - b.minute),
      };
    });
}

function mapStandingOverrides(rows: Record<string, string>[]): StandingOverride[] {
  return rows
    .filter((r) => r.campeonato_id && r.time_id)
    .map((r) => ({
      championshipId: r.campeonato_id,
      teamId: r.time_id,
      points: toNum(r.pontos, 0),
      played: toNum(r.jogos, 0),
      wins: toNum(r.vitorias, 0),
      draws: toNum(r.empates, 0),
      losses: toNum(r.derrotas, 0),
      goalsFor: toNum(r.gp, 0),
      goalsAgainst: toNum(r.gc, 0),
    }));
}

function mapSponsors(rows: Record<string, string>[]): Sponsor[] {
  return rows
    .filter((r) => r.nome)
    .map((r, i) => ({
      id: r.id || `sp-${i}`,
      name: r.nome,
      category: r.categoria || 'Apoiador',
    }));
}

export function getMockLeagueData(): LeagueData {
  return {
    championships: MOCK_CHAMPIONSHIPS,
    teams: MOCK_TEAMS,
    players: MOCK_PLAYERS,
    matches: MOCK_MATCHES,
    sponsors: MOCK_SPONSORS,
    dataSource: 'mock',
    lastUpdated: new Date().toISOString(),
  };
}

export async function loadLeagueData(): Promise<LeagueData> {
  if (!hasConfiguredSheets()) {
    return getMockLeagueData();
  }

  try {
    const [
      campRows,
      teamRows,
      playerRows,
      matchRows,
      eventRows,
      standingRows,
      sponsorRows,
    ] = await Promise.all([
      GOOGLE_SHEETS_CSV_URLS.campeonatos
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.campeonatos)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.times
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.times)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.jogadores
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.jogadores)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.jogos
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.jogos)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.eventos
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.eventos)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.classificacao
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.classificacao)
        : Promise.resolve([]),
      GOOGLE_SHEETS_CSV_URLS.patrocinadores
        ? fetchSheetRows(GOOGLE_SHEETS_CSV_URLS.patrocinadores)
        : Promise.resolve([]),
    ]);

    const data: LeagueData = {
      championships: campRows.length > 0 ? mapChampionships(campRows) : MOCK_CHAMPIONSHIPS,
      teams: teamRows.length > 0 ? mapTeams(teamRows) : MOCK_TEAMS,
      players: playerRows.length > 0 ? mapPlayers(playerRows) : MOCK_PLAYERS,
      matches: matchRows.length > 0 ? mapMatches(matchRows, eventRows) : MOCK_MATCHES,
      sponsors: sponsorRows.length > 0 ? mapSponsors(sponsorRows) : MOCK_SPONSORS,
      manualStandings: standingRows.length > 0 ? mapStandingOverrides(standingRows) : undefined,
      dataSource: 'sheets',
      lastUpdated: new Date().toISOString(),
    };

    if (SHEET_SYNC_CONFIG.enableOfflineCache) {
      try {
        localStorage.setItem(SHEET_SYNC_CONFIG.cacheKey, JSON.stringify(data));
      } catch {
        // Ignore storage quota errors
      }
    }

    return data;
  } catch {
    // Offline or sheet error: fall back to cached sheet data or mock data
    if (SHEET_SYNC_CONFIG.enableOfflineCache) {
      try {
        const cached = localStorage.getItem(SHEET_SYNC_CONFIG.cacheKey);
        if (cached) return JSON.parse(cached) as LeagueData;
      } catch {
        // Ignore parse error
      }
    }
    return getMockLeagueData();
  }
}
