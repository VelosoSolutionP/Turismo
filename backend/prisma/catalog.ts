/**
 * Catálogo de demonstração da Turimo: viagens reais de feriado, férias e fim de ano,
 * com datas do calendário 2026/2027. Fotos em frontend/public/destinos (Wikimedia Commons,
 * créditos em creditos.json).
 */
export interface CatalogTrip {
  title: string;
  destination: string;
  season: 'LONG_HOLIDAY' | 'VACATION' | 'YEAR_END';
  startDate: string;
  endDate: string;
  price: number;
  capacity: number;
  cover: string;
  departureCity?: string;
  description: string;
  highlights: string[];
  includes: string[];
}

const BUS = 'Ônibus executivo com ar-condicionado, saindo de Belo Horizonte';
const GUIDE = 'Guia acompanhante Turimo do embarque ao desembarque';
const INSURANCE = 'Seguro-viagem';

export const CATALOG: CatalogTrip[] = [
  {
    title: 'Natal Luz em Gramado',
    destination: 'Gramado e Canela - RS',
    season: 'YEAR_END',
    startDate: '2026-12-17',
    endDate: '2026-12-21',
    price: 3490,
    capacity: 30,
    cover: '/destinos/gramado.jpg',
    description:
      'A Serra Gaúcha vira cenário de filme em dezembro. O Natal Luz enche Gramado de luzes, desfiles e espetáculos ao ar livre, ' +
      'e a arquitetura em estilo europeu completa o clima.\n\n' +
      'O roteiro inclui um dia em Canela, com a Catedral de Pedra e o Parque do Caracol, além de tempo livre para o chocolate, o fondue e as lojas da Rua Coberta.',
    highlights: [
      'Espetáculos do Natal Luz com ingresso garantido',
      'Catedral de Pedra e Cascata do Caracol, em Canela',
      'Noite de fondue com o grupo',
      'Lago Negro e Rua Coberta',
    ],
    includes: [
      'Aéreo Belo Horizonte ⇄ Porto Alegre',
      'Traslados de ônibus até a Serra',
      '4 noites de hotel com café da manhã',
      'Ingresso para um espetáculo do Natal Luz',
      GUIDE,
      INSURANCE,
    ],
  },
  {
    title: 'Réveillon em Porto Seguro',
    destination: 'Porto Seguro - BA',
    season: 'YEAR_END',
    startDate: '2026-12-28',
    endDate: '2027-01-03',
    price: 2890,
    capacity: 44,
    cover: '/destinos/porto-seguro.jpg',
    description:
      'Virar o ano com o pé na areia, onde o Brasil começou. Porto Seguro junta praia de água morna, Centro Histórico tombado ' +
      'e uma das festas de Réveillon mais animadas da Bahia.\n\n' +
      'Os dias são livres para curtir as barracas da Orla Norte, Arraial d’Ajuda e Trancoso. A virada é na praia, com queima de fogos e o grupo todo junto.',
    highlights: [
      'Virada do ano na praia com queima de fogos',
      'Passeio a Arraial d’Ajuda e Trancoso',
      'Centro Histórico e Passarela do Descobrimento',
      'Barracas de praia da Orla Norte',
    ],
    includes: [BUS, '6 noites de pousada com café da manhã', 'Travessia de balsa para Arraial d’Ajuda', GUIDE, INSURANCE],
  },
  {
    title: 'Férias em Jericoacoara',
    destination: 'Jijoca de Jericoacoara - CE',
    season: 'VACATION',
    startDate: '2027-01-10',
    endDate: '2027-01-17',
    price: 4290,
    capacity: 30,
    cover: '/destinos/jericoacoara.jpg',
    description:
      'Dunas, lagoas de água doce e um pôr do sol que a vila inteira para pra ver. Jeri é um parque nacional à beira-mar, ' +
      'com ruas de areia e clima de vila de pescador.\n\n' +
      'O pacote leva o grupo de 4x4 às lagoas do Paraíso e Azul, à Pedra Furada e à Árvore da Preguiça, com noites livres na vila.',
    highlights: [
      'Pôr do sol na Duna do Pôr do Sol',
      'Lagoa do Paraíso e suas redes dentro d’água',
      'Pedra Furada na maré baixa',
      'Passeio de buggy pelo litoral leste',
    ],
    includes: [
      'Aéreo Belo Horizonte ⇄ Fortaleza',
      'Transfer 4x4 até a vila',
      '7 noites de pousada com café da manhã',
      'Passeios de 4x4 pelos litorais leste e oeste',
      GUIDE,
      INSURANCE,
    ],
  },
  {
    title: 'Carnaval em Ouro Preto',
    destination: 'Ouro Preto - MG',
    season: 'LONG_HOLIDAY',
    startDate: '2027-02-05',
    endDate: '2027-02-10',
    price: 1450,
    capacity: 40,
    cover: '/destinos/ouro-preto.jpg',
    description:
      'O Carnaval mais tradicional de Minas acontece entre ladeiras de pedra e igrejas do barroco. ' +
      'Ouro Preto recebe blocos famosos e as repúblicas estudantis abrem a festa para a cidade inteira.\n\n' +
      'Entre um bloco e outro, dá para conhecer a Praça Tiradentes, a Igreja de São Francisco de Assis, obra de Aleijadinho, e a Mina da Passagem, em Mariana.',
    highlights: [
      'Blocos tradicionais pelas ladeiras do centro histórico',
      'Praça Tiradentes e Museu da Inconfidência',
      'Igreja de São Francisco de Assis, de Aleijadinho',
      'Passeio à Mina da Passagem, em Mariana',
    ],
    includes: [BUS, '5 noites de pousada no centro histórico', 'Café da manhã', GUIDE, INSURANCE],
  },
  {
    title: 'Semana Santa em Paraty',
    destination: 'Paraty - RJ',
    season: 'LONG_HOLIDAY',
    startDate: '2027-03-25',
    endDate: '2027-03-28',
    price: 1690,
    capacity: 44,
    cover: '/destinos/paraty.jpg',
    description:
      'Casarões coloniais, ruas de pedra que alagam com a maré e uma baía cheia de ilhas. Paraty é patrimônio mundial da UNESCO ' +
      'e um dos destinos mais charmosos do litoral fluminense.\n\n' +
      'O feriado tem passeio de escuna pelas ilhas com paradas para mergulho, visita aos alambiques da região e noites livres no centro histórico.',
    highlights: [
      'Passeio de escuna pela baía com paradas para mergulho',
      'Centro histórico tombado pela UNESCO',
      'Rota dos alambiques de cachaça artesanal',
      'Cachoeira do Tobogã',
    ],
    includes: [BUS, '3 noites de pousada com café da manhã', 'Passeio de escuna', GUIDE, INSURANCE],
  },
  {
    title: 'Tiradentes na Serra do Cipó',
    destination: 'Serra do Cipó - MG',
    season: 'LONG_HOLIDAY',
    startDate: '2027-04-17',
    endDate: '2027-04-21',
    price: 890,
    capacity: 30,
    cover: '/destinos/serra-do-cipo.jpg',
    description:
      'A menos de 100 km de BH, a Serra do Cipó tem cachoeiras de água cristalina, campos rupestres e trilhas para todos os níveis. ' +
      'É o feriado perfeito para quem quer natureza sem horas de estrada.\n\n' +
      'O grupo faz a trilha da Cachoeira Grande, visita a Cachoeira da Farofa no Parque Nacional e termina o dia com comida mineira no fogão a lenha.',
    highlights: [
      'Cachoeira Grande e Cachoeira da Farofa',
      'Trilhas no Parque Nacional da Serra do Cipó',
      'Cânion das Bandeirinhas',
      'Jantar mineiro no fogão a lenha',
    ],
    includes: [BUS, '4 noites de pousada com café da manhã', 'Condutor credenciado nas trilhas', GUIDE, INSURANCE],
  },
  {
    title: 'Corpus Christi em Capitólio',
    destination: 'Capitólio - MG',
    season: 'LONG_HOLIDAY',
    startDate: '2027-05-27',
    endDate: '2027-05-30',
    price: 1190,
    capacity: 44,
    cover: '/destinos/capitolio.jpg',
    description:
      'Os cânions de Furnas são o “mar de Minas”: paredões de pedra, água verde-esmeralda e cachoeiras que caem direto no lago.\n\n' +
      'O feriado tem passeio de lancha pelos cânions, visita ao Mirante dos Cânions e tempo livre nas cachoeiras da região.',
    highlights: [
      'Passeio de lancha pelos Cânions de Furnas',
      'Mirante dos Cânions ao pôr do sol',
      'Cachoeiras da Trilha do Sol',
      'Lagoa Azul',
    ],
    includes: [BUS, '3 noites de pousada com café da manhã', 'Passeio de lancha', GUIDE, INSURANCE],
  },
  {
    title: 'Férias em Arraial do Cabo',
    destination: 'Arraial do Cabo - RJ',
    season: 'VACATION',
    startDate: '2027-07-10',
    endDate: '2027-07-17',
    price: 2350,
    capacity: 44,
    cover: '/destinos/arraial-do-cabo.jpg',
    description:
      'O “Caribe brasileiro” fica no Rio de Janeiro. Arraial do Cabo tem algumas das águas mais transparentes do país, ' +
      'ótimas para mergulho e passeios de barco.\n\n' +
      'O roteiro passa pela Prainha, pelo Pontal do Atalaia e pela Gruta Azul, e reserva um dia para conhecer Búzios e Cabo Frio.',
    highlights: [
      'Passeio de barco pela Ilha do Farol e Gruta Azul',
      'Pontal do Atalaia e Prainhas',
      'Dia em Búzios e Cabo Frio',
      'Batismo de mergulho (opcional)',
    ],
    includes: [BUS, '7 noites de pousada com café da manhã', 'Passeio de barco', GUIDE, INSURANCE],
  },
  {
    title: 'Férias em Porto de Galinhas',
    destination: 'Ipojuca - PE',
    season: 'VACATION',
    startDate: '2027-07-17',
    endDate: '2027-07-24',
    price: 3890,
    capacity: 30,
    cover: '/destinos/porto-de-galinhas.jpg',
    description:
      'As piscinas naturais de Porto de Galinhas aparecem na maré baixa, cheias de peixinhos coloridos, e são visitadas de jangada.\n\n' +
      'O pacote inclui passeio à Praia dos Carneiros, com a igrejinha à beira-mar, e um dia em Maracaípe, onde o rio encontra o mar.',
    highlights: [
      'Jangada até as piscinas naturais',
      'Praia dos Carneiros e a Igreja de São Benedito',
      'Pontal de Maracaípe',
      'Passeio de buggy pelo litoral sul',
    ],
    includes: [
      'Aéreo Belo Horizonte ⇄ Recife',
      'Traslados aeroporto ⇄ hotel',
      '7 noites em resort com café da manhã',
      'Passeio à Praia dos Carneiros',
      GUIDE,
      INSURANCE,
    ],
  },
  {
    title: 'Independência em Búzios',
    destination: 'Armação dos Búzios - RJ',
    season: 'LONG_HOLIDAY',
    startDate: '2027-09-04',
    endDate: '2027-09-07',
    price: 1590,
    capacity: 44,
    cover: '/destinos/buzios.jpg',
    description:
      'São mais de 20 praias numa península só, cada uma com seu jeito. Búzios mistura charme de vila de pescadores ' +
      'com a vida noturna da Rua das Pedras.\n\n' +
      'O feriado tem passeio de escuna por 12 praias e ilhas, pôr do sol na Orla Bardot e noites livres para aproveitar o centrinho.',
    highlights: [
      'Escuna pelas praias e ilhas da península',
      'Rua das Pedras e Orla Bardot',
      'Praias de Geribá e Ferradura',
      'Pôr do sol no Porto da Barra',
    ],
    includes: [BUS, '3 noites de pousada com café da manhã', 'Passeio de escuna', GUIDE, INSURANCE],
  },
  {
    title: 'Chapada Diamantina no 12 de Outubro',
    destination: 'Lençóis - BA',
    season: 'LONG_HOLIDAY',
    startDate: '2027-10-08',
    endDate: '2027-10-12',
    price: 2190,
    capacity: 30,
    cover: '/destinos/chapada-diamantina.jpg',
    description:
      'Grutas de água azul, cachoeiras gigantes e um mar de montanhas no coração da Bahia. ' +
      'A Chapada Diamantina é destino de quem gosta de aventura.\n\n' +
      'O grupo sobe o Morro do Pai Inácio para o pôr do sol, nada no Poço Azul e conhece a Cachoeira do Mosquito, com base na charmosa Lençóis.',
    highlights: [
      'Pôr do sol no Morro do Pai Inácio',
      'Flutuação no Poço Azul',
      'Gruta da Lapa Doce',
      'Cachoeira do Mosquito',
    ],
    includes: [BUS, '4 noites de pousada em Lençóis com café da manhã', 'Guias locais credenciados', GUIDE, INSURANCE],
  },
];
