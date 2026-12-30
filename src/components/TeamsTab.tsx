import {useMemo} from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Shield,
  Trophy,
  User,
} from 'lucide-react';
import type {Championship, Player, RosterPlayer, Team} from '../types';
import {PlayerAvatar} from './PlayerAvatar';
import {TeamCrest} from './TeamCrest';

interface TeamsTabProps {
  teams: Team[];
  roster: RosterPlayer[];
  players: Player[];
  championshipsMap: Map<string, Championship>;
  selectedChampionship: string;
  selectedTeamId: string | null;
  searchQuery: string;
  onSelectTeam: (teamId: string | null) => void;
}

export function TeamsTab({
  teams,
  roster,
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
        const teamRoster = roster.filter((r) => r.teamId === t.id);
        const hay = [
          t.name,
          t.shortName,
          t.neighborhood,
          t.city,
          t.coach,
          ...teamPlayers.map((p) => `${p.name} ${p.nickname}`),
          ...teamRoster.map((r) => r.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [teams, roster, players, selectedChampionship, searchQuery]);

  if (selectedTeam) {
    const squad = roster
      .filter((r) => r.teamId === selectedTeam.id)
      .sort((a, b) => {
        if (a.shirtNumber !== b.shirtNumber) return a.shirtNumber - b.shirtNumber;
        return a.name.localeCompare(b.name, 'pt-BR');
      });

    const teamStats = players.filter((p) => p.teamId === selectedTeam.id);
    const teamGoals = teamStats.reduce((sum, p) => sum + p.goals, 0);
    const teamYellows = teamStats.reduce((sum, p) => sum + p.yellowCards, 0);
    const teamReds = teamStats.reduce((sum, p) => sum + p.redCards, 0);
    const champNames = selectedTeam.championshipIds
      .map((cid) => championshipsMap.get(cid)?.shortName)
      .filter(Boolean);
    const tournamentsList =
      selectedTeam.tournaments && selectedTeam.tournaments.length > 0
        ? selectedTeam.tournaments
        : [];
    const eyebrowParts = [
      selectedTeam.foundedYear > 0 ? `Fundado em ${selectedTeam.foundedYear}` : '',
      selectedTeam.neighborhood,
    ].filter(Boolean);
    const subtitleParts = [selectedTeam.city, champNames.join(' / ')].filter(Boolean);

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
              {eyebrowParts.length > 0 && (
                <p className="text-xs font-semibold text-[#14BE61]">
                  {eyebrowParts.join(' · ')}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight mt-0.5">
                {selectedTeam.name}
              </h2>
              {subtitleParts.length > 0 && (
                <p className="text-sm text-[#A0ACB5] mt-1">
                  {subtitleParts.join(' · ')}
                </p>
              )}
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

            {tournamentsList.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="font-display text-xl font-bold text-[#0C142A] mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#0B8040]" />
                  Torneios Disputados
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tournamentsList.map((tourn) => (
                    <span
                      key={tourn}
                      className="text-xs font-semibold text-[#182945] bg-[#EFF3F7] px-3 py-1.5 rounded-lg"
                    >
                      {tourn}
                    </span>
                  ))}
                </div>
              </div>
            )}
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

              {(selectedTeam.homeVenue || selectedTeam.city) && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0B8040] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {selectedTeam.homeVenue ? 'Mando de campo / quadra' : 'Cidade / Comunidade'}
                    </p>
                    <p className="font-semibold text-slate-900">
                      {selectedTeam.homeVenue || selectedTeam.city}
                    </p>
                    {selectedTeam.homeVenue && selectedTeam.homeAddress && (
                      <p className="text-xs text-slate-500 mt-0.5">{selectedTeam.homeAddress}</p>
                    )}
                  </div>
                </div>
              )}

              {selectedTeam.mapUrl && (
                <a
                  href={selectedTeam.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#14BE61] shrink-0" />
                  <span>Localização do Campo / Como Chegar</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                </a>
              )}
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

        {/* Squad Roster split by Quadro */}
        {(() => {
          const hasQuadro = squad.some((p) => Boolean(p.squadGroup && p.squadGroup.trim()));
          const normalizeQuadro = (val?: string): string => {
            const raw = (val ?? '').trim();
            if (!raw) return 'Sem quadro definido';
            const lower = raw.toLowerCase();
            if (lower.startsWith('1')) return '1º Quadro';
            if (lower.startsWith('2')) return '2º Quadro';
            return raw;
          };

          const sections: {label: string; players: RosterPlayer[]}[] = hasQuadro
            ? (() => {
                const map = new Map<string, RosterPlayer[]>();
                squad.forEach((p) => {
                  const key = normalizeQuadro(p.squadGroup);
                  const list = map.get(key) ?? [];
                  list.push(p);
                  map.set(key, list);
                });
                const keys = Array.from(map.keys()).sort((a, b) => {
                  const rank = (k: string) => (k === '1º Quadro' ? 0 : k === '2º Quadro' ? 1 : 2);
                  if (rank(a) !== rank(b)) return rank(a) - rank(b);
                  return a.localeCompare(b, 'pt-BR');
                });
                return keys.map((key) => ({
                  label: key,
                  players: map.get(key) ?? [],
                }));
              })()
            : [{label: 'Elenco Completo', players: squad}];

          return (
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h3 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                  Elenco Completo
                </h3>
                <span className="text-xs text-[#505E70] tabular-nums">
                  {squad.length} {squad.length === 1 ? 'atleta registrado' : 'atletas registrados'}
                </span>
              </div>

              {squad.length === 0 ? (
                <section className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
                  <p className="text-sm text-slate-500">
                    Nenhum atleta cadastrado na aba Elencos para este clube.
                  </p>
                </section>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {sections.map((section) => (
                    <section
                      key={section.label}
                      className={`bg-white rounded-2xl border border-slate-200/80 overflow-hidden ${
                        sections.length === 1 ? 'lg:col-span-2' : ''
                      }`}
                    >
                      <div className="px-4 sm:px-5 py-3.5 bg-[#0C142A] text-white flex items-center justify-between gap-2">
                        <h4 className="font-display text-xl font-bold leading-tight">
                          {section.label}
                        </h4>
                        <span className="text-xs font-semibold text-[#14BE61] tabular-nums">
                          {section.players.length} {section.players.length === 1 ? 'atleta' : 'atletas'}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200/80">
                              <th className="py-2.5 pl-4 pr-2 text-center w-14">Nº</th>
                              <th className="py-2.5 px-2 text-left">Atleta</th>
                              <th className="py-2.5 pl-2 pr-4 text-right">Posição</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {section.players.map((player) => (
                              <tr key={player.id} className="hover:bg-slate-50/70">
                                <td className="py-3 pl-4 pr-2 text-center font-mono text-sm font-semibold text-[#0C142A] tabular-nums">
                                  {player.shirtNumber > 0 ? player.shirtNumber : '-'}
                                </td>
                                <td className="py-3 px-2">
                                  <div className="flex items-center gap-3">
                                    <PlayerAvatar
                                      name={player.name}
                                      tone={selectedTeam.primaryColor}
                                      size="sm"
                                    />
                                    <p className="font-semibold text-slate-900 leading-tight">
                                      {player.name}
                                    </p>
                                  </div>
                                </td>
                                <td className="py-3 pl-2 pr-4 text-right">
                                  <span
                                    className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-lg ${
                                      player.position.toLowerCase().includes('goleir')
                                        ? 'bg-[#14BE61]/14 text-[#0B8040]'
                                        : 'bg-slate-100 text-[#182945]'
                                    }`}
                                  >
                                    {player.position}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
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
            const rosterCount = roster.filter((r) => r.teamId === team.id).length;
            const metaParts = [team.neighborhood, team.city].filter(Boolean);
            const coachShort =
              team.coach && team.coach !== 'Não informado'
                ? `Téc. ${team.coach.split('"')[0].trim()}`
                : '';
            const footerParts = [
              coachShort,
              `${rosterCount} ${rosterCount === 1 ? 'atleta' : 'atletas'}`,
            ].filter(Boolean);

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
                  {metaParts.length > 0 && (
                    <p className="text-xs text-slate-600 mt-1 truncate">
                      {metaParts.join(' · ')}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100 tabular-nums">
                    {footerParts.join(' · ')}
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
