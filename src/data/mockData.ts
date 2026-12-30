import type {Championship, Match, Player, Sponsor, Team} from '../types';

export const PITCH_BANNER_URL = '/src/assets/images/hero_pitch_banner_1798593932638.jpg';
export const FUTSAL_BANNER_URL = '/src/assets/images/futsal_court_banner_1798593933832.jpg';

export const MOCK_CHAMPIONSHIPS: Championship[] = [
  {
    id: 'copa-regional-a',
    name: 'Copa Regional Série A',
    shortName: 'Série A',
    season: '2026',
    modality: 'Campo',
    g4Count: 4,
    z2Count: 2,
    bannerImage: PITCH_BANNER_URL,
    description: 'Principal torneio de futebol de campo da região, com turno único e mata-mata entre os 4 melhores.',
  },
  {
    id: 'municipal-futsal',
    name: 'Municipal de Futsal',
    shortName: 'Futsal',
    season: '2026',
    modality: 'Futsal',
    g4Count: 4,
    z2Count: 2,
    bannerImage: FUTSAL_BANNER_URL,
    description: 'Disputa em quadra coberta reunindo as tradicionais equipes dos bairros e distritos vizinhos.',
  },
  {
    id: 'veteranos-40',
    name: 'Veteranos 40+',
    shortName: 'Veteranos',
    season: '2026',
    modality: 'Veteranos',
    g4Count: 4,
    z2Count: 2,
    bannerImage: PITCH_BANNER_URL,
    description: 'Campeonato dedicado aos craques experientes acima de 40 anos, celebrando o futebol raiz regional.',
  },
];

export const MOCK_TEAMS: Team[] = [
  {
    id: 'estacao-fc',
    name: 'Associação Esportiva Estação',
    shortName: 'Estação FC',
    abbreviation: 'EST',
    neighborhood: 'Vila Estação',
    city: 'São Benedito',
    foundedYear: 1978,
    coach: 'Marcos Vinícius "Marcão"',
    president: 'Antônio Carlos Bezerra',
    homeVenue: 'Estádio Municipal Tarcisão',
    homeAddress: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    primaryColor: '#064E3B',
    secondaryColor: '#FFFFFF',
    accentColor: '#F59E0B',
    crestPattern: 'stripes',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Fundado por ferroviários e moradores da Vila Estação em 1978, o Estação FC é conhecido pela torcida vibrante nas tardes de domingo e pela forte categoria de base que revelou diversos destaques da região.',
    titles: [
      'Tricampeão da Copa Regional Série A (2019, 2022, 2024)',
      'Campeão Municipal de Futsal (2023)',
      'Copa Cidade de Veteranos (2025)',
    ],
    socials: {
      instagram: '@estacaofc.oficial',
      whatsapp: '5588999012233',
      facebook: 'estacaofc.sb',
    },
  },
  {
    id: 'cruzeiro-serra',
    name: 'Cruzeiro da Serra EC',
    shortName: 'Cruzeiro da Serra',
    abbreviation: 'CRS',
    neighborhood: 'Alto da Serra',
    city: 'Tianguá',
    foundedYear: 1984,
    coach: 'João Batista "Batistinha"',
    president: 'Raimundo Nonato Souza',
    homeVenue: 'Arena do Alto',
    homeAddress: 'Rua das Palmeiras, 185 - Alto da Serra, Tianguá - CE',
    primaryColor: '#1E3A8A',
    secondaryColor: '#FFFFFF',
    accentColor: '#FACC15',
    crestPattern: 'sash',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Representando o tradicional bairro Alto da Serra, o Cruzeiro carrega o futebol ofensivo e técnico como marca registrada. Já protagonizou grandes finais regionais diante de arquibancadas lotadas.',
    titles: [
      'Bicampeão Regional Série A (2018, 2023)',
      'Torneio Início da Serra (2024)',
      'Municipal de Futsal (2021)',
    ],
    socials: {
      instagram: '@cruzeirodaserraec',
      whatsapp: '5588999123344',
      facebook: 'cruzeirodaserra',
    },
  },
  {
    id: 'sao-jose-ec',
    name: 'Esporte Clube São José',
    shortName: 'São José EC',
    abbreviation: 'SJO',
    neighborhood: 'Centro',
    city: 'Ubajara',
    foundedYear: 1969,
    coach: 'Carlos Eduardo "Dudu"',
    president: 'Paulo Henrique Mendes',
    homeVenue: 'Campo do São José',
    homeAddress: 'Praça da Matriz, 90 - Centro, Ubajara - CE',
    primaryColor: '#991B1B',
    secondaryColor: '#FFFFFF',
    accentColor: '#FBBF24',
    crestPattern: 'halves',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Um dos clubes mais antigos e respeitados da serra, o São José mantém a tradição de vestir vermelho e branco com garra e disciplina tática. Seu campo no Centro é um verdadeiro caldeirão.',
    titles: [
      'Tetracampeão Municipal (2016, 2017, 2020, 2024)',
      'Vice-campeão Regional Série A (2024)',
    ],
    socials: {
      instagram: '@ecsaojose.oficial',
      whatsapp: '5588999234455',
    },
  },
  {
    id: 'palmeiras-bairro',
    name: 'Palmeiras do Bairro Novo',
    shortName: 'Palmeiras BN',
    abbreviation: 'PBN',
    neighborhood: 'Bairro Novo',
    city: 'Ibiapina',
    foundedYear: 1991,
    coach: 'Sérgio Ricardo "Serginho"',
    president: 'Francisco de Assis Lima',
    homeVenue: 'Campo do Bairro Novo',
    homeAddress: 'Rua Projetada, 310 - Bairro Novo, Ibiapina - CE',
    primaryColor: '#14532D',
    secondaryColor: '#FDE047',
    accentColor: '#FFFFFF',
    crestPattern: 'chevron',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Nascido da união de amigos em um campinho de terra batida no Bairro Novo, o clube evoluiu em estrutura e hoje é referência em organização, com equipe competitiva no campo e no futsal.',
    titles: [
      'Campeão Regional Série A (2021)',
      'Campeão dos Veteranos 40+ (2024)',
    ],
    socials: {
      instagram: '@palmeirasbairronovo',
      whatsapp: '5588999345566',
      facebook: 'palmeirasbairronovo',
    },
  },
  {
    id: 'atletico-ipiranga',
    name: 'Atlético Ipiranga',
    shortName: 'Atl. Ipiranga',
    abbreviation: 'IPI',
    neighborhood: 'Ipiranga',
    city: 'Guaraciaba do Norte',
    foundedYear: 1988,
    coach: 'Wanderley Oliveira',
    president: 'Gilberto Alves Rocha',
    homeVenue: 'Estádio Beira Rio',
    homeAddress: 'Av. Beira Rio, 112 - Ipiranga, Guaraciaba do Norte - CE',
    primaryColor: '#111827',
    secondaryColor: '#F59E0B',
    accentColor: '#FFFFFF',
    crestPattern: 'stripes',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'O aurinegro do Ipiranga tem fama de time aguerrido que nunca desiste até o apito final. Nos últimos anos montou elencos velozes e tem conquistado troféus importantes no futsal.',
    titles: [
      'Bicampeão Municipal de Futsal (2022, 2025)',
      'Copa Ibiapaba Sub-23 (2023)',
    ],
    socials: {
      instagram: '@atleticoipiranga.fc',
      whatsapp: '5588999456677',
    },
  },
  {
    id: 'uniao-boa-vista',
    name: 'União Boa Vista',
    shortName: 'União Boa Vista',
    abbreviation: 'UBV',
    neighborhood: 'Boa Vista',
    city: 'Viçosa do Ceará',
    foundedYear: 1995,
    coach: 'Roberto Carlos "Betinho"',
    president: 'José Maria Nogueira',
    homeVenue: 'Arena Boa Vista',
    homeAddress: 'Estrada do Mirante, km 2 - Boa Vista, Viçosa do Ceará - CE',
    primaryColor: '#0F766E',
    secondaryColor: '#FFFFFF',
    accentColor: '#FCD34D',
    crestPattern: 'cross',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Com projeto social voltado para jovens do distrito de Boa Vista, o União mistura experiência nos veteranos com a energia de garotos revelados em casa.',
    titles: [
      'Campeão Regional Série B (2022)',
      'Supercopa Distrital (2025)',
    ],
    socials: {
      instagram: '@uniaoboavista.ec',
      whatsapp: '5588999567788',
    },
  },
  {
    id: 'flamengo-sao-miguel',
    name: 'Flamengo de São Miguel',
    shortName: 'Fla São Miguel',
    abbreviation: 'FSM',
    neighborhood: 'São Miguel',
    city: 'São Benedito',
    foundedYear: 1981,
    coach: 'Leandro Freitas',
    president: 'Valdir Pereira Campos',
    homeVenue: 'Estádio Padre Alfredo',
    homeAddress: 'Rua São Miguel, 540 - São Miguel, São Benedito - CE',
    primaryColor: '#B91C1C',
    secondaryColor: '#111827',
    accentColor: '#FFFFFF',
    crestPattern: 'stripes',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'Inspirado na paixão rubro-negra, o Flamengo de São Miguel arrasta famílias inteiras em dias de clássico municipal e acumula boas campanhas recentes.',
    titles: [
      'Campeão Municipal de Campo (2022)',
      'Vice-campeão Futsal (2024)',
    ],
    socials: {
      instagram: '@flasaomiguel',
      whatsapp: '5588999678899',
    },
  },
  {
    id: 'vila-real-fc',
    name: 'Vila Real Futebol Clube',
    shortName: 'Vila Real',
    abbreviation: 'VLR',
    neighborhood: 'Santa Cruz',
    city: 'Tianguá',
    foundedYear: 2004,
    coach: 'Rafael Teixeira "Rafa"',
    president: 'Eduardo Barros Junior',
    homeVenue: 'Ginásio Poliesportivo Carlos Jereissati',
    homeAddress: 'Av. Moisés Moita, 780 - Santa Cruz, Tianguá - CE',
    primaryColor: '#4C1D95',
    secondaryColor: '#FFFFFF',
    accentColor: '#FBBF24',
    crestPattern: 'solid',
    championshipIds: ['copa-regional-a', 'municipal-futsal', 'veteranos-40'],
    history:
      'O clube mais jovem da elite regional chegou rápido ao topo graças ao trabalho sério de gestão e patrocínio do comércio local de Santa Cruz.',
    titles: [
      'Campeão Regional Série B (2024)',
      'Copa Jovem de Futsal (2025)',
    ],
    socials: {
      instagram: '@vilarealfc.oficial',
      whatsapp: '5588999789900',
    },
  },
];

export const MOCK_PLAYERS: Player[] = [
  // Estação FC
  {
    id: 'p-est-1', teamId: 'estacao-fc', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Gabriel Henrique Costa', nickname: 'Biel', position: 'Goleiro', shirtNumber: 1, age: 26,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 3, yellowCards: 1, redCards: 0, motmAwards: 1, rating: 8.6, avatarTone: '#065F46',
  },
  {
    id: 'p-est-2', teamId: 'estacao-fc', championshipIds: ['copa-regional-a'],
    name: 'Lucas Matheus Oliveira', nickname: 'Lucão', position: 'Zagueiro', shirtNumber: 4, age: 29,
    gamesPlayed: 6, goals: 1, assists: 0, yellowCards: 2, redCards: 0, motmAwards: 0, rating: 7.9, avatarTone: '#047857',
  },
  {
    id: 'p-est-3', teamId: 'estacao-fc', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Mateus Ferreira Lima', nickname: 'Matheuzinho', position: 'Meia', shirtNumber: 10, age: 24,
    gamesPlayed: 6, goals: 4, assists: 5, yellowCards: 1, redCards: 0, motmAwards: 3, rating: 9.1, avatarTone: '#064E3B',
  },
  {
    id: 'p-est-4', teamId: 'estacao-fc', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Tiago Almeida Santos', nickname: 'Tiagão', position: 'Atacante', shirtNumber: 9, age: 27,
    gamesPlayed: 6, goals: 8, assists: 2, yellowCards: 2, redCards: 0, motmAwards: 2, rating: 8.9, avatarTone: '#059669',
  },
  {
    id: 'p-est-5', teamId: 'estacao-fc', championshipIds: ['veteranos-40'],
    name: 'Francisco das Chagas Melo', nickname: 'Chaguinha', position: 'Volante', shirtNumber: 8, age: 44,
    gamesPlayed: 5, goals: 2, assists: 3, yellowCards: 1, redCards: 0, motmAwards: 2, rating: 8.3, avatarTone: '#065F46',
  },

  // Cruzeiro da Serra
  {
    id: 'p-crs-1', teamId: 'cruzeiro-serra', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Diego Armando Ribeiro', nickname: 'Diegão', position: 'Goleiro', shirtNumber: 12, age: 28,
    gamesPlayed: 6, goals: 0, assists: 1, goalsConceded: 4, yellowCards: 0, redCards: 0, motmAwards: 1, rating: 8.3, avatarTone: '#1E3A8A',
  },
  {
    id: 'p-crs-2', teamId: 'cruzeiro-serra', championshipIds: ['copa-regional-a'],
    name: 'Bruno Carvalho Neves', nickname: 'Bruninho', position: 'Lateral', shirtNumber: 6, age: 23,
    gamesPlayed: 6, goals: 1, assists: 3, yellowCards: 3, redCards: 0, motmAwards: 0, rating: 7.7, avatarTone: '#1D4ED8',
  },
  {
    id: 'p-crs-3', teamId: 'cruzeiro-serra', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Rodrigo Santana Filho', nickname: 'Digo', position: 'Atacante', shirtNumber: 11, age: 25,
    gamesPlayed: 6, goals: 7, assists: 3, yellowCards: 1, redCards: 0, motmAwards: 2, rating: 8.8, avatarTone: '#1E40AF',
  },
  {
    id: 'p-crs-4', teamId: 'cruzeiro-serra', championshipIds: ['copa-regional-a'],
    name: 'Everton Pinheiro Rocha', nickname: 'Tonzinho', position: 'Meia', shirtNumber: 8, age: 30,
    gamesPlayed: 5, goals: 3, assists: 4, yellowCards: 0, redCards: 0, motmAwards: 1, rating: 8.2, avatarTone: '#2563EB',
  },
  {
    id: 'p-crs-5', teamId: 'cruzeiro-serra', championshipIds: ['veteranos-40'],
    name: 'Raimundo Araújo Neto', nickname: 'Mundico', position: 'Pivô', shirtNumber: 19, age: 46,
    gamesPlayed: 5, goals: 5, assists: 1, yellowCards: 1, redCards: 0, motmAwards: 1, rating: 8.1, avatarTone: '#1E3A8A',
  },

  // São José EC
  {
    id: 'p-sjo-1', teamId: 'sao-jose-ec', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Anderson Luiz Brito', nickname: 'Derson', position: 'Goleiro', shirtNumber: 1, age: 31,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 5, yellowCards: 0, redCards: 0, motmAwards: 1, rating: 8.0, avatarTone: '#991B1B',
  },
  {
    id: 'p-sjo-2', teamId: 'sao-jose-ec', championshipIds: ['copa-regional-a'],
    name: 'Felipe Augusto Soares', nickname: 'Felipão', position: 'Zagueiro', shirtNumber: 3, age: 28,
    gamesPlayed: 5, goals: 0, assists: 0, yellowCards: 2, redCards: 1, motmAwards: 0, rating: 7.4, avatarTone: '#B91C1C',
  },
  {
    id: 'p-sjo-3', teamId: 'sao-jose-ec', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Wesley Gomes Barbosa', nickname: 'Wesley Bala', position: 'Atacante', shirtNumber: 7, age: 24,
    gamesPlayed: 6, goals: 6, assists: 2, yellowCards: 2, redCards: 0, motmAwards: 2, rating: 8.5, avatarTone: '#7F1D1D',
  },
  {
    id: 'p-sjo-4', teamId: 'sao-jose-ec', championshipIds: ['veteranos-40'],
    name: 'Paulo César Fontenele', nickname: 'PC', position: 'Meia', shirtNumber: 10, age: 42,
    gamesPlayed: 5, goals: 3, assists: 4, yellowCards: 0, redCards: 0, motmAwards: 1, rating: 8.0, avatarTone: '#991B1B',
  },

  // Palmeiras Bairro Novo
  {
    id: 'p-pbn-1', teamId: 'palmeiras-bairro', championshipIds: ['copa-regional-a', 'veteranos-40'],
    name: 'Marcelo Henrique Dias', nickname: 'Marcelão', position: 'Goleiro', shirtNumber: 1, age: 41,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 6, yellowCards: 1, redCards: 0, motmAwards: 0, rating: 7.8, avatarTone: '#14532D',
  },
  {
    id: 'p-pbn-2', teamId: 'palmeiras-bairro', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Igor Vinícius Castro', nickname: 'Iguinho', position: 'Ala', shirtNumber: 11, age: 22,
    gamesPlayed: 6, goals: 5, assists: 3, yellowCards: 1, redCards: 0, motmAwards: 1, rating: 8.3, avatarTone: '#166534',
  },
  {
    id: 'p-pbn-3', teamId: 'palmeiras-bairro', championshipIds: ['copa-regional-a'],
    name: 'Renato Magalhães Pinto', nickname: 'Renatinho', position: 'Volante', shirtNumber: 5, age: 29,
    gamesPlayed: 6, goals: 1, assists: 1, yellowCards: 3, redCards: 0, motmAwards: 0, rating: 7.5, avatarTone: '#15803D',
  },
  {
    id: 'p-pbn-4', teamId: 'palmeiras-bairro', championshipIds: ['veteranos-40'],
    name: 'Antônio José Cavalcante', nickname: 'Toinho', position: 'Atacante', shirtNumber: 9, age: 45,
    gamesPlayed: 5, goals: 4, assists: 2, yellowCards: 0, redCards: 0, motmAwards: 2, rating: 8.4, avatarTone: '#14532D',
  },

  // Atlético Ipiranga
  {
    id: 'p-ipi-1', teamId: 'atletico-ipiranga', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Vitor Hugo Martins', nickname: 'Vitão', position: 'Goleiro', shirtNumber: 1, age: 25,
    gamesPlayed: 5, goals: 0, assists: 0, goalsConceded: 6, yellowCards: 0, redCards: 0, motmAwards: 0, rating: 7.6, avatarTone: '#1F2937',
  },
  {
    id: 'p-ipi-2', teamId: 'atletico-ipiranga', championshipIds: ['municipal-futsal', 'copa-regional-a'],
    name: 'Kauã Rodrigues Sousa', nickname: 'Kauan', position: 'Pivô', shirtNumber: 10, age: 21,
    gamesPlayed: 6, goals: 6, assists: 4, yellowCards: 2, redCards: 0, motmAwards: 2, rating: 8.6, avatarTone: '#111827',
  },
  {
    id: 'p-ipi-3', teamId: 'atletico-ipiranga', championshipIds: ['copa-regional-a'],
    name: 'Danilo Queiroz Nobre', nickname: 'Danilão', position: 'Fixo', shirtNumber: 4, age: 30,
    gamesPlayed: 5, goals: 2, assists: 1, yellowCards: 1, redCards: 1, motmAwards: 0, rating: 7.2, avatarTone: '#374151',
  },

  // União Boa Vista
  {
    id: 'p-ubv-1', teamId: 'uniao-boa-vista', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Henrique Moreira Lima', nickname: 'Rique', position: 'Goleiro', shirtNumber: 1, age: 27,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 8, yellowCards: 1, redCards: 0, motmAwards: 0, rating: 7.3, avatarTone: '#0F766E',
  },
  {
    id: 'p-ubv-2', teamId: 'uniao-boa-vista', championshipIds: ['copa-regional-a'],
    name: 'Pedro Lucas Fernandes', nickname: 'Pedrinho', position: 'Atacante', shirtNumber: 9, age: 23,
    gamesPlayed: 6, goals: 4, assists: 1, yellowCards: 0, redCards: 0, motmAwards: 1, rating: 7.9, avatarTone: '#115E59',
  },
  {
    id: 'p-ubv-3', teamId: 'uniao-boa-vista', championshipIds: ['veteranos-40'],
    name: 'Cláudio Roberto Silva', nickname: 'Claudinho', position: 'Meia', shirtNumber: 8, age: 43,
    gamesPlayed: 5, goals: 2, assists: 2, yellowCards: 2, redCards: 0, motmAwards: 1, rating: 7.7, avatarTone: '#134E4A',
  },

  // Flamengo São Miguel
  {
    id: 'p-fsm-1', teamId: 'flamengo-sao-miguel', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Jhonatan Paiva Araujo', nickname: 'Jhon', position: 'Goleiro', shirtNumber: 12, age: 29,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 9, yellowCards: 0, redCards: 0, motmAwards: 0, rating: 7.1, avatarTone: '#991B1B',
  },
  {
    id: 'p-fsm-2', teamId: 'flamengo-sao-miguel', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Jefferson Torres Melo', nickname: 'Jeffinho', position: 'Atacante', shirtNumber: 11, age: 26,
    gamesPlayed: 6, goals: 3, assists: 2, yellowCards: 2, redCards: 0, motmAwards: 1, rating: 7.6, avatarTone: '#B91C1C',
  },
  {
    id: 'p-fsm-3', teamId: 'flamengo-sao-miguel', championshipIds: ['copa-regional-a'],
    name: 'André Felipe Barros', nickname: 'Andrezão', position: 'Zagueiro', shirtNumber: 2, age: 32,
    gamesPlayed: 5, goals: 1, assists: 0, yellowCards: 3, redCards: 0, motmAwards: 0, rating: 7.0, avatarTone: '#1F2937',
  },

  // Vila Real FC
  {
    id: 'p-vlr-1', teamId: 'vila-real-fc', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Caio César Tavares', nickname: 'Caião', position: 'Goleiro', shirtNumber: 1, age: 24,
    gamesPlayed: 6, goals: 0, assists: 0, goalsConceded: 10, yellowCards: 0, redCards: 0, motmAwards: 0, rating: 7.2, avatarTone: '#4C1D95',
  },
  {
    id: 'p-vlr-2', teamId: 'vila-real-fc', championshipIds: ['copa-regional-a', 'municipal-futsal'],
    name: 'Gustavo Nunes Macedo', nickname: 'Guga', position: 'Meia', shirtNumber: 10, age: 22,
    gamesPlayed: 6, goals: 3, assists: 3, yellowCards: 1, redCards: 0, motmAwards: 1, rating: 7.9, avatarTone: '#5B21B6',
  },
  {
    id: 'p-vlr-3', teamId: 'vila-real-fc', championshipIds: ['veteranos-40'],
    name: 'Emanoel Souza Vieira', nickname: 'Manel', position: 'Atacante', shirtNumber: 14, age: 41,
    gamesPlayed: 5, goals: 2, assists: 1, yellowCards: 1, redCards: 0, motmAwards: 0, rating: 7.4, avatarTone: '#6D28D9',
  },
];

export const MOCK_MATCHES: Match[] = [
  // COPA REGIONAL SÉRIE A - Rodada 1 (Encerrada)
  {
    id: 'm-ra-101', championshipId: 'copa-regional-a', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-06', time: '15:30', venue: 'Estádio Municipal Tarcisão',
    address: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'vila-real-fc', homeScore: 3, awayScore: 0,
    status: 'encerrado', referee: 'Antônio Marcos Lopes', mvpPlayerName: 'Tiago Almeida (Tiagão)',
    events: [
      { id: 'e1', minute: 18, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão', detail: 'Chute colocado' },
      { id: 'e2', minute: 34, type: 'amarelo', teamId: 'vila-real-fc', playerId: 'p-vlr-2', playerName: 'Guga' },
      { id: 'e3', minute: 52, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-3', playerName: 'Matheuzinho', detail: 'Cobrança de falta' },
      { id: 'e4', minute: 79, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão', detail: 'Contra-ataque' },
    ],
  },
  {
    id: 'm-ra-102', championshipId: 'copa-regional-a', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-06', time: '15:30', venue: 'Arena do Alto',
    address: 'Rua das Palmeiras, 185 - Alto da Serra, Tianguá - CE',
    homeTeamId: 'cruzeiro-serra', awayTeamId: 'flamengo-sao-miguel', homeScore: 2, awayScore: 1,
    status: 'encerrado', referee: 'Jorge Luís Mendes', mvpPlayerName: 'Rodrigo Santana (Digo)',
    events: [
      { id: 'e5', minute: 14, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'e6', minute: 41, type: 'gol', teamId: 'flamengo-sao-miguel', playerId: 'p-fsm-2', playerName: 'Jeffinho' },
      { id: 'e7', minute: 62, type: 'amarelo', teamId: 'cruzeiro-serra', playerId: 'p-crs-2', playerName: 'Bruninho' },
      { id: 'e8', minute: 74, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-4', playerName: 'Tonzinho', detail: 'Cabeçada' },
      { id: 'e9', minute: 88, type: 'amarelo', teamId: 'flamengo-sao-miguel', playerId: 'p-fsm-3', playerName: 'Andrezão' },
    ],
  },
  {
    id: 'm-ra-103', championshipId: 'copa-regional-a', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-07', time: '15:30', venue: 'Campo do São José',
    address: 'Praça da Matriz, 90 - Centro, Ubajara - CE',
    homeTeamId: 'sao-jose-ec', awayTeamId: 'uniao-boa-vista', homeScore: 2, awayScore: 1,
    status: 'encerrado', referee: 'Fábio Teixeira', mvpPlayerName: 'Wesley Gomes (Wesley Bala)',
    events: [
      { id: 'e10', minute: 22, type: 'gol', teamId: 'sao-jose-ec', playerId: 'p-sjo-3', playerName: 'Wesley Bala' },
      { id: 'e11', minute: 55, type: 'gol', teamId: 'uniao-boa-vista', playerId: 'p-ubv-2', playerName: 'Pedrinho' },
      { id: 'e12', minute: 68, type: 'amarelo', teamId: 'sao-jose-ec', playerId: 'p-sjo-2', playerName: 'Felipão' },
      { id: 'e13', minute: 83, type: 'penalti', teamId: 'sao-jose-ec', playerId: 'p-sjo-3', playerName: 'Wesley Bala', detail: 'Pênalti' },
    ],
  },
  {
    id: 'm-ra-104', championshipId: 'copa-regional-a', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-07', time: '15:30', venue: 'Campo do Bairro Novo',
    address: 'Rua Projetada, 310 - Bairro Novo, Ibiapina - CE',
    homeTeamId: 'palmeiras-bairro', awayTeamId: 'atletico-ipiranga', homeScore: 1, awayScore: 1,
    status: 'encerrado', referee: 'Cláudio Santana', mvpPlayerName: 'Igor Vinícius (Iguinho)',
    events: [
      { id: 'e14', minute: 29, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-2', playerName: 'Iguinho' },
      { id: 'e15', minute: 60, type: 'amarelo', teamId: 'palmeiras-bairro', playerId: 'p-pbn-3', playerName: 'Renatinho' },
      { id: 'e16', minute: 71, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-2', playerName: 'Kauan' },
      { id: 'e17', minute: 85, type: 'vermelho', teamId: 'atletico-ipiranga', playerId: 'p-ipi-3', playerName: 'Danilão', detail: 'Falta tática' },
    ],
  },

  // COPA REGIONAL SÉRIE A - Rodada 2 (Encerrada)
  {
    id: 'm-ra-201', championshipId: 'copa-regional-a', round: 2, roundLabel: 'Rodada 2',
    date: '2026-12-13', time: '15:30', venue: 'Estádio Beira Rio',
    address: 'Av. Beira Rio, 112 - Ipiranga, Guaraciaba do Norte - CE',
    homeTeamId: 'atletico-ipiranga', awayTeamId: 'estacao-fc', homeScore: 1, awayScore: 2,
    status: 'encerrado', referee: 'José Roberto Nogueira', mvpPlayerName: 'Mateus Ferreira (Matheuzinho)',
    events: [
      { id: 'e18', minute: 11, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
      { id: 'e19', minute: 45, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-2', playerName: 'Kauan' },
      { id: 'e20', minute: 67, type: 'amarelo', teamId: 'estacao-fc', playerId: 'p-est-2', playerName: 'Lucão' },
      { id: 'e21', minute: 81, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-3', playerName: 'Matheuzinho' },
    ],
  },
  {
    id: 'm-ra-202', championshipId: 'copa-regional-a', round: 2, roundLabel: 'Rodada 2',
    date: '2026-12-13', time: '15:30', venue: 'Estádio Padre Alfredo',
    address: 'Rua São Miguel, 540 - São Miguel, São Benedito - CE',
    homeTeamId: 'flamengo-sao-miguel', awayTeamId: 'sao-jose-ec', homeScore: 0, awayScore: 1,
    status: 'encerrado', referee: 'Antônio Marcos Lopes', mvpPlayerName: 'Anderson Luiz (Derson)',
    events: [
      { id: 'e22', minute: 38, type: 'amarelo', teamId: 'flamengo-sao-miguel', playerId: 'p-fsm-2', playerName: 'Jeffinho' },
      { id: 'e23', minute: 64, type: 'gol', teamId: 'sao-jose-ec', playerId: 'p-sjo-3', playerName: 'Wesley Bala' },
      { id: 'e24', minute: 89, type: 'vermelho', teamId: 'sao-jose-ec', playerId: 'p-sjo-2', playerName: 'Felipão', detail: 'Segundo amarelo' },
    ],
  },
  {
    id: 'm-ra-203', championshipId: 'copa-regional-a', round: 2, roundLabel: 'Rodada 2',
    date: '2026-12-14', time: '15:30', venue: 'Arena Boa Vista',
    address: 'Estrada do Mirante, km 2 - Boa Vista, Viçosa do Ceará - CE',
    homeTeamId: 'uniao-boa-vista', awayTeamId: 'cruzeiro-serra', homeScore: 1, awayScore: 3,
    status: 'encerrado', referee: 'Fábio Teixeira', mvpPlayerName: 'Rodrigo Santana (Digo)',
    events: [
      { id: 'e25', minute: 9, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'e26', minute: 33, type: 'gol', teamId: 'uniao-boa-vista', playerId: 'p-ubv-2', playerName: 'Pedrinho' },
      { id: 'e27', minute: 58, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'e28', minute: 77, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-2', playerName: 'Bruninho' },
    ],
  },
  {
    id: 'm-ra-204', championshipId: 'copa-regional-a', round: 2, roundLabel: 'Rodada 2',
    date: '2026-12-14', time: '15:30', venue: 'Estádio Municipal Tarcisão',
    address: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    homeTeamId: 'vila-real-fc', awayTeamId: 'palmeiras-bairro', homeScore: 1, awayScore: 2,
    status: 'encerrado', referee: 'Cláudio Santana', mvpPlayerName: 'Igor Vinícius (Iguinho)',
    events: [
      { id: 'e29', minute: 27, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-2', playerName: 'Iguinho' },
      { id: 'e30', minute: 51, type: 'gol', teamId: 'vila-real-fc', playerId: 'p-vlr-2', playerName: 'Guga' },
      { id: 'e31', minute: 84, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-3', playerName: 'Renatinho' },
    ],
  },

  // COPA REGIONAL SÉRIE A - Rodada 3 (Encerrada parcial + Próximos)
  {
    id: 'm-ra-301', championshipId: 'copa-regional-a', round: 3, roundLabel: 'Rodada 3',
    date: '2026-12-20', time: '15:30', venue: 'Estádio Municipal Tarcisão',
    address: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'cruzeiro-serra', homeScore: 2, awayScore: 2,
    status: 'encerrado', referee: 'José Roberto Nogueira', mvpPlayerName: 'Gabriel Henrique (Biel)',
    events: [
      { id: 'e32', minute: 17, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
      { id: 'e33', minute: 40, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'e34', minute: 56, type: 'amarelo', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
      { id: 'e35', minute: 72, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-4', playerName: 'Tonzinho' },
      { id: 'e36', minute: 90, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-2', playerName: 'Lucão', detail: 'Escanteio nos acréscimos' },
    ],
  },
  {
    id: 'm-ra-302', championshipId: 'copa-regional-a', round: 3, roundLabel: 'Rodada 3',
    date: '2026-12-20', time: '15:30', venue: 'Campo do São José',
    address: 'Praça da Matriz, 90 - Centro, Ubajara - CE',
    homeTeamId: 'sao-jose-ec', awayTeamId: 'palmeiras-bairro', homeScore: 1, awayScore: 2,
    status: 'encerrado', referee: 'Jorge Luís Mendes', mvpPlayerName: 'Igor Vinícius (Iguinho)',
    events: [
      { id: 'e37', minute: 20, type: 'gol', teamId: 'sao-jose-ec', playerId: 'p-sjo-3', playerName: 'Wesley Bala' },
      { id: 'e38', minute: 61, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-2', playerName: 'Iguinho' },
      { id: 'e39', minute: 78, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-2', playerName: 'Iguinho' },
    ],
  },
  {
    id: 'm-ra-303', championshipId: 'copa-regional-a', round: 3, roundLabel: 'Rodada 3',
    date: '2027-01-03', time: '15:30', venue: 'Arena Boa Vista',
    address: 'Estrada do Mirante, km 2 - Boa Vista, Viçosa do Ceará - CE',
    homeTeamId: 'uniao-boa-vista', awayTeamId: 'flamengo-sao-miguel', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Fábio Teixeira',
    events: [],
  },
  {
    id: 'm-ra-304', championshipId: 'copa-regional-a', round: 3, roundLabel: 'Rodada 3',
    date: '2027-01-03', time: '17:30', venue: 'Estádio Beira Rio',
    address: 'Av. Beira Rio, 112 - Ipiranga, Guaraciaba do Norte - CE',
    homeTeamId: 'atletico-ipiranga', awayTeamId: 'vila-real-fc', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Cláudio Santana',
    events: [],
  },

  // MUNICIPAL DE FUTSAL
  {
    id: 'm-fs-101', championshipId: 'municipal-futsal', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-11', time: '19:30', venue: 'Ginásio Poliesportivo Carlos Jereissati',
    address: 'Av. Moisés Moita, 780 - Santa Cruz, Tianguá - CE',
    homeTeamId: 'atletico-ipiranga', awayTeamId: 'uniao-boa-vista', homeScore: 4, awayScore: 2,
    status: 'encerrado', referee: 'Marcelo Andrade', mvpPlayerName: 'Kauã Rodrigues (Kauan)',
    events: [
      { id: 'ef1', minute: 6, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-2', playerName: 'Kauan' },
      { id: 'ef2', minute: 12, type: 'gol', teamId: 'uniao-boa-vista', playerId: 'p-ubv-2', playerName: 'Pedrinho' },
      { id: 'ef3', minute: 19, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-2', playerName: 'Kauan' },
      { id: 'ef4', minute: 26, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-3', playerName: 'Danilão' },
      { id: 'ef5', minute: 31, type: 'gol', teamId: 'uniao-boa-vista', playerId: 'p-ubv-2', playerName: 'Pedrinho' },
      { id: 'ef6', minute: 37, type: 'gol', teamId: 'atletico-ipiranga', playerId: 'p-ipi-2', playerName: 'Kauan' },
    ],
  },
  {
    id: 'm-fs-102', championshipId: 'municipal-futsal', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-11', time: '20:45', venue: 'Ginásio Poliesportivo Carlos Jereissati',
    address: 'Av. Moisés Moita, 780 - Santa Cruz, Tianguá - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'flamengo-sao-miguel', homeScore: 5, awayScore: 2,
    status: 'encerrado', referee: 'Raimundo Lopes', mvpPlayerName: 'Mateus Ferreira (Matheuzinho)',
    events: [
      { id: 'ef7', minute: 4, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-3', playerName: 'Matheuzinho' },
      { id: 'ef8', minute: 11, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
      { id: 'ef9', minute: 16, type: 'gol', teamId: 'flamengo-sao-miguel', playerId: 'p-fsm-2', playerName: 'Jeffinho' },
      { id: 'ef10', minute: 24, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-3', playerName: 'Matheuzinho' },
      { id: 'ef11', minute: 29, type: 'gol', teamId: 'flamengo-sao-miguel', playerId: 'p-fsm-2', playerName: 'Jeffinho' },
      { id: 'ef12', minute: 34, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
      { id: 'ef13', minute: 38, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-4', playerName: 'Tiagão' },
    ],
  },
  {
    id: 'm-fs-103', championshipId: 'municipal-futsal', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-18', time: '19:30', venue: 'Quadra Coberta do Centro',
    address: 'Rua Coronel Pedro Aragão, 210 - Centro, São Benedito - CE',
    homeTeamId: 'cruzeiro-serra', awayTeamId: 'vila-real-fc', homeScore: 3, awayScore: 3,
    status: 'encerrado', referee: 'Marcelo Andrade', mvpPlayerName: 'Gustavo Nunes (Guga)',
    events: [
      { id: 'ef14', minute: 8, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'ef15', minute: 14, type: 'gol', teamId: 'vila-real-fc', playerId: 'p-vlr-2', playerName: 'Guga' },
      { id: 'ef16', minute: 22, type: 'amarelo', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'ef17', minute: 30, type: 'gol', teamId: 'vila-real-fc', playerId: 'p-vlr-2', playerName: 'Guga' },
      { id: 'ef18', minute: 35, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-3', playerName: 'Digo' },
      { id: 'ef19', minute: 39, type: 'gol', teamId: 'vila-real-fc', playerId: 'p-vlr-2', playerName: 'Guga' },
    ],
  },
  {
    id: 'm-fs-201', championshipId: 'municipal-futsal', round: 2, roundLabel: 'Rodada 2',
    date: '2027-01-05', time: '19:30', venue: 'Ginásio Poliesportivo Carlos Jereissati',
    address: 'Av. Moisés Moita, 780 - Santa Cruz, Tianguá - CE',
    homeTeamId: 'sao-jose-ec', awayTeamId: 'palmeiras-bairro', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Raimundo Lopes',
    events: [],
  },
  {
    id: 'm-fs-202', championshipId: 'municipal-futsal', round: 2, roundLabel: 'Rodada 2',
    date: '2027-01-05', time: '20:45', venue: 'Ginásio Poliesportivo Carlos Jereissati',
    address: 'Av. Moisés Moita, 780 - Santa Cruz, Tianguá - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'atletico-ipiranga', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Marcelo Andrade',
    events: [],
  },

  // VETERANOS 40+
  {
    id: 'm-vt-101', championshipId: 'veteranos-40', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-12', time: '08:00', venue: 'Campo do Bairro Novo',
    address: 'Rua Projetada, 310 - Bairro Novo, Ibiapina - CE',
    homeTeamId: 'palmeiras-bairro', awayTeamId: 'uniao-boa-vista', homeScore: 3, awayScore: 1,
    status: 'encerrado', referee: 'Pedro Henrique Gomes', mvpPlayerName: 'Antônio José (Toinho)',
    events: [
      { id: 'ev1', minute: 15, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-4', playerName: 'Toinho' },
      { id: 'ev2', minute: 33, type: 'gol', teamId: 'uniao-boa-vista', playerId: 'p-ubv-3', playerName: 'Claudinho' },
      { id: 'ev3', minute: 52, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-4', playerName: 'Toinho' },
      { id: 'ev4', minute: 68, type: 'amarelo', teamId: 'uniao-boa-vista', playerId: 'p-ubv-3', playerName: 'Claudinho' },
      { id: 'ev5', minute: 76, type: 'gol', teamId: 'palmeiras-bairro', playerId: 'p-pbn-4', playerName: 'Toinho' },
    ],
  },
  {
    id: 'm-vt-102', championshipId: 'veteranos-40', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-12', time: '09:45', venue: 'Campo do São José',
    address: 'Praça da Matriz, 90 - Centro, Ubajara - CE',
    homeTeamId: 'sao-jose-ec', awayTeamId: 'cruzeiro-serra', homeScore: 2, awayScore: 3,
    status: 'encerrado', referee: 'Gilvan Almeida', mvpPlayerName: 'Raimundo Araújo (Mundico)',
    events: [
      { id: 'ev6', minute: 19, type: 'gol', teamId: 'sao-jose-ec', playerId: 'p-sjo-4', playerName: 'PC' },
      { id: 'ev7', minute: 28, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-5', playerName: 'Mundico' },
      { id: 'ev8', minute: 49, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-5', playerName: 'Mundico' },
      { id: 'ev9', minute: 63, type: 'gol', teamId: 'sao-jose-ec', playerId: 'p-sjo-4', playerName: 'PC' },
      { id: 'ev10', minute: 74, type: 'gol', teamId: 'cruzeiro-serra', playerId: 'p-crs-5', playerName: 'Mundico' },
    ],
  },
  {
    id: 'm-vt-103', championshipId: 'veteranos-40', round: 1, roundLabel: 'Rodada 1',
    date: '2026-12-19', time: '08:00', venue: 'Estádio Municipal Tarcisão',
    address: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'vila-real-fc', homeScore: 2, awayScore: 1,
    status: 'encerrado', referee: 'Pedro Henrique Gomes', mvpPlayerName: 'Francisco Melo (Chaguinha)',
    events: [
      { id: 'ev11', minute: 21, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-5', playerName: 'Chaguinha' },
      { id: 'ev12', minute: 44, type: 'gol', teamId: 'vila-real-fc', playerId: 'p-vlr-3', playerName: 'Manel' },
      { id: 'ev13', minute: 70, type: 'gol', teamId: 'estacao-fc', playerId: 'p-est-5', playerName: 'Chaguinha' },
    ],
  },
  {
    id: 'm-vt-201', championshipId: 'veteranos-40', round: 2, roundLabel: 'Rodada 2',
    date: '2027-01-04', time: '08:00', venue: 'Estádio Municipal Tarcisão',
    address: 'Av. Tabajara, 420 - Vila Estação, São Benedito - CE',
    homeTeamId: 'estacao-fc', awayTeamId: 'palmeiras-bairro', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Gilvan Almeida',
    events: [],
  },
  {
    id: 'm-vt-202', championshipId: 'veteranos-40', round: 2, roundLabel: 'Rodada 2',
    date: '2027-01-04', time: '09:45', venue: 'Arena do Alto',
    address: 'Rua das Palmeiras, 185 - Alto da Serra, Tianguá - CE',
    homeTeamId: 'cruzeiro-serra', awayTeamId: 'uniao-boa-vista', homeScore: null, awayScore: null,
    status: 'agendado', referee: 'Pedro Henrique Gomes',
    events: [],
  },
];

export const MOCK_SPONSORS: Sponsor[] = [
  { id: 'sp-1', name: 'Mercantil São Jorge', category: 'Supermercado' },
  { id: 'sp-2', name: 'Auto Peças Serra Alta', category: 'Automotivo' },
  { id: 'sp-3', name: 'Drogaria Popular Central', category: 'Saúde' },
  { id: 'sp-4', name: 'Serrana Materiais de Construção', category: 'Construção' },
];
