import {useCallback, useEffect, useMemo, useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {AlertCircle, Check, Download, RefreshCw, Search, Share2, Table2, X} from 'lucide-react';
import {AdminPage} from './components/AdminPage';
import {BottomNav, NAV_ITEMS} from './components/BottomNav';
import {DisciplineTab} from './components/DisciplineTab';
import {GalleryTab} from './components/GalleryTab';
import {HighlightsTab} from './components/HighlightsTab';
import {MatchDetailModal} from './components/MatchDetailModal';
import {MatchesTab} from './components/MatchesTab';
import {OfflineIndicator, PWAInstallBanner, PWAInstallModal} from './components/PWAInstallPrompt';
import {RegisterTab} from './components/RegisterTab';
import {SponsorsFooter} from './components/SponsorsFooter';
import {StandingsTab} from './components/StandingsTab';
import {TeamsTab} from './components/TeamsTab';
import {getEmptyLeagueData, hasConfiguredSheets, loadLeagueData} from './config/sheets';
import {PITCH_BANNER_URL} from './data/mockData';
import {usePWAInstall} from './hooks/usePWAInstall';
import {auth} from './lib/firebase';
import {
  checkIsAllowedGoogleAdmin,
  trackAppInstall,
  trackSiteVisitOncePerSession,
} from './services/analytics';
import type {ChampionshipFilter, LeagueData, Match, TabId} from './types';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [showAdmin, setShowAdmin] = useState<boolean>(() => isAdminPath());
  const [data, setData] = useState<LeagueData>(() => getEmptyLeagueData());
  const [isLoading, setIsLoading] = useState<boolean>(() => hasConfiguredSheets());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('jogos');
  const [selectedChampionship, setSelectedChampionship] = useState<ChampionshipFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const {isInstalled, isInstallable, install} = usePWAInstall();

  // Keep admin flag synced with verified Firebase Google Admin session
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user && user.email && user.emailVerified) {
        const allowed = await checkIsAllowedGoogleAdmin(user.email);
        if (allowed) setIsAdminUser(true);
      }
    });
    return unsub;
  }, []);

  // Sync /admin SPA route with browser history
  useEffect(() => {
    const handlePopState = () => {
      setShowAdmin(isAdminPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToAdmin = useCallback(() => {
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setShowAdmin(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const navigateToPortal = useCallback(() => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    }
    setShowAdmin(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  // Track real site visit once per session
  useEffect(() => {
    void trackSiteVisitOncePerSession();
  }, []);

  // Track native appinstalled event once confirmed
  useEffect(() => {
    const onInstalled = () => {
      void trackAppInstall();
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  useEffect(() => {
    let active = true;
    loadLeagueData().then((loaded) => {
      if (!active) return;
      setData(loaded);
      if (loaded.championships.length > 0) {
        setSelectedChampionship((prev) =>
          prev === 'todos' || loaded.championships.some((c) => c.id === prev)
            ? loaded.championships[0].id
            : loaded.championships[0].id
        );
      } else {
        setSelectedChampionship('todos');
      }
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const loaded = await loadLeagueData();
      setData(loaded);
      if (
        loaded.championships.length > 0 &&
        selectedChampionship !== 'todos' &&
        !loaded.championships.some((c) => c.id === selectedChampionship)
      ) {
        setSelectedChampionship(loaded.championships[0].id);
      }
    } finally {
      window.setTimeout(() => setIsRefreshing(false), 300);
    }
  };

  const showToastMessage = useCallback((msg: string) => {
    setShareToast(msg);
    window.setTimeout(() => {
      setShareToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const handleShareSite = useCallback(async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: 'Central Ibiapaba Esportes TV',
      text: 'Acompanhe jogos, classificação, artilharia, goleiros, cartões e elencos dos campeonatos regionais na Central Ibiapaba Esportes TV!',
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if ((err as {name?: string})?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareData.text} ${shareUrl}`);
      showToastMessage('Link copiado! Agora é só colar no WhatsApp.');
    } catch {
      showToastMessage(`Copie este link: ${shareUrl}`);
    }
  }, [showToastMessage]);

  const teamsMap = useMemo(
    () => new Map(data.teams.map((t) => [t.id, t])),
    [data.teams]
  );

  const championshipsMap = useMemo(
    () => new Map(data.championships.map((c) => [c.id, c])),
    [data.championships]
  );

  const activeChamp = useMemo(
    () =>
      selectedChampionship === 'todos'
        ? null
        : championshipsMap.get(selectedChampionship) ?? null,
    [selectedChampionship, championshipsMap]
  );

  const heroStats = useMemo(() => {
    const filteredMatches =
      selectedChampionship === 'todos'
        ? data.matches
        : data.matches.filter((m) => m.championshipId === selectedChampionship);
    const finished = filteredMatches.filter((m) => m.status === 'encerrado');
    const goals = finished.reduce(
      (sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0),
      0
    );
    const teamCount =
      selectedChampionship === 'todos'
        ? data.teams.length
        : data.teams.filter((t) => t.championshipIds.includes(selectedChampionship)).length;
    return {
      teams: teamCount,
      matches: filteredMatches.length,
      goals,
    };
  }, [data.matches, data.teams, selectedChampionship]);

  const handleOpenTeam = (teamId: string) => {
    setSelectedTeamId(teamId);
    setActiveTab('times');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleChangeTab = (tab: TabId) => {
    setActiveTab(tab);
    if (tab !== 'times') {
      setSelectedTeamId(null);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleHeaderInstall = async () => {
    void trackAppInstall();
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) setShowInstallModal(true);
    } else {
      setShowInstallModal(true);
    }
  };

  if (showAdmin) {
    return (
      <AdminPage
        leagueData={data}
        onBackToPortal={navigateToPortal}
        onAdminStatusChange={setIsAdminUser}
      />
    );
  }

  const bannerSrc = activeChamp?.bannerImage || PITCH_BANNER_URL;

  return (
    <div className="min-h-screen bg-[#EFF3F7] text-[#0C142A] flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0C142A] text-white border-b border-[#182945] pt-safe">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-[54px] flex items-center justify-between gap-2 sm:gap-5">
          {/* Brand wordmark with official logo */}
          <button
            type="button"
            onClick={() => {
              setSelectedTeamId(null);
              setActiveTab('jogos');
            }}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-lg bg-[#0C142A] border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/logo_ibetv_e0150aaf.png"
                alt="Logo Central Ibiapaba Esportes TV"
                className="w-full h-full object-contain scale-[1.55]"
              />
            </div>
            <span className="font-display text-base sm:text-xl font-extrabold tracking-tight leading-none text-white truncate max-w-[140px] sm:max-w-none">
              Central Ibiapaba Esportes TV
            </span>
          </button>

          {/* Desktop horizontal nav */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-4 xl:gap-5 h-full"
          >
            {NAV_ITEMS.map(({id, label}) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleChangeTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`h-full relative px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#14BE61]' : 'text-[#A0ACB5] hover:text-white'
                  }`}
                >
                  {id === 'cartoes' ? 'Cartões' : id === 'times' ? 'Times' : label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#14BE61] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Header actions: Share + Install/Refresh */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareSite}
              aria-label="Compartilhar site"
              className="min-h-[36px] min-w-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#182945] hover:bg-[#24395c] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#14BE61] shrink-0" />
              <span className="hidden sm:inline">Compartilhar</span>
            </button>

            {!isInstalled ? (
              <button
                type="button"
                onClick={handleHeaderInstall}
                className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Instalar</span>
                <span className="hidden sm:inline">App</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRefresh}
                className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg bg-[#182945] hover:bg-[#24395c] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                aria-label="Atualizar dados da liga"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-4 sm:pt-5">
        {/* Scrollable Hero Matchday Banner */}
        <section className="relative rounded-2xl overflow-hidden bg-[#0C142A] text-white mb-5 shadow-sm">
          <img
            src={bannerSrc}
            alt={activeChamp ? `Cenário da ${activeChamp.name}` : 'Campo de futebol regional'}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0C142A]/95 via-[#182945]/82 to-[#0C142A]/50"
            aria-hidden="true"
          />
          <div className="relative px-5 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 max-w-xl">
              <div className="hidden sm:flex w-20 h-20 rounded-xl bg-[#0C142A]/85 border border-white/15 overflow-hidden items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/logo_ibetv_e0150aaf.png"
                  alt="Emblema Ibiapaba Esportes TV"
                  className="w-full h-full object-contain scale-[1.45]"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#14BE61]">
                  {activeChamp
                    ? `Temporada ${activeChamp.season} · ${activeChamp.modality}`
                    : data.championships.length > 0
                      ? `${data.championships.length} campeonatos ativos`
                      : 'Central Ibiapaba Esportes TV'}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.05] mt-1 text-balance">
                  {activeChamp ? activeChamp.name : 'Todos os Campeonatos Regionais'}
                </h1>
                <p className="text-xs sm:text-sm text-[#E9ECEF]/85 mt-1.5 leading-relaxed">
                  {activeChamp?.description ||
                    'Resultados, tabelas atualizadas, artilharia, goleiros e disciplina dos clubes da região em um só lugar.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 sm:gap-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/15">
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums leading-none">
                  {heroStats.teams}
                </p>
                <p className="text-[11px] text-[#A0ACB5] mt-1">Times</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums leading-none">
                  {heroStats.matches}
                </p>
                <p className="text-[11px] text-[#A0ACB5] mt-1">Jogos</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#14BE61] tabular-nums leading-none">
                  {heroStats.goals}
                </p>
                <p className="text-[11px] text-[#A0ACB5] mt-1">Gols</p>
              </div>
            </div>
          </div>
        </section>

        {/* Championship selector + Search bar (hidden on Cadastre-se and Galeria) */}
        {activeTab !== 'cadastro' && activeTab !== 'galeria' && (
          <section className="space-y-3 mb-5">
            {data.championships.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {data.championships.map((camp) => {
                  const active = selectedChampionship === camp.id;
                  return (
                    <button
                      key={camp.id}
                      type="button"
                      onClick={() => setSelectedChampionship(camp.id)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0C142A] text-white shadow-xs'
                          : 'bg-white text-[#182945] border border-slate-200/90 hover:border-[#14BE61]/60 hover:text-[#0C142A]'
                      }`}
                    >
                      {camp.name}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedChampionship('todos')}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedChampionship === 'todos'
                      ? 'bg-[#0C142A] text-white shadow-xs'
                      : 'bg-white text-[#182945] border border-slate-200/90 hover:border-[#14BE61]/60 hover:text-[#0C142A]'
                  }`}
                >
                  Todos
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#505E70] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar jogador, time, cidade ou campo..."
                  aria-label="Buscar jogador ou time"
                  className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-white border border-slate-200/90 text-sm text-[#0C142A] placeholder:text-[#505E70]/70 focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:border-[#14BE61]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Limpar busca"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2 shrink-0 sm:hidden">
                <button
                  type="button"
                  onClick={handleShareSite}
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-[#0C142A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#0B8040]" />
                  Compartilhar
                </button>
                {data.dataSource === 'sheets' && (
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-[#0C142A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Atualizar
                  </button>
                )}
              </div>

              {data.dataSource === 'sheets' && (
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="hidden sm:inline-flex min-h-[44px] px-4 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-[#0C142A] hover:bg-slate-50 items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  Atualizar dados
                </button>
              )}
            </div>
          </section>
        )}

        {/* Discreet install banner on mobile */}
        <div className="mb-5 sm:hidden">
          <PWAInstallBanner onOpenModal={handleHeaderInstall} />
        </div>

        {/* Loading / Unconfigured / Error states */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
            <RefreshCw className="w-7 h-7 text-[#0B8040] animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0C142A]">
              Carregando dados oficiais em tempo real...
            </p>
            <p className="text-xs text-[#505E70] mt-1">
              Buscando campeonatos, times, jogos e estatísticas atualizadas.
            </p>
          </div>
        ) : data.dataSource === 'unconfigured' ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#0C142A] text-[#14BE61] flex items-center justify-center mx-auto mb-3">
              <Table2 className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0C142A]">
              Portal em atualização
            </h2>
            <p className="text-sm text-[#505E70] mt-2 leading-relaxed">
              Os dados oficiais dos campeonatos estão sendo preparados. Volte em instantes.
            </p>
          </div>
        ) : data.dataSource === 'error' ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-xl mx-auto">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2.5" />
            <h2 className="font-display text-2xl font-bold text-[#0C142A]">
              Não foi possível atualizar os dados
            </h2>
            <p className="text-sm text-[#505E70] mt-1.5">
              {data.errorMessage || 'Verifique sua conexão e tente novamente em instantes.'}
            </p>
            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 min-h-[42px] px-5 py-2 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'jogos' && (
              <MatchesTab
                matches={data.matches}
                teamsMap={teamsMap}
                championshipsMap={championshipsMap}
                selectedChampionship={selectedChampionship}
                searchQuery={searchQuery}
                onSelectMatch={(match) => setSelectedMatch(match)}
              />
            )}

            {activeTab === 'classificacao' && (
              <StandingsTab
                championships={data.championships}
                teams={data.teams}
                matches={data.matches}
                manualStandings={data.manualStandings}
                selectedChampionship={selectedChampionship}
                searchQuery={searchQuery}
                onSelectTeam={handleOpenTeam}
              />
            )}

            {activeTab === 'destaques' && (
              <HighlightsTab
                players={data.players}
                teamsMap={teamsMap}
                selectedChampionship={selectedChampionship}
                searchQuery={searchQuery}
                onSelectTeam={handleOpenTeam}
              />
            )}

            {activeTab === 'cartoes' && (
              <DisciplineTab
                discipline={data.discipline}
                teams={data.teams}
                teamsMap={teamsMap}
                selectedChampionship={selectedChampionship}
                searchQuery={searchQuery}
                onSelectTeam={handleOpenTeam}
              />
            )}

            {activeTab === 'times' && (
              <TeamsTab
                teams={data.teams}
                roster={data.roster}
                players={data.players}
                championshipsMap={championshipsMap}
                selectedChampionship={selectedChampionship}
                selectedTeamId={selectedTeamId}
                searchQuery={searchQuery}
                onSelectTeam={setSelectedTeamId}
              />
            )}

            {activeTab === 'galeria' && (
              <GalleryTab
                photos={data.gallery}
                isAdmin={isAdminUser}
                isRefreshing={isRefreshing}
                onRefresh={handleRefresh}
                onNavigateToRegister={() => handleChangeTab('cadastro')}
              />
            )}

            {activeTab === 'cadastro' && (
              <RegisterTab
                teams={data.teams}
                isInstalled={isInstalled}
                onInstallApp={handleHeaderInstall}
                onShareSite={handleShareSite}
              />
            )}
          </>
        )}

        {/* Sponsors showcase, broadcast callouts & discreet Admin access */}
        <SponsorsFooter
          sponsors={data.sponsors}
          contactCallouts={data.contactCallouts}
          selectedChampionship={selectedChampionship}
          dataSource={data.dataSource}
          lastUpdated={data.lastUpdated}
          onOpenAdmin={navigateToAdmin}
        />
      </main>

      {/* Fixed Bottom Navigation for Mobile */}
      <BottomNav activeTab={activeTab} onChangeTab={handleChangeTab} />

      {/* Share toast notification */}
      {shareToast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0C142A] text-white px-4 py-2.5 rounded-xl shadow-lg border border-[#14BE61]/40 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap animate-fade-fast"
        >
          <Check className="w-4 h-4 text-[#14BE61] shrink-0" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* Modals & Offline Toast */}
      <MatchDetailModal
        match={selectedMatch}
        teamsMap={teamsMap}
        championship={selectedMatch ? championshipsMap.get(selectedMatch.championshipId) : undefined}
        onClose={() => setSelectedMatch(null)}
        onSelectTeam={handleOpenTeam}
      />

      <PWAInstallModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
