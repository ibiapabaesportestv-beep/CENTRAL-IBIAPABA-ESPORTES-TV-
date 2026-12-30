import {useMemo, useState} from 'react';
import {Award, ShieldCheck, Target} from 'lucide-react';
import type {HighlightSubTab, Player, Team} from '../types';
import {PlayerAvatar} from './PlayerAvatar';
import {TeamCrest} from './TeamCrest';

interface HighlightsTabProps {
  players: Player[];
  teamsMap: Map<string, Team>;
  selectedChampionship: string;
  searchQuery: string;
  onSelectTeam: (teamId: string) => void;
}

export function HighlightsTab({
  players,
  teamsMap,
  selectedChampionship,
  searchQuery,
  onSelectTeam,
}: HighlightsTabProps) {
  const [subTab, setSubTab] = useState<HighlightSubTab>('artilharia');

  const basePlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return players.filter((p) => {
      if (
        selectedChampionship !== 'todos' &&
        p.championshipIds.length > 0 &&
        !p.championshipIds.includes(selectedChampionship)
      ) {
        return false;
      }
      if (q) {
        const team = teamsMap.get(p.teamId);
        const hay = `${p.name} ${p.position} ${p.squadGroup ?? ''} ${team?.name ?? ''} ${p.teamName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [players, selectedChampionship, searchQuery, teamsMap]);

  const topScorers = useMemo(
    () =>
      [...basePlayers]
        .filter((p) => p.goals > 0)
        .sort(
          (a, b) =>
            b.goals - a.goals ||
            a.gamesPlayed - b.gamesPlayed ||
            a.name.localeCompare(b.name, 'pt-BR')
        ),
    [basePlayers]
  );

  const bestGoalkeepers = useMemo(
    () =>
      [...basePlayers]
        .filter((p) => {
          const pos = p.position.trim().toLowerCase();
          return pos.includes('goleir') || pos === 'gol';
        })
        .map((p) => {
          const conceded = p.goalsConceded ?? 0;
          const avg = p.gamesPlayed > 0 ? conceded / p.gamesPlayed : 0;
          return {player: p, conceded, avg};
        })
        .sort(
          (a, b) =>
            a.conceded - b.conceded ||
            a.avg - b.avg ||
            b.player.gamesPlayed - a.player.gamesPlayed ||
            a.player.name.localeCompare(b.player.name, 'pt-BR')
        ),
    [basePlayers]
  );

  const topPlayers = useMemo(() => {
    const grouped = new Map<
      string,
      {
        id: string;
        displayName: string;
        teamId: string;
        teamName?: string;
        squadGroup?: string;
        position?: string;
        shirtNumber: number;
        avatarTone: string;
        awards: number;
        goals: number;
      }
    >();

    basePlayers
      .filter((p) => p.motmAwards > 0 || Boolean(p.craqueName))
      .forEach((p) => {
        const displayName = p.craqueName?.trim() || p.name;
        const key = `${p.teamId}::${displayName.toLowerCase()}`;
        const existing = grouped.get(key);
        if (existing) {
          existing.awards += p.motmAwards > 0 ? p.motmAwards : 1;
          existing.goals += p.goals;
        } else {
          grouped.set(key, {
            id: p.id,
            displayName,
            teamId: p.teamId,
            teamName: p.teamName,
            squadGroup: p.squadGroup,
            position: p.craqueName ? undefined : p.position,
            shirtNumber: p.craqueName ? 0 : p.shirtNumber,
            avatarTone: p.avatarTone,
            awards: p.motmAwards > 0 ? p.motmAwards : 1,
            goals: p.goals,
          });
        }
      });

    return Array.from(grouped.values()).sort(
      (a, b) =>
        b.awards - a.awards ||
        b.goals - a.goals ||
        a.displayName.localeCompare(b.displayName, 'pt-BR')
    );
  }, [basePlayers]);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-xl">
        {(
          [
            {id: 'artilharia', label: 'Artilharia', icon: Target},
            {id: 'goleiros', label: 'Goleiros', icon: ShieldCheck},
            {id: 'craques', label: 'Craques', icon: Award},
          ] as const
        ).map(({id, label, icon: Icon}) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`min-h-[42px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0C142A] shadow-xs'
                  : 'text-[#505E70] hover:text-[#0C142A]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Artilharia */}
      {subTab === 'artilharia' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
              Artilharia
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jogadores ordenados pelo maior número de gols marcados na aba Estatisticas.
            </p>
          </div>
          {topScorers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum gol registrado na aba Estatisticas para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topScorers.map((player, index) => {
                const team = teamsMap.get(player.teamId);
                const isLeader = index === 0;
                const displayTeam = team?.shortName ?? player.teamName ?? player.teamId;
                return (
                  <li
                    key={player.id}
                    className={`px-4 sm:px-5 py-3.5 flex items-center gap-3 ${
                      isLeader ? 'bg-[#14BE61]/10' : ''
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        isLeader
                          ? 'bg-[#14BE61] text-[#0C142A]'
                          : index < 3
                            ? 'bg-[#0C142A] text-white'
                            : 'bg-slate-100 text-[#182945]'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <PlayerAvatar
                      name={player.name}
                      shirtNumber={player.shirtNumber > 0 ? player.shirtNumber : undefined}
                      tone={team?.primaryColor ?? player.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {player.name}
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
                        {player.squadGroup && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-medium text-[#182945]">{player.squadGroup}</span>
                          </>
                        )}
                        {player.gamesPlayed > 0 && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="tabular-nums">{player.gamesPlayed} J</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-semibold text-[#0C142A] leading-none tabular-nums">
                        {player.goals}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {player.goals === 1 ? 'gol' : 'gols'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Melhores Goleiros */}
      {subTab === 'goleiros' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
              Goleiros Menos Vazados
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filtrados por posição Goleiro e ordenados pelo menor número de gols sofridos.
            </p>
          </div>
          {bestGoalkeepers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum goleiro encontrado na aba Estatisticas para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {bestGoalkeepers.map(({player, conceded, avg}, index) => {
                const team = teamsMap.get(player.teamId);
                const isLeader = index === 0;
                const displayTeam = team?.shortName ?? player.teamName ?? player.teamId;
                return (
                  <li
                    key={player.id}
                    className={`px-4 sm:px-5 py-3.5 flex items-center gap-3 ${
                      isLeader ? 'bg-[#14BE61]/10' : ''
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        isLeader
                          ? 'bg-[#14BE61] text-[#0C142A]'
                          : index < 3
                            ? 'bg-[#0C142A] text-white'
                            : 'bg-slate-100 text-[#182945]'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <PlayerAvatar
                      name={player.name}
                      shirtNumber={player.shirtNumber > 0 ? player.shirtNumber : undefined}
                      tone={team?.primaryColor ?? player.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {player.name}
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
                        {player.squadGroup && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-medium text-[#182945]">{player.squadGroup}</span>
                          </>
                        )}
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="tabular-nums">{player.gamesPlayed} J</span>
                        {player.gamesPlayed > 0 && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="tabular-nums">
                              {avg.toFixed(2).replace('.', ',')}/j
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-semibold text-[#0C142A] leading-none tabular-nums">
                        {conceded}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {conceded === 1 ? 'gol sofrido' : 'gols sofridos'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Craques / Melhores Jogadores */}
      {subTab === 'craques' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
              Craques das Rodadas
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranking ordenado pela coluna craque_rodada da aba Estatisticas.
            </p>
          </div>
          {topPlayers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum craque da rodada registrado na aba Estatisticas para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topPlayers.map((item, index) => {
                const team = teamsMap.get(item.teamId);
                const isLeader = index === 0;
                const displayTeam = team?.shortName ?? item.teamName ?? item.teamId;
                return (
                  <li
                    key={item.id}
                    className={`px-4 sm:px-5 py-3.5 flex items-center gap-3 ${
                      isLeader ? 'bg-[#14BE61]/10' : ''
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        isLeader
                          ? 'bg-[#14BE61] text-[#0C142A]'
                          : index < 3
                            ? 'bg-[#0C142A] text-white'
                            : 'bg-slate-100 text-[#182945]'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <PlayerAvatar
                      name={item.displayName}
                      shirtNumber={item.shirtNumber > 0 ? item.shirtNumber : undefined}
                      tone={team?.primaryColor ?? item.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {item.displayName}
                        {item.position && (
                          <span className="font-normal text-xs text-[#505E70]">
                            {' '}· {item.position}
                          </span>
                        )}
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
                        {item.squadGroup && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-medium text-[#182945]">{item.squadGroup}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-semibold text-[#0B8040] leading-none tabular-nums">
                        {item.awards}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.awards === 1 ? 'craque' : 'craques'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
