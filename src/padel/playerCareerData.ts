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
 * Audited multi-season Premier Padel career histories (2022–2026).
 * Strictly one record per tournament stop (the player's final/highest round in that event).
 */
export const STATIC_PLAYER_CAREER_HISTORY: Record<string, CareerHistoryRecord[]> = {
  tapia: [
    // 2026
    row('tap-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '5-7, 7-6, 6-7', false, 'coello'),
    row('tap-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Arturo Coello', 'Í. Jofre / J. Esbrí', '6-2, 4-6, 6-3', true, 'coello'),
    row('tap-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Arturo Coello', 'J. Tello / P. Arce', '6-3, 6-4', true, 'coello'),
    row('tap-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '4-6, 6-3, 6-2', true, 'coello'),
    row('tap-26-ger', 'Germany P2', '2026-10-11', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / J. Sanz', '6-2, 7-6', true, 'coello'),
    row('tap-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / J. Sanz', '6-3, 6-2', true, 'coello'),
    row('tap-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 4-6, 7-6', true, 'coello'),
    row('tap-26-lon', 'London P1', '2026-08-09', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 5-7, 7-5', true, 'coello'),
    row('tap-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '6-2, 6-2', true, 'coello'),
    row('tap-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-4', true, 'coello'),
    row('tap-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'coello'),
    row('tap-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-7, 6-1, 7-6', true, 'coello'),
    row('tap-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '7-5, 7-6', true, 'coello'),
    row('tap-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '1-6, 2-6', false, 'coello'),
    row('tap-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'coello'),
    row('tap-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '6-2, 3-6, 3-6', false, 'coello'),
    row('tap-26-mia', 'Miami P1', '2026-03-29', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '5-7, 6-3, 3-6', false, 'coello'),
    row('tap-26-can', 'Cancún P2', '2026-03-22', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / L. Augsburger', '6-3, 6-4', true, 'coello'),
    row('tap-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'coello'),
    // 2025
    row('tap-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-7, 6-3, 7-6', true, 'coello'),
    row('tap-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'coello'),
    row('tap-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'coello'),
    row('tap-25-mil', 'Milano P1', '2025-10-12', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 3-6, 0-6', false, 'coello'),
    row('tap-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'coello'),
    row('tap-25-ger', 'Germany P2', '2025-09-28', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-7, 2-6', false, 'coello'),
    row('tap-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-1, 6-4', true, 'coello'),
    row('tap-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Men', 'Arturo Coello', 'L. Augsburger / M. Di Nenno', '6-4, 3-6, 4-6', false, 'coello'),
    row('tap-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '7-6, 7-5', true, 'coello'),
    row('tap-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'coello'),
    row('tap-25-bor', 'Bordeaux P2', '2025-07-06', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'coello'),
    row('tap-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / F. Stupaczuk', '6-3, 6-4', true, 'coello'),
    row('tap-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '3-6, 5-7', false, 'coello'),
    row('tap-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Men', 'Arturo Coello', 'L. Bergamini / P. Navarro', '6-2, 6-2', true, 'coello'),
    row('tap-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 7-6, 6-2', true, 'coello'),
    row('tap-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '7-6, 6-2', true, 'coello'),
    row('tap-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / F. Stupaczuk', '6-3, 5-7, 6-3', true, 'coello'),
    // 2024
    row('tap-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Arturo Coello', 'C. Nieto / J. Sanz', '6-3, 5-7, 3-6', false, 'coello'),
    row('tap-24-mil', 'Milano P1', '2024-12-08', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'coello'),
    row('tap-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Yanguas', '4-6, 6-1, 6-2', true, 'coello'),
    row('tap-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Yanguas', '6-4, 6-2', true, 'coello'),
    row('tap-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'coello'),
    row('tap-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 6-1', true, 'coello'),
    row('tap-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-4, 4-6, 6-3', true, 'coello'),
    row('tap-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 6-2', true, 'coello'),
    row('tap-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-3, 7-6', true, 'coello'),
    row('tap-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 6-3', true, 'coello'),
    row('tap-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '1-6, 1-6', false, 'coello'),
    row('tap-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 6-1, 1-6', false, 'coello'),
    row('tap-24-san', 'Santiago P1', '2024-06-02', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-0, 4-6, 6-4', true, 'coello'),
    row('tap-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-2, 2-6, 2-6', false, 'coello'),
    row('tap-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '6-1, 3-6, 7-6', true, 'coello'),
    row('tap-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '4-6, 6-4, 2-6', false, 'coello'),
    row('tap-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Men', 'Arturo Coello', 'A. Galán / F. Chingotto', '2-6, 6-3, 6-3', true, 'coello'),
    row('tap-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / A. Galán', '6-0, 6-4', true, 'coello'),
    row('tap-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Arturo Coello', 'M. Yanguas / J. Garrido', '6-0, 6-2', true, 'coello'),
    row('tap-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Men', 'Arturo Coello', 'J. Lebrón / A. Galán', '7-6, 4-6, 4-6', false, 'coello'),
    // 2023
    row('tap-23-mil', 'Milano P1', '2023-12-10', 'SF', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Di Nenno', '4-6, 6-7', false, 'coello'),
    row('tap-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-6, 6-1', true, 'coello'),
    row('tap-23-men', 'Mendoza P1', '2023-08-06', 'F', 'Men', 'Arturo Coello', 'F. Stupaczuk / M. Di Nenno', '6-2, 7-6', true, 'coello'),
    row('tap-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-5, 6-2', true, 'coello'),
    row('tap-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Arturo Coello', 'F. Chingotto / P. Navarro', '7-5, 7-6', true, 'coello'),
    // 2022
    row('tap-22-mil', 'Milano P1', '2022-12-11', 'SF', 'Men', 'Sanyo Gutiérrez', 'A. Galán / J. Lebrón', '3-6, 4-6', false),
    row('tap-22-mex', 'Mexico Major', '2022-12-04', 'F', 'Men', 'Sanyo Gutiérrez', 'A. Coello / F. Belasteguín', '3-6, 6-3, 3-6', false),
    row('tap-22-mad', 'Madrid P1', '2022-08-06', 'QF', 'Men', 'Sanyo Gutiérrez', 'F. Stupaczuk / P. Lima', '6-7, 4-6', false),
    row('tap-22-par', 'Paris Major', '2022-07-17', 'SF', 'Men', 'Sanyo Gutiérrez', 'A. Galán / J. Lebrón', '5-7, 6-7', false),
  ],

  coello: [
    // 2026
    row('coe-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '5-7, 7-6, 6-7', false, 'tapia'),
    row('coe-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Men', 'Agustín Tapia', 'Í. Jofre / J. Esbrí', '6-2, 4-6, 6-3', true, 'tapia'),
    row('coe-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Men', 'Agustín Tapia', 'J. Tello / P. Arce', '6-3, 6-4', true, 'tapia'),
    row('coe-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '4-6, 6-3, 6-2', true, 'tapia'),
    row('coe-26-ger', 'Germany P2', '2026-10-11', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / J. Sanz', '6-2, 7-6', true, 'tapia'),
    row('coe-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / J. Sanz', '6-3, 6-2', true, 'tapia'),
    row('coe-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 4-6, 7-6', true, 'tapia'),
    row('coe-26-lon', 'London P1', '2026-08-09', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 5-7, 7-5', true, 'tapia'),
    row('coe-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '6-2, 6-2', true, 'tapia'),
    row('coe-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-4', true, 'tapia'),
    row('coe-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'tapia'),
    row('coe-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-7, 6-1, 7-6', true, 'tapia'),
    row('coe-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '7-5, 7-6', true, 'tapia'),
    row('coe-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '1-6, 2-6', false, 'tapia'),
    row('coe-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'tapia'),
    row('coe-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '6-2, 3-6, 3-6', false, 'tapia'),
    row('coe-26-mia', 'Miami P1', '2026-03-29', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '5-7, 6-3, 3-6', false, 'tapia'),
    row('coe-26-can', 'Cancún P2', '2026-03-22', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / L. Augsburger', '6-3, 6-4', true, 'tapia'),
    row('coe-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'tapia'),
    // 2025
    row('coe-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-7, 6-3, 7-6', true, 'tapia'),
    row('coe-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'tapia'),
    row('coe-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 6-4', true, 'tapia'),
    row('coe-25-mil', 'Milano P1', '2025-10-12', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 3-6, 0-6', false, 'tapia'),
    row('coe-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'tapia'),
    row('coe-25-ger', 'Germany P2', '2025-09-28', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-7, 2-6', false, 'tapia'),
    row('coe-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-1, 6-4', true, 'tapia'),
    row('coe-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Men', 'Agustín Tapia', 'L. Augsburger / M. Di Nenno', '6-4, 3-6, 4-6', false, 'tapia'),
    row('coe-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '7-6, 7-5', true, 'tapia'),
    row('coe-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'tapia'),
    row('coe-25-bor', 'Bordeaux P2', '2025-07-06', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-2', true, 'tapia'),
    row('coe-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / F. Stupaczuk', '6-3, 6-4', true, 'tapia'),
    row('coe-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '3-6, 5-7', false, 'tapia'),
    row('coe-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Men', 'Agustín Tapia', 'L. Bergamini / P. Navarro', '6-2, 6-2', true, 'tapia'),
    row('coe-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '4-6, 7-6, 6-2', true, 'tapia'),
    row('coe-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '7-6, 6-2', true, 'tapia'),
    row('coe-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / F. Stupaczuk', '6-3, 5-7, 6-3', true, 'tapia'),
    // 2024
    row('coe-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Agustín Tapia', 'C. Nieto / J. Sanz', '6-3, 5-7, 3-6', false, 'tapia'),
    row('coe-24-mil', 'Milano P1', '2024-12-08', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 7-5', true, 'tapia'),
    row('coe-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / M. Yanguas', '4-6, 6-1, 6-2', true, 'tapia'),
    row('coe-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / M. Yanguas', '6-4, 6-2', true, 'tapia'),
    row('coe-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 6-3', true, 'tapia'),
    row('coe-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 6-1', true, 'tapia'),
    row('coe-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-4, 4-6, 6-3', true, 'tapia'),
    row('coe-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 6-2', true, 'tapia'),
    row('coe-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-3, 7-6', true, 'tapia'),
    row('coe-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 6-3', true, 'tapia'),
    row('coe-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '1-6, 1-6', false, 'tapia'),
    row('coe-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '4-6, 6-1, 1-6', false, 'tapia'),
    row('coe-24-san', 'Santiago P1', '2024-06-02', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-0, 4-6, 6-4', true, 'tapia'),
    row('coe-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-2, 2-6, 2-6', false, 'tapia'),
    row('coe-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '6-1, 3-6, 7-6', true, 'tapia'),
    row('coe-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '4-6, 6-4, 2-6', false, 'tapia'),
    row('coe-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Men', 'Agustín Tapia', 'A. Galán / F. Chingotto', '2-6, 6-3, 6-3', true, 'tapia'),
    row('coe-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / A. Galán', '6-0, 6-4', true, 'tapia'),
    row('coe-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Agustín Tapia', 'M. Yanguas / J. Garrido', '6-0, 6-2', true, 'tapia'),
    row('coe-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Men', 'Agustín Tapia', 'J. Lebrón / A. Galán', '7-6, 4-6, 4-6', false, 'tapia'),
    // 2023
    row('coe-23-mil', 'Milano P1', '2023-12-10', 'SF', 'Men', 'Agustín Tapia', 'F. Stupaczuk / M. Di Nenno', '4-6, 6-7', false, 'tapia'),
    row('coe-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-6, 6-1', true, 'tapia'),
    row('coe-23-men', 'Mendoza P1', '2023-08-06', 'F', 'Men', 'Agustín Tapia', 'F. Stupaczuk / M. Di Nenno', '6-2, 7-6', true, 'tapia'),
    row('coe-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-5, 6-2', true, 'tapia'),
    row('coe-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Agustín Tapia', 'F. Chingotto / P. Navarro', '7-5, 7-6', true, 'tapia'),
    // 2022
    row('coe-22-mex', 'Mexico Major', '2022-12-04', 'F', 'Men', 'Fernando Belasteguín', 'A. Tapia / S. Gutiérrez', '6-3, 3-6, 6-3', true),
    row('coe-22-men', 'Mendoza P1', '2022-08-14', 'F', 'Men', 'Fernando Belasteguín', 'F. Stupaczuk / P. Lima', '2-6, 6-4, 6-7', false),
    row('coe-22-par', 'Paris Major', '2022-07-17', 'QF', 'Men', 'Fernando Belasteguín', 'F. Chingotto / J. Tello', '4-6, 5-7', false),
    row('coe-22-qat', 'Qatar Major', '2022-04-02', 'SF', 'Men', 'Fernando Belasteguín', 'P. Navarro / M. Di Nenno', '3-6, 4-6', false),
  ],

  galan: [
    // 2026
    row('gal-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Federico Chingotto', 'F. Stupaczuk / J. Sanz', '7-5, 6-4', true, 'chingotto'),
    row('gal-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 6-4, 6-7', false, 'chingotto'),
    row('gal-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Federico Chingotto', 'C. Nieto / M. Yanguas', '6-4, 5-7, 6-4', true, 'chingotto'),
    row('gal-26-lon', 'London P1', '2026-08-09', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 7-5, 5-7', false, 'chingotto'),
    row('gal-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Men', 'Federico Chingotto', 'F. Guerrero / J. Leal', '6-2, 5-7, 7-6', true, 'chingotto'),
    row('gal-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 4-6', false, 'chingotto'),
    row('gal-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'chingotto'),
    row('gal-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '7-6, 1-6, 6-7', false, 'chingotto'),
    row('gal-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'chingotto'),
    row('gal-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-2, 6-1', true, 'chingotto'),
    row('gal-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 7-5', true, 'chingotto'),
    row('gal-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Men', 'Federico Chingotto', 'F. Stupaczuk / J. Sanz', '6-4, 6-3', true, 'chingotto'),
    row('gal-26-mia', 'Miami P1', '2026-03-29', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '7-5, 3-6, 6-3', true, 'chingotto'),
    row('gal-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Men', 'Federico Chingotto', 'J. Lebrón / L. Augsburger', '6-4, 7-5', true, 'chingotto'),
    row('gal-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'chingotto'),
    // 2025
    row('gal-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '7-6, 3-6, 6-7', false, 'chingotto'),
    row('gal-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'chingotto'),
    row('gal-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'chingotto'),
    row('gal-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Men', 'Federico Chingotto', 'J. Sanz / P. Navarro', '6-3, 6-4', true, 'chingotto'),
    row('gal-25-mil', 'Milano P1', '2025-10-12', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 6-3, 6-0', true, 'chingotto'),
    row('gal-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'chingotto'),
    row('gal-25-ger', 'Germany P2', '2025-09-28', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '7-6, 6-2', true, 'chingotto'),
    row('gal-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '1-6, 4-6', false, 'chingotto'),
    row('gal-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-7, 5-7', false, 'chingotto'),
    row('gal-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-3, 7-5', true, 'chingotto'),
    row('gal-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Men', 'Federico Chingotto', 'P. Cardona / L. Augsburger', '7-6, 6-1', true, 'chingotto'),
    row('gal-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 6-7, 2-6', false, 'chingotto'),
    row('gal-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-7, 2-6', false, 'chingotto'),
    row('gal-25-san', 'Santiago P1', '2025-03-30', 'F', 'Men', 'Federico Chingotto', 'J. Lebrón / F. Stupaczuk', 'W.O.', true, 'chingotto'),
    row('gal-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Federico Chingotto', 'J. Lebrón / F. Stupaczuk', '6-1, 7-6', true, 'chingotto'),
    // 2024
    row('gal-24-fin', 'Premier Padel Finals', '2024-12-22', '3rd Place', 'Men', 'Federico Chingotto', 'F. Stupaczuk / M. Yanguas', '6-4, 6-3', true, 'chingotto'),
    row('gal-24-mil', 'Milano P1', '2024-12-08', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'chingotto'),
    row('gal-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'chingotto'),
    row('gal-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 1-6', false, 'chingotto'),
    row('gal-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '4-6, 6-4, 3-6', false, 'chingotto'),
    row('gal-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'chingotto'),
    row('gal-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '3-6, 6-7', false, 'chingotto'),
    row('gal-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 3-6', false, 'chingotto'),
    row('gal-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-1, 6-1', true, 'chingotto'),
    row('gal-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-1, 1-6, 6-4', true, 'chingotto'),
    row('gal-24-san', 'Santiago P1', '2024-06-02', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '0-6, 6-4, 4-6', false, 'chingotto'),
    row('gal-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '2-6, 6-2, 6-2', true, 'chingotto'),
    row('gal-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '1-6, 6-3, 6-7', false, 'chingotto'),
    row('gal-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Men', 'Federico Chingotto', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-4', true, 'chingotto'),
    row('gal-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-4, 4-6, 6-2', true, 'chingotto'),
    row('gal-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-2, 3-6, 3-6', false, 'chingotto'),
    row('gal-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '0-6, 4-6', false, 'lebron'),
    row('gal-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '6-7, 6-4, 6-4', true, 'lebron'),
    // 2023
    row('gal-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Juan Lebrón', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-7, 7-6', true, 'lebron'),
    row('gal-23-par', 'Paris Major', '2023-09-10', 'SF', 'Men', 'Juan Lebrón', 'F. Chingotto / P. Navarro', '3-6, 4-6', false, 'lebron'),
    // 2022
    row('gal-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Juan Lebrón', 'V. Ruiz / L. Bergamini', '6-2, 6-2', true, 'lebron'),
    row('gal-22-new', 'NewGiza P1', '2022-10-30', 'F', 'Men', 'Juan Lebrón', 'F. Stupaczuk / P. Lima', '7-6, 6-7, 6-7', false, 'lebron'),
    row('gal-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '5-7, 6-2, 6-3', true, 'lebron'),
    row('gal-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Juan Lebrón', 'F. Chingotto / J. Tello', '6-3, 4-6, 6-4', true, 'lebron'),
    row('gal-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '4-6, 7-5, 6-4', true, 'lebron'),
    row('gal-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Juan Lebrón', 'P. Navarro / M. Di Nenno', '3-6, 6-7', false, 'lebron'),
  ],

  chingotto: [
    // 2026
    row('chi-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Alejandro Galán', 'F. Stupaczuk / J. Sanz', '7-5, 6-4', true, 'galan'),
    row('chi-26-par', 'Paris Major', '2026-09-13', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 6-4, 6-7', false, 'galan'),
    row('chi-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Alejandro Galán', 'C. Nieto / M. Yanguas', '6-4, 5-7, 6-4', true, 'galan'),
    row('chi-26-lon', 'London P1', '2026-08-09', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 7-5, 5-7', false, 'galan'),
    row('chi-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Men', 'Alejandro Galán', 'F. Guerrero / J. Leal', '6-2, 5-7, 7-6', true, 'galan'),
    row('chi-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 4-6', false, 'galan'),
    row('chi-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'galan'),
    row('chi-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '7-6, 1-6, 6-7', false, 'galan'),
    row('chi-26-ita', 'Italy Major', '2026-06-07', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'galan'),
    row('chi-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-2, 6-1', true, 'galan'),
    row('chi-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 7-5', true, 'galan'),
    row('chi-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Men', 'Alejandro Galán', 'F. Stupaczuk / J. Sanz', '6-4, 6-3', true, 'galan'),
    row('chi-26-mia', 'Miami P1', '2026-03-29', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '7-5, 3-6, 6-3', true, 'galan'),
    row('chi-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Men', 'Alejandro Galán', 'J. Lebrón / L. Augsburger', '6-4, 7-5', true, 'galan'),
    row('chi-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'galan'),
    // 2025
    row('chi-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '7-6, 3-6, 6-7', false, 'galan'),
    row('chi-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'galan'),
    row('chi-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'galan'),
    row('chi-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Men', 'Alejandro Galán', 'J. Sanz / P. Navarro', '6-3, 6-4', true, 'galan'),
    row('chi-25-mil', 'Milano P1', '2025-10-12', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '2-6, 6-3, 6-0', true, 'galan'),
    row('chi-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'galan'),
    row('chi-25-ger', 'Germany P2', '2025-09-28', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '7-6, 6-2', true, 'galan'),
    row('chi-25-par', 'Paris Major', '2025-09-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '1-6, 4-6', false, 'galan'),
    row('chi-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-7, 5-7', false, 'galan'),
    row('chi-25-ita', 'Italy Major', '2025-06-15', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-3, 7-5', true, 'galan'),
    row('chi-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Men', 'Alejandro Galán', 'P. Cardona / L. Augsburger', '7-6, 6-1', true, 'galan'),
    row('chi-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 6-7, 2-6', false, 'galan'),
    row('chi-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-7, 2-6', false, 'galan'),
    row('chi-25-san', 'Santiago P1', '2025-03-30', 'F', 'Men', 'Alejandro Galán', 'J. Lebrón / F. Stupaczuk', 'W.O.', true, 'galan'),
    row('chi-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Alejandro Galán', 'J. Lebrón / F. Stupaczuk', '6-1, 7-6', true, 'galan'),
    // 2024
    row('chi-24-fin', 'Premier Padel Finals', '2024-12-22', '3rd Place', 'Men', 'Alejandro Galán', 'F. Stupaczuk / M. Yanguas', '6-4, 6-3', true, 'galan'),
    row('chi-24-mil', 'Milano P1', '2024-12-08', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 5-7', false, 'galan'),
    row('chi-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'galan'),
    row('chi-24-par', 'Paris Major', '2024-10-06', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '2-6, 1-6', false, 'galan'),
    row('chi-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '4-6, 6-4, 3-6', false, 'galan'),
    row('chi-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'galan'),
    row('chi-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '3-6, 6-7', false, 'galan'),
    row('chi-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '2-6, 3-6', false, 'galan'),
    row('chi-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-1, 6-1', true, 'galan'),
    row('chi-24-ita', 'Italy Major', '2024-06-23', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-1, 1-6, 6-4', true, 'galan'),
    row('chi-24-san', 'Santiago P1', '2024-06-02', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '0-6, 6-4, 4-6', false, 'galan'),
    row('chi-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '2-6, 6-2, 6-2', true, 'galan'),
    row('chi-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '1-6, 6-3, 6-7', false, 'galan'),
    row('chi-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Men', 'Alejandro Galán', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-4', true, 'galan'),
    row('chi-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-4, 4-6, 6-2', true, 'galan'),
    row('chi-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-2, 3-6, 3-6', false, 'galan'),
    // 2023
    row('chi-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '6-7, 1-6', false, 'navarro'),
    row('chi-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '5-7, 2-6', false, 'navarro'),
    row('chi-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'navarro'),
    // 2022
    row('chi-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Juan Tello', 'A. Galán / J. Lebrón', '3-6, 6-4, 4-6', false),
    row('chi-22-qat', 'Qatar Major', '2022-04-02', 'QF', 'Men', 'Juan Tello', 'P. Navarro / M. Di Nenno', '4-6, 3-6', false),
  ],

  lebron: [
    // 2026
    row('leb-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '7-5, 6-7, 7-6', true, 'augsburger'),
    row('leb-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Leo Augsburger', 'T. Libaak / G. Alfonso', '7-6, 5-7, 6-3', true, 'augsburger'),
    row('leb-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '6-4, 3-6, 2-6', false, 'augsburger'),
    row('leb-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'augsburger'),
    row('leb-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '2-6, 6-3, 6-3', true, 'augsburger'),
    row('leb-26-can', 'Cancún P2', '2026-03-22', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'augsburger'),
    row('leb-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Men', 'Leo Augsburger', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'augsburger'),
    // 2025
    row('leb-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'stupaczuk'),
    row('leb-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'stupaczuk'),
    row('leb-25-san', 'Santiago P1', '2025-03-30', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', 'W.O.', false, 'stupaczuk'),
    row('leb-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '1-6, 6-7', false, 'stupaczuk'),
    row('leb-25-can', 'Cancún P2', '2025-03-16', 'F', 'Men', 'Franco Stupaczuk', 'T. Aguirre / G. Alfonso', '6-2, 6-2', true, 'stupaczuk'),
    row('leb-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '3-6, 7-5, 3-6', false, 'stupaczuk'),
    // 2024
    row('leb-24-par', 'Paris Major', '2024-10-06', 'SF', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'dinenno'),
    row('leb-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Men', 'Martín Di Nenno', 'J. Sanz / C. Nieto', '6-4, 6-3', true, 'dinenno'),
    row('leb-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '0-6, 4-6', false, 'galan'),
    row('leb-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Men', 'Alejandro Galán', 'A. Tapia / A. Coello', '6-7, 6-4, 6-4', true, 'galan'),
    // 2023
    row('leb-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Alejandro Galán', 'F. Stupaczuk / M. Di Nenno', '7-6, 6-7, 7-6', true, 'galan'),
    row('leb-23-par', 'Paris Major', '2023-09-10', 'SF', 'Men', 'Alejandro Galán', 'F. Chingotto / P. Navarro', '3-6, 4-6', false, 'galan'),
    // 2022
    row('leb-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Alejandro Galán', 'V. Ruiz / L. Bergamini', '6-2, 6-2', true, 'galan'),
    row('leb-22-new', 'NewGiza P1', '2022-10-30', 'F', 'Men', 'Alejandro Galán', 'F. Stupaczuk / P. Lima', '7-6, 6-7, 6-7', false, 'galan'),
    row('leb-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '5-7, 6-2, 6-3', true, 'galan'),
    row('leb-22-par', 'Paris Major', '2022-07-17', 'F', 'Men', 'Alejandro Galán', 'F. Chingotto / J. Tello', '6-3, 4-6, 6-4', true, 'galan'),
    row('leb-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '4-6, 7-5, 6-4', true, 'galan'),
    row('leb-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Alejandro Galán', 'P. Navarro / M. Di Nenno', '3-6, 6-7', false, 'galan'),
  ],

  augsburger: [
    // 2026
    row('aug-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '7-5, 6-7, 7-6', true, 'lebron'),
    row('aug-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Men', 'Juan Lebrón', 'T. Libaak / G. Alfonso', '7-6, 5-7, 6-3', true, 'lebron'),
    row('aug-26-mil', 'Milano P1', '2026-10-18', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '6-4, 3-6, 2-6', false, 'lebron'),
    row('aug-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'lebron'),
    row('aug-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '2-6, 6-3, 6-3', true, 'lebron'),
    row('aug-26-can', 'Cancún P2', '2026-03-22', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'lebron'),
    row('aug-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'lebron'),
    // 2025
    row('aug-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '4-6, 6-3, 6-4', true, 'dinenno'),
    row('aug-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Men', 'Pablo Cardona', 'A. Galán / F. Chingotto', '6-7, 1-6', false),
    // 2024
    row('aug-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'SF', 'Men', 'Álex Chozas', 'A. Tapia / A. Coello', '4-6, 2-6', false),
    // 2023
    row('aug-23-arg', 'Mendoza P1', '2023-08-06', 'R16', 'Men', 'Tino Libaak', 'F. Stupaczuk / M. Di Nenno', '4-6, 4-6', false),
  ],

  stupaczuk: [
    // 2026
    row('stu-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Jon Sanz', 'A. Galán / F. Chingotto', '5-7, 4-6', false, 'sanz'),
    row('stu-26-ger', 'Germany P2', '2026-10-11', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '2-6, 6-7', false, 'sanz'),
    row('stu-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '3-6, 2-6', false, 'sanz'),
    row('stu-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Men', 'Jon Sanz', 'A. Galán / F. Chingotto', '4-6, 3-6', false, 'sanz'),
    // 2025
    row('stu-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'lebron'),
    row('stu-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'lebron'),
    row('stu-25-san', 'Santiago P1', '2025-03-30', 'F', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', 'W.O.', false, 'lebron'),
    row('stu-25-mia', 'Miami P1', '2025-03-23', 'F', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', '1-6, 6-7', false, 'lebron'),
    row('stu-25-can', 'Cancún P2', '2025-03-16', 'F', 'Men', 'Juan Lebrón', 'T. Aguirre / G. Alfonso', '6-2, 6-2', true, 'lebron'),
    row('stu-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '3-6, 7-5, 3-6', false, 'lebron'),
    // 2024
    row('stu-24-fin', 'Premier Padel Finals', '2024-12-22', 'SF', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'yanguas'),
    row('stu-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '6-4, 1-6, 2-6', false, 'yanguas'),
    row('stu-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'yanguas'),
    row('stu-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Men', 'Mike Yanguas', 'J. Garrido / L. Bergamini', '6-3, 7-6', true, 'yanguas'),
    row('stu-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / F. Chingotto', '6-7, 4-6', false, 'dinenno'),
    // 2023
    row('stu-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-7, 7-6, 6-7', false, 'dinenno'),
    row('stu-23-men', 'Mendoza P1', '2023-08-06', 'F', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '2-6, 6-7', false, 'dinenno'),
    row('stu-23-qat', 'Qatar Major', '2023-03-05', 'F', 'Men', 'Martín Di Nenno', 'S. Gutiérrez / F. Belasteguín', '6-2, 7-6', true, 'dinenno'),
    // 2022
    row('stu-22-new', 'NewGiza P1', '2022-10-30', 'F', 'Men', 'Pablo Lima', 'A. Galán / J. Lebrón', '6-7, 7-6, 7-6', true),
    row('stu-22-men', 'Mendoza P1', '2022-08-14', 'F', 'Men', 'Pablo Lima', 'F. Belasteguín / A. Coello', '6-2, 4-6, 7-6', true),
    row('stu-22-mad', 'Madrid P1', '2022-08-06', 'SF', 'Men', 'Pablo Lima', 'A. Galán / J. Lebrón', '4-6, 5-7', false),
  ],

  dinenno: [
    // 2026
    row('din-26-par', 'Paris Major', '2026-09-13', 'SF', 'Men', 'Paquito Navarro', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'navarro'),
    row('din-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'SF', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'navarro'),
    // 2025
    row('din-25-par', 'Paris Major', '2025-09-14', 'QF', 'Men', 'Javi Garrido', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'garrido'),
    row('din-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Men', 'Leo Augsburger', 'A. Tapia / A. Coello', '4-6, 6-3, 6-4', true, 'augsburger'),
    // 2024
    row('din-24-par', 'Paris Major', '2024-10-06', 'SF', 'Men', 'Juan Lebrón', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'lebron'),
    row('din-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Men', 'Juan Lebrón', 'J. Sanz / C. Nieto', '6-4, 6-3', true, 'lebron'),
    row('din-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '6-7, 4-6', false, 'stupaczuk'),
    // 2023
    row('din-23-mil', 'Milano P1', '2023-12-10', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / J. Lebrón', '6-7, 7-6, 6-7', false, 'stupaczuk'),
    row('din-23-men', 'Mendoza P1', '2023-08-06', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '2-6, 6-7', false, 'stupaczuk'),
    row('din-23-qat', 'Qatar Major', '2023-03-05', 'F', 'Men', 'Franco Stupaczuk', 'S. Gutiérrez / F. Belasteguín', '6-2, 7-6', true, 'stupaczuk'),
    // 2022
    row('din-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '7-5, 2-6, 3-6', false, 'navarro'),
    row('din-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '6-4, 5-7, 4-6', false, 'navarro'),
    row('din-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Paquito Navarro', 'A. Galán / J. Lebrón', '6-3, 7-6', true, 'navarro'),
  ],

  navarro: [
    // 2026
    row('nav-26-par', 'Paris Major', '2026-09-13', 'SF', 'Men', 'Martín Di Nenno', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'dinenno'),
    row('nav-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'SF', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'dinenno'),
    // 2025
    row('nav-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Men', 'Jon Sanz', 'A. Galán / F. Chingotto', '3-6, 4-6', false, 'sanz'),
    row('nav-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Men', 'Lucas Bergamini', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'bergamini'),
    // 2024
    row('nav-24-ita', 'Italy Major', '2024-06-23', 'SF', 'Men', 'Juan Lebrón', 'A. Galán / F. Chingotto', '4-6, 5-7', false, 'lebron'),
    // 2023
    row('nav-23-par', 'Paris Major', '2023-09-10', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '6-7, 1-6', false, 'chingotto'),
    row('nav-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '5-7, 2-6', false, 'chingotto'),
    row('nav-23-ita', 'Italy Major', '2023-07-16', 'F', 'Men', 'Federico Chingotto', 'A. Tapia / A. Coello', '5-7, 6-7', false, 'chingotto'),
    // 2022
    row('nav-22-mad', 'Madrid P1', '2022-08-06', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '7-5, 2-6, 3-6', false, 'dinenno'),
    row('nav-22-ita', 'Italy Major', '2022-05-29', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-4, 5-7, 4-6', false, 'dinenno'),
    row('nav-22-qat', 'Qatar Major', '2022-04-02', 'F', 'Men', 'Martín Di Nenno', 'A. Galán / J. Lebrón', '6-3, 7-6', true, 'dinenno'),
  ],

  yanguas: [
    // 2026
    row('yan-26-fin', 'Premier Padel Finals', '2026-12-13', 'QF', 'Men', 'Coki Nieto', 'F. Stupaczuk / J. Sanz', '4-6, 6-7', false, 'nieto'),
    row('yan-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Coki Nieto', 'A. Galán / F. Chingotto', '4-6, 7-5, 4-6', false, 'nieto'),
    // 2025
    row('yan-25-mex', 'Mexico Major', '2025-11-30', 'SF', 'Men', 'Coki Nieto', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'nieto'),
    // 2024
    row('yan-24-fin', 'Premier Padel Finals', '2024-12-22', 'SF', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'stupaczuk'),
    row('yan-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '6-4, 1-6, 2-6', false, 'stupaczuk'),
    row('yan-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '4-6, 2-6', false, 'stupaczuk'),
    row('yan-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Men', 'Franco Stupaczuk', 'J. Garrido / L. Bergamini', '6-3, 7-6', true, 'stupaczuk'),
    row('yan-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Javi Garrido', 'A. Tapia / A. Coello', '0-6, 2-6', false, 'garrido'),
    // 2023
    row('yan-23-ita', 'Italy Major', '2023-07-16', 'QF', 'Men', 'Fernando Belasteguín', 'A. Tapia / A. Coello', '4-6, 3-6', false),
    // 2022
    row('yan-22-par', 'Paris Major', '2022-07-17', 'R16', 'Men', 'Coki Nieto', 'A. Galán / J. Lebrón', '2-6, 3-6', false, 'nieto'),
  ],

  nieto: [
    // 2026
    row('nie-26-fin', 'Premier Padel Finals', '2026-12-13', 'QF', 'Men', 'Mike Yanguas', 'F. Stupaczuk / J. Sanz', '4-6, 6-7', false, 'yanguas'),
    row('nie-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Men', 'Mike Yanguas', 'A. Galán / F. Chingotto', '4-6, 7-5, 4-6', false, 'yanguas'),
    // 2025
    row('nie-25-mex', 'Mexico Major', '2025-11-30', 'SF', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '3-6, 4-6', false, 'yanguas'),
    // 2024
    row('nie-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Jon Sanz', 'A. Tapia / A. Coello', '3-6, 7-5, 6-3', true, 'sanz'),
    row('nie-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Men', 'Jon Sanz', 'J. Lebrón / M. Di Nenno', '3-6, 4-6', false, 'sanz'),
    row('nie-24-bor', 'Bordeaux P2', '2024-06-16', 'F', 'Men', 'Jon Sanz', 'Á. Ruiz / M. González', '6-4, 6-3', true, 'sanz'),
    // 2023
    row('nie-23-par', 'Paris Major', '2023-09-10', 'QF', 'Men', 'Jon Sanz', 'F. Chingotto / P. Navarro', '4-6, 6-7', false, 'sanz'),
    // 2022
    row('nie-22-par', 'Paris Major', '2022-07-17', 'R16', 'Men', 'Mike Yanguas', 'A. Galán / J. Lebrón', '2-6, 3-6', false, 'yanguas'),
  ],

  garrido: [
    // 2026
    row('gar-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Men', 'Lucas Bergamini', 'M. Yanguas / C. Nieto', '6-7, 4-6', false, 'bergamini'),
    // 2025
    row('gar-25-par', 'Paris Major', '2025-09-14', 'QF', 'Men', 'Martín Di Nenno', 'A. Tapia / A. Coello', '4-6, 3-6', false, 'dinenno'),
    // 2024
    row('gar-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Men', 'Lucas Bergamini', 'F. Stupaczuk / M. Yanguas', '3-6, 6-7', false, 'bergamini'),
    row('gar-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Men', 'Mike Yanguas', 'A. Tapia / A. Coello', '0-6, 2-6', false, 'yanguas'),
    // 2023
    row('gar-23-mil', 'Milano P1', '2023-12-10', 'QF', 'Men', 'Momo González', 'A. Galán / J. Lebrón', '4-6, 5-7', false),
    // 2022
    row('gar-22-mad', 'Madrid P1', '2022-08-06', 'R16', 'Men', 'Lucas Campagnolo', 'A. Galán / J. Lebrón', '3-6, 4-6', false),
  ],

  sanz: [
    // 2026
    row('san-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '5-7, 4-6', false, 'stupaczuk'),
    row('san-26-ger', 'Germany P2', '2026-10-11', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '2-6, 6-7', false, 'stupaczuk'),
    row('san-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Men', 'Franco Stupaczuk', 'A. Tapia / A. Coello', '3-6, 2-6', false, 'stupaczuk'),
    row('san-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Men', 'Franco Stupaczuk', 'A. Galán / F. Chingotto', '4-6, 3-6', false, 'stupaczuk'),
    // 2025
    row('san-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Men', 'Paquito Navarro', 'A. Galán / F. Chingotto', '3-6, 4-6', false, 'navarro'),
    row('san-25-par', 'Paris Major', '2025-09-14', 'SF', 'Men', 'Momo González', 'A. Tapia / A. Coello', '3-6, 4-6', false),
    // 2024
    row('san-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Men', 'Coki Nieto', 'A. Tapia / A. Coello', '3-6, 7-5, 6-3', true, 'nieto'),
    row('san-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Men', 'Coki Nieto', 'J. Lebrón / M. Di Nenno', '3-6, 4-6', false, 'nieto'),
    row('san-24-bor', 'Bordeaux P2', '2024-06-16', 'F', 'Men', 'Coki Nieto', 'Á. Ruiz / M. González', '6-4, 6-3', true, 'nieto'),
    // 2023
    row('san-23-par', 'Paris Major', '2023-09-10', 'QF', 'Men', 'Coki Nieto', 'F. Chingotto / P. Navarro', '4-6, 6-7', false, 'nieto'),
    // 2022
    row('san-22-mil', 'Milano P1', '2022-12-11', 'R16', 'Men', 'Lucas Campagnolo', 'P. Navarro / J. Tello', '4-6, 5-7', false),
  ],

  bergamini: [
    // 2026
    row('ber-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'QF', 'Men', 'Javi Garrido', 'M. Yanguas / C. Nieto', '6-7, 4-6', false, 'garrido'),
    // 2025
    row('ber-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Men', 'Paquito Navarro', 'A. Tapia / A. Coello', '2-6, 2-6', false, 'navarro'),
    // 2024
    row('ber-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Men', 'Javi Garrido', 'F. Stupaczuk / M. Yanguas', '3-6, 6-7', false, 'garrido'),
    // 2023
    row('ber-23-par', 'Paris Major', '2023-09-10', 'R16', 'Men', 'Víctor Ruiz', 'A. Galán / J. Lebrón', '2-6, 4-6', false),
    // 2022
    row('ber-22-mil', 'Milano P1', '2022-12-11', 'F', 'Men', 'Víctor Ruiz', 'A. Galán / J. Lebrón', '2-6, 2-6', false),
  ],

  triay: [
    // 2026 (Brea withdrew prior to Barcelona Finals 2026; Triay played QF with Alejandra Salazar)
    row('tri-26-fin', 'Premier Padel Finals', '2026-12-13', 'QF', 'Women', 'Alejandra Salazar', 'M. Ortega / S. Araújo', '4-6, 4-6', false),
    row('tri-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '3-6, 6-1, 6-1', true, 'brea'),
    row('tri-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '6-4, 6-3', true, 'brea'),
    row('tri-26-lon', 'London P1', '2026-08-09', 'F', 'Women', 'Delfina Brea', 'C. Fernández / M. Calvo', '5-7, 3-6', false, 'brea'),
    row('tri-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Women', 'Delfina Brea', 'C. Fernández / M. Calvo', '6-2, 6-7, 7-6', true, 'brea'),
    row('tri-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '6-4, 7-5', true, 'brea'),
    row('tri-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Women', 'Delfina Brea', 'T. Icardo / C. Jensen', '4-6, 5-7', false, 'brea'),
    row('tri-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '6-1, 7-5', true, 'brea'),
    row('tri-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '3-6, 5-7', false, 'brea'),
    row('tri-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '4-6, 4-6', false, 'brea'),
    row('tri-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '5-7, 2-6', false, 'brea'),
    row('tri-26-mia', 'Miami P1', '2026-03-29', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '3-6, 6-4, 5-7', false, 'brea'),
    row('tri-26-can', 'Cancún P2', '2026-03-22', 'F', 'Women', 'Delfina Brea', 'P. Josemaría / B. González', '6-4, 6-3', true, 'brea'),
    row('tri-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'brea'),
    row('tri-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / A. Ustero', '4-6, 5-7', false, 'brea'),
    // 2025
    row('tri-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Delfina Brea', 'B. González / C. Fernández', '4-6, 6-0, 3-6', false, 'brea'),
    row('tri-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Women', 'Delfina Brea', 'B. González / C. Fernández', '4-6, 3-6', false, 'brea'),
    row('tri-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Women', 'Delfina Brea', 'B. González / C. Fernández', '5-7, 4-6', false, 'brea'),
    row('tri-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-3, 6-4', true, 'brea'),
    row('tri-25-ger', 'Germany P2', '2025-09-28', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'brea'),
    row('tri-25-par', 'Paris Major', '2025-09-14', 'F', 'Women', 'Delfina Brea', 'M. Ortega / T. Icardo', '6-3, 6-2', true, 'brea'),
    row('tri-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Women', 'Delfina Brea', 'B. González / C. Fernández', '4-6, 5-7', false, 'brea'),
    row('tri-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 6-3', true, 'brea'),
    row('tri-25-ita', 'Italy Major', '2025-06-15', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 6-2', true, 'brea'),
    row('tri-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Women', 'Delfina Brea', 'B. González / C. Fernández', '3-6, 4-6', false, 'brea'),
    row('tri-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'brea'),
    row('tri-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 6-4', true, 'brea'),
    row('tri-25-mia', 'Miami P1', '2025-03-23', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-3, 6-4', true, 'brea'),
    row('tri-25-can', 'Cancún P2', '2025-03-16', 'F', 'Women', 'Delfina Brea', 'M. Ortega / S. Araújo', '6-3, 6-1', true, 'brea'),
    row('tri-25-gij', 'Gijón P2', '2025-03-02', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'brea'),
    // 2024
    row('tri-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '3-6, 3-6', false, 'fernandez'),
    row('tri-24-mil', 'Milano P1', '2024-12-08', 'F', 'Women', 'Claudia Fernández', 'D. Brea / B. González', '6-7, 5-2 ret.', true, 'fernandez'),
    row('tri-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Claudia Fernández', 'M. Ortega / S. Araújo', '6-7, 6-1, 6-4', true, 'fernandez'),
    row('tri-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '5-7, 6-7', false, 'fernandez'),
    row('tri-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '6-3, 6-2', true, 'fernandez'),
    row('tri-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '4-6, 4-6', false, 'fernandez'),
    row('tri-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Claudia Fernández', 'D. Brea / B. González', '6-4, 6-2', true, 'fernandez'),
    row('tri-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '3-6, 4-6', false, 'fernandez'),
    row('tri-24-bor', 'Bordeaux P2', '2024-06-16', 'F', 'Women', 'Claudia Fernández', 'M. Ortega / V. Virseda', '7-5, 7-5', true, 'fernandez'),
    row('tri-24-san', 'Santiago P1', '2024-06-02', 'F', 'Women', 'Claudia Fernández', 'L. Sainz / P. Llaguno', '6-1, 6-4', true, 'fernandez'),
    row('tri-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Women', 'Claudia Fernández', 'D. Brea / B. González', '6-3, 0-6, 2-6', false, 'fernandez'),
    row('tri-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Women', 'Claudia Fernández', 'D. Brea / B. González', '4-6, 4-6', false, 'fernandez'),
    row('tri-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '3-6, 1-6', false, 'fernandez'),
    // 2023
    row('tri-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Marta Ortega', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'ortega'),
    row('tri-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Marta Ortega', 'A. Sánchez / P. Josemaría', '6-3, 3-6, 7-5', true, 'ortega'),
  ],

  fernandez: [
    // 2026
    row('fer-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Martina Calvo', 'P. Josemaría / B. González', '4-6, 2-6', false, 'calvo'),
    row('fer-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Martina Calvo', 'P. Josemaría / B. González', '4-6, 3-6', false, 'calvo'),
    row('fer-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Martina Calvo', 'P. Josemaría / B. González', '6-4, 7-5', true, 'calvo'),
    row('fer-26-ger', 'Germany P2', '2026-10-11', 'F', 'Women', 'Martina Calvo', 'A. Sánchez / A. Ustero', '6-4, 6-3', true, 'calvo'),
    row('fer-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Martina Calvo', 'A. Sánchez / A. Ustero', '2-6, 0-6', false, 'calvo'),
    row('fer-26-lon', 'London P1', '2026-08-09', 'F', 'Women', 'Martina Calvo', 'G. Triay / D. Brea', '7-5, 6-3', true, 'calvo'),
    row('fer-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Women', 'Martina Calvo', 'G. Triay / D. Brea', '2-6, 7-6, 6-7', false, 'calvo'),
    row('fer-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Women', 'Sofia Araújo', 'A. Sánchez / A. Ustero', '4-6, 6-3, 2-6', false, 'araujo'),
    // 2025
    row('fer-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-4, 0-6, 6-3', true, 'bgonzalez'),
    row('fer-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-4, 6-3', true, 'bgonzalez'),
    row('fer-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '7-5, 6-4', true, 'bgonzalez'),
    row('fer-25-mil', 'Milano P1', '2025-10-12', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '4-6, 5-7', false, 'bgonzalez'),
    row('fer-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-4, 7-5', true, 'bgonzalez'),
    row('fer-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Women', 'Beatriz González', 'M. Ortega / T. Icardo', '6-3, 6-4', true, 'bgonzalez'),
    row('fer-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '3-6, 4-6', false, 'bgonzalez'),
    row('fer-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'bgonzalez'),
    row('fer-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-3, 6-4', true, 'bgonzalez'),
    // 2024
    row('fer-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '3-6, 3-6', false, 'triay'),
    row('fer-24-mil', 'Milano P1', '2024-12-08', 'F', 'Women', 'Gemma Triay', 'D. Brea / B. González', '6-7, 5-2 ret.', true, 'triay'),
    row('fer-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Gemma Triay', 'M. Ortega / S. Araújo', '6-7, 6-1, 6-4', true, 'triay'),
    row('fer-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '5-7, 6-7', false, 'triay'),
    row('fer-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-3, 6-2', true, 'triay'),
    row('fer-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '4-6, 4-6', false, 'triay'),
    row('fer-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Gemma Triay', 'D. Brea / B. González', '6-4, 6-2', true, 'triay'),
    row('fer-24-bor', 'Bordeaux P2', '2024-06-16', 'F', 'Women', 'Gemma Triay', 'M. Ortega / V. Virseda', '7-5, 7-5', true, 'triay'),
    row('fer-24-san', 'Santiago P1', '2024-06-02', 'F', 'Women', 'Gemma Triay', 'L. Sainz / P. Llaguno', '6-1, 6-4', true, 'triay'),
    row('fer-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '3-6, 1-6', false, 'triay'),
    // 2023
    row('fer-23-par', 'Paris Major', '2023-09-10', 'QF', 'Women', 'Victoria Iglesias', 'A. Sánchez / P. Josemaría', '2-6, 3-6', false),
  ],

  sanchez: [
    // 2026
    row('sana-26-fin', 'Premier Padel Finals', '2026-12-13', 'QF', 'Women', 'Andrea Ustero', 'T. Icardo / C. Jensen', '3-6, 6-3, 4-6', false, 'ustero'),
    row('sana-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '6-3, 1-6, 1-6', false, 'ustero'),
    row('sana-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Andrea Ustero', 'P. Josemaría / B. González', '7-6, 6-3', true, 'ustero'),
    row('sana-26-ger', 'Germany P2', '2026-10-11', 'F', 'Women', 'Andrea Ustero', 'C. Fernández / M. Calvo', '4-6, 3-6', false, 'ustero'),
    row('sana-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Women', 'Andrea Ustero', 'P. Josemaría / B. González', '6-4, 6-4', true, 'ustero'),
    row('sana-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Andrea Ustero', 'C. Fernández / M. Calvo', '6-2, 6-0', true, 'ustero'),
    row('sana-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Women', 'Andrea Ustero', 'P. Josemaría / B. González', '4-6, 3-6', false, 'ustero'),
    row('sana-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Women', 'Andrea Ustero', 'C. Fernández / S. Araújo', '6-4, 3-6, 6-2', true, 'ustero'),
    row('sana-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '1-6, 5-7', false, 'ustero'),
    row('sana-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '4-6, 2-6', false, 'ustero'),
    row('sana-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Women', 'Andrea Ustero', 'G. Triay / D. Brea', '6-4, 7-5', true, 'ustero'),
    // 2025
    row('sana-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Women', 'Paula Josemaría', 'B. González / C. Fernández', '4-6, 5-7', false, 'josemaria'),
    row('sana-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Women', 'Paula Josemaría', 'A. Salazar / M. Calvo', '6-3, 6-0', true, 'josemaria'),
    row('sana-25-mil', 'Milano P1', '2025-10-12', 'F', 'Women', 'Paula Josemaría', 'B. González / C. Fernández', '6-4, 7-5', true, 'josemaria'),
    row('sana-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '3-6, 4-6', false, 'josemaria'),
    row('sana-25-ger', 'Germany P2', '2025-09-28', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 5-7', false, 'josemaria'),
    row('sana-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 3-6', false, 'josemaria'),
    row('sana-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Women', 'Paula Josemaría', 'B. González / C. Fernández', '6-3, 6-4', true, 'josemaria'),
    row('sana-25-ita', 'Italy Major', '2025-06-15', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 2-6', false, 'josemaria'),
    row('sana-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Women', 'Paula Josemaría', 'B. González / C. Fernández', '6-2, 6-4', true, 'josemaria'),
    row('sana-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-2, 6-4', true, 'josemaria'),
    row('sana-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 4-6', false, 'josemaria'),
    row('sana-25-mia', 'Miami P1', '2025-03-23', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '3-6, 4-6', false, 'josemaria'),
    row('sana-25-gij', 'Gijón P2', '2025-03-02', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 5-7', false, 'josemaria'),
    row('sana-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Women', 'Paula Josemaría', 'D. Brea / G. Triay', '6-4, 6-3', true, 'josemaria'),
    // 2024
    row('sana-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '6-3, 6-3', true, 'josemaria'),
    row('sana-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '7-5, 7-6', true, 'josemaria'),
    row('sana-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Paula Josemaría', 'D. Brea / A. Ustero', '6-4, 6-0', true, 'josemaria'),
    row('sana-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '2-6, 3-6', false, 'josemaria'),
    row('sana-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '6-4, 6-4', true, 'josemaria'),
    row('sana-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / S. Araújo', '6-3, 6-2', true, 'josemaria'),
    row('sana-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '6-3, 6-4', true, 'josemaria'),
    row('sana-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / S. Araújo', '4-6, 5-7', false, 'josemaria'),
    row('sana-24-ita', 'Italy Major', '2024-06-23', 'F', 'Women', 'Paula Josemaría', 'L. Sainz / P. Llaguno', '6-1, 6-0', true, 'josemaria'),
    row('sana-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Women', 'Paula Josemaría', 'D. Brea / B. González', '6-1, 6-2', true, 'josemaria'),
    row('sana-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Women', 'Paula Josemaría', 'D. Brea / B. González', '3-6, 1-6', false, 'josemaria'),
    row('sana-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Women', 'Paula Josemaría', 'G. Triay / C. Fernández', '6-3, 6-1', true, 'josemaria'),
    row('sana-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Women', 'Paula Josemaría', 'D. Brea / B. González', '6-3, 6-2', true, 'josemaria'),
    // 2023
    row('sana-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / G. Triay', '6-2, 6-4', true, 'josemaria'),
    row('sana-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Paula Josemaría', 'D. Brea / B. González', '7-5, 6-7, 6-7', false, 'josemaria'),
    row('sana-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Paula Josemaría', 'M. Ortega / G. Triay', '3-6, 6-3, 5-7', false, 'josemaria'),
  ],

  josemaria: [
    // 2026
    row('jos-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Beatriz González', 'C. Fernández / M. Calvo', '6-4, 6-2', true, 'bgonzalez'),
    row('jos-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Beatriz González', 'C. Fernández / M. Calvo', '6-4, 6-3', true, 'bgonzalez'),
    row('jos-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Beatriz González', 'C. Fernández / M. Calvo', '4-6, 5-7', false, 'bgonzalez'),
    row('jos-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Beatriz González', 'A. Sánchez / A. Ustero', '6-7, 3-6', false, 'bgonzalez'),
    row('jos-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Women', 'Beatriz González', 'A. Sánchez / A. Ustero', '4-6, 4-6', false, 'bgonzalez'),
    row('jos-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '4-6, 3-6', false, 'bgonzalez'),
    row('jos-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '4-6, 5-7', false, 'bgonzalez'),
    row('jos-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Women', 'Beatriz González', 'A. Sánchez / A. Ustero', '6-4, 6-3', true, 'bgonzalez'),
    row('jos-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-3, 7-5', true, 'bgonzalez'),
    row('jos-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-4, 6-4', true, 'bgonzalez'),
    row('jos-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '7-5, 6-2', true, 'bgonzalez'),
    row('jos-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Women', 'Beatriz González', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'bgonzalez'),
    row('jos-26-mia', 'Miami P1', '2026-03-29', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '6-3, 4-6, 7-5', true, 'bgonzalez'),
    row('jos-26-can', 'Cancún P2', '2026-03-22', 'F', 'Women', 'Beatriz González', 'G. Triay / D. Brea', '4-6, 3-6', false, 'bgonzalez'),
    // 2025
    row('jos-25-fin', 'Premier Padel Finals', '2025-12-14', 'SF', 'Women', 'Ariana Sánchez', 'B. González / C. Fernández', '4-6, 5-7', false, 'sanchez'),
    row('jos-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Women', 'Ariana Sánchez', 'A. Salazar / M. Calvo', '6-3, 6-0', true, 'sanchez'),
    row('jos-25-mil', 'Milano P1', '2025-10-12', 'F', 'Women', 'Ariana Sánchez', 'B. González / C. Fernández', '6-4, 7-5', true, 'sanchez'),
    row('jos-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '3-6, 4-6', false, 'sanchez'),
    row('jos-25-ger', 'Germany P2', '2025-09-28', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 5-7', false, 'sanchez'),
    row('jos-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 3-6', false, 'sanchez'),
    row('jos-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Women', 'Ariana Sánchez', 'B. González / C. Fernández', '6-3, 6-4', true, 'sanchez'),
    row('jos-25-ita', 'Italy Major', '2025-06-15', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 2-6', false, 'sanchez'),
    row('jos-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Women', 'Ariana Sánchez', 'B. González / C. Fernández', '6-2, 6-4', true, 'sanchez'),
    row('jos-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '6-2, 6-4', true, 'sanchez'),
    row('jos-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 4-6', false, 'sanchez'),
    row('jos-25-mia', 'Miami P1', '2025-03-23', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '3-6, 4-6', false, 'sanchez'),
    row('jos-25-gij', 'Gijón P2', '2025-03-02', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 5-7', false, 'sanchez'),
    row('jos-25-riy', 'Riyadh Season P1', '2025-02-15', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / G. Triay', '6-4, 6-3', true, 'sanchez'),
    // 2024
    row('jos-24-fin', 'Premier Padel Finals', '2024-12-22', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '6-3, 6-3', true, 'sanchez'),
    row('jos-24-kuw', 'Kuwait City P1', '2024-11-17', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '7-5, 7-6', true, 'sanchez'),
    row('jos-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / A. Ustero', '6-4, 6-0', true, 'sanchez'),
    row('jos-24-val', 'Valladolid P2', '2024-09-22', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '2-6, 3-6', false, 'sanchez'),
    row('jos-24-rot', 'Rotterdam P1', '2024-09-15', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '6-4, 6-4', true, 'sanchez'),
    row('jos-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / S. Araújo', '6-3, 6-2', true, 'sanchez'),
    row('jos-24-mal', 'Andalucia Malaga P1', '2024-07-14', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '6-3, 6-4', true, 'sanchez'),
    row('jos-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / S. Araújo', '4-6, 5-7', false, 'sanchez'),
    row('jos-24-ita', 'Italy Major', '2024-06-23', 'F', 'Women', 'Ariana Sánchez', 'L. Sainz / P. Llaguno', '6-1, 6-0', true, 'sanchez'),
    row('jos-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / B. González', '6-1, 6-2', true, 'sanchez'),
    row('jos-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / B. González', '3-6, 1-6', false, 'sanchez'),
    row('jos-24-qat', 'Qatar Major', '2024-03-08', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / C. Fernández', '6-3, 6-1', true, 'sanchez'),
    row('jos-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / B. González', '6-3, 6-2', true, 'sanchez'),
    // 2023
    row('jos-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / G. Triay', '6-2, 6-4', true, 'sanchez'),
    row('jos-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Ariana Sánchez', 'D. Brea / B. González', '7-5, 6-7, 6-7', false, 'sanchez'),
    row('jos-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Ariana Sánchez', 'M. Ortega / G. Triay', '3-6, 6-3, 5-7', false, 'sanchez'),
  ],

  bgonzalez: [
    // 2026
    row('bgo-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Paula Josemaría', 'C. Fernández / M. Calvo', '6-4, 6-2', true, 'josemaria'),
    row('bgo-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Paula Josemaría', 'C. Fernández / M. Calvo', '6-4, 6-3', true, 'josemaria'),
    row('bgo-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Paula Josemaría', 'C. Fernández / M. Calvo', '4-6, 5-7', false, 'josemaria'),
    row('bgo-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Paula Josemaría', 'A. Sánchez / A. Ustero', '6-7, 3-6', false, 'josemaria'),
    row('bgo-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Women', 'Paula Josemaría', 'A. Sánchez / A. Ustero', '4-6, 4-6', false, 'josemaria'),
    row('bgo-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 3-6', false, 'josemaria'),
    row('bgo-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 5-7', false, 'josemaria'),
    row('bgo-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Women', 'Paula Josemaría', 'A. Sánchez / A. Ustero', '6-4, 6-3', true, 'josemaria'),
    row('bgo-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-3, 7-5', true, 'josemaria'),
    row('bgo-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-4, 6-4', true, 'josemaria'),
    row('bgo-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '7-5, 6-2', true, 'josemaria'),
    row('bgo-26-new', 'Newgiza P2', '2026-04-18', 'F', 'Women', 'Paula Josemaría', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'josemaria'),
    row('bgo-26-mia', 'Miami P1', '2026-03-29', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '6-3, 4-6, 7-5', true, 'josemaria'),
    row('bgo-26-can', 'Cancún P2', '2026-03-22', 'F', 'Women', 'Paula Josemaría', 'G. Triay / D. Brea', '4-6, 3-6', false, 'josemaria'),
    // 2025
    row('bgo-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '6-4, 0-6, 6-3', true, 'fernandez'),
    row('bgo-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '6-4, 6-3', true, 'fernandez'),
    row('bgo-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '7-5, 6-4', true, 'fernandez'),
    row('bgo-25-mil', 'Milano P1', '2025-10-12', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '4-6, 5-7', false, 'fernandez'),
    row('bgo-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '6-4, 7-5', true, 'fernandez'),
    row('bgo-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Women', 'Claudia Fernández', 'M. Ortega / T. Icardo', '6-3, 6-4', true, 'fernandez'),
    row('bgo-25-val', 'Valladolid P2', '2025-06-29', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '3-6, 4-6', false, 'fernandez'),
    row('bgo-25-bue', 'Buenos Aires P1', '2025-06-01', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'fernandez'),
    row('bgo-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '6-3, 6-4', true, 'fernandez'),
    // 2024
    row('bgo-24-mil', 'Milano P1', '2024-12-08', 'F', 'Women', 'Delfina Brea', 'G. Triay / C. Fernández', '7-6, 2-5 ret.', false, 'brea'),
    row('bgo-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Women', 'Delfina Brea', 'A. Alonso / A. Ustero', '6-2, 6-3', true, 'brea'),
    row('bgo-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Delfina Brea', 'G. Triay / C. Fernández', '4-6, 2-6', false, 'brea'),
    row('bgo-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '1-6, 2-6', false, 'brea'),
    row('bgo-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Women', 'Delfina Brea', 'G. Triay / C. Fernández', '3-6, 6-0, 6-2', true, 'brea'),
    row('bgo-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '6-3, 6-1', true, 'brea'),
    row('bgo-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Women', 'Delfina Brea', 'G. Triay / C. Fernández', '6-4, 6-4', true, 'brea'),
    row('bgo-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Women', 'Delfina Brea', 'A. Salazar / T. Icardo', '6-4, 6-3', true, 'brea'),
    row('bgo-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '3-6, 2-6', false, 'brea'),
    // 2023
    row('bgo-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Delfina Brea', 'Mapi Alayeto / Majo Alayeto', '6-0, 6-3', true, 'brea'),
    row('bgo-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '5-7, 7-6, 7-6', true, 'brea'),
  ],

  brea: [
    // 2026
    row('bre-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '3-6, 6-1, 6-1', true, 'triay'),
    row('bre-26-mad', 'Comunidad De Madrid P1', '2026-09-06', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '6-4, 6-3', true, 'triay'),
    row('bre-26-lon', 'London P1', '2026-08-09', 'F', 'Women', 'Gemma Triay', 'C. Fernández / M. Calvo', '5-7, 3-6', false, 'triay'),
    row('bre-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Women', 'Gemma Triay', 'C. Fernández / M. Calvo', '6-2, 6-7, 7-6', true, 'triay'),
    row('bre-26-mal', 'Andalucia Malaga P1', '2026-07-19', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '6-4, 7-5', true, 'triay'),
    row('bre-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Women', 'Gemma Triay', 'T. Icardo / C. Jensen', '4-6, 5-7', false, 'triay'),
    row('bre-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '6-1, 7-5', true, 'triay'),
    row('bre-26-bue', 'Buenos Aires P1', '2026-05-17', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '3-6, 5-7', false, 'triay'),
    row('bre-26-asu', 'Asunción P2', '2026-05-10', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '4-6, 4-6', false, 'triay'),
    row('bre-26-bru', 'Brussels P2', '2026-04-26', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '5-7, 2-6', false, 'triay'),
    row('bre-26-mia', 'Miami P1', '2026-03-29', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '3-6, 6-4, 5-7', false, 'triay'),
    row('bre-26-can', 'Cancún P2', '2026-03-22', 'F', 'Women', 'Gemma Triay', 'P. Josemaría / B. González', '6-4, 6-3', true, 'triay'),
    row('bre-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '6-4, 6-2', true, 'triay'),
    row('bre-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / A. Ustero', '4-6, 5-7', false, 'triay'),
    // 2025
    row('bre-25-fin', 'Premier Padel Finals', '2025-12-14', 'F', 'Women', 'Gemma Triay', 'B. González / C. Fernández', '4-6, 6-0, 3-6', false, 'triay'),
    row('bre-25-mex', 'Mexico Major', '2025-11-30', 'F', 'Women', 'Gemma Triay', 'B. González / C. Fernández', '4-6, 3-6', false, 'triay'),
    row('bre-25-dub', 'Dubai P1', '2025-11-16', 'F', 'Women', 'Gemma Triay', 'B. González / C. Fernández', '5-7, 4-6', false, 'triay'),
    row('bre-25-rot', 'Rotterdam P1', '2025-10-05', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-3, 6-4', true, 'triay'),
    row('bre-25-ger', 'Germany P2', '2025-09-28', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'triay'),
    row('bre-25-par', 'Paris Major', '2025-09-14', 'F', 'Women', 'Gemma Triay', 'M. Ortega / T. Icardo', '6-3, 6-2', true, 'triay'),
    row('bre-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'F', 'Women', 'Gemma Triay', 'B. González / C. Fernández', '4-6, 5-7', false, 'triay'),
    row('bre-25-tar', 'Cupra Costa Daurada Tarragona P1', '2025-08-03', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 6-3', true, 'triay'),
    row('bre-25-ita', 'Italy Major', '2025-06-15', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 6-2', true, 'triay'),
    row('bre-25-asu', 'Asunción P2', '2025-05-25', 'F', 'Women', 'Gemma Triay', 'B. González / C. Fernández', '3-6, 4-6', false, 'triay'),
    row('bre-25-bru', 'Brussels P2', '2025-04-27', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'triay'),
    row('bre-25-qat', 'Qatar Major', '2025-04-19', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 6-4', true, 'triay'),
    row('bre-25-mia', 'Miami P1', '2025-03-23', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-3, 6-4', true, 'triay'),
    row('bre-25-can', 'Cancún P2', '2025-03-16', 'F', 'Women', 'Gemma Triay', 'M. Ortega / S. Araújo', '6-3, 6-1', true, 'triay'),
    row('bre-25-gij', 'Gijón P2', '2025-03-02', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'triay'),
    // 2024
    row('bre-24-mil', 'Milano P1', '2024-12-08', 'F', 'Women', 'Beatriz González', 'G. Triay / C. Fernández', '7-6, 2-5 ret.', false, 'bgonzalez'),
    row('bre-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Women', 'Beatriz González', 'A. Alonso / A. Ustero', '6-2, 6-3', true, 'bgonzalez'),
    row('bre-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Andrea Ustero', 'A. Sánchez / P. Josemaría', '4-6, 0-6', false, 'ustero'),
    row('bre-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'F', 'Women', 'Beatriz González', 'G. Triay / C. Fernández', '4-6, 2-6', false, 'bgonzalez'),
    row('bre-24-mdp', 'Mar del Plata P1', '2024-05-26', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '1-6, 2-6', false, 'bgonzalez'),
    row('bre-24-asu', 'Asunción P2', '2024-05-19', 'F', 'Women', 'Beatriz González', 'G. Triay / C. Fernández', '3-6, 6-0, 6-2', true, 'bgonzalez'),
    row('bre-24-sev', 'Sevilla P2', '2024-05-05', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '6-3, 6-1', true, 'bgonzalez'),
    row('bre-24-bru', 'Brussels P2', '2024-04-28', 'F', 'Women', 'Beatriz González', 'G. Triay / C. Fernández', '6-4, 6-4', true, 'bgonzalez'),
    row('bre-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Women', 'Beatriz González', 'A. Salazar / T. Icardo', '6-4, 6-3', true, 'bgonzalez'),
    row('bre-24-riy', 'Riyadh Season P1', '2024-03-02', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '3-6, 2-6', false, 'bgonzalez'),
    // 2023
    row('bre-23-mil', 'Milano P1', '2023-12-10', 'F', 'Women', 'Beatriz González', 'Mapi Alayeto / Majo Alayeto', '6-0, 6-3', true, 'bgonzalez'),
    row('bre-23-mad', 'Madrid P1', '2023-07-23', 'F', 'Women', 'Beatriz González', 'A. Sánchez / P. Josemaría', '5-7, 7-6, 7-6', true, 'bgonzalez'),
  ],

  ustero: [
    // 2026
    row('ust-26-fin', 'Premier Padel Finals', '2026-12-13', 'QF', 'Women', 'Ariana Sánchez', 'T. Icardo / C. Jensen', '3-6, 6-3, 4-6', false, 'sanchez'),
    row('ust-26-kuw', 'Kuwait Major', '2026-10-31', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '6-3, 1-6, 1-6', false, 'sanchez'),
    row('ust-26-mil', 'Milano P1', '2026-10-18', 'F', 'Women', 'Ariana Sánchez', 'P. Josemaría / B. González', '7-6, 6-3', true, 'sanchez'),
    row('ust-26-ger', 'Germany P2', '2026-10-11', 'F', 'Women', 'Ariana Sánchez', 'C. Fernández / M. Calvo', '4-6, 3-6', false, 'sanchez'),
    row('ust-26-rot', 'Rotterdam P2', '2026-10-04', 'F', 'Women', 'Ariana Sánchez', 'P. Josemaría / B. González', '6-4, 6-4', true, 'sanchez'),
    row('ust-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Ariana Sánchez', 'C. Fernández / M. Calvo', '6-2, 6-0', true, 'sanchez'),
    row('ust-26-val-p2', 'Valladolid P2', '2026-06-28', 'F', 'Women', 'Ariana Sánchez', 'P. Josemaría / B. González', '4-6, 3-6', false, 'sanchez'),
    row('ust-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Women', 'Ariana Sánchez', 'C. Fernández / S. Araújo', '6-4, 3-6, 6-2', true, 'sanchez'),
    row('ust-26-ita', 'Italy Major', '2026-06-07', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '1-6, 5-7', false, 'sanchez'),
    row('ust-26-gij', 'Gijón P2', '2026-03-08', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '4-6, 2-6', false, 'sanchez'),
    row('ust-26-riy', 'Riyadh Season P1', '2026-02-14', 'F', 'Women', 'Ariana Sánchez', 'G. Triay / D. Brea', '6-4, 7-5', true, 'sanchez'),
    // 2025
    row('ust-25-mad', 'Comunidad De Madrid P1', '2025-09-07', 'SF', 'Women', 'Alejandra Alonso', 'G. Triay / D. Brea', '3-6, 5-7', false),
    row('ust-25-bor', 'Bordeaux P2', '2025-07-06', 'F', 'Women', 'Sofia Araújo', 'B. Caldera / C. Goenaga', '7-5, 2-6, 6-2', true, 'araujo'),
    // 2024
    row('ust-24-dub', 'Dubai P1', '2024-11-10', 'F', 'Women', 'Alejandra Alonso', 'D. Brea / B. González', '2-6, 3-6', false),
    row('ust-24-par', 'Paris Major', '2024-10-06', 'F', 'Women', 'Delfina Brea', 'A. Sánchez / P. Josemaría', '4-6, 0-6', false, 'brea'),
    // 2023
    row('ust-23-mad', 'Madrid P1', '2023-07-23', 'R16', 'Women', 'Alejandra Alonso', 'A. Sánchez / P. Josemaría', '3-6, 4-6', false),
  ],

  ortega: [
    // 2026
    row('ort-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Sofia Araújo', 'T. Icardo / C. Jensen', '1-6, 3-6', false, 'araujo'),
    row('ort-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Women', 'Sofia Araújo', 'P. Josemaría / B. González', '5-7, 4-6', false, 'araujo'),
    // 2025
    row('ort-25-par', 'Paris Major', '2025-09-14', 'F', 'Women', 'Tamara Icardo', 'G. Triay / D. Brea', '3-6, 2-6', false, 'icardo'),
    row('ort-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Women', 'Tamara Icardo', 'B. González / C. Fernández', '3-6, 4-6', false, 'icardo'),
    row('ort-25-can', 'Cancún P2', '2025-03-16', 'F', 'Women', 'Sofia Araújo', 'G. Triay / D. Brea', '3-6, 1-6', false, 'araujo'),
    // 2024
    row('ort-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Sofia Araújo', 'G. Triay / C. Fernández', '7-6, 1-6, 4-6', false, 'araujo'),
    row('ort-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Women', 'Sofia Araújo', 'A. Salazar / J. Castelló', '6-4, 6-2', true, 'araujo'),
    row('ort-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Women', 'Sofia Araújo', 'A. Sánchez / P. Josemaría', '3-6, 2-6', false, 'araujo'),
    row('ort-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Women', 'Sofia Araújo', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'araujo'),
    row('ort-24-bor', 'Bordeaux P2', '2024-06-16', 'F', 'Women', 'Verónica Virseda', 'G. Triay / C. Fernández', '5-7, 5-7', false),
    // 2023
    row('ort-23-par', 'Paris Major', '2023-09-10', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '2-6, 4-6', false, 'triay'),
    row('ort-23-ita', 'Italy Major', '2023-07-16', 'F', 'Women', 'Gemma Triay', 'A. Sánchez / P. Josemaría', '6-3, 3-6, 7-5', true, 'triay'),
  ],

  araujo: [
    // 2026
    row('ara-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Marta Ortega', 'T. Icardo / C. Jensen', '1-6, 3-6', false, 'ortega'),
    row('ara-26-dub', 'Dubai P1', '2026-11-15', 'SF', 'Women', 'Marta Ortega', 'P. Josemaría / B. González', '5-7, 4-6', false, 'ortega'),
    row('ara-26-val-p1', 'Valencia P1', '2026-06-14', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / A. Ustero', '4-6, 6-3, 2-6', false, 'fernandez'),
    // 2025
    row('ara-25-bor', 'Bordeaux P2', '2025-07-06', 'F', 'Women', 'Andrea Ustero', 'B. Caldera / C. Goenaga', '7-5, 2-6, 6-2', true, 'ustero'),
    row('ara-25-can', 'Cancún P2', '2025-03-16', 'F', 'Women', 'Marta Ortega', 'G. Triay / D. Brea', '3-6, 1-6', false, 'ortega'),
    // 2024
    row('ara-24-mex', 'Mexico Major', '2024-12-01', 'F', 'Women', 'Marta Ortega', 'G. Triay / C. Fernández', '7-6, 1-6, 4-6', false, 'ortega'),
    row('ara-24-new', 'Newgiza P2', '2024-10-26', 'F', 'Women', 'Marta Ortega', 'A. Salazar / J. Castelló', '6-4, 6-2', true, 'ortega'),
    row('ara-24-fin-p2', 'Finland P2', '2024-08-04', 'F', 'Women', 'Marta Ortega', 'A. Sánchez / P. Josemaría', '3-6, 2-6', false, 'ortega'),
    row('ara-24-gen', 'Genoa P2', '2024-07-07', 'F', 'Women', 'Marta Ortega', 'A. Sánchez / P. Josemaría', '6-4, 7-5', true, 'ortega'),
    row('ara-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Women', 'Virginia Riera', 'J. Castelló / C. Jensen', '3-6, 4-6', false),
    // 2023
    row('ara-23-par', 'Paris Major', '2023-09-10', 'SF', 'Women', 'Alejandra Salazar', 'A. Sánchez / P. Josemaría', '4-6, 4-6', false),
  ],

  icardo: [
    // 2026
    row('ica-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Claudia Jensen', 'M. Ortega / S. Araújo', '6-3, 6-1', true, 'jensen'),
    row('ica-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Women', 'Claudia Jensen', 'G. Triay / D. Brea', '6-4, 7-5', true, 'jensen'),
    // 2025
    row('ica-25-mil', 'Milano P1', '2025-10-12', 'QF', 'Women', 'Marta Ortega', 'G. Triay / D. Brea', '4-6, 3-6', false, 'ortega'),
    row('ica-25-par', 'Paris Major', '2025-09-14', 'F', 'Women', 'Marta Ortega', 'G. Triay / D. Brea', '3-6, 2-6', false, 'ortega'),
    row('ica-25-mal', 'Andalucia Malaga P1', '2025-07-20', 'F', 'Women', 'Marta Ortega', 'B. González / C. Fernández', '3-6, 4-6', false, 'ortega'),
    // 2024
    row('ica-24-pue', 'Puerto Cabello P2', '2024-03-31', 'F', 'Women', 'Alejandra Salazar', 'D. Brea / B. González', '4-6, 3-6', false),
    row('ica-24-qat', 'Qatar Major', '2024-03-08', 'SF', 'Women', 'Alejandra Salazar', 'A. Sánchez / P. Josemaría', '5-7, 4-6', false),
    // 2023
    row('ica-23-mil', 'Milano P1', '2023-12-10', 'QF', 'Women', 'Virginia Riera', 'D. Brea / B. González', '3-6, 4-6', false),
  ],

  jensen: [
    // 2026
    row('jen-26-fin', 'Premier Padel Finals', '2026-12-13', '3rd Place', 'Women', 'Tamara Icardo', 'M. Ortega / S. Araújo', '6-3, 6-1', true, 'icardo'),
    row('jen-26-bor', 'Bordeaux P2', '2026-07-05', 'F', 'Women', 'Tamara Icardo', 'G. Triay / D. Brea', '6-4, 7-5', true, 'icardo'),
    // 2025
    row('jen-25-mil', 'Milano P1', '2025-10-12', 'QF', 'Women', 'Alejandra Alonso', 'G. Triay / D. Brea', '4-6, 3-6', false),
    // 2024
    row('jen-24-mad', 'Comunidad De Madrid P1', '2024-09-08', 'QF', 'Women', 'Jessica Castelló', 'D. Brea / B. González', '4-6, 5-7', false),
    row('jen-24-aca', 'Acapulco P1', '2024-03-24', 'F', 'Women', 'Jessica Castelló', 'S. Araújo / V. Riera', '6-3, 6-4', true),
    // 2023
    row('jen-23-ita', 'Italy Major', '2023-07-16', 'QF', 'Women', 'Verónica Virseda', 'M. Ortega / G. Triay', '2-6, 3-6', false),
  ],

  calvo: [
    // 2026
    row('cal-26-fin', 'Premier Padel Finals', '2026-12-13', 'F', 'Women', 'Claudia Fernández', 'P. Josemaría / B. González', '4-6, 2-6', false, 'fernandez'),
    row('cal-26-mex', 'Mexico Major', '2026-11-30', 'F', 'Women', 'Claudia Fernández', 'P. Josemaría / B. González', '4-6, 3-6', false, 'fernandez'),
    row('cal-26-dub', 'Dubai P1', '2026-11-15', 'F', 'Women', 'Claudia Fernández', 'P. Josemaría / B. González', '6-4, 7-5', true, 'fernandez'),
    row('cal-26-ger', 'Germany P2', '2026-10-11', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / A. Ustero', '6-4, 6-3', true, 'fernandez'),
    row('cal-26-par', 'Paris Major', '2026-09-13', 'F', 'Women', 'Claudia Fernández', 'A. Sánchez / A. Ustero', '2-6, 0-6', false, 'fernandez'),
    row('cal-26-lon', 'London P1', '2026-08-09', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '7-5, 6-3', true, 'fernandez'),
    row('cal-26-pre', 'Pretoria P1', '2026-08-02', 'F', 'Women', 'Claudia Fernández', 'G. Triay / D. Brea', '2-6, 7-6, 6-7', false, 'fernandez'),
    // 2025
    row('cal-25-new', 'Newgiza P2', '2025-11-01', 'F', 'Women', 'Alejandra Salazar', 'A. Sánchez / P. Josemaría', '3-6, 0-6', false),
    row('cal-25-par', 'Paris Major', '2025-09-14', 'R16', 'Women', 'Alejandra Alonso', 'P. Josemaría / A. Sánchez', '3-6, 2-6', false),
  ],
};
