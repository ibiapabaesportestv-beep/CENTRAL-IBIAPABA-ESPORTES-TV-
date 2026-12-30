import {useMemo, useState} from 'react';
import {CalendarDays, ChevronRight, ExternalLink, MapPin, PlayCircle} from 'lucide-react';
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

function getFallbackTeam(id: string): Team {
  const label = id.trim() || 'A Definir';
  const initials = label.toLowerCase().includes('definir')
    ? 'TBD'
    : label
        .split(/\s+/)
        .slice(0, 3)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
  return {
    id,
    name: label,
    shortName: label,
    abbreviation: initials,
    neighborhood: '',
    city: '',
    foundedYear: 0,
    coach: '',
    homeVenue: '',
    homeAddress: '',
    primaryColor: '#182945',
    secondaryColor: '#FFFFFF',
    accentColor: '#14BE61',
    crestPattern: 'solid',
    championshipIds: [],
    history: '',
    titles: [],
    socials: {},
  };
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

  const resolveTeam = (teamId: string): Team => teamsMap.get(teamId) ?? getFallbackTeam(teamId);

  const champMatches = useMemo(
    () =>
      selectedChampionship === 'todos'
        ? matches
        : matches.filter((m) => m.championshipId === selectedChampionship),
    [matches, selectedChampionship]
  );

  // Destaque do próximo jogo / primeiro jogo (prioriza agendado com times e data definidos)
  const featuredMatch = useMemo(() => {
    if (searchQuery.trim() !== '') return null;
    const scheduled = champMatches.filter((m) => m.status === 'agendado');
    if (scheduled.length === 0) return null;

    const withDateAndTeams = scheduled
      .filter(
        (m) =>
          /^\d{4}-\d{2}-\d{2}$/.test(m.date) &&
          teamsMap.has(m.homeTeamId) &&
          teamsMap.has(m.awayTeamId)
      )
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

    if (withDateAndTeams.length > 0) return withDateAndTeams[0];

    const withKnownTeams = scheduled.filter(
      (m) => teamsMap.has(m.homeTeamId) && teamsMap.has(m.awayTeamId)
    );
    return withKnownTeams[0] ?? scheduled[0];
  }, [champMatches, searchQuery, teamsMap]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return champMatches.filter((m) => {
      if (statusFilter !== 'todos' && m.status !== statusFilter) {
        return false;
      }
      if (q) {
        const home = resolveTeam(m.homeTeamId);
        const away = resolveTeam(m.awayTeamId);
        const camp = championshipsMap.get(m.championshipId);
        const haystack = [
          home.name,
          home.shortName,
          home.city,
          away.name,
          away.shortName,
          away.city,
          m.venue,
          m.date,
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
  }, [champMatches, statusFilter, searchQuery, teamsMap, championshipsMap]);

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
    list.sort((a, b) => {
      const aHasUpcoming = a.items.some((i) => i.status === 'agendado');
      const bHasUpcoming = b.items.some((i) => i.status === 'agendado');
      if (aHasUpcoming !== bHasUpcoming) return aHasUpcoming ? -1 : 1;
      return b.round - a.round;
    });

    list.forEach((g) => {
      g.items.sort((a, b) => {
        const aIso = /^\d{4}-\d{2}-\d{2}$/.test(a.date);
        const bIso = /^\d{4}-\d{2}-\d{2}$/.test(b.date);
        if (aIso !== bIso) return aIso ? -1 : 1;
        return a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.id.localeCompare(b.id);
      });
    });

    return list;
  }, [filteredMatches, championshipsMap, selectedChampionship]);

  const counts = useMemo(
    () => ({
      todos: champMatches.length,
      agendado: champMatches.filter((m) => m.status === 'agendado').length,
      encerrado: champMatches.filter((m) => m.status === 'encerrado').length,
    }),
    [champMatches]
  );

  return (
    <div className="space-y-5">
      {/* Spotlight do Próximo Jogo / Primeiro Jogo */}
      {featuredMatch && statusFilter !== 'encerrado' && (() => {
        const home = resolveTeam(featuredMatch.homeTeamId);
        const away = resolveTeam(featuredMatch.awayTeamId);
        const camp = championshipsMap.get(featuredMatch.championshipId);
        return (
          <section className="rounded-2xl overflow-hidden bg-[#0C142A] text-white shadow-sm border border-[#182945]">
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#14BE61]">
                Próximo Jogo · {featuredMatch.roundLabel || `Rodada ${featuredMatch.round}`}
              </span>
              <span className="text-[#A0ACB5] truncate">
                {camp?.name ?? ''}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectMatch(featuredMatch)}
              className="w-full px-5 py-5 text-center hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                <div className="flex flex-col items-center gap-2 min-w-0">
                  <TeamCrest team={home} size="lg" />
                  <p className="font-display text-lg sm:text-xl font-bold leading-tight text-white text-center truncate max-w-full">
                    {home.shortName}
                  </p>
                </div>

                <div className="flex flex-col items-center px-2">
                  <span className="font-display text-2xl font-extrabold text-[#14BE61] leading-none">
                    VS
                  </span>
                  <span className="font-mono text-xs text-[#E9ECEF] mt-2 tabular-nums whitespace-nowrap">
                    {formatDatePtBR(featuredMatch.date) || 'A Definir'}
                  </span>
                  {featuredMatch.time && (
                    <span className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                      {featuredMatch.time}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center gap-2 min-w-0">
                  <TeamCrest team={away} size="lg" />
                  <p className="font-display text-lg sm:text-xl font-bold leading-tight text-white text-center truncate max-w-full">
                    {away.shortName}
                  </p>
                </div>
              </div>
            </button>

            <div className="px-5 py-3 bg-[#182945]/75 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              {featuredMatch.mapUrl ? (
                <a
                  href={featuredMatch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#E9ECEF] hover:text-[#14BE61] min-w-0 transition-colors underline decoration-[#14BE61]/60 underline-offset-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#14BE61] shrink-0" />
                  <span className="truncate font-semibold">
                    {featuredMatch.venue || 'Local no mapa'}
                  </span>
                </a>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-[#E9ECEF] min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#14BE61] shrink-0" />
                  <span className="truncate">{featuredMatch.venue || 'Local a definir'}</span>
                </div>
              )}
              <div className="flex items-center gap-2 shrink-0">
                {featuredMatch.youtubeUrl && (
                  <a
                    href={featuredMatch.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    Assistir no YouTube
                  </a>
                )}
                <a
                  href={featuredMatch.mapUrl || getGoogleMapsUrl(featuredMatch.venue, featuredMatch.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  Ver no Mapa
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Status segmented filter */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
          {(
            [
              {id: 'todos', label: `Todos (${counts.todos})`},
              {id: 'agendado', label: `Agendados (${counts.agendado})`},
              {id: 'encerrado', label: `Finalizados (${counts.encerrado})`},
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
          Toque em um jogo para ver detalhes, local e transmissão
        </p>
      </div>

      {/* Matches grouped by round */}
      {groupedByRound.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">
            Nenhum jogo cadastrado para este filtro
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
                  const home = resolveTeam(match.homeTeamId);
                  const away = resolveTeam(match.awayTeamId);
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
                            {formatDatePtBR(match.date) || 'A Definir'}
                            {match.time && (
                              <>
                                <span aria-hidden="true" className="mx-1.5">·</span>
                                <span className="font-mono tabular-nums text-slate-700 font-medium">
                                  {match.time}
                                </span>
                              </>
                            )}
                          </span>
                          <span
                            className={`font-semibold whitespace-nowrap shrink-0 ${
                              isFinished ? 'text-[#0B8040]' : 'text-[#182945]'
                            }`}
                          >
                            {isFinished ? 'Finalizado' : 'Agendado'}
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
                              {home.city && (
                                <p className="text-[11px] text-[#505E70] truncate">{home.city}</p>
                              )}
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
                              {away.city && (
                                <p className="text-[11px] text-slate-500 truncate">{away.city}</p>
                              )}
                            </div>
                            <TeamCrest team={away} size="md" />
                          </div>
                        </div>
                      </button>

                      {/* Venue, YouTube & Google Maps action bar */}
                      <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                        {match.mapUrl ? (
                          <a
                            href={match.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B8040] hover:text-[#0C142A] min-w-0 underline decoration-[#0B8040]/40 underline-offset-2 transition-colors"
                            title="Abrir rota no GPS"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#0B8040] shrink-0" />
                            <span className="truncate">{match.venue || 'Abrir no mapa'}</span>
                          </a>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs text-[#505E70] min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-[#0B8040] shrink-0" />
                            <span className="truncate">{match.venue || 'Local a definir'}</span>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                          {match.youtubeUrl && (
                            <a
                              href={match.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900 whitespace-nowrap py-1 px-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              YouTube
                            </a>
                          )}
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
                            href={match.mapUrl || getGoogleMapsUrl(match.venue, match.address)}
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
