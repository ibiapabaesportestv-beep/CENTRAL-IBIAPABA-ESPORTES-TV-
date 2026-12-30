import {useMemo} from 'react';
import type {Championship, Match, StandingOverride, Team} from '../types';
import {calculateStandingsByGroup} from '../utils/standings';
import {TeamCrest} from './TeamCrest';

interface StandingsTabProps {
  championships: Championship[];
  teams: Team[];
  matches: Match[];
  manualStandings?: StandingOverride[];
  selectedChampionship: string;
  searchQuery: string;
  onSelectTeam: (teamId: string) => void;
}

export function StandingsTab({
  championships,
  teams,
  matches,
  manualStandings,
  selectedChampionship,
  searchQuery,
  onSelectTeam,
}: StandingsTabProps) {
  const targetChampionships = useMemo(() => {
    if (selectedChampionship === 'todos') return championships;
    return championships.filter((c) => c.id === selectedChampionship);
  }, [championships, selectedChampionship]);

  const query = searchQuery.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {targetChampionships.map((camp) => {
        const groups = calculateStandingsByGroup(teams, matches, camp.id, manualStandings);

        return (
          <div key={camp.id} className="space-y-5">
            {groups.map((group) => {
              const filteredRows = query
                ? group.rows.filter(
                    (r) =>
                      r.team.name.toLowerCase().includes(query) ||
                      r.team.shortName.toLowerCase().includes(query) ||
                      r.team.city.toLowerCase().includes(query) ||
                      (r.team.group ?? '').toLowerCase().includes(query)
                  )
                : group.rows;

              const totalRows = group.rows.length;
              const isGrouped = group.groupKey !== 'geral';
              const gLimit = isGrouped ? Math.min(2, totalRows) : Math.min(camp.g4Count, totalRows);
              const zCount = isGrouped ? 0 : camp.z2Count;
              const zStart = Math.max(gLimit + 1, totalRows - zCount + 1);

              return (
                <section
                  key={`${camp.id}-${group.groupKey}`}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
                >
                  <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                        {isGrouped ? `${camp.name} — ${group.groupLabel}` : camp.name}
                      </h2>
                      <p className="text-xs text-[#505E70] mt-0.5">
                        Temporada {camp.season}
                        {camp.location ? ` · ${camp.location}` : ''}
                        {` · ${totalRows} ${totalRows === 1 ? 'equipe' : 'equipes'}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#505E70]">
                      {gLimit > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#14BE61]" aria-hidden="true" />
                          <span>G{gLimit} Classificados</span>
                        </span>
                      )}
                      {zCount > 0 && totalRows > gLimit && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-xs bg-red-600" aria-hidden="true" />
                          <span>Z{zCount} Rebaixamento</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {filteredRows.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                      Nenhum time encontrado neste grupo.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse min-w-[540px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200/80">
                            <th className="py-2.5 pl-4 pr-2 text-center w-12">Pos</th>
                            <th className="py-2.5 px-2 text-left">Time</th>
                            <th className="py-2.5 px-2 text-center text-[#0C142A] font-bold">P</th>
                            <th className="py-2.5 px-2 text-center">J</th>
                            <th className="py-2.5 px-2 text-center">V</th>
                            <th className="py-2.5 px-2 text-center">E</th>
                            <th className="py-2.5 px-2 text-center">D</th>
                            <th className="py-2.5 px-2 text-center">GP</th>
                            <th className="py-2.5 px-2 text-center">GC</th>
                            <th className="py-2.5 pl-2 pr-4 text-center">SG</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredRows.map((row) => {
                            const isG = gLimit > 0 && row.position <= gLimit;
                            const isZ = zCount > 0 && totalRows > gLimit && row.position >= zStart;

                            return (
                              <tr
                                key={row.team.id}
                                onClick={() => onSelectTeam(row.team.id)}
                                className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                                  isG
                                    ? 'bg-[#14BE61]/10'
                                    : isZ
                                      ? 'bg-red-50/45'
                                      : ''
                                }`}
                              >
                                <td className="py-3 pl-4 pr-2 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono text-xs font-semibold tabular-nums ${
                                      isG
                                        ? 'bg-[#0B8040] text-white'
                                        : isZ
                                          ? 'bg-red-600 text-white'
                                          : 'text-[#182945] bg-slate-100'
                                    }`}
                                  >
                                    {row.position}
                                  </span>
                                </td>
                                <td className="py-3 px-2">
                                  <div className="flex items-center gap-2.5 min-w-[160px]">
                                    <TeamCrest team={row.team} size="sm" />
                                    <div className="min-w-0">
                                      <p className="font-semibold text-slate-900 truncate leading-tight">
                                        {row.team.shortName}
                                      </p>
                                      <p className="text-[11px] text-slate-500 truncate">
                                        {isG
                                          ? 'Zona de classificação'
                                          : isZ
                                            ? 'Zona de rebaixamento'
                                            : row.team.city || group.groupLabel}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-sm font-semibold text-[#0C142A] tabular-nums">
                                  {row.points}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.played}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.wins}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.draws}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.losses}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.goalsFor}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                                  {row.goalsAgainst}
                                </td>
                                <td
                                  className={`py-3 pl-2 pr-4 text-center font-mono text-xs font-semibold tabular-nums ${
                                    row.goalDiff > 0
                                      ? 'text-[#0B8040]'
                                      : row.goalDiff < 0
                                        ? 'text-red-700'
                                        : 'text-slate-600'
                                  }`}
                                >
                                  {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                    <span><strong>P</strong> Pontos (3V / 1E)</span>
                    <span><strong>J</strong> Jogos</span>
                    <span><strong>V</strong> Vitórias</span>
                    <span><strong>E</strong> Empates</span>
                    <span><strong>D</strong> Derrotas</span>
                    <span><strong>GP</strong> Gols Pró</span>
                    <span><strong>GC</strong> Gols Contra</span>
                    <span><strong>SG</strong> Saldo de Gols</span>
                  </div>
                </section>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
