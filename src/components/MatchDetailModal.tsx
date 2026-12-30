import {Award, Calendar, Clock, ExternalLink, MapPin, PlayCircle, UserCheck, X} from 'lucide-react';
import type {Championship, Match, Team} from '../types';
import {formatFullDatePtBR, getGoogleMapsUrl} from '../utils/standings';
import {TeamCrest} from './TeamCrest';

interface MatchDetailModalProps {
  match: Match | null;
  teamsMap: Map<string, Team>;
  championship?: Championship;
  onClose: () => void;
  onSelectTeam: (teamId: string) => void;
}

export function MatchDetailModal({
  match,
  teamsMap,
  championship,
  onClose,
  onSelectTeam,
}: MatchDetailModalProps) {
  if (!match) return null;

  const fallbackTeam = (id: string): Team => ({
    id,
    name: id || 'A Definir',
    shortName: id || 'A Definir',
    abbreviation: (id || 'TBD').toLowerCase().includes('definir') ? 'TBD' : (id || 'TM').slice(0, 3).toUpperCase(),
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
  });

  const homeTeam = teamsMap.get(match.homeTeamId) ?? fallbackTeam(match.homeTeamId);
  const awayTeam = teamsMap.get(match.awayTeamId) ?? fallbackTeam(match.awayTeamId);
  const homeIsReal = teamsMap.has(match.homeTeamId);
  const awayIsReal = teamsMap.has(match.awayTeamId);

  const sortedEvents = [...match.events].sort((a, b) => a.minute - b.minute);
  const goals = sortedEvents.filter(
    (e) => e.type === 'gol' || e.type === 'penalti' || e.type === 'gol_contra'
  );
  const cards = sortedEvents.filter((e) => e.type === 'amarelo' || e.type === 'vermelho');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 animate-fade-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-detail-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="bg-[#0C142A] text-white px-5 pt-3 pb-5 shrink-0">
          <div className="sm:hidden flex justify-center pb-2.5">
            <div className="w-10 h-1.5 rounded-full bg-white/25" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-[#A0ACB5] truncate">
              <span className="font-semibold text-[#14BE61]">{championship?.name ?? 'Campeonato'}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{match.roundLabel || `Rodada ${match.round}`}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="Fechar detalhes da partida"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scoreboard */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mt-4">
            <button
              type="button"
              disabled={!homeIsReal}
              onClick={() => {
                if (!homeIsReal) return;
                onClose();
                onSelectTeam(homeTeam.id);
              }}
              className={`flex flex-col items-center gap-2 group ${
                homeIsReal ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <TeamCrest team={homeTeam} size="lg" />
              <span
                className={`font-display text-lg font-bold leading-tight text-center transition-colors ${
                  homeIsReal ? 'group-hover:text-[#14BE61]' : 'text-white/85'
                }`}
              >
                {homeTeam.shortName}
              </span>
            </button>

            <div className="flex flex-col items-center px-2">
              <div
                id="match-detail-title"
                className={`font-mono font-semibold tracking-tight tabular-nums leading-none ${
                  match.status === 'encerrado' || match.time ? 'text-4xl' : 'text-xl'
                }`}
              >
                {match.status === 'encerrado'
                  ? `${match.homeScore ?? 0}–${match.awayScore ?? 0}`
                  : match.time || 'VS'}
              </div>
              <span className="text-[11px] font-semibold text-[#14BE61] mt-1.5">
                {match.status === 'encerrado' ? 'Finalizado' : 'Agendado'}
              </span>
            </div>

            <button
              type="button"
              disabled={!awayIsReal}
              onClick={() => {
                if (!awayIsReal) return;
                onClose();
                onSelectTeam(awayTeam.id);
              }}
              className={`flex flex-col items-center gap-2 group ${
                awayIsReal ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <TeamCrest team={awayTeam} size="lg" />
              <span
                className={`font-display text-lg font-bold leading-tight text-center transition-colors ${
                  awayIsReal ? 'group-hover:text-[#14BE61]' : 'text-white/85'
                }`}
              >
                {awayTeam.shortName}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-5 space-y-5 flex-1">
          {/* Match info strip */}
          <div className="space-y-2.5 text-sm text-slate-700 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[#0B8040] shrink-0" />
              <span>{formatFullDatePtBR(match.date) || 'A definir'}</span>
              {match.time && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <Clock className="w-4 h-4 text-[#0B8040] shrink-0" />
                  <span className="font-mono tabular-nums">{match.time}</span>
                </>
              )}
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0B8040] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{match.venue}</p>
                <p className="text-xs text-slate-500">{match.address}</p>
              </div>
            </div>
            {match.referee && (
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-[#0B8040] shrink-0" />
                <span className="text-xs text-slate-600">
                  Arbitragem: <strong className="text-slate-800">{match.referee}</strong>
                </span>
              </div>
            )}
            {match.mvpPlayerName && (
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#0B8040] shrink-0" />
                <span className="text-xs text-slate-700">
                  Craque da partida: <strong className="text-[#0C142A]">{match.mvpPlayerName}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Gols */}
          <section>
            <h3 className="font-display text-lg font-bold text-[#0C142A] mb-2.5">
              Gols da partida
            </h3>
            {goals.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                {match.status === 'encerrado'
                  ? 'Nenhum gol registrado neste jogo.'
                  : 'A súmula será atualizada após o término da partida.'}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {goals.map((ev) => {
                  const isHome = ev.teamId === homeTeam.id;
                  const evTeam = isHome ? homeTeam : awayTeam;
                  return (
                    <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-semibold text-[#0B8040] bg-[#14BE61]/12 rounded-md px-2 py-1 tabular-nums shrink-0">
                          {ev.minute}&apos;
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {ev.playerName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {evTeam.shortName}
                            {ev.type === 'penalti' ? ' · Pênalti' : ev.type === 'gol_contra' ? ' · Contra' : ''}
                            {ev.detail && ev.detail !== 'Pênalti' ? ` · ${ev.detail}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#0B8040] shrink-0">GOL</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Cartões */}
          <section>
            <h3 className="font-display text-lg font-bold text-[#0C142A] mb-2.5">
              Cartões
            </h3>
            {cards.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                {match.status === 'encerrado'
                  ? 'Partida disciplinada: nenhum cartão aplicado.'
                  : 'Nenhum cartão registrado até o momento.'}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {cards.map((ev) => {
                  const evTeam = ev.teamId === homeTeam.id ? homeTeam : awayTeam;
                  const isRed = ev.type === 'vermelho';
                  return (
                    <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 rounded-md px-2 py-1 tabular-nums shrink-0">
                          {ev.minute}&apos;
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {ev.playerName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {evTeam.shortName}
                            {ev.detail ? ` · ${ev.detail}` : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                          isRed ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        <span
                          className={`w-3 h-4 rounded-[2px] inline-block ${
                            isRed ? 'bg-red-600' : 'bg-amber-400 border border-amber-500'
                          }`}
                          aria-hidden="true"
                        />
                        {isRed ? 'Vermelho' : 'Amarelo'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Bottom action */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0 flex flex-col sm:flex-row gap-2.5">
          {match.youtubeUrl && (
            <a
              href={match.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Assistir no YouTube
            </a>
          )}
          <a
            href={match.mapUrl || getGoogleMapsUrl(match.venue, match.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#14BE61]" />
            Ver no Mapa
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
