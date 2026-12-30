import {useMemo, useState} from 'react';
import {CalendarDays, ChevronRight, ExternalLink, MapPin} from 'lucide-react';
import type {Championship, Match, Team} from '../types';
import {formatDatePtBR, getGoogleMapsUrl} from '../utils/standings';
import {TeamCrest} from './TeamCrest';

interface MatchesTabProps {
  matches: Match[];
  teamsMap: Map<string, Team>;
  championshipsMap: Map<string, Championship>;
  selectedChampionship: string;
  searchQuery: string;
  onSelectMatch: (match: Match) => void;
}

export function MatchesTab({
  matches,
  teamsMap,
  championshipsMap,
  selectedChampionship,
  searchQuery,
  onSelectMatch,
}: MatchesTabProps) {
  const [statusFilter, setStatusFilter] = useState<'todos' | 'agendado' | 'encerrado'>('todos');

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((m) => {
      if (selectedChampionship !== 'todos' && m.championshipId !== selectedChampionship) {
        return false;
      }
      if (statusFilter !== 'todos' && m.status !== statusFilter) {
        return false;
      }
      if (q) {
        const home = teamsMap.get(m.homeTeamId);
        const away = teamsMap.get(m.awayTeamId);
        const camp = championshipsMap.get(m.championshipId);
        const haystack = [
          home?.name,
          home?.shortName,
          home?.city,
          away?.name,
          away?.shortName,
          away?.city,
          m.venue,
          camp?.name,
          ...m.events.map((e) => e.playerName),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [matches, selectedChampionship, statusFilter, searchQuery, teamsMap, championshipsMap]);

  const groupedByRound = useMemo(() => {
    const groups = new Map<string, {key: string; title: string; subtitle: string; round: number; items: Match[]}>();
    filteredMatches.forEach((m) => {
      const camp = championshipsMap.get(m.championshipId);
      const key = `${m.championshipId}-${m.round}`;
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(m);
      } else {
        groups.set(key, {
          key,
          title: m.roundLabel || `Rodada ${m.round}`,
          subtitle: selectedChampionship === 'todos' ? camp?.name || '' : camp?.modality || '',
          round: m.round,
          items: [m],
        });
      }
    });

    const list = Array.from(groups.values());
    // Sort rounds with upcoming games first when viewing all, then descending round order
    list.sort((a, b) => {
      const aHasUpcoming = a.items.some((i) => i.status === 'agendado');
      const bHasUpcoming = b.items.some((i) => i.status === 'agendado');
      if (aHasUpcoming !== bHasUpcoming) return aHasUpcoming ? -1 : 1;
      return b.round - a.round;
    });

    list.forEach((g) => {
      g.items.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    });

    return list;
  }, [filteredMatches, championshipsMap, selectedChampionship]);

  const counts = useMemo(() => {
    const base =
      selectedChampionship === 'todos'
        ? matches
        : matches.filter((m) => m.championshipId === selectedChampionship);
    return {
      todos: base.length,
      agendado: base.filter((m) => m.status === 'agendado').length,
      encerrado: base.filter((m) => m.status === 'encerrado').length,
    };
  }, [matches, selectedChampionship]);

  return (
    <div className="space-y-5">
      {/* Status segmented filter */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
          {(
            [
              {id: 'todos', label: `Todos (${counts.todos})`},
              {id: 'agendado', label: `Agendados (${counts.agendado})`},
              {id: 'encerrado', label: `Encerrados (${counts.encerrado})`},
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0C142A] shadow-xs'
                    : 'text-[#505E70] hover:text-[#0C142A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          Toque em um jogo encerrado para ver gols e cartões
        </p>
      </div>

      {/* Matches grouped by round */}
      {groupedByRound.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">
            Nenhum jogo encontrado para este filtro
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Tente limpar a busca ou trocar o campeonato selecionado.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByRound.map((group) => (
            <section key={group.key} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h2 className="font-display text-xl font-bold text-[#0C142A] tracking-tight">
                  {group.title}
                </h2>
                {group.subtitle && (
                  <span className="text-xs font-medium text-slate-500 truncate">
                    {group.subtitle}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {group.items.map((match) => {
                  const home = teamsMap.get(match.homeTeamId);
                  const away = teamsMap.get(match.awayTeamId);
                  if (!home || !away) return null;
                  const isFinished = match.status === 'encerrado';
                  const goalCount = match.events.filter(
                    (e) => e.type === 'gol' || e.type === 'penalti' || e.type === 'gol_contra'
                  ).length;

                  return (
                    <article
                      key={match.id}
                      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-shadow hover:shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectMatch(match)}
                        className="w-full text-left p-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                      >
                        {/* Meta top row */}
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                          <span className="truncate">
                            {formatDatePtBR(match.date)}
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span className="font-mono tabular-nums text-slate-700 font-medium">
                              {match.time}
                            </span>
                          </span>
                          <span
                            className={`font-semibold whitespace-nowrap shrink-0 ${
                              isFinished ? 'text-[#0B8040]' : 'text-[#182945]'
                            }`}
                          >
                            {isFinished ? 'Encerrado' : 'Agendado'}
                          </span>
                        </div>

                        {/* Teams & Score */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <TeamCrest team={home} size="md" />
                            <div className="min-w-0">
                              <p className="font-display text-lg font-bold text-[#0C142A] leading-tight truncate">
                                {home.shortName}
                              </p>
                              <p className="text-[11px] text-[#505E70] truncate">{home.city}</p>
                            </div>
                          </div>

                          <div className="px-2 text-center">
                            {isFinished ? (
                              <div className="font-mono text-2xl font-semibold text-[#0C142A] tracking-tight tabular-nums leading-none">
                                {match.homeScore ?? 0}
                                <span className="text-slate-300 mx-1">–</span>
                                {match.awayScore ?? 0}
                              </div>
                            ) : (
                              <div className="font-display text-lg font-bold text-slate-400 tracking-wide">
                                VS
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-end gap-2.5 min-w-0">
                            <div className="min-w-0 text-right">
                              <p className="font-display text-lg font-bold text-slate-900 leading-tight truncate">
                                {away.shortName}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{away.city}</p>
                            </div>
                            <TeamCrest team={away} size="md" />
                          </div>
                        </div>
                      </button>

                      {/* Venue & Google Maps action bar */}
                      <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-[#505E70] min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#0B8040] shrink-0" />
                          <span className="truncate">{match.venue}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isFinished && (
                            <button
                              type="button"
                              onClick={() => onSelectMatch(match)}
                              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#182945] hover:text-[#0C142A] whitespace-nowrap cursor-pointer"
                            >
                              {goalCount > 0 ? 'Súmula' : 'Detalhes'}
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <a
                            href={getGoogleMapsUrl(match.venue, match.address)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B8040] hover:text-[#0C142A] whitespace-nowrap py-1 px-2 rounded-lg hover:bg-[#14BE61]/15 transition-colors"
                          >
                            Ver no Mapa
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
