import {useMemo} from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Trophy,
  User,
} from 'lucide-react';
import type {Championship, Player, Team} from '../types';
import {getGoogleMapsUrl} from '../utils/standings';
import {PlayerAvatar} from './PlayerAvatar';
import {TeamCrest} from './TeamCrest';

interface TeamsTabProps {
  teams: Team[];
  players: Player[];
  championshipsMap: Map<string, Championship>;
  selectedChampionship: string;
  selectedTeamId: string | null;
  searchQuery: string;
  onSelectTeam: (teamId: string | null) => void;
}

export function TeamsTab({
  teams,
  players,
  championshipsMap,
  selectedChampionship,
  selectedTeamId,
  searchQuery,
  onSelectTeam,
}: TeamsTabProps) {
  const selectedTeam = useMemo(
    () => (selectedTeamId ? teams.find((t) => t.id === selectedTeamId) ?? null : null),
    [teams, selectedTeamId]
  );

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teams.filter((t) => {
      if (selectedChampionship !== 'todos' && !t.championshipIds.includes(selectedChampionship)) {
        return false;
      }
      if (q) {
        const teamPlayers = players.filter((p) => p.teamId === t.id);
        const hay = [
          t.name,
          t.shortName,
          t.neighborhood,
          t.city,
          t.coach,
          ...teamPlayers.map((p) => `${p.name} ${p.nickname}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [teams, players, selectedChampionship, searchQuery]);

  if (selectedTeam) {
    const squad = players
      .filter((p) => p.teamId === selectedTeam.id)
      .sort((a, b) => a.shirtNumber - b.shirtNumber);

    const teamGoals = squad.reduce((sum, p) => sum + p.goals, 0);
    const teamYellows = squad.reduce((sum, p) => sum + p.yellowCards, 0);
    const teamReds = squad.reduce((sum, p) => sum + p.redCards, 0);

    return (
      <div className="space-y-5 animate-fade-fast">
        <button
          type="button"
          onClick={() => onSelectTeam(null)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para todos os times
        </button>

        {/* Club hero card */}
        <section className="rounded-2xl overflow-hidden bg-[#0C142A] text-white shadow-sm">
          <div
            className="h-2 w-full"
            style={{
              background: `linear-gradient(90deg, ${selectedTeam.primaryColor}, ${selectedTeam.accentColor})`,
            }}
          />
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <TeamCrest team={selectedTeam} size="xl" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#14BE61]">
                Fundado em {selectedTeam.foundedYear} · {selectedTeam.neighborhood}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight mt-0.5">
                {selectedTeam.name}
              </h2>
              <p className="text-sm text-[#A0ACB5] mt-1">
                {selectedTeam.city}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {selectedTeam.championshipIds
                  .map((cid) => championshipsMap.get(cid)?.shortName)
                  .filter(Boolean)
                  .join(' / ')}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/15 shrink-0 text-center">
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                  {teamGoals}
                </p>
                <p className="text-[11px] text-[#A0ACB5]">Gols</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#14BE61]">
                  {teamYellows}
                </p>
                <p className="text-[11px] text-[#A0ACB5]">Amarelos</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold tabular-nums text-red-400">
                  {teamReds}
                </p>
                <p className="text-[11px] text-[#A0ACB5]">Vermelhos</p>
              </div>
            </div>
          </div>
        </section>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* History & Titles */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5">
            <div>
              <h3 className="font-display text-xl font-bold text-[#0C142A] mb-2">
                História do Clube
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed max-w-[65ch]">
                {selectedTeam.history}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="font-display text-xl font-bold text-[#0C142A] mb-3 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#0B8040]" />
                Principais Títulos
              </h3>
              {selectedTeam.titles.length === 0 ? (
                <p className="text-sm text-slate-500">Em busca do primeiro título regional.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedTeam.titles.map((title) => (
                    <li
                      key={title}
                      className="text-sm text-slate-800 flex items-start gap-2.5"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#14BE61] mt-2 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Command, Venue & Socials */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0C142A]">
              Ficha Técnica e Contato
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-[#0B8040] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Técnico</p>
                  <p className="font-semibold text-slate-900">{selectedTeam.coach}</p>
                </div>
              </div>

              {selectedTeam.president && (
                <div className="flex items-start gap-2.5">
                  <User className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">Presidente</p>
                    <p className="font-medium text-slate-800">{selectedTeam.president}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0B8040] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Mando de campo / quadra</p>
                  <p className="font-semibold text-slate-900">{selectedTeam.homeVenue}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedTeam.homeAddress}</p>
                  <a
                    href={getGoogleMapsUrl(selectedTeam.homeVenue, selectedTeam.homeAddress)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B8040] hover:underline mt-1.5"
                  >
                    Abrir no Google Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Socials */}
            {(selectedTeam.socials.instagram || selectedTeam.socials.whatsapp || selectedTeam.socials.facebook) && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Redes sociais</p>
                {selectedTeam.socials.instagram && (
                  <a
                    href={`https://instagram.com/${selectedTeam.socials.instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-[#14BE61]/12 text-[#0C142A] text-xs font-semibold flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Instagram className="w-4 h-4 text-[#0B8040]" />
                      {selectedTeam.socials.instagram}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                )}
                {selectedTeam.socials.whatsapp && (
                  <a
                    href={`https://wa.me/${selectedTeam.socials.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-[#14BE61]/12 text-[#0C142A] text-xs font-semibold flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-[#0B8040]" />
                      WhatsApp do Clube
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Squad Roster */}
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                Elenco Completo
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {squad.length} atletas registrados na temporada
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200/80">
                  <th className="py-2.5 pl-4 pr-2 text-left">Atleta</th>
                  <th className="py-2.5 px-2 text-left">Posição</th>
                  <th className="py-2.5 px-2 text-center">J</th>
                  <th className="py-2.5 px-2 text-center">G</th>
                  <th className="py-2.5 px-2 text-center">A</th>
                  <th className="py-2.5 px-2 text-center">CA</th>
                  <th className="py-2.5 pl-2 pr-4 text-center">CV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {squad.map((player) => (
                  <tr key={player.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-4 pr-2">
                      <div className="flex items-center gap-3">
                        <PlayerAvatar
                          name={player.name}
                          shirtNumber={player.shirtNumber}
                          tone={player.avatarTone}
                          size="sm"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 leading-tight">
                            {player.nickname}
                          </p>
                          <p className="text-xs text-slate-500">{player.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-slate-700 text-xs font-medium">
                      {player.position}
                      {player.position === 'Goleiro' && player.goalsConceded !== undefined && (
                        <span className="block text-[11px] text-slate-500 tabular-nums">
                          {player.goalsConceded} GS
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                      {player.gamesPlayed}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs font-semibold text-[#0C142A] tabular-nums">
                      {player.goals}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                      {player.assists}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs text-amber-800 tabular-nums">
                      {player.yellowCards}
                    </td>
                    <td className="py-3 pl-2 pr-4 text-center font-mono text-xs text-red-700 tabular-nums">
                      {player.redCards}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <h2 className="font-display text-2xl font-bold text-[#0C142A] tracking-tight">
          Times da Região
        </h2>
        <span className="text-xs text-[#505E70] tabular-nums">
          {filteredTeams.length} {filteredTeams.length === 1 ? 'clube' : 'clubes'}
        </span>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Nenhum clube encontrado para esta busca.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filteredTeams.map((team) => {
            const rosterCount = players.filter((p) => p.teamId === team.id).length;
            return (
              <button
                key={team.id}
                type="button"
                onClick={() => onSelectTeam(team.id)}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 text-left flex flex-col justify-between gap-4 hover:border-[#14BE61]/60 hover:shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <TeamCrest team={team} size="lg" />
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-[#0B8040] transition-colors shrink-0 mt-1" />
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-[#0C142A] leading-tight group-hover:text-[#0B8040] transition-colors">
                    {team.shortName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 truncate">
                    {team.neighborhood} · {team.city}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100 tabular-nums">
                    Téc. {team.coach.split('"')[0].trim()} · {rosterCount} atletas
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
