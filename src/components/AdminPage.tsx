import {useEffect, useMemo, useState, type FormEvent} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Table2,
  Trash2,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  fetchSheetAdminStats,
  GOOGLE_SPREADSHEET_ID,
  type SheetAdminStats,
} from '../config/sheets';
import {auth, googleProvider} from '../lib/firebase';
import {
  addAllowedAdmin,
  BOOTSTRAP_ADMIN_EMAIL,
  checkIsAllowedGoogleAdmin,
  deleteRegistration,
  removeAllowedAdmin,
  subscribeAllowedAdmins,
  subscribeRegistrations,
  subscribeSiteMetrics,
  type AllowedAdminRecord,
  type SiteMetricsData,
  type UserProfileRole,
  type UserRegistrationRecord,
} from '../services/analytics';
import type {LeagueData} from '../types';

interface AdminPageProps {
  leagueData: LeagueData;
  onBackToPortal: () => void;
  onAdminStatusChange?: (isAdmin: boolean) => void;
}

interface ServerAdminSession {
  token: string;
  email: string;
  name: string;
  role: string;
}

const SHEET_QUICK_LINKS = [
  {label: 'Abrir Planilha Completa', note: 'Todas as abas'},
  {label: 'Campeonatos', note: 'id_campeonato, nome, status'},
  {label: 'Times', note: 'escudos, técnicos, link_mapa'},
  {label: 'Jogos', note: 'placares, datas, YouTube'},
  {label: 'Estatisticas', note: 'gols, goleiros, craques, cartões'},
  {label: 'Elencos', note: '1º e 2º Quadro'},
  {label: 'Patrocinadores', note: 'logos, Instagram, WhatsApp'},
  {label: 'Contatos_Transmissao', note: 'banners e parcerias'},
  {label: 'Galeria', note: 'moderação de fotos (Aprovado)'},
  {label: 'Metricas', note: 'acessos e downloads_app'},
  {label: 'Usuarios', note: 'cadastros da planilha'},
  {label: 'Admins', note: 'acessos autorizados'},
];

function formatDateTimePtBR(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function buildWhatsAppHref(phone: string, userName: string): string | undefined {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return undefined;
  const full = digits.length <= 11 && !digits.startsWith('55') ? `55${digits}` : digits;
  const text = encodeURIComponent(
    `Olá, ${userName}! Tudo bem? Aqui é da equipe da Central Ibiapaba Esportes TV.`
  );
  return `https://wa.me/${full}?text=${text}`;
}

export function AdminPage({
  leagueData,
  onBackToPortal,
  onAdminStatusChange,
}: AdminPageProps) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isGoogleAdmin, setIsGoogleAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [serverSession, setServerSession] = useState<ServerAdminSession | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Live Firestore dashboard state
  const [metrics, setMetrics] = useState<SiteMetricsData>({siteVisits: 0, appInstalls: 0});
  const [registrations, setRegistrations] = useState<UserRegistrationRecord[]>([]);
  const [regError, setRegError] = useState<string | null>(null);
  const [admins, setAdmins] = useState<AllowedAdminRecord[]>([]);
  const [adminsError, setAdminsError] = useState<string | null>(null);

  // Live Google Sheets stats (Metricas & Usuarios tabs)
  const [sheetStats, setSheetStats] = useState<SheetAdminStats | null>(null);
  const [sheetStatsLoading, setSheetStatsLoading] = useState(false);

  // Filters
  const [regSearch, setRegSearch] = useState('');
  const [profileFilter, setProfileFilter] = useState<'todos' | UserProfileRole>('todos');

  // Add admin form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'administrador' | 'editor'>('administrador');
  const [adminFormMsg, setAdminFormMsg] = useState<string | null>(null);
  const [adminFormError, setAdminFormError] = useState<string | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.email && user.emailVerified) {
        const allowed = await checkIsAllowedGoogleAdmin(user.email);
        setIsGoogleAdmin(allowed);
      } else {
        setIsGoogleAdmin(false);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const isAuthenticated = isGoogleAdmin || Boolean(serverSession);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      onAdminStatusChange?.(true);
    }
  }, [authLoading, isAuthenticated, onAdminStatusChange]);
  const activeAdminEmail =
    (isGoogleAdmin ? firebaseUser?.email : serverSession?.email) ?? '';
  const activeAdminName =
    (isGoogleAdmin ? firebaseUser?.displayName || firebaseUser?.email : serverSession?.name) ??
    'Administrador';

  // Live metrics subscription (safe public aggregate counters)
  useEffect(() => {
    if (!isAuthenticated) return;
    return subscribeSiteMetrics(setMetrics);
  }, [isAuthenticated]);

  const loadSheetStats = async () => {
    setSheetStatsLoading(true);
    try {
      const stats = await fetchSheetAdminStats();
      setSheetStats(stats);
    } finally {
      setSheetStatsLoading(false);
    }
  };

  // Load live counts from Metricas and Usuarios tabs when logged in
  useEffect(() => {
    if (!isAuthenticated) {
      setSheetStats(null);
      return;
    }
    void loadSheetStats();
  }, [isAuthenticated]);

  // Live registrations & allowed admins (strictly when Google Admin is verified)
  useEffect(() => {
    if (!isGoogleAdmin) {
      setRegistrations([]);
      setAdmins([]);
      return;
    }
    setRegError(null);
    setAdminsError(null);

    const unsubReg = subscribeRegistrations(setRegistrations, () =>
      setRegError('Não foi possível carregar os cadastros no momento.')
    );
    const unsubAdmins = subscribeAllowedAdmins(setAdmins, () =>
      setAdminsError('Não foi possível carregar a lista de administradores.')
    );

    return () => {
      unsubReg();
      unsubAdmins();
    };
  }, [isGoogleAdmin]);

  const championshipSummary = useMemo(() => {
    const finishedMatches = leagueData.matches.filter((m) => m.status === 'encerrado');
    const goalsScored = finishedMatches.reduce(
      (sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0),
      0
    );
    const totalCards = leagueData.discipline.reduce(
      (sum, d) => sum + d.yellowCards + d.redCards,
      0
    );
    return {
      championships: leagueData.championships.length,
      teams: leagueData.teams.length,
      finishedMatches: finishedMatches.length,
      totalMatches: leagueData.matches.length,
      goalsScored,
      totalCards,
      sponsors: leagueData.sponsors.length,
      rosterCount: leagueData.roster.length,
    };
  }, [leagueData]);

  const filteredRegistrations = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      if (profileFilter !== 'todos' && r.profile !== profileFilter) return false;
      if (q) {
        const hay = `${r.name} ${r.email} ${r.phone} ${r.favoriteTeam} ${r.profile}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [registrations, regSearch, profileFilter]);

  const handleGoogleLogin = async () => {
    setLoginError(null);
    setLoginBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = cred.user.email ?? '';
      if (!cred.user.emailVerified || !email) {
        await signOut(auth);
        setLoginError('Use uma conta Google com e-mail verificado.');
        return;
      }
      const allowed = await checkIsAllowedGoogleAdmin(email);
      if (!allowed) {
        await signOut(auth);
        setLoginError(
          `A conta ${email} ainda não está autorizada como administradora.`
        );
        return;
      }
      setIsGoogleAdmin(true);
    } catch (err) {
      const code = (err as {code?: string})?.code;
      if (code !== 'auth/popup-closed-by-user') {
        setLoginError('Não foi possível entrar com o Google. Tente novamente.');
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        token?: string;
        admin?: {email: string; name: string; role: string};
        error?: string;
      };
      if (!response.ok || !payload.token || !payload.admin) {
        setLoginError(payload.error || 'E-mail ou senha incorretos.');
        return;
      }
      setServerSession({
        token: payload.token,
        email: payload.admin.email,
        name: payload.admin.name,
        role: payload.admin.role,
      });
      setLoginPassword('');
    } catch {
      setLoginError('Falha ao conectar com o servidor de autenticação.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    if (serverSession) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${serverSession.token}`},
      }).catch(() => {});
      setServerSession(null);
    }
    if (firebaseUser) {
      await signOut(auth).catch(() => {});
    }
    setIsGoogleAdmin(false);
    onAdminStatusChange?.(false);
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAdminFormError(null);
    setAdminFormMsg(null);
    setAdminBusy(true);
    try {
      await addAllowedAdmin({
        email: newAdminEmail,
        name: newAdminName,
        role: newAdminRole,
        addedBy: activeAdminEmail || 'admin',
      });
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminRole('administrador');
      setAdminFormMsg('Administrador adicionado com sucesso.');
    } catch (err) {
      setAdminFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Não foi possível adicionar este administrador.'
      );
    } finally {
      setAdminBusy(false);
    }
  };

  const handleDeleteAdmin = async (admin: AllowedAdminRecord) => {
    if (admin.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) return;
    setAdminFormError(null);
    try {
      await removeAllowedAdmin(admin.id);
    } catch {
      setAdminFormError('Não foi possível remover o administrador.');
    }
  };

  const handleDeleteReg = async (id: string) => {
    setRegError(null);
    try {
      await deleteRegistration(id);
    } catch {
      setRegError('Não foi possível excluir este cadastro.');
    }
  };

  const sheetEditBaseUrl = `https://docs.google.com/spreadsheets/d/${GOOGLE_SPREADSHEET_ID}/edit`;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#EFF3F7] flex items-center justify-center p-4">
        <p className="text-sm font-semibold text-[#182945]">Verificando acesso...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0C142A] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#182945] px-6 py-6 text-white text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0C142A] border border-[#14BE61]/40 overflow-hidden flex items-center justify-center">
              <img
                src="/assets/aistudio/logo_ibetv_e0150aaf.png"
                alt="Logo Central Ibiapaba Esportes TV"
                className="w-full h-full object-contain scale-[1.45]"
              />
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-tight">
              Acesso Administrativo
            </h1>
            <p className="text-xs text-[#A0ACB5]">
              Painel exclusivo da Central Ibiapaba Esportes TV
            </p>
          </div>

          <div className="p-6 space-y-5">
            <button
              type="button"
              disabled={loginBusy}
              onClick={handleGoogleLogin}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0C142A] hover:bg-[#182945] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#14BE61]" />
              Entrar com Google (Acesso Completo)
            </button>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              <span>ou use e-mail e senha da aba Admins</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-[#182945] block mb-1">
                  E-mail
                </span>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@email.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#182945] block mb-1">
                  Senha
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] rounded-lg text-[#505E70] hover:text-[#0C142A] hover:bg-slate-200/70 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>

              {loginError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] disabled:opacity-60 text-[#0C142A] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                {loginBusy ? 'Validando...' : 'Entrar no Painel'}
              </button>
            </form>

            <button
              type="button"
              onClick={onBackToPortal}
              className="w-full min-h-[40px] text-xs font-semibold text-[#505E70] hover:text-[#0C142A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar para o portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EFF3F7] text-[#0C142A] pb-12">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-[#0C142A] text-white border-b border-[#182945]">
        <div className="max-w-6xl mx-auto px-4 h-[58px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="min-h-[36px] px-3 rounded-lg bg-[#182945] hover:bg-[#24395c] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Portal</span>
            </button>
            <div className="min-w-0">
              <p className="font-display text-lg sm:text-xl font-extrabold leading-none truncate">
                Painel Administrativo
              </p>
              <p className="text-[11px] text-[#14BE61] truncate mt-0.5">
                {activeAdminName} · {activeAdminEmail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[36px] px-3 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-6">
        {/* Real-time KPI strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#0B8040] mb-2">
              <Eye className="w-5 h-5" />
              <span className="text-[11px] font-bold">Tempo real</span>
            </div>
            <p className="font-mono text-3xl font-bold text-[#0C142A] tabular-nums leading-none">
              {metrics.siteVisits}
            </p>
            <p className="text-xs text-[#505E70] mt-1.5 font-medium">Acessos ao site</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#0B8040] mb-2">
              <Download className="w-5 h-5" />
              <span className="text-[11px] font-bold">PWA</span>
            </div>
            <p className="font-mono text-3xl font-bold text-[#0C142A] tabular-nums leading-none">
              {metrics.appInstalls}
            </p>
            <p className="text-xs text-[#505E70] mt-1.5 font-medium">
              Baixaram / instalaram o App
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#0B8040] mb-2">
              <Users className="w-5 h-5" />
              <span className="text-[11px] font-bold">Cadastre-se</span>
            </div>
            <p className="font-mono text-3xl font-bold text-[#0C142A] tabular-nums leading-none">
              {isGoogleAdmin ? registrations.length : '—'}
            </p>
            <p className="text-xs text-[#505E70] mt-1.5 font-medium">Usuários cadastrados</p>
          </div>

          <div className="bg-[#0C142A] text-white rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#14BE61] mb-2">
              <Shield className="w-5 h-5" />
              <span className="text-[11px] font-bold">Acesso</span>
            </div>
            <p className="font-mono text-3xl font-bold text-white tabular-nums leading-none">
              {isGoogleAdmin ? admins.length + 1 : '1'}
            </p>
            <p className="text-xs text-[#A0ACB5] mt-1.5 font-medium">
              Administradores permitidos
            </p>
          </div>
        </section>

        {/* Live counts directly from Google Sheets Metricas & Usuarios tabs */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Table2 className="w-5 h-5 text-[#0B8040] shrink-0" />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                  Números da Planilha (Abas Metricas e Usuarios)
                </h2>
                <p className="text-xs text-[#505E70]">
                  Leitura direta e sem cache da sua planilha oficial do Google Sheets.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void loadSheetStats()}
                disabled={sheetStatsLoading}
                className="min-h-[38px] px-3 rounded-xl bg-[#EFF3F7] hover:bg-slate-200 disabled:opacity-60 text-[#0C142A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${sheetStatsLoading ? 'animate-spin' : ''}`}
                />
                Atualizar
              </button>
              <a
                href={sheetEditBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 rounded-xl bg-[#0B8040] hover:bg-[#096b35] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Abrir Planilha no Google Sheets
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              {
                label: 'Acessos (Metricas)',
                value: sheetStats?.hasMetricasTab ? sheetStats.acessos : '—',
              },
              {
                label: 'Downloads App (Metricas)',
                value: sheetStats?.hasMetricasTab ? sheetStats.downloadsApp : '—',
              },
              {
                label: 'Total (Usuarios)',
                value: sheetStats?.hasUsuariosTab ? sheetStats.totalUsuarios : '—',
              },
              {
                label: 'Torcedores',
                value: sheetStats?.hasUsuariosTab ? sheetStats.torcedores : '—',
              },
              {
                label: 'Jogadores',
                value: sheetStats?.hasUsuariosTab ? sheetStats.jogadores : '—',
              },
              {
                label: 'Dirigentes',
                value: sheetStats?.hasUsuariosTab ? sheetStats.dirigentes : '—',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-[#EFF3F7] p-3.5 text-center">
                <p className="font-mono text-2xl font-bold text-[#0C142A] tabular-nums leading-none">
                  {sheetStatsLoading && !sheetStats ? '...' : item.value}
                </p>
                <p className="text-[11px] font-medium text-[#505E70] mt-1.5">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Prompt to connect Google when signed in only via Sheet password */}
        {!isGoogleAdmin && (
          <div className="rounded-2xl bg-[#182945] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display text-xl font-bold text-[#14BE61]">
                Conecte sua conta Google para liberar os dados privados
              </p>
              <p className="text-xs text-[#E9ECEF]/85 leading-relaxed">
                Por segurança, a lista completa de usuários cadastrados (e-mail e WhatsApp) e o gerenciamento de administradores são protegidos e liberados após confirmar sua conta Google autorizada.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Conectar Google
            </button>
          </div>
        )}

        {/* Championship summary */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#0B8040]" />
            <h2 className="font-display text-2xl font-bold text-[#0C142A]">
              Resumo Geral do Campeonato
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              {label: 'Times', value: championshipSummary.teams},
              {
                label: 'Jogos Finalizados',
                value: `${championshipSummary.finishedMatches}/${championshipSummary.totalMatches}`,
              },
              {label: 'Gols Marcados', value: championshipSummary.goalsScored},
              {label: 'Cartões', value: championshipSummary.totalCards},
              {label: 'Patrocinadores', value: championshipSummary.sponsors},
              {label: 'Atletas (Elencos)', value: championshipSummary.rosterCount},
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-[#EFF3F7] p-3.5 text-center"
              >
                <p className="font-mono text-2xl font-bold text-[#0C142A] tabular-nums leading-none">
                  {item.value}
                </p>
                <p className="text-[11px] font-medium text-[#505E70] mt-1.5">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick access to edit Google Sheets tabs */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Table2 className="w-5 h-5 text-[#0B8040]" />
              <h2 className="font-display text-2xl font-bold text-[#0C142A]">
                Acesso Rápido à Planilha
              </h2>
            </div>
            <a
              href={sheetEditBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[#0B8040] hover:underline inline-flex items-center gap-1"
            >
              Abrir Google Planilhas
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SHEET_QUICK_LINKS.map((tab) => (
              <a
                key={tab.label}
                href={sheetEditBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200/90 hover:border-[#14BE61] hover:bg-[#14BE61]/6 px-3.5 py-3 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0C142A] truncate">{tab.label}</p>
                  <p className="text-[11px] text-[#505E70] truncate">{tab.note}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#0B8040] shrink-0" />
              </a>
            ))}
          </div>
        </section>

        {/* Registered users list (strictly Google Admin) */}
        {isGoogleAdmin && (
          <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                  Usuários Cadastrados ({filteredRegistrations.length})
                </h2>
                <p className="text-xs text-[#505E70]">
                  Lista em tempo real com botão direto para chamar no WhatsApp.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Buscar nome ou time..."
                    className="w-full sm:w-52 min-h-[38px] pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-[#14BE61]"
                  />
                </div>
                <select
                  value={profileFilter}
                  onChange={(e) =>
                    setProfileFilter(e.target.value as 'todos' | UserProfileRole)
                  }
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0C142A]"
                >
                  <option value="todos">Todos os perfis</option>
                  <option value="Torcedor">Torcedor</option>
                  <option value="Jogador">Jogador</option>
                  <option value="Dirigente">Dirigente</option>
                </select>
              </div>
            </div>

            {regError && (
              <p className="p-4 text-xs text-red-700 bg-red-50 border-b border-red-100">
                {regError}
              </p>
            )}

            {filteredRegistrations.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Nenhum usuário cadastrado encontrado.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200/80">
                      <th className="py-2.5 pl-5 pr-2 text-left">Nome / E-mail</th>
                      <th className="py-2.5 px-2 text-left">Time do Coração</th>
                      <th className="py-2.5 px-2 text-center">Perfil</th>
                      <th className="py-2.5 px-2 text-center">Data</th>
                      <th className="py-2.5 pl-2 pr-5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRegistrations.map((reg) => {
                      const waUrl = buildWhatsAppHref(reg.phone, reg.name);
                      return (
                        <tr key={reg.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pl-5 pr-2">
                            <p className="font-semibold text-[#0C142A] leading-tight">
                              {reg.name}
                            </p>
                            <p className="text-xs text-[#505E70]">{reg.email}</p>
                            <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                              {reg.phone}
                            </p>
                          </td>
                          <td className="py-3 px-2 font-medium text-[#182945]">
                            {reg.favoriteTeam}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                reg.profile === 'Dirigente'
                                  ? 'bg-[#0C142A] text-[#14BE61]'
                                  : reg.profile === 'Jogador'
                                    ? 'bg-[#14BE61]/15 text-[#0B8040]'
                                    : 'bg-slate-100 text-[#182945]'
                              }`}
                            >
                              {reg.profile}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-center text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                            {formatDateTimePtBR(reg.createdAt)}
                          </td>
                          <td className="py-3 pl-2 pr-5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[34px] px-3 rounded-lg bg-[#0B8040] hover:bg-[#096b35] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  WhatsApp
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteReg(reg.id)}
                                className="min-h-[34px] min-w-[34px] rounded-lg bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-700 inline-flex items-center justify-center cursor-pointer"
                                aria-label={`Excluir cadastro de ${reg.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Allowed administrators management (strictly Google Admin) */}
        {isGoogleAdmin && (
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#0B8040]" />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0C142A] leading-tight">
                  Gerenciamento de Administradores
                </h2>
                <p className="text-xs text-[#505E70]">
                  Autorize contas Google que podem acessar este painel e visualizar cadastros.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleAddAdmin}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#EFF3F7] p-4 rounded-xl"
            >
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                placeholder="Nome"
                className="min-h-[42px] px-3 rounded-lg border border-slate-200 bg-white text-sm"
              />
              <input
                type="email"
                required
                maxLength={160}
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="email@gmail.com"
                className="min-h-[42px] px-3 rounded-lg border border-slate-200 bg-white text-sm"
              />
              <select
                value={newAdminRole}
                onChange={(e) =>
                  setNewAdminRole(e.target.value as 'administrador' | 'editor')
                }
                className="min-h-[42px] px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium"
              >
                <option value="administrador">Administrador</option>
                <option value="editor">Editor</option>
              </select>
              <button
                type="submit"
                disabled={adminBusy}
                className="min-h-[42px] px-4 rounded-lg bg-[#0C142A] hover:bg-[#182945] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#14BE61]" />
                Adicionar Admin
              </button>
            </form>

            {adminFormMsg && (
              <p className="text-xs font-semibold text-[#0B8040]">{adminFormMsg}</p>
            )}
            {(adminFormError || adminsError) && (
              <p className="text-xs font-semibold text-red-700">
                {adminFormError || adminsError}
              </p>
            )}

            <ul className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              <li className="px-4 py-3 flex items-center justify-between gap-3 bg-[#14BE61]/8">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0C142A] truncate">
                    Proprietário Principal
                  </p>
                  <p className="text-xs text-[#505E70] truncate">
                    {BOOTSTRAP_ADMIN_EMAIL}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#0B8040] bg-[#14BE61]/20 px-2.5 py-1 rounded-lg shrink-0">
                  Administrador
                </span>
              </li>

              {admins
                .filter((a) => a.email.toLowerCase() !== BOOTSTRAP_ADMIN_EMAIL)
                .map((admin) => (
                  <li
                    key={admin.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0C142A] truncate">
                        {admin.name}
                      </p>
                      <p className="text-xs text-[#505E70] truncate">{admin.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-[#182945] bg-slate-100 px-2.5 py-1 rounded-lg capitalize">
                        {admin.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAdmin(admin)}
                        className="min-h-[34px] min-w-[34px] rounded-lg bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-700 inline-flex items-center justify-center cursor-pointer"
                        aria-label={`Remover administrador ${admin.email}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
