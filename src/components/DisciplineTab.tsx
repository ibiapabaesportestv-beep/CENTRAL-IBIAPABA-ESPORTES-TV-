import {useMemo, useState} from 'react';
import {AlertTriangle, Ban, ShieldAlert} from 'lucide-react';
import type {DisciplineStatus, Player, Team} from '../types';
import {buildDisciplineRecords} from '../utils/standings';
import {PlayerAvatar} from './PlayerAvatar';
import {TeamCrest} from './TeamCrest';

interface DisciplineTabProps {
  players: Player[];
  teams: Team[];
  selectedChampionship: string;
  searchQuery: string;
  onSelectTeam: (teamId: string) => void;
}

export function DisciplineTab({
  players,
  teams,
  selectedChampionship,
  searchQuery,
  onSelectTeam,
}: DisciplineTabProps) {
  const [teamFilter, setTeamFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | DisciplineStatus>('todos');

  const allRecords = useMemo(
    () => buildDisciplineRecords(players, teams, selectedChampionship),
    [players, teams, selectedChampionship]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRecords.filter((rec) => {
      if (teamFilter !== 'todos' && rec.team.id !== teamFilter) return false;
      if (statusFilter !== 'todos' && rec.status !== statusFilter) return false;
      if (q) {
        const hay = `${rec.player.name} ${rec.player.nickname} ${rec.team.name} ${rec.team.shortName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRecords, teamFilter, statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      suspenso: allRecords.filter((r) => r.status === 'suspenso').length,
      pendurado: allRecords.filter((r) => r.status === 'pendurado').length,
      total: allRecords.length,
    }),
    [allRecords]
  );

  return (
    <div className="space-y-5">
      {/* Quick summary strip */}
      <div className="grid grid-cols-3 gap-3">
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
            {counts.total}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'todos' ? 'text-[#A0ACB5]' : 'text-[#505E70]'
            }`}
          >
            Advertidos
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('suspenso')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'suspenso'
              ? 'bg-red-700 text-white border-red-700'
              : 'bg-white text-slate-900 border-slate-200/80 hover:bg-red-50/50'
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

        <button
          type="button"
          onClick={() => setStatusFilter('pendurado')}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            statusFilter === 'pendurado'
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-white text-slate-900 border-slate-200/80 hover:bg-amber-50/50'
          }`}
        >
          <p
            className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
              statusFilter === 'pendurado' ? 'text-white' : 'text-amber-700'
            }`}
          >
            {counts.pendurado}
          </p>
          <p
            className={`text-xs mt-1.5 font-medium ${
              statusFilter === 'pendurado' ? 'text-amber-100' : 'text-slate-600'
            }`}
          >
            Pendurados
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
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortName}
              </option>
            ))}
          </select>
        </label>

        <p className="text-xs text-slate-500">
          Regra: 2 amarelos = Pendurado · 3 amarelos ou 1 vermelho = Suspenso
        </p>
      </div>

      {/* Records list */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              Nenhum cartão encontrado com estes filtros
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((rec) => (
              <li
                key={rec.player.id}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar
                    name={rec.player.name}
                    shirtNumber={rec.player.shirtNumber}
                    tone={rec.player.avatarTone}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate leading-tight">
                      {rec.player.nickname}{' '}
                      <span className="font-normal text-xs text-slate-500">
                        ({rec.player.name})
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectTeam(rec.team.id)}
                      className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#505E70] hover:text-[#0B8040] cursor-pointer"
                    >
                      <TeamCrest team={rec.team} size="sm" className="w-4! h-4!" />
                      <span className="truncate">{rec.team.shortName}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{rec.player.position}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pl-14 sm:pl-0 shrink-0">
                  {/* Card counters */}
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

                  {/* Status seal requested by user */}
                  {rec.status === 'suspenso' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-100 text-red-800 text-xs font-bold whitespace-nowrap">
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      Suspenso
                    </span>
                  )}
                  {rec.status === 'pendurado' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Pendurado
                    </span>
                  )}
                  {rec.status === 'regular' && (
                    <span className="text-xs font-medium text-[#0B8040] whitespace-nowrap min-w-[78px] text-right">
                      Regular
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
