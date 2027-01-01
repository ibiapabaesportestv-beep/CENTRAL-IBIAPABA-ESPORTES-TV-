export type TabId = 'jogos' | 'classificacao' | 'destaques' | 'cartoes' | 'times' | 'galeria' | 'cadastro';

export type HighlightSubTab = 'artilharia' | 'goleiros' | 'craques';

export type ChampionshipFilter = string; // 'todos' or championship id

export type PlayerPosition =
  | 'Goleiro'
  | 'Zagueiro'
  | 'Lateral'
  | 'Volante'
  | 'Meia'
  | 'Atacante'
  | 'Fixo'
  | 'Ala'
  | 'Pivô'
  | string;

export type CrestPattern = 'stripes' | 'sash' | 'halves' | 'chevron' | 'cross' | 'solid';

export interface Championship {
  id: string;
  name: string;
  shortName: string;
  season: string;
  location?: string;
  status?: string;
  modality: 'Campo' | 'Futsal' | 'Veteranos';
  g4Count: number;
  z2Count: number;
  bannerImage: string;
  description: string;
}

export interface TeamSocials {
  instagram?: string;
  whatsapp?: string;
  facebook?: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  abbreviation: string;
  group?: string;
  crestUrl?: string;
  neighborhood: string;
  city: string;
  foundedYear: number;
  coach: string;
  president?: string;
  homeVenue: string;
  homeAddress: string;
  mapUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  crestPattern: CrestPattern;
  championshipIds: string[];
  history: string;
  titles: string[];
  tournaments?: string[];
  socials: TeamSocials;
}

export interface RosterPlayer {
  id: string;
  teamId: string;
  teamName: string;
  squadGroup?: string;
  shirtNumber: number;
  name: string;
  position: PlayerPosition;
}

export interface Player {
  id: string;
  teamId: string;
  teamName?: string;
  squadGroup?: string;
  championshipIds: string[];
  name: string;
  nickname: string;
  position: PlayerPosition;
  shirtNumber: number;
  age: number;
  gamesPlayed: number;
  goals: number;
  assists: number;
  goalsConceded?: number;
  yellowCards: number;
  redCards: number;
  motmAwards: number;
  craqueName?: string;
  rating: number;
  avatarTone: string;
}

export type MatchStatus = 'agendado' | 'encerrado';

export interface MatchEvent {
  id: string;
  minute: number;
  type: 'gol' | 'gol_contra' | 'penalti' | 'amarelo' | 'vermelho';
  teamId: string;
  playerId?: string;
  playerName: string;
  detail?: string;
}

export interface Match {
  id: string;
  championshipId: string;
  round: number;
  roundLabel?: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
  youtubeUrl?: string;
  mapUrl?: string;
  referee?: string;
  mvpPlayerName?: string;
  events: MatchEvent[];
}

export interface StandingRow {
  position: number;
  team: Team;
  championshipId: string;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  form: ('V' | 'E' | 'D')[];
}

export type DisciplineStatus = 'regular' | 'advertido' | 'pendurado' | 'suspenso';

export interface DisciplineSheetRecord {
  id: string;
  championshipId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  squadGroup?: string;
  position?: string;
  shirtNumber?: number;
  yellowCards: number;
  redCards: number;
  statusLabel: string;
  statusKey: DisciplineStatus;
}

export interface DisciplineRecord {
  player: Player;
  team: Team;
  yellowCards: number;
  redCards: number;
  status: DisciplineStatus;
  reason: string;
}

export interface Sponsor {
  id: string;
  championshipId?: string;
  name: string;
  category: string;
  logoUrl?: string;
  instagramUrl?: string;
  whatsappUrl?: string;
  websiteUrl?: string;
  status?: string;
}

export interface ContactCallout {
  id: string;
  type: string;
  title: string;
  description: string;
  responsibleName?: string;
  whatsappLabel?: string;
  whatsappUrl?: string;
  instagramUrl?: string;
  buttonText: string;
  active: boolean;
}

export interface GalleryPhoto {
  id: string;
  date: string;
  author: string;
  profile: 'Admin' | 'Torcedor';
  caption: string;
  photoUrl: string;
  status: string;
  instagramTags?: string;
}

export type DataSourceStatus = 'sheets' | 'unconfigured' | 'error';

export interface LeagueData {
  championships: Championship[];
  teams: Team[];
  roster: RosterPlayer[];
  players: Player[];
  discipline: DisciplineSheetRecord[];
  matches: Match[];
  sponsors: Sponsor[];
  contactCallouts: ContactCallout[];
  gallery: GalleryPhoto[];
  manualStandings?: StandingOverride[];
  dataSource: DataSourceStatus;
  errorMessage?: string;
  lastUpdated: string;
}

export interface StandingOverride {
  championshipId: string;
  teamId: string;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}
