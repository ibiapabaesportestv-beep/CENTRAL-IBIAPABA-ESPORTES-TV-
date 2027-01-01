import {useMemo, useState, type FormEvent} from 'react';
import {
  CheckCircle2,
  Download,
  Share2,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import type {Team} from '../types';
import {submitRegistrationToAppsScript} from '../config/sheets';
import {createUserRegistration, type UserProfileRole} from '../services/analytics';
import {markUserAsRegistered} from '../utils/galleryQuota';

interface RegisterTabProps {
  teams: Team[];
  isInstalled: boolean;
  onInstallApp: () => void;
  onShareSite: () => void;
}

const PROFILE_OPTIONS: {value: UserProfileRole; label: string; desc: string}[] = [
  {value: 'Torcedor', label: 'Torcedor', desc: 'Acompanho jogos, placares e tabelas'},
  {value: 'Jogador', label: 'Jogador', desc: 'Atuo em um clube da região'},
  {value: 'Dirigente', label: 'Dirigente', desc: 'Organizo ou gerencio uma equipe'},
];

export function RegisterTab({
  teams,
  isInstalled,
  onInstallApp,
  onShareSite,
}: RegisterTabProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [favoriteTeam, setFavoriteTeam] = useState('');
  const [profile, setProfile] = useState<UserProfileRole>('Torcedor');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const sortedTeams = useMemo(() => {
    const unique = new Map<string, string>();
    teams.forEach((t) => {
      if (t.name.trim()) unique.set(t.name.trim(), t.name.trim());
    });
    return Array.from(unique.values()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [teams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await createUserRegistration({
        name,
        email,
        phone,
        favoriteTeam,
        profile,
      });
      // Also forward to Google Apps Script Web App when configured
      submitRegistrationToAppsScript({
        name,
        email,
        phone,
        favoriteTeam,
        profile,
      }).catch(() => {
        // Best-effort sync; Firestore registration is already saved
      });
      // Mark visitor as registered locally to unlock unlimited Gallery uploads
      markUserAsRegistered();
      setSubmittedName(name.trim());
      setName('');
      setEmail('');
      setPhone('');
      setFavoriteTeam('');
      setProfile('Torcedor');
    } catch (err) {
      const msg =
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Não foi possível salvar seu cadastro agora. Tente novamente em instantes.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Main registration form */}
      <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-[#0C142A] text-[#14BE61] flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0C142A] leading-tight">
              Cadastre-se
            </h2>
            <p className="text-xs sm:text-sm text-[#505E70]">
              Torcedores, jogadores e dirigentes da região conectados ao portal oficial.
            </p>
          </div>
        </div>

        {submittedName ? (
          <div className="rounded-2xl bg-[#14BE61]/12 border border-[#14BE61]/40 p-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#0B8040] mx-auto" />
            <h3 className="font-display text-2xl font-bold text-[#0C142A]">
              Cadastro realizado com sucesso!
            </h3>
            <p className="text-sm text-[#182945]">
              Obrigado, <strong>{submittedName}</strong>! Seus dados já estão registrados na Central Ibiapaba Esportes TV.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onShareSite}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#14BE61]" />
                Compartilhar com amigos
              </button>
              <button
                type="button"
                onClick={() => setSubmittedName(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-[#0C142A] text-xs sm:text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Fazer outro cadastro
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                  Nome completo *
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João Pedro Silva"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:border-[#14BE61] focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                  E-mail *
                </span>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:border-[#14BE61] focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                  Telefone / WhatsApp *
                </span>
                <input
                  type="tel"
                  required
                  minLength={8}
                  maxLength={25}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(88) 99999-9999"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:border-[#14BE61] focus:bg-white"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                  Time do Coração *
                </span>
                <select
                  required
                  value={favoriteTeam}
                  onChange={(e) => setFavoriteTeam(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:border-[#14BE61] focus:bg-white"
                >
                  <option value="">Selecione seu time...</option>
                  {sortedTeams.map((teamName) => (
                    <option key={teamName} value={teamName}>
                      {teamName}
                    </option>
                  ))}
                  <option value="Outro / Sem time fixo">Outro / Sem time fixo</option>
                </select>
              </label>
            </div>

            <div>
              <span className="text-xs font-semibold text-[#182945] block mb-2">
                Perfil *
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PROFILE_OPTIONS.map((opt) => {
                  const active = profile === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setProfile(opt.value)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0C142A] text-white border-[#0C142A]'
                          : 'bg-slate-50/70 text-[#0C142A] border-slate-200 hover:border-[#14BE61]/60'
                      }`}
                    >
                      <p className="text-sm font-bold leading-tight">{opt.label}</p>
                      <p
                        className={`text-[11px] mt-1 leading-snug ${
                          active ? 'text-[#A0ACB5]' : 'text-[#505E70]'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] disabled:opacity-60 text-[#0C142A] text-sm font-extrabold transition-colors cursor-pointer"
            >
              {submitting ? 'Salvando cadastro...' : 'Concluir Cadastro'}
            </button>
          </form>
        )}
      </section>

      {/* Install PWA & Share sidebar */}
      <aside className="space-y-4">
        <div className="rounded-2xl bg-[#0C142A] text-white p-5 sm:p-6 border border-[#14BE61]/35 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[#14BE61]/20 text-[#14BE61] flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-extrabold leading-tight">
              Baixe o App no Celular
            </h3>
            <p className="text-xs sm:text-sm text-[#E9ECEF]/80 mt-1.5 leading-relaxed">
              Instale a Central Ibiapaba Esportes TV na tela inicial para abrir mais rápido, ver jogos e receber atualizações ao vivo.
            </p>
          </div>
          <button
            type="button"
            onClick={onInstallApp}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            {isInstalled ? 'App já instalado (Ver instruções)' : 'Instalar App no Celular'}
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#0C142A] leading-tight">
            Divulgue o Campeonato
          </h3>
          <p className="text-xs text-[#505E70] leading-relaxed">
            Envie o link do portal nos grupos de WhatsApp do seu time, comunidade e amigos.
          </p>
          <button
            type="button"
            onClick={onShareSite}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#EFF3F7] hover:bg-slate-200 text-[#0C142A] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#0B8040]" />
            Compartilhar Site
          </button>
        </div>
      </aside>
    </div>
  );
}
