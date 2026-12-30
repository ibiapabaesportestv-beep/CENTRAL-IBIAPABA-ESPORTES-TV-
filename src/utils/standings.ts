import type {
  DisciplineRecord,
  DisciplineStatus,
  Match,
  Player,
  StandingOverride,
  StandingRow,
  Team,
} from '../types';

export function calculateStandings(
  teams: Team[],
  matches: Match[],
  championshipId: string,
  manualOverrides?: StandingOverride[]
): StandingRow[] {
  const isAll = championshipId === 'todos';

  const relevantTeams = isAll
    ? teams
    : teams.filter((t) => t.championshipIds.includes(championshipId));

  if (!isAll && manualOverrides && manualOverrides.length > 0) {
    const filteredOverrides = manualOverrides.filter(
      (o) => o.championshipId === championshipId
    );
    if (filteredOverrides.length > 0) {
      const teamMap = new Map(teams.map((t) => [t.id, t]));
      const rows = filteredOverrides
        .map((o) => {
          const team = teamMap.get(o.teamId);
          if (!team) return null;
          return {
            position: 0,
            team,
            championshipId,
            points: o.points,
            played: o.played,
            wins: o.wins,
            draws: o.draws,
            losses: o.losses,
            goalsFor: o.goalsFor,
            goalsAgainst: o.goalsAgainst,
            goalDiff: o.goalsFor - o.goalsAgainst,
            form: [] as ('V' | 'E' | 'D')[],
          };
        })
        .filter((r): r is StandingRow => r !== null);

      rows.sort(compareStandingRows);
      return rows.map((row, idx) => ({...row, position: idx + 1}));
    }
  }

  const table = new Map<string, StandingRow>();
  relevantTeams.forEach((team) => {
    table.set(team.id, {
      position: 0,
      team,
      championshipId,
      points: 0,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDiff: 0,
      form: [],
    });
  });

  const teamMapAll = new Map(teams.map((t) => [t.id, t]));
  const finishedMatches = matches
    .filter((m) => m.status === 'encerrado' && (isAll || m.championshipId === championshipId))
    .filter((m) => m.homeScore !== null && m.awayScore !== null)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  // Ensure any team that actually played in this championship appears in the standings table
  matches
    .filter((m) => isAll || m.championshipId === championshipId)
    .forEach((m) => {
      [m.homeTeamId, m.awayTeamId].forEach((tid) => {
        if (!table.has(tid)) {
          const team = teamMapAll.get(tid);
          if (team) {
            table.set(tid, {
              position: 0,
              team,
              championshipId,
              points: 0,
              played: 0,
              wins: 0,
              draws: 0,
              losses: 0,
              goalsFor: 0,
              goalsAgainst: 0,
              goalDiff: 0,
              form: [],
            });
          }
        }
      });
    });

  finishedMatches.forEach((m) => {
    const home = table.get(m.homeTeamId);
    const away = table.get(m.awayTeamId);
    const hs = m.homeScore ?? 0;
    const as = m.awayScore ?? 0;

    if (home) {
      home.played += 1;
      home.goalsFor += hs;
      home.goalsAgainst += as;
      if (hs > as) {
        home.wins += 1;
        home.points += 3;
        home.form.push('V');
      } else if (hs === as) {
        home.draws += 1;
        home.points += 1;
        home.form.push('E');
      } else {
        home.losses += 1;
        home.form.push('D');
      }
      home.goalDiff = home.goalsFor - home.goalsAgainst;
    }

    if (away) {
      away.played += 1;
      away.goalsFor += as;
      away.goalsAgainst += hs;
      if (as > hs) {
        away.wins += 1;
        away.points += 3;
        away.form.push('V');
      } else if (as === hs) {
        away.draws += 1;
        away.points += 1;
        away.form.push('E');
      } else {
        away.losses += 1;
        away.form.push('D');
      }
      away.goalDiff = away.goalsFor - away.goalsAgainst;
    }
  });

  const sorted = Array.from(table.values()).sort(compareStandingRows);
  return sorted.map((row, index) => ({
    ...row,
    position: index + 1,
    form: row.form.slice(-5),
  }));
}

export interface StandingGroup {
  groupKey: string;
  groupLabel: string;
  rows: StandingRow[];
}

export function calculateStandingsByGroup(
  teams: Team[],
  matches: Match[],
  championshipId: string,
  manualOverrides?: StandingOverride[]
): StandingGroup[] {
  const allRows = calculateStandings(teams, matches, championshipId, manualOverrides);
  const hasAnyGroup = allRows.some((r) => Boolean(r.team.group && r.team.group.trim()));

  if (!hasAnyGroup) {
    return [{groupKey: 'geral', groupLabel: 'Classificação Geral', rows: allRows}];
  }

  const map = new Map<string, StandingRow[]>();
  allRows.forEach((row) => {
    const key = row.team.group?.trim().toUpperCase() || 'OUTROS';
    const list = map.get(key) ?? [];
    list.push(row);
    map.set(key, list);
  });

  const keys = Array.from(map.keys()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return keys.map((key) => {
    const groupRows = (map.get(key) ?? [])
      .sort(compareStandingRows)
      .map((r, idx) => ({...r, position: idx + 1}));
    return {
      groupKey: key,
      groupLabel: key === 'OUTROS' ? 'Demais Equipes' : `Grupo ${key}`,
      rows: groupRows,
    };
  });
}

function compareStandingRows(a: StandingRow, b: StandingRow): number {
  if (b.points !== a.points) return b.points - a.points;
  if (b.wins !== a.wins) return b.wins - a.wins;
  if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
  return a.team.shortName.localeCompare(b.team.shortName, 'pt-BR');
}

export function getDisciplineStatus(
  yellowCards: number,
  redCards: number
): {status: DisciplineStatus; reason: string} {
  if (redCards > 0) {
    return {
      status: 'suspenso',
      reason: redCards === 1 ? 'Cartão vermelho direto' : `${redCards} cartões vermelhos`,
    };
  }
  if (yellowCards >= 3) {
    return {
      status: 'suspenso',
      reason: `${yellowCards} cartões amarelos`,
    };
  }
  if (yellowCards === 2) {
    return {
      status: 'pendurado',
      reason: '2 cartões amarelos',
    };
  }
  return {
    status: 'regular',
    reason: 'Liberado para jogar',
  };
}

export function buildDisciplineRecords(
  players: Player[],
  teams: Team[],
  championshipId: string
): DisciplineRecord[] {
  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const isAll = championshipId === 'todos';

  return players
    .filter((p) => (isAll || p.championshipIds.includes(championshipId)))
    .filter((p) => p.yellowCards > 0 || p.redCards > 0)
    .map((p) => {
      const team = teamMap.get(p.teamId);
      if (!team) return null;
      const {status, reason} = getDisciplineStatus(p.yellowCards, p.redCards);
      return {
        player: p,
        team,
        yellowCards: p.yellowCards,
        redCards: p.redCards,
        status,
        reason,
      };
    })
    .filter((r): r is DisciplineRecord => r !== null)
    .sort((a, b) => {
      const order: Record<DisciplineStatus, number> = {
        suspenso: 0,
        pendurado: 1,
        advertido: 2,
        regular: 3,
      };
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      if (b.redCards !== a.redCards) return b.redCards - a.redCards;
      if (b.yellowCards !== a.yellowCards) return b.yellowCards - a.yellowCards;
      return a.player.name.localeCompare(b.player.name, 'pt-BR');
    });
}

export function formatDatePtBR(isoDate: string): string {
  const v = isoDate.trim();
  if (!v) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const [year, month, day] = v.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
    .format(d)
    .replace(/\./g, '');
}

export function formatFullDatePtBR(isoDate: string): string {
  const v = isoDate.trim();
  if (!v) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const [year, month, day] = v.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function getGoogleMapsUrl(venue: string, address: string): string {
  const query = encodeURIComponent(`${venue} ${address}`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
