import type { TourCategory } from './types.ts';

export interface PreviousRacketEntry {
  season: string;
  model: string;
}

export interface PlayerRacketCatalogEntry {
  currentRacket: string;
  brand: string;
  previousRackets: PreviousRacketEntry[];
}

export interface CareerHistoryRecord {
  id: string;
  tournament: string;
  dateIso: string; // YYYY-MM-DD
  round: string;
  category: TourCategory;
  partnerId?: string;
  partnerName: string;
  opponentsNames: string;
  score: string;
  won: boolean;
}

export const STATIC_PLAYER_RACKETS: Record<string, PlayerRacketCatalogEntry> = {
  tapia: {
    currentRacket: 'Nox AT10 Luxury Genius 18K Alum 2026',
    brand: 'Nox',
    previousRackets: [
      { season: '2025', model: 'Nox AT10 Luxury Genius 18K Alum 2025' },
      { season: '2024', model: 'Nox AT10 Luxury Genius 18K Alum 2024' },
      { season: '2023', model: 'Nox AT10 Luxury Genius 18K 2023' },
      { season: '2022', model: 'Nox AT10 Luxury Genius Arena 2022' },
    ],
  },
  coello: {
    currentRacket: 'Head Coello Pro 2026',
    brand: 'Head',
    previousRackets: [
      { season: '2025', model: 'Head Coello Pro 2025' },
      { season: '2024', model: 'Head Extreme Pro 2024' },
      { season: '2023', model: 'Head Delta Pro 2023' },
      { season: '2022', model: 'Head Delta Pro 2022' },
    ],
  },
  galan: {
    currentRacket: 'Adidas Metalbone HRD+ 2026',
    brand: 'Adidas',
    previousRackets: [
      { season: '2025', model: 'Adidas Metalbone HRD+ 3.4' },
      { season: '2024', model: 'Adidas Metalbone HRD+ 3.3' },
      { season: '2023', model: 'Adidas Metalbone HRD 3.2' },
      { season: '2022', model: 'Adidas Metalbone HRD 3.1' },
    ],
  },
  chingotto: {
    currentRacket: 'Bullpadel Neuron 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Neuron 2025' },
      { season: '2024', model: 'Bullpadel Neuron 2024' },
      { season: '2023', model: 'Bullpadel Vertex 03 Ctrl' },
      { season: '2022', model: 'Bullpadel Vertex 02 Ctrl' },
    ],
  },
  lebron: {
    currentRacket: 'Babolat Technical Viper Juan Lebrón 2026',
    brand: 'Babolat',
    previousRackets: [
      { season: '2025', model: 'Babolat Technical Viper JL 2025' },
      { season: '2024', model: 'Babolat Technical Viper JL 2024' },
      { season: '2023', model: 'Babolat Technical Viper JL 2023' },
      { season: '2022', model: 'Babolat Technical Viper 2022' },
    ],
  },
  augsburger: {
    currentRacket: 'Siux Fenix Pro 5 Black',
    brand: 'Siux',
    previousRackets: [
      { season: '2025', model: 'Siux Fenix Pro 4' },
      { season: '2024', model: 'Nox LA10 Quantum' },
      { season: '2023', model: 'Nox LA10 Future' },
    ],
  },
  stupaczuk: {
    currentRacket: 'Siux Electra ST4 Pro 2026',
    brand: 'Siux',
    previousRackets: [
      { season: '2025', model: 'Siux Electra ST4 Pro' },
      { season: '2024', model: 'Siux Electra ST3 Pro' },
      { season: '2023', model: 'Siux Electra ST2' },
      { season: '2022', model: 'Siux Electra ST1' },
    ],
  },
  dinenno: {
    currentRacket: 'Bullpadel Xplo 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Xplo 2025' },
      { season: '2024', model: 'Bullpadel Vertex 04 Comfort' },
      { season: '2023', model: 'Bullpadel Vertex 03 Comfort' },
      { season: '2022', model: 'Bullpadel Vertex 03 Comfort' },
    ],
  },
  navarro: {
    currentRacket: 'Bullpadel Hack 04 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Hack 04 2025' },
      { season: '2024', model: 'Bullpadel Hack 03 2024' },
      { season: '2023', model: 'Bullpadel Hack 03 2023' },
      { season: '2022', model: 'Bullpadel Hack 03 2022' },
    ],
  },
  yanguas: {
    currentRacket: 'Lok Maxx Hype 2026',
    brand: 'Lok',
    previousRackets: [
      { season: '2025', model: 'Lok Maxx Hype 2025' },
      { season: '2024', model: 'Lok Maxx Hype 2024' },
      { season: '2023', model: 'Varlion Bourne Summum Prisma' },
      { season: '2022', model: 'Varlion Maxima Summum' },
    ],
  },
  nieto: {
    currentRacket: 'Babolat Counter Viper 2026',
    brand: 'Babolat',
    previousRackets: [
      { season: '2025', model: 'Babolat Counter Viper 2025' },
      { season: '2024', model: 'Babolat Counter Viper 2024' },
      { season: '2023', model: 'StarVie Raptor Evolution' },
      { season: '2022', model: 'StarVie Triton Pro' },
    ],
  },
  garrido: {
    currentRacket: 'Wilson Blade Pro V3 2026',
    brand: 'Wilson',
    previousRackets: [
      { season: '2025', model: 'Wilson Blade Pro V3' },
      { season: '2024', model: 'Wilson Blade Pro V2' },
      { season: '2023', model: 'StarVie Triton Pro 2.0' },
      { season: '2022', model: 'StarVie Triton Pro' },
    ],
  },
  sanz: {
    currentRacket: 'Drop Shot Axion Attack 2026',
    brand: 'Drop Shot',
    previousRackets: [
      { season: '2025', model: 'Drop Shot Axion Attack 2025' },
      { season: '2024', model: 'Drop Shot Axion Attack 2024' },
      { season: '2023', model: 'Drop Shot Conqueror 11' },
      { season: '2022', model: 'Varlion Bourne Summum' },
    ],
  },
  bergamini: {
    currentRacket: 'Drop Shot Canyon Pro 2026',
    brand: 'Drop Shot',
    previousRackets: [
      { season: '2025', model: 'Drop Shot Canyon Pro 2025' },
      { season: '2024', model: 'Varlion Bourne Summum' },
      { season: '2023', model: 'Varlion Avant Summum' },
      { season: '2022', model: 'Varlion Maxima Summum' },
    ],
  },
  triay: {
    currentRacket: 'Bullpadel Elite W 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Elite W 2025' },
      { season: '2024', model: 'Bullpadel Elite W 2024' },
      { season: '2023', model: 'Bullpadel Elite W 2023' },
      { season: '2022', model: 'Bullpadel Elite W 2022' },
    ],
  },
  fernandez: {
    currentRacket: 'Bullpadel Wonder 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Pearl W 2025' },
      { season: '2024', model: 'Bullpadel Pearl W 2024' },
      { season: '2023', model: 'Bullpadel Vertex 03 W' },
    ],
  },
  sanchez: {
    currentRacket: 'Head Speed Motion 2026',
    brand: 'Head',
    previousRackets: [
      { season: '2025', model: 'Head Speed Motion 2025' },
      { season: '2024', model: 'Head Speed Motion 2024' },
      { season: '2023', model: 'Head Speed Motion 2023' },
      { season: '2022', model: 'Head Alpha Motion 2022' },
    ],
  },
  josemaria: {
    currentRacket: 'Head Extreme Motion 2026',
    brand: 'Head',
    previousRackets: [
      { season: '2025', model: 'Head Extreme Motion 2025' },
      { season: '2024', model: 'Head Extreme Motion 2024' },
      { season: '2023', model: 'Head Extreme Motion 2023' },
      { season: '2022', model: 'Head Delta Motion 2022' },
    ],
  },
  bgonzalez: {
    currentRacket: 'Bullpadel Pearl W 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Pearl W 2025' },
      { season: '2024', model: 'Bullpadel Pearl W 2024' },
      { season: '2023', model: 'StarVie Astrum Eris' },
      { season: '2022', model: 'StarVie Astrum Eris' },
    ],
  },
  brea: {
    currentRacket: 'Bullpadel Vertex 04 W 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Vertex 04 W 2025' },
      { season: '2024', model: 'Bullpadel Vertex 04 W 2024' },
      { season: '2023', model: 'Bullpadel Vertex 03 W' },
      { season: '2022', model: 'Bullpadel Vertex 03 W' },
    ],
  },
  ustero: {
    currentRacket: 'Head Coello Motion 2026',
    brand: 'Head',
    previousRackets: [
      { season: '2025', model: 'Head Gravity Motion 2025' },
      { season: '2024', model: 'Head Gravity Motion 2024' },
      { season: '2023', model: 'Head Speed Motion 2023' },
    ],
  },
  ortega: {
    currentRacket: 'Adidas Cross It Light 2026',
    brand: 'Adidas',
    previousRackets: [
      { season: '2025', model: 'Adidas Cross It Light 3.4' },
      { season: '2024', model: 'Adidas Cross It Light 3.3' },
      { season: '2023', model: 'Adidas Adipower Light 3.2' },
      { season: '2022', model: 'Adidas Adipower Light 3.1' },
    ],
  },
  araujo: {
    currentRacket: 'Bullpadel Flow W 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Flow W 2025' },
      { season: '2024', model: 'Bullpadel Flow W 2024' },
      { season: '2023', model: 'Bullpadel Flow W 2023' },
      { season: '2022', model: 'Adidas Essnova Carbon' },
    ],
  },
  icardo: {
    currentRacket: 'Macron Pro Light 2026',
    brand: 'Macron',
    previousRackets: [
      { season: '2025', model: 'Macron Pro 2025' },
      { season: '2024', model: 'Macron Pro Light 2024' },
      { season: '2023', model: 'Bullpadel Flow W 2023' },
      { season: '2022', model: 'Bullpadel Flow W 2022' },
    ],
  },
  jensen: {
    currentRacket: 'Bullpadel Ionic Light 2026',
    brand: 'Bullpadel',
    previousRackets: [
      { season: '2025', model: 'Bullpadel Ionic Light 2025' },
      { season: '2024', model: 'Bullpadel Ionic Light 2024' },
      { season: '2023', model: 'Siux Concept Pro' },
    ],
  },
  calvo: {
    currentRacket: 'Nox ML10 Quantum 3K 2026',
    brand: 'Nox',
    previousRackets: [
      { season: '2025', model: 'Nox Equation W 2025' },
      { season: '2024', model: 'Nox Silhouette 6' },
    ],
  },
};

function row(
  id: string,
  tournament: string,
  dateIso: string,
  round: string,
  category: TourCategory,
  partnerName: string,
  opponentsNames: string,
  score: string,
  won: boolean,
  partnerId?: string
): CareerHistoryRecord {
  return { id, tournament, dateIso, round, category, partnerId, partnerName, opponentsNames, score, won };
}

/**
 * Complete multi-season Premier Padel career histories (2022–2026).
 * Strictly one record per tournament stop (the player's final/highest round in that event).
 */
export const STATIC_PLAYER_CAREER_HISTORY: Record<string, CareerHistoryRecord[]> = {
  tapia: [
    // 2026
    row('tap-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '6-7, 4-6', false, 'coello'),
    row('tap-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'coello'),
    row('tap-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 7-6', true, 'coello'),
    row('tap-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / J. Sanz', '6-2, 6-3', true, 'coello'),
    row('tap-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / J. Sanz', '6-2, 7-5', true, 'coello'),
    row('tap-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 6-1', true, 'coello'),
    row('tap-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '7-6, 6-4', true, 'coello'),
    row('tap-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Arturo Coello', 'M. Di Nenno / P. Navarro', '6-3, 6-4', true, 'coello'),
    row('tap-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 6-3, 6-4', true, 'coello'),
    row('tap-26-qat', 'Qatar Major', '2026-04-11', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / F. Stupaczuk', '6-4, 6-2', true, 'coello'),
    row('tap-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-7, 6-3', true, 'coello'),
    // 2025
    row('tap-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'coello'),
    row('tap-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Arturo Coello', 'M. Yanguas / C. Nieto', '6-2, 6-4', true, 'coello'),
    row('tap-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'coello'),
    row('tap-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '3-6, 5-7', false, 'coello'),
    row('tap-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '7-6, 6-3', true, 'coello'),
    row('tap-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / F. Stupaczuk', '6-3, 5-7, 6-3', true, 'coello'),
    // 2024
    row('tap-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Arturo Coello', 'C. Nieto / J. Sanz', '6-7, 7-5, 3-6', false, 'coello'),
    row('tap-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Yanguas', '4-6, 6-1, 6-2', true, 'coello'),
    row('tap-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 6-1', true, 'coello'),
    row('tap-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 6-1, 1-6', false, 'coello'),
    row('tap-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Arturo Coello', 'M. Yanguas / J. Garrido', '6-0, 6-2', true, 'coello'),
    // 2023
    row('tap-23-mil', 'Milano P1', '2023-12-10', 'SF', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Di Nenno', '4-6, 6-7', false, 'coello'),
    row('tap-23-mex', 'Mexico Major', '2023-12-03', 'QF', 'Men', 'Arturo Coello', 'A. Galán / J. Lebrón', '3-6, 5-7', false, 'coello'),
    row('tap-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-6, 6-1', true, 'coello'),
    row('tap-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-5, 6-2', true, 'coello'),
    row('tap-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-5, 7-6', true, 'coello'),
    // 2022
    row('tap-22-mil', 'Milano P1', '2022-12-11', 'SF', 'Men', 'Sanyo Gutiérrez', 'A. Galán / J. Lebrón', '3-6, 4-6', false),
    row('tap-22-mad', 'Madrid P1', '2022-08-06', 'QF', 'Men', 'Sanyo Gutiérrez', 'F. Stupaczuk / P. Lima', '6-7, 4-6', false),
    row('tap-22-par', 'Paris Major', '2022-07-17', 'SF', 'Men', 'Sanyo Gutiérrez', 'A. Galán / J. Lebrón', '5-7, 6-7', false),
  ],

  coello: [
    // 2026
    row('coe-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '6-7, 4-6', false, 'tapia'),
    row('coe-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'tapia'),
    row('coe-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 7-6', true, 'tapia'),
    row('coe-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / J. Sanz', '6-2, 6-3', true, 'tapia'),
    row('coe-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / J. Sanz', '6-2, 7-5', true, 'tapia'),
    row('coe-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 6-1', true, 'tapia'),
    row('coe-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '7-6, 6-4', true, 'tapia'),
    row('coe-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Agustín Tapia', 'M. Di Nenno / P. Navarro', '6-3, 6-4', true, 'tapia'),
    row('coe-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '4-6, 6-3, 6-4', true, 'tapia'),
    row('coe-26-qat', 'Qatar Major', '2026-04-11', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / F. Stupaczuk', '6-4, 6-2', true, 'tapia'),
    row('coe-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-7, 6-3', true, 'tapia'),
    // 2025
    row('coe-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'tapia'),
    row('coe-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Agustín Tapia', 'M. Yanguas / C. Nieto', '6-2, 6-4', true, 'tapia'),
    row('coe-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'tapia'),
    row('coe-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '3-6, 5-7', false, 'tapia'),
    row('coe-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '7-6, 6-3', true, 'tapia'),
    // 2024
    row('coe-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Agustín Tapia', 'C. Nieto / J. Sanz', '6-7, 7-5, 3-6', false, 'tapia'),
    row('coe-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / M. Yanguas', '4-6, 6-1, 6-2', true, 'tapia'),
    row('coe-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 6-1', true, 'tapia'),
    row('coe-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Agustín Tapia', 'M. Yanguas / J. Garrido', '6-0, 6-2', true, 'tapia'),
    // 2023
    row('coe-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-6, 6-1', true, 'tapia'),
    row('coe-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-5, 6-2', true, 'tapia'),
    row('coe-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-5, 7-6', true, 'tapia'),
    // 2022
    row('coe-22-mex', 'Mexico Major', '2022-12-04', 'F', 'Men', 'Fernando Belasteguín', 'P. Lima / F. Stupaczuk', '6-4, 6-3', true),
    row('coe-22-par', 'Paris Major', '2022-07-17', 'QF', 'Men', 'Fernando Belasteguín', 'F. Chingotto / J. Tello', '4-6, 5-7', false),
    row('coe-22-qat', 'Qatar Major', '2022-04-02', 'SF', 'Men', 'Fernando Belasteguín', 'P. Navarro / M. Di Nenno', '3-6, 4-6', false),
  ],

  galan: [
    // 2026
    row('gal-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Federico Chingotto', 'M. Yanguas / C. Nieto', '6-4, 6-3', true, 'chingotto'),
    row('gal-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'chingotto'),
    row('gal-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 6-7', false, 'chingotto'),
    row('gal-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 1-6', false, 'chingotto'),
    row('gal-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-7, 4-6', false, 'chingotto'),
    row('gal-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 3-6, 4-6', false, 'chingotto'),
    row('gal-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Federico Chingotto', 'J. Lebrón / F. Stupaczuk', '6-4, 6-2', true, 'chingotto'),
    row('gal-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Federico Chingotto', 'M. Yanguas / C. Nieto', '6-3, 6-4', true, 'chingotto'),
    row('gal-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 7-6, 3-6', false, 'chingotto'),
    // 2025
    row('gal-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'chingotto'),
    row('gal-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'chingotto'),
    row('gal-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-3, 7-5', true, 'chingotto'),
    row('gal-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Federico Chingotto', 'J. Lebrón / F. Stupaczuk', '6-1, 7-6', true, 'chingotto'),
    // 2024
    row('gal-24-fin', 'Premier Padel Finals', '2024-12-22', '3rd Place', 'Men', 'Federico Chingotto', 'M. Yanguas / F. Stupaczuk', '6-4, 6-3', true, 'chingotto'),
    row('gal-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 1-6', false, 'chingotto'),
    row('gal-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 1-6, 6-1', true, 'chingotto'),
    row('gal-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 6-7, 6-2', true, 'chingotto'),
    // 2023
    row('gal-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Juan Lebrón', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-7, 7-6', true, 'lebron'),
    row('gal-23-mex', 'Mexico Major', '2023-12-03', 'SF', 'Men', 'Juan Lebrón', 'F. Stupaczuk / M. Di Nenno', '4-6, 5-7', false, 'lebron'),
    row('gal-23-par', 'Paris Major', '2023-09-10', 'SF', 'Men', 'Juan Lebrón', 'F. Chingotto / P. Navarro', '3-6, 4-6', false, 'lebron'),
    // 2022
    row('gal-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Juan Lebrón', 'V. Ruiz / L. Bergamini', '6-2, 6-2', true, 'lebron'),
    row('gal-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '5-7, 6-4, 6-4', true, 'lebron'),
    row('gal-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Juan Lebrón', 'F. Chingotto / J. Tello', '6-3, 4-6, 6-4', true, 'lebron'),
    row('gal-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '4-6, 7-5, 6-4', true, 'lebron'),
    row('gal-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '3-6, 6-7', false, 'lebron'),
  ],

  chingotto: [
    // 2026
    row('chi-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Alejandro Galán', 'M. Yanguas / C. Nieto', '6-4, 6-3', true, 'galan'),
    row('chi-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'galan'),
    row('chi-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 6-7', false, 'galan'),
    row('chi-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 1-6', false, 'galan'),
    row('chi-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-7, 4-6', false, 'galan'),
    row('chi-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 3-6, 4-6', false, 'galan'),
    row('chi-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Alejandro Galán', 'J. Lebrón / F. Stupaczuk', '6-4, 6-2', true, 'galan'),
    row('chi-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Alejandro Galán', 'M. Yanguas / C. Nieto', '6-3, 6-4', true, 'galan'),
    // 2025
    row('chi-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'galan'),
    row('chi-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-3, 7-5', true, 'galan'),
    row('chi-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Alejandro Galán', 'J. Lebrón / F. Stupaczuk', '6-1, 7-6', true, 'galan'),
    // 2024
    row('chi-24-fin', 'Premier Padel Finals', '2024-12-22', '3rd Place', 'Men', 'Alejandro Galán', 'M. Yanguas / F. Stupaczuk', '6-4, 6-3', true, 'galan'),
    row('chi-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 1-6, 6-1', true, 'galan'),
    row('chi-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 6-7, 6-2', true, 'galan'),
    // 2023
    row('chi-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '6-7, 1-6', false, 'navarro'),
    row('chi-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '5-7, 2-6', false, 'navarro'),
    row('chi-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'navarro'),
    // 2022
    row('chi-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Juan Tello', 'A. Galán / J. Lebrón', '3-6, 6-4, 4-6', false, 'tello'),
    row('chi-22-qat', 'Qatar Major', '2022-04-02', 'QF', 'Men', 'Juan Tello', 'P. Navarro / M. Di Nenno', '4-6, 3-6', false, 'tello'),
  ],

  lebron: [
    // 2026
    row('leb-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '7-6, 6-4', true, 'augsburger'),
    row('leb-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'augsburger'),
    row('leb-26-mil', 'Milano P1', '2026-10-18', 'QF', 'Men', 'Leo Augsburger', 'F. Stupaczuk / J. Sanz', '6-7, 4-6', false, 'augsburger'),
    row('leb-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '4-6, 2-6', false, 'stupaczuk'),
    row('leb-26-qat', 'Qatar Major', '2026-04-11', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'stupaczuk'),
    // 2025
    row('leb-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'stupaczuk'),
    row('leb-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '1-6, 6-7', false, 'stupaczuk'),
    row('leb-25-can', 'Cancún P2', '2025-03-16', 'F', 'Men', 'Franco Stupaczuk', 'T. Aguirre / G. Alfonso', '6-2, 6-3', true, 'stupaczuk'),
    // 2024
    row('leb-24-par', 'Paris Major', '2024-10-06', 'SF', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'dinenno'),
    row('leb-24-fin', 'Finland P2', '2024-08-04', 'F', 'Men', 'Martín Di Nenno', 'C. Gutiérrez / J. Nieto', '6-4, 6-3', true, 'dinenno'),
    // 2023
    row('leb-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Alejandro Galán', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-7, 7-6', true, 'galan'),
    row('leb-23-par', 'Paris Major', '2023-09-10', 'SF', 'Men', 'Alejandro Galán', 'F. Chingotto / P. Navarro', '3-6, 4-6', false, 'galan'),
    // 2022
    row('leb-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Alejandro Galán', 'V. Ruiz / L. Bergamini', '6-2, 6-2', true, 'galan'),
    row('leb-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '5-7, 6-4, 6-4', true, 'galan'),
    row('leb-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Alejandro Galán', 'F. Chingotto / J. Tello', '6-3, 4-6, 6-4', true, 'galan'),
    row('leb-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '4-6, 7-5, 6-4', true, 'galan'),
    row('leb-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '3-6, 6-7', false, 'galan'),
  ],

  augsburger: [
    row('aug-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '7-6, 6-4', true, 'lebron'),
    row('aug-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'lebron'),
    row('aug-26-mil', 'Milano P1', '2026-10-18', 'QF', 'Men', 'Juan Lebrón', 'F. Stupaczuk / J. Sanz', '6-7, 4-6', false, 'lebron'),
    row('aug-25-par', 'Paris Major', '2025-09-14', 'QF', 'Men', 'Álex Chozas', 'A. Galán / F. Chingotto', '3-6, 4-6', false),
    row('aug-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'SF', 'Men', 'Álex Chozas', 'A. Tapia / A. Coello', '4-6, 2-6', false),
    row('aug-23-arg', 'Mendoza P1', '2023-08-06', 'R16', 'Men', 'Tino Libaak', 'F. Stupaczuk / M. Di Nenno', '4-6, 4-6', false, 'libaak'),
  ],

  stupaczuk: [
    row('stu-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '2-6, 3-6', false, 'sanz'),
    row('stu-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '2-6, 5-7', false, 'sanz'),
    row('stu-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', '4-6, 2-6', false, 'lebron'),
    row('stu-26-qat', 'Qatar Major', '2026-04-11', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'lebron'),
    row('stu-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'lebron'),
    row('stu-25-can', 'Cancún P2', '2025-03-16', 'F', 'Men', 'Juan Lebrón', 'T. Aguirre / G. Alfonso', '6-2, 6-3', true, 'lebron'),
    row('stu-24-fin', 'Premier Padel Finals', '2024-12-22', 'SF', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'yanguas'),
    row('stu-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '6-4, 1-6, 2-6', false, 'yanguas'),
    row('stu-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-7, 7-6, 6-7', false, 'dinenno'),
    row('stu-23-qat', 'Qatar Major', '2023-03-05', 'F', 'Men', 'Martín Di Nenno', 'S. Gutiérrez / F. Belasteguín', '6-2, 7-6', true, 'dinenno'),
    row('stu-22-mad', 'Madrid P1', '2022-08-06', 'SF', 'Men', 'Pablo Lima', 'A. Galán / J. Lebrón', '4-6, 5-7', false),
  ],

  dinenno: [
    row('din-26-par', 'Paris Major', '2026-09-13', 'SF', 'Men', 'Paquito Navarro', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'navarro'),
    row('din-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'navarro'),
    row('din-25-par', 'Paris Major', '2025-09-14', 'QF', 'Men', 'Javi Garrido', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'garrido'),
    row('din-24-fin', 'Finland P2', '2024-08-04', 'F', 'Men', 'Juan Lebrón', 'C. Gutiérrez / J. Nieto', '6-4, 6-3', true, 'lebron'),
    row('din-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / J. Lebrón', '6-7, 7-6, 6-7', false, 'stupaczuk'),
    row('din-23-qat', 'Qatar Major', '2023-03-05', 'F', 'Men', 'Franco Stupaczuk', 'S. Gutiérrez / F. Belasteguín', '6-2, 7-6', true, 'stupaczuk'),
    row('din-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '7-5, 4-6, 4-6', false, 'navarro'),
    row('din-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '6-4, 5-7, 4-6', false, 'navarro'),
    row('din-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '6-3, 7-6', true, 'navarro'),
  ],

  navarro: [
    row('nav-26-par', 'Paris Major', '2026-09-13', 'SF', 'Men', 'Martín Di Nenno', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'dinenno'),
    row('nav-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'dinenno'),
    row('nav-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'QF', 'Men', 'Lucas Bergamini', 'A. Galán / F. Chingotto', '5-7, 4-6', false, 'bergamini'),
    row('nav-24-ita', 'Italy Major', '2024-06-23', 'SF', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'lebron'),
    row('nav-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-7, 1-6', false, 'chingotto'),
    row('nav-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'chingotto'),
    row('nav-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '7-5, 4-6, 4-6', false, 'dinenno'),
    row('nav-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-4, 5-7, 4-6', false, 'dinenno'),
    row('nav-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-3, 7-6', true, 'dinenno'),
  ],

  yanguas: [
    row('yan-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Coki Nieto', 'A. Galán / F. Chingotto', '4-6, 3-6', false, 'nieto'),
    row('yan-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Coki Nieto', 'A. Galán / F. Chingotto', '3-6, 4-6', false, 'nieto'),
    row('yan-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Coki Nieto', 'A. Tapia / A. Coello', '2-6, 4-6', false, 'nieto'),
    row('yan-24-fin', 'Premier Padel Finals', '2024-12-22', 'SF', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'stupaczuk'),
    row('yan-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Javi Garrido', 'A. Tapia / A. Coello', '0-6, 2-6', false, 'garrido'),
    row('yan-23-ita', 'Italy Major', '2023-07-16', 'QF', 'Men', 'Fernando Belasteguín', 'A. Tapia / A. Coello', '4-6, 3-6', false),
    row('yan-22-par', 'Paris Major', '2022-07-17', 'R16', 'Men', 'Coki Nieto', 'A. Galán / J. Lebrón', '2-6, 3-6', false, 'nieto'),
  ],

  nieto: [
    row('nie-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Mike Yanguas', 'A. Galán / F. Chingotto', '4-6, 3-6', false, 'yanguas'),
    row('nie-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Mike Yanguas', 'A. Galán / F. Chingotto', '3-6, 4-6', false, 'yanguas'),
    row('nie-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '2-6, 4-6', false, 'yanguas'),
    row('nie-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '7-6, 5-7, 6-3', true, 'sanz'),
    row('nie-23-par', 'Paris Major', '2023-09-10', 'QF', 'Men', 'Jon Sanz', 'F. Chingotto / P. Navarro', '4-6, 6-7', false, 'sanz'),
    row('nie-22-par', 'Paris Major', '2022-07-17', 'R16', 'Men', 'Mike Yanguas', 'A. Galán / J. Lebrón', '2-6, 3-6', false, 'yanguas'),
  ],

  garrido: [
    row('gar-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Men', 'Lucas Bergamini', 'M. Yanguas / C. Nieto', '6-7, 4-6', false, 'bergamini'),
    row('gar-25-par', 'Paris Major', '2025-09-14', 'QF', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'dinenno'),
    row('gar-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '0-6, 2-6', false, 'yanguas'),
    row('gar-23-mil', 'Milano P1', '2023-12-10', 'QF', 'Men', 'Momo González', 'A. Galán / J. Lebrón', '4-6, 5-7', false),
    row('gar-22-mad', 'Madrid P1', '2022-08-06', 'R16', 'Men', 'Lucas Campagnolo', 'A. Galán / J. Lebrón', '3-6, 4-6', false),
  ],

  sanz: [
    row('san-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '2-6, 3-6', false, 'stupaczuk'),
    row('san-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '2-6, 5-7', false, 'stupaczuk'),
    row('san-25-par', 'Paris Major', '2025-09-14', 'SF', 'Men', 'Momo González', 'A. Tapia / A. Coello', '3-6, 4-6', false),
    row('san-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Coki Nieto', 'A. Tapia / A. Coello', '7-6, 5-7, 6-3', true, 'nieto'),
    row('san-23-par', 'Paris Major', '2023-09-10', 'QF', 'Men', 'Coki Nieto', 'F. Chingotto / P. Navarro', '4-6, 6-7', false, 'nieto'),
    row('san-22-mil', 'Milano P1', '2022-12-11', 'R16', 'Men', 'Lucas Campagnolo', 'P. Navarro / J. Tello', '4-6, 5-7', false),
  ],

  bergamini: [
    row('ber-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Men', 'Javi Garrido', 'M. Yanguas / C. Nieto', '6-7, 4-6', false, 'garrido'),
    row('ber-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'QF', 'Men', 'Paquito Navarro', 'A. Galán / F. Chingotto', '5-7, 4-6', false, 'navarro'),
    row('ber-24-val', 'Valladolid P2', '2024-09-22', 'SF', 'Men', 'Álex Ruiz', 'A. Tapia / A. Coello', '3-6, 4-6', false),
    row('ber-23-par', 'Paris Major', '2023-09-10', 'R16', 'Men', 'Víctor Ruiz', 'A. Galán / J. Lebrón', '2-6, 4-6', false),
    row('ber-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Víctor Ruiz', 'A. Galán / J. Lebrón', '2-6, 2-6', false),
  ],

  triay: [
    row('tri-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '4-6, 5-7', false, 'brea'),
    row('tri-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '6-3, 6-4', true, 'brea'),
    row('tri-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '7-6, 6-4', true, 'brea'),
    row('tri-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'brea'),
    row('tri-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 6-3', true, 'brea'),
    row('tri-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 6-4', true, 'brea'),
    row('tri-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '3-6, 3-6', false, 'fernandez'),
    row('tri-24-ita', 'Italy Major', '2024-06-23', 'SF', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '4-6, 5-7', false, 'fernandez'),
    row('tri-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Marta Ortega', 'D. Brea / B. González', '6-7, 2-6', false, 'ortega'),
    row('tri-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Marta Ortega', 'A. Sánchez / P. Josemaría', '6-3, 3-6, 7-5', true, 'ortega'),
  ],

  fernandez: [
    row('fer-26-mil', 'Milano P1', '2026-10-18', 'SF', 'Women', 'Martina Calvo', 'P. Josemaría / B. González', '3-6, 6-7', false, 'calvo'),
    row('fer-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Women', 'Martina Calvo', 'G. Triay / D. Brea', '4-6, 5-7', false, 'calvo'),
    row('fer-25-fin', 'Premier Padel Finals', '2025-12-14', '3rd Place', 'Women', 'Beatriz González', 'M. Ortega / S. Araújo', '6-4, 6-2', true, 'bgonzalez'),
    row('fer-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '3-6, 3-6', false, 'triay'),
    row('fer-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Gemma Triay', 'M. Ortega / S. Araújo', '6-7, 6-1, 6-4', true, 'triay'),
    row('fer-23-par', 'Paris Major', '2023-09-10', 'QF', 'Women', 'Victoria Iglesias', 'A. Sánchez / P. Josemaría', '2-6, 3-6', false),
  ],

  sanchez: [
    row('sana-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Andrea Ustero', 'T. Icardo / C. Jensen', '4-6, 6-7', false, 'ustero'),
    row('sana-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '3-6, 4-6', false, 'ustero'),
    row('sana-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '4-6, 2-6', false, 'ustero'),
    row('sana-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 3-6', false, 'josemaria'),
    row('sana-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 4-6', false, 'josemaria'),
    row('sana-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '6-3, 6-3', true, 'josemaria'),
    row('sana-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Paula Josemaría', 'D. Brea / A. Ustero', '6-2, 6-0', true, 'josemaria'),
    row('sana-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / G. Triay', '6-2, 6-4', true, 'josemaria'),
    row('sana-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / G. Triay', '3-6, 6-3, 5-7', false, 'josemaria'),
  ],

  josemaria: [
    row('jos-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-4, 7-5', true, 'bgonzalez'),
    row('jos-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-3, 6-4', true, 'bgonzalez'),
    row('jos-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Beatriz González', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'bgonzalez'),
    row('jos-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-7, 4-6', false, 'bgonzalez'),
    row('jos-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 3-6', false, 'sanchez'),
    row('jos-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '6-3, 6-3', true, 'sanchez'),
    row('jos-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / A. Ustero', '6-2, 6-0', true, 'sanchez'),
    row('jos-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / G. Triay', '6-2, 6-4', true, 'sanchez'),
    row('jos-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / G. Triay', '3-6, 6-3, 5-7', false, 'sanchez'),
  ],

  bgonzalez: [
    row('bgo-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-4, 7-5', true, 'josemaria'),
    row('bgo-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-3, 6-4', true, 'josemaria'),
    row('bgo-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Paula Josemaría', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'josemaria'),
    row('bgo-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-7, 4-6', false, 'josemaria'),
    row('bgo-25-fin', 'Premier Padel Finals', '2025-12-14', '3rd Place', 'Women', 'Claudia Fernández', 'M. Ortega / S. Araújo', '6-4, 6-2', true, 'fernandez'),
    row('bgo-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Delfina Brea', 'G. Triay / C. Fernández', '6-2, 6-4', true, 'brea'),
    row('bgo-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Delfina Brea', 'M. Ortega / G. Triay', '7-6, 6-2', true, 'brea'),
    row('bgo-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '5-7, 7-6, 7-6', true, 'brea'),
  ],

  brea: [
    row('bre-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '4-6, 5-7', false, 'triay'),
    row('bre-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '6-3, 6-4', true, 'triay'),
    row('bre-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '7-6, 6-4', true, 'triay'),
    row('bre-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'triay'),
    row('bre-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 6-3', true, 'triay'),
    row('bre-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Beatriz González', 'G. Triay / C. Fernández', '6-2, 6-4', true, 'bgonzalez'),
    row('bre-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Beatriz González', 'M. Ortega / G. Triay', '7-6, 6-2', true, 'bgonzalez'),
    row('bre-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '5-7, 7-6, 7-6', true, 'bgonzalez'),
  ],

  ustero: [
    row('ust-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Ariana Sánchez', 'T. Icardo / C. Jensen', '4-6, 6-7', false, 'sanchez'),
    row('ust-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '3-6, 4-6', false, 'sanchez'),
    row('ust-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 2-6', false, 'sanchez'),
    row('ust-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'SF', 'Women', 'Alejandra Alonso', 'G. Triay / D. Brea', '3-6, 5-7', false),
    row('ust-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '2-6, 0-6', false, 'brea'),
    row('ust-23-mad', 'Madrid P1', '2023-07-23', 'R16', 'Women', 'Alejandra Alonso', 'A. Sánchez / P. Josemaría', '3-6, 4-6', false),
  ],

  ortega: [
    row('ort-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Women', 'Sofia Araújo', 'P. Josemaría / B. González', '5-7, 4-6', false, 'araujo'),
    row('ort-25-fin', 'Premier Padel Finals', '2025-12-14', '3rd Place', 'Women', 'Sofia Araújo', 'C. Fernández / B. González', '4-6, 2-6', false, 'araujo'),
    row('ort-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Sofia Araújo', 'G. Triay / C. Fernández', '7-6, 1-6, 4-6', false, 'araujo'),
    row('ort-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Gemma Triay', 'D. Brea / B. González', '6-7, 2-6', false, 'triay'),
    row('ort-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-3, 3-6, 7-5', true, 'triay'),
  ],

  araujo: [
    row('ara-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Women', 'Marta Ortega', 'P. Josemaría / B. González', '5-7, 4-6', false, 'ortega'),
    row('ara-25-fin', 'Premier Padel Finals', '2025-12-14', '3rd Place', 'Women', 'Marta Ortega', 'C. Fernández / B. González', '4-6, 2-6', false, 'ortega'),
    row('ara-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Marta Ortega', 'G. Triay / C. Fernández', '7-6, 1-6, 4-6', false, 'ortega'),
    row('ara-23-par', 'Paris Major', '2023-09-10', 'SF', 'Women', 'Alejandra Salazar', 'A. Sánchez / P. Josemaría', '4-6, 4-6', false),
  ],

  icardo: [
    row('ica-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Claudia Jensen', 'A. Sánchez / A. Ustero', '6-4, 7-6', true, 'jensen'),
    row('ica-25-mil', 'Milano P1', '2025-10-19', 'QF', 'Women', 'Claudia Jensen', 'G. Triay / D. Brea', '4-6, 3-6', false, 'jensen'),
    row('ica-24-qat', 'Qatar Major', '2024-03-08', 'SF', 'Women', 'Alejandra Salazar', 'A. Sánchez / P. Josemaría', '5-7, 4-6', false),
    row('ica-23-mil', 'Milano P1', '2023-12-10', 'QF', 'Women', 'Virginia Riera', 'D. Brea / B. González', '3-6, 4-6', false),
  ],

  jensen: [
    row('jen-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Tamara Icardo', 'A. Sánchez / A. Ustero', '6-4, 7-6', true, 'icardo'),
    row('jen-25-mil', 'Milano P1', '2025-10-19', 'QF', 'Women', 'Tamara Icardo', 'G. Triay / D. Brea', '4-6, 3-6', false, 'icardo'),
    row('jen-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'QF', 'Women', 'Jessica Castelló', 'D. Brea / B. González', '4-6, 5-7', false),
    row('jen-23-ita', 'Italy Major', '2023-07-16', 'QF', 'Women', 'Verónica Virseda', 'M. Ortega / G. Triay', '2-6, 3-6', false),
  ],

  calvo: [
    row('cal-26-mil', 'Milano P1', '2026-10-18', 'SF', 'Women', 'Claudia Fernández', 'P. Josemaría / B. González', '3-6, 6-7', false, 'fernandez'),
    row('cal-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '4-6, 5-7', false, 'fernandez'),
    row('cal-25-par', 'Paris Major', '2025-09-14', 'R16', 'Women', 'Alejandra Alonso', 'P. Josemaría / A. Sánchez', '3-6, 2-6', false),
  ],
};
