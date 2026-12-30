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
      if (selectedChampionship !== 'todos' && !p.championshipIds.includes(selectedChampionship)) {
        return false;
      }
      if (q) {
        const team = teamsMap.get(p.teamId);
        const hay = `${p.name} ${p.nickname} ${p.position} ${team?.name ?? ''} ${team?.shortName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [players, selectedChampionship, searchQuery, teamsMap]);

  const topScorers = useMemo(
    () =>
      [...basePlayers]
        .filter((p) => p.goals > 0)
        .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.gamesPlayed - b.gamesPlayed),
    [basePlayers]
  );

  const bestGoalkeepers = useMemo(
    () =>
      [...basePlayers]
        .filter((p) => p.position === 'Goleiro')
        .map((p) => {
          const conceded = p.goalsConceded ?? 0;
          const avg = p.gamesPlayed > 0 ? conceded / p.gamesPlayed : 0;
          return {player: p, conceded, avg};
        })
        .sort((a, b) => a.avg - b.avg || a.conceded - b.conceded || b.player.gamesPlayed - a.player.gamesPlayed),
    [basePlayers]
  );

  const topPlayers = useMemo(
    () =>
      [...basePlayers].sort(
        (a, b) =>
          b.motmAwards - a.motmAwards ||
          b.rating - a.rating ||
          b.goals + b.assists - (a.goals + a.assists)
      ),
    [basePlayers]
  );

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
              Maiores goleadores considerando gols marcados e assistências como critério de desempate.
            </p>
          </div>
          {topScorers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum artilheiro encontrado para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topScorers.map((player, index) => {
                const team = teamsMap.get(player.teamId);
                const isLeader = index === 0;
                const avg = player.gamesPlayed > 0 ? (player.goals / player.gamesPlayed).toFixed(2) : '0.00';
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
                      shirtNumber={player.shirtNumber}
                      tone={player.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {player.nickname}{' '}
                        <span className="font-normal text-xs text-[#505E70]">
                          ({player.name})
                        </span>
                      </p>
                      {team && (
                        <button
                          type="button"
                          onClick={() => onSelectTeam(team.id)}
                          className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#505E70] hover:text-[#0B8040] cursor-pointer"
                        >
                          <TeamCrest team={team} size="sm" className="w-4! h-4!" />
                          <span className="truncate">{team.shortName}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="tabular-nums">{player.gamesPlayed} J</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="tabular-nums">{player.assists} A</span>
                        </button>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-semibold text-[#0C142A] leading-none tabular-nums">
                        {player.goals}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        {player.goals === 1 ? 'gol' : 'gols'} · {avg}/j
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
              Classificados pela menor média de gols sofridos por partida disputada.
            </p>
          </div>
          {bestGoalkeepers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum goleiro encontrado para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {bestGoalkeepers.map(({player, conceded, avg}, index) => {
                const team = teamsMap.get(player.teamId);
                const isLeader = index === 0;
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
                      shirtNumber={player.shirtNumber}
                      tone={player.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {player.nickname}{' '}
                        <span className="font-normal text-xs text-[#505E70]">
                          ({player.name})
                        </span>
                      </p>
                      {team && (
                        <button
                          type="button"
                          onClick={() => onSelectTeam(team.id)}
                          className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#505E70] hover:text-[#0B8040] cursor-pointer"
                        >
                          <TeamCrest team={team} size="sm" className="w-4! h-4!" />
                          <span className="truncate">{team.shortName}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="tabular-nums">{player.gamesPlayed} J</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="tabular-nums">{conceded} GS</span>
                        </button>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-semibold text-[#0C142A] leading-none tabular-nums">
                        {avg.toFixed(2).replace('.', ',')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        média / jogo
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
              Atletas com mais prêmios de destaque da rodada e melhor média de atuação.
            </p>
          </div>
          {topPlayers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Nenhum atleta encontrado para este filtro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topPlayers.slice(0, 12).map((player, index) => {
                const team = teamsMap.get(player.teamId);
                const isLeader = index === 0;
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
                      shirtNumber={player.shirtNumber}
                      tone={player.avatarTone}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#0C142A] truncate leading-tight">
                        {player.nickname}{' '}
                        <span className="font-normal text-xs text-[#505E70]">
                          · {player.position}
                        </span>
                      </p>
                      {team && (
                        <button
                          type="button"
                          onClick={() => onSelectTeam(team.id)}
                          className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#505E70] hover:text-[#0B8040] cursor-pointer"
                        >
                          <TeamCrest team={team} size="sm" className="w-4! h-4!" />
                          <span className="truncate">{team.shortName}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="tabular-nums">
                            {player.motmAwards} {player.motmAwards === 1 ? 'vez craque' : 'vezes craque'}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-xl font-semibold text-[#0B8040] leading-none tabular-nums">
                        {player.rating.toFixed(1).replace('.', ',')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        nota · {player.goals}G {player.assists}A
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
