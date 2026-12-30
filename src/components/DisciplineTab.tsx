import {useMemo, useState} from 'react';
import {AlertTriangle, Ban, Info, ShieldAlert} from 'lucide-react';
import type {DisciplineSheetRecord, DisciplineStatus, Team} from '../types';
import {PlayerAvatar} from './PlayerAvatar';
import {TeamCrest} from './TeamCrest';

interface DisciplineTabProps {
  discipline: DisciplineSheetRecord[];
  teams: Team[];
  teamsMap: Map<string, Team>;
  selectedChampionship: string;
  searchQuery: string;
  onSelectTeam: (teamId: string) => void;
}

const STATUS_ORDER: Record<DisciplineStatus, number> = {
  suspenso: 0,
  pendurado: 1,
  advertido: 2,
  regular: 3,
};

function renderStatusBadge(rec: DisciplineSheetRecord) {
  const label = rec.statusLabel.trim();
  if (!label) return null;

  if (rec.statusKey === 'suspenso') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-100 text-red-800 border border-red-300 text-xs font-bold whitespace-nowrap">
        <Ban className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  }
  if (rec.statusKey === 'pendurado') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-100 text-orange-900 border border-orange-300 text-xs font-bold whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  }
  if (rec.statusKey === 'advertido') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-yellow-100 text-yellow-900 border border-yellow-300 text-xs font-bold whitespace-nowrap">
        <Info className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold whitespace-nowrap">
      {label}
    </span>
  );
}

export function DisciplineTab({
  discipline,
  teams,
  teamsMap,
  selectedChampionship,
  searchQuery,
  onSelectTeam,
}: DisciplineTabProps) {
  const [teamFilter, setTeamFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | DisciplineStatus>('todos');

  const baseRecords = useMemo(() => {
    return discipline
      .filter((rec) => {
        if (
          selectedChampionship !== 'todos' &&
          rec.championshipId &&
          rec.championshipId !== selectedChampionship
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (STATUS_ORDER[a.statusKey] !== STATUS_ORDER[b.statusKey]) {
          return STATUS_ORDER[a.statusKey] - STATUS_ORDER[b.statusKey];
        }
        if (b.redCards !== a.redCards) return b.redCards - a.redCards;
        if (b.yellowCards !== a.yellowCards) return b.yellowCards - a.yellowCards;
        return a.playerName.localeCompare(b.playerName, 'pt-BR');
      });
  }, [discipline, selectedChampionship]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseRecords.filter((rec) => {
      if (teamFilter !== 'todos' && rec.teamId !== teamFilter) return false;
      if (statusFilter !== 'todos' && rec.statusKey !== statusFilter) return false;
      if (q) {
        const team = teamsMap.get(rec.teamId);
        const hay = `${rec.playerName} ${rec.teamName} ${team?.name ?? ''} ${rec.squadGroup ?? ''} ${rec.statusLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseRecords, teamFilter, statusFilter, searchQuery, teamsMap]);

  const counts = useMemo(
    () => ({
      totalCards: baseRecords.reduce((sum, r) => sum + r.yellowCards + r.redCards, 0),
      totalYellows: baseRecords.reduce((sum, r) => sum + r.yellowCards, 0),
      totalReds: baseRecords.reduce((sum, r) => sum + r.redCards, 0),
      advertido: baseRecords.filter((r) => r.statusKey === 'advertido').length,
      pendurado: baseRecords.filter((r) => r.statusKey === 'pendurado').length,
      suspenso: baseRecords.filter((r) => r.statusKey === 'suspenso').length,
    }),
    [baseRecords]
  );

  const teamSummary = useMemo(() => {
    const map = new Map<
      string,
      {
        teamId: string;
        teamName: string;
        team?: Team;
        yellows: number;
        reds: number;
        athletes: number;
      }
    >();

    baseRecords.forEach((rec) => {
      const existing = map.get(rec.teamId);
      const team = teamsMap.get(rec.teamId);
      if (existing) {
        existing.yellows += rec.yellowCards;
        existing.reds += rec.redCards;
        existing.athletes += 1;
      } else {
        map.set(rec.teamId, {
          teamId: rec.teamId,
          teamName: team?.shortName ?? rec.teamName,
          team,
          yellows: rec.yellowCards,
          reds: rec.redCards,
          athletes: 1,
        });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        b.reds - a.reds ||
        b.yellows - a.yellows ||
        a.teamName.localeCompare(b.teamName, 'pt-BR')
    );
  }, [baseRecords, teamsMap]);

  const filterTeams = useMemo(() => {
    const map = new Map<string, string>();
    teams.forEach((t) => {
      if (selectedChampionship === 'todos' || t.championshipIds.includes(selectedChampionship)) {
        map.set(t.id, t.shortName);
      }
    });
    baseRecords.forEach((rec) => {
      if (!map.has(rec.teamId)) {
        map.set(rec.teamId, teamsMap.get(rec.teamId)?.shortName ?? rec.teamName);
      }
    });
    return Array.from(map.entries())
      .map(([id, name]) => ({id, name}))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [teams, baseRecords, selectedChampionship, teamsMap]);

  return (
    <div className="space-y-5">
      {/* Quick summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter('todos')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'todos'
              ? 'bg-[#0C142A] text-white border-[#0C142A]'
              : 'bg-white text-[#0C142A] border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          <p className="font-mono text-2xl font-semibold tabular-nums leading-none">
            {counts.totalCards}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'todos' ? 'text-[#A0ACB5]' : 'text-[#505E70]'
            }`}
          >
            Total de Cartões ({counts.totalYellows}A · {counts.totalReds}V)
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('advertido')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'advertido'
              ? 'bg-yellow-500 text-slate-950 border-yellow-500'
              : 'bg-white text-slate-900 border-slate-200/80 hover:bg-yellow-50/70'
          }`}
        >
          <p
            className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
              statusFilter === 'advertido' ? 'text-slate-950' : 'text-yellow-700'
            }`}
          >
            {counts.advertido}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'advertido' ? 'text-yellow-950' : 'text-slate-600'
            }`}
          >
            Advertidos
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('pendurado')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'pendurado'
              ? 'bg-orange-600 text-white border-orange-600'
              : 'bg-white text-slate-900 border-slate-200/80 hover:bg-orange-50/70'
          }`}
        >
          <p
            className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
              statusFilter === 'pendurado' ? 'text-white' : 'text-orange-700'
            }`}
          >
            {counts.pendurado}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'pendurado' ? 'text-orange-100' : 'text-slate-600'
            }`}
          >
            Pendurados
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('suspenso')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'suspenso'
              ? 'bg-red-700 text-white border-red-700'
              : 'bg-white text-slate-900 border-slate-200/80 hover:bg-red-50/60'
          }`}
        >
          <p
            className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
              statusFilter === 'suspenso' ? 'text-white' : 'text-red-700'
            }`}
          >
            {counts.suspenso}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'suspenso' ? 'text-red-100' : 'text-slate-600'
            }`}
          >
            Suspensos
          </p>
        </button>
      </div>

      {/* Team filter bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 w-full sm:w-auto">
          <span className="whitespace-nowrap">Filtrar por time:</span>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="flex-1 sm:min-w-[210px] min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61]"
          >
            <option value="todos">Todos os times</option>
            {filterTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 text-yellow-900 bg-yellow-100 border border-yellow-300 px-2 py-0.5 rounded-md">
            Advertido
          </span>
          <span className="inline-flex items-center gap-1 text-orange-900 bg-orange-100 border border-orange-300 px-2 py-0.5 rounded-md">
            Pendurado
          </span>
          <span className="inline-flex items-center gap-1 text-red-800 bg-red-100 border border-red-300 px-2 py-0.5 rounded-md">
            Suspenso
          </span>
        </div>
      </div>

      {/* Team disciplinary summary */}
      {teamSummary.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
              Resumo Disciplinar por Time
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Soma de cartões amarelos e vermelhos da aba Disciplina.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200/80">
                  <th className="py-2.5 pl-4 pr-2 text-left">Time</th>
                  <th className="py-2.5 px-2 text-center">Atletas</th>
                  <th className="py-2.5 px-2 text-center">Amarelos</th>
                  <th className="py-2.5 px-2 text-center">Vermelhos</th>
                  <th className="py-2.5 pl-2 pr-4 text-center">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teamSummary.map((row) => (
                  <tr
                    key={row.teamId}
                    onClick={() => row.team && onSelectTeam(row.team.id)}
                    className={`transition-colors hover:bg-slate-50 ${
                      row.team ? 'cursor-pointer' : ''
                    }`}
                  >
                    <td className="py-3 pl-4 pr-2">
                      <div className="flex items-center gap-2.5">
                        {row.team && <TeamCrest team={row.team} size="sm" />}
                        <span className="font-semibold text-[#0C142A] truncate">
                          {row.teamName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs text-slate-600 tabular-nums">
                      {row.athletes}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-sm font-semibold text-amber-800 tabular-nums">
                      {row.yellows}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-sm font-semibold text-red-700 tabular-nums">
                      {row.reds}
                    </td>
                    <td className="py-3 pl-2 pr-4 text-center font-mono text-sm font-bold text-[#0C142A] tabular-nums">
                      {row.yellows + row.reds}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Player cards ranking */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
          <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
            Ranking de Cartões por Jogador
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lista geral de cartões e status disciplinar por jogador.
          </p>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center">
            <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              {baseRecords.length === 0
                ? 'Nenhum registro encontrado na aba Disciplina.'
                : 'Nenhum cartão encontrado com estes filtros.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredRecords.map((rec, index) => {
              const team = teamsMap.get(rec.teamId);
              const displayTeam = team?.shortName ?? rec.teamName;
              return (
                <li
                  key={rec.id}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums bg-slate-100 text-[#182945]">
                      {index + 1}
                    </span>

                    <PlayerAvatar
                      name={rec.playerName}
                      shirtNumber={rec.shirtNumber && rec.shirtNumber > 0 ? rec.shirtNumber : undefined}
                      tone={team?.primaryColor ?? '#0C142A'}
                    />

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate leading-tight">
                        {rec.playerName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#505E70]">
                        {team ? (
                          <button
                            type="button"
                            onClick={() => onSelectTeam(team.id)}
                            className="inline-flex items-center gap-1.5 hover:text-[#0B8040] cursor-pointer"
                          >
                            <TeamCrest team={team} size="sm" className="w-4! h-4!" />
                            <span className="truncate">{displayTeam}</span>
                          </button>
                        ) : (
                          <span className="truncate">{displayTeam}</span>
                        )}
                        {rec.squadGroup && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-medium text-[#182945]">{rec.squadGroup}</span>
                          </>
                        )}
                        {rec.position && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span>{rec.position}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-10 sm:pl-0 shrink-0">
                    <div className="flex items-center gap-3 font-mono text-sm font-semibold tabular-nums">
                      <span
                        className="inline-flex items-center gap-1.5 text-amber-800"
                        title="Cartões amarelos"
                      >
                        <span
                          className="w-3.5 h-5 rounded-[2px] bg-amber-400 border border-amber-500 inline-block"
                          aria-hidden="true"
                        />
                        {rec.yellowCards}
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 text-red-700"
                        title="Cartões vermelhos"
                      >
                        <span
                          className="w-3.5 h-5 rounded-[2px] bg-red-600 inline-block"
                          aria-hidden="true"
                        />
                        {rec.redCards}
                      </span>
                    </div>

                    {renderStatusBadge(rec)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
