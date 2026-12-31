import {
  STATIC_PLAYER_CAREER_HISTORY,
  STATIC_PLAYER_RACKETS,
  type CareerHistoryRecord,
  type PlayerRacketCatalogEntry,
} from './playerCareerData.ts';
import {
  MASTER_PLAYER_METADATA,
  SUPPLEMENTAL_PLAYER_CAREER_HISTORY,
  type MasterPlayerMetadata,
  type PlayingHand,
} from './playerMasterCatalog.ts';
import { PLAYER_PROFILES, resolvePairPlayers } from './players.ts';
import { STATIC_OFFICIAL_TOURNAMENTS } from './staticCatalog.ts';
import type { PadelMatch, PlayerPair, PlayerProfile, TourCategory, UpcomingTournament } from './types.ts';

export type CourtPosition = 'backhand' | 'forehand';
export type { PlayingHand, MasterPlayerMetadata } from './playerMasterCatalog.ts';
export type { PlayerRacketCatalogEntry, PreviousRacketEntry } from './playerCareerData.ts';

export interface PlayerHistoryMatch {
  id: string;
  tournament: string;
  tournamentKey: string;
  season: string; // YYYY
  dateIso: string; // YYYY-MM-DD for chronological sorting (newest first)
  round: string;
  category: TourCategory;
  partnerName: string;
  partnerId?: string;
  opponentsNames: string;
  opponentIds?: string[];
  score: string;
  won: boolean;
  status: 'LIVE' | 'UPCOMING' | 'FINAL';
  inAppMatchId?: string;
  source: 'app' | 'catalog';
}

export interface ExtendedPlayerCatalogEntry {
  id: string;
  slug: string;
  position: CourtPosition;
  partnerId?: string;
  rankingFip: number;
  recentTitles: number;
  recentFinals: number;
  seasonWinRate: number; // 0..100
  bioEs: string;
  bioEn: string;
  highlightsEs: string[];
  highlightsEn: string[];
  featuredMatches: Array<{
    id: string;
    tournament: string;
    dateIso: string;
    round: string;
    category: TourCategory;
    partnerId?: string;
    partnerName: string;
    opponentsNames: string;
    score: string;
    won: boolean;
  }>;
}

export interface ResolvedPlayerProfile {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  initials: string;
  countryCode: string;
  countryNameEs: string;
  countryNameEn: string;
  flag: string;
  category: TourCategory;
  avatarUrl?: string;
  accentColor: string;
  position: CourtPosition | null;
  hand: PlayingHand | null;
  partner: {
    id: string;
    slug: string;
    name: string;
    avatarUrl?: string;
    initials: string;
    accentColor: string;
  } | null;
  rankingFip: number | null;
  points: number | null;
  recentTitles: number;
  recentFinals: number;
  seasonWinRate: number | null;
  winsCount: number;
  lossesCount: number;
  totalCompletedMatches: number;
  bioEs: string;
  bioEn: string;
  highlightsEs: string[];
  highlightsEn: string[];
  isExtendedCatalog: boolean;
  rackets: PlayerRacketCatalogEntry | null;
  seasons: string[];
  matches: PlayerHistoryMatch[];
}

export interface PlayerLinkTarget {
  id: string;
  slug: string;
  label: string;
  fullName: string;
  category?: TourCategory;
  country?: string;
}

const COUNTRY_META: Record<string, { flag: string; es: string; en: string }> = {
  ARG: { flag: '🇦🇷', es: 'Argentina', en: 'Argentina' },
  ESP: { flag: '🇪🇸', es: 'España', en: 'Spain' },
  POR: { flag: '🇵🇹', es: 'Portugal', en: 'Portugal' },
  BRA: { flag: '🇧🇷', es: 'Brasil', en: 'Brazil' },
  ITA: { flag: '🇮🇹', es: 'Italia', en: 'Italy' },
  FRA: { flag: '🇫🇷', es: 'Francia', en: 'France' },
  UAE: { flag: '🇦🇪', es: 'Emiratos Árabes', en: 'UAE' },
  QAT: { flag: '🇶🇦', es: 'Catar', en: 'Qatar' },
  KSA: { flag: '🇸🇦', es: 'Arabia Saudí', en: 'Saudi Arabia' },
  CHI: { flag: '🇨🇱', es: 'Chile', en: 'Chile' },
  MEX: { flag: '🇲🇽', es: 'México', en: 'Mexico' },
  SWE: { flag: '🇸🇪', es: 'Suecia', en: 'Sweden' },
  BEL: { flag: '🇧🇪', es: 'Bélgica', en: 'Belgium' },
  NED: { flag: '🇳🇱', es: 'Países Bajos', en: 'Netherlands' },
  GER: { flag: '🇩🇪', es: 'Alemania', en: 'Germany' },
  EGY: { flag: '🇪🇬', es: 'Egipto', en: 'Egypt' },
  KUW: { flag: '🇰🇼', es: 'Kuwait', en: 'Kuwait' },
  FIN: { flag: '🇫🇮', es: 'Finlandia', en: 'Finland' },
  VEN: { flag: '🇻🇪', es: 'Venezuela', en: 'Venezuela' },
  GBR: { flag: '🇬🇧', es: 'Reino Unido', en: 'United Kingdom' },
  RSA: { flag: '🇿🇦', es: 'Sudáfrica', en: 'South Africa' },
  COL: { flag: '🇨🇴', es: 'Colombia', en: 'Colombia' },
  PAR: { flag: '🇵🇾', es: 'Paraguay', en: 'Paraguay' },
  URU: { flag: '🇺🇾', es: 'Uruguay', en: 'Uruguay' },
  USA: { flag: '🇺🇸', es: 'Estados Unidos', en: 'United States' },
  INT: { flag: '🌐', es: 'Circuito Internacional', en: 'International Tour' },
};

export function getCountryMeta(code?: string): { flag: string; es: string; en: string; code: string } {
  const normalized = (code || 'INT').trim().toUpperCase();
  const hit = COUNTRY_META[normalized];
  if (hit) return { ...hit, code: normalized };
  return { flag: '🌐', es: normalized, en: normalized, code: normalized };
}

export function slugifyPlayerName(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'player';
}

function normalizeMatchToken(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSurname(name: string): string {
  const tokens = normalizeMatchToken(name).split(' ').filter(Boolean);
  return tokens[tokens.length - 1] ?? '';
}

function deriveInitials(rawName: string): string {
  const tokens = rawName
    .replace(/\./g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return 'PP';
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return `${tokens[0][0]}${tokens[tokens.length - 1][0]}`.toUpperCase();
}

function baseTokenizePlayerInput(input: string): string {
  let decoded = input || '';
  if (decoded.includes('%')) {
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      // keep raw string if malformed URI sequence
    }
  }
  return decoded
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.'’_/\-|]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SURNAME_PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'di', 'da', 'do', 'van', 'von']);

function buildPlayerAliasIndex(): Map<string, string[]> {
  const index = new Map<string, Set<string>>();
  const addAlias = (rawKey: string, canonicalId: string) => {
    const clean = baseTokenizePlayerInput(rawKey);
    if (!clean) return;
    let bucket = index.get(clean);
    if (!bucket) {
      bucket = new Set<string>();
      index.set(clean, bucket);
    }
    bucket.add(canonicalId);
  };

  for (const profile of Object.values(PLAYER_PROFILES)) {
    addAlias(profile.id, profile.id);
    addAlias(profile.name, profile.id);
    addAlias(profile.shortName, profile.id);

    const parts = baseTokenizePlayerInput(profile.name).split(' ').filter(Boolean);
    if (parts.length >= 2) {
      const first = parts[0];
      const surname = parts.slice(1).join(' ');
      addAlias(`${first[0]} ${surname}`, profile.id);
      addAlias(`${first} ${surname}`, profile.id);
      // Allow surname-only alias only when unique across roster
      addAlias(surname, profile.id);
    }
  }

  for (const meta of Object.values(MASTER_PLAYER_METADATA)) {
    addAlias(meta.id, meta.id);
    addAlias(meta.slug, meta.id);
    for (const alias of meta.aliases) {
      addAlias(alias, meta.id);
      const parts = baseTokenizePlayerInput(alias).split(' ').filter(Boolean);
      if (parts.length >= 2) {
        addAlias(`${parts[0][0]} ${parts.slice(1).join(' ')}`, meta.id);
      }
    }
  }

  const resolved = new Map<string, string[]>();
  for (const [key, set] of index.entries()) {
    resolved.set(key, Array.from(set));
  }
  return resolved;
}

const PLAYER_ALIAS_INDEX = buildPlayerAliasIndex();

/**
 * Normalizes any player name, alias, initial, compound surname, or URL slug
 * (e.g. "Íñigo Jofre", "Iñigo Jofre Manzanares", "I. Jofre", "inigo-jofre")
 * to a canonical matching key for matches, draws, and static catalogs.
 */
export function normalizePlayerKey(nameOrSlug: string, category?: TourCategory): string {
  const clean = baseTokenizePlayerInput(nameOrSlug);
  if (!clean) return '';

  // 1) Exact match against canonical IDs & explicit alias index
  const directHits = PLAYER_ALIAS_INDEX.get(clean);
  if (directHits && directHits.length > 0) {
    if (directHits.length === 1) return directHits[0];
    if (category) {
      const catMatch = directHits.find((id) => PLAYER_PROFILES[id]?.category === category);
      if (catMatch) return catMatch;
    }
    return directHits[0];
  }

  const parts = clean.split(' ').filter(Boolean);

  // 2) Strip Spanish/Latin compound second surname (e.g. "inigo jofre manzanares" -> "inigo jofre")
  if (parts.length >= 3 && !SURNAME_PARTICLES.has(parts[parts.length - 2])) {
    const trimmedCompound = parts.slice(0, -1).join(' ');
    const compoundHits = PLAYER_ALIAS_INDEX.get(trimmedCompound);
    if (compoundHits && compoundHits.length > 0) {
      if (compoundHits.length === 1) return compoundHits[0];
      if (category) {
        const catMatch = compoundHits.find((id) => PLAYER_PROFILES[id]?.category === category);
        if (catMatch) return catMatch;
      }
      return compoundHits[0];
    }
  }

  // 3) Strip leading single-letter initial if it uniquely resolves or cleans key (e.g. "I. Jofre" -> "jofre")
  if (parts.length >= 2 && parts[0].length === 1) {
    const withoutInitial = parts.slice(1).join(' ');
    const initialHits = PLAYER_ALIAS_INDEX.get(withoutInitial);
    if (initialHits && initialHits.length === 1) {
      return initialHits[0];
    }
    if (parts[0].length === 1 && (!initialHits || initialHits.length <= 1)) {
      return withoutInitial;
    }
  }

  // 4) Strip trailing second surname for unlisted 3+ word names (e.g. "Carlos Perez Gomez" -> "carlos perez")
  if (parts.length >= 3 && !SURNAME_PARTICLES.has(parts[parts.length - 2])) {
    return parts.slice(0, -1).join(' ');
  }

  return clean;
}

/**
 * Resolve a raw name string (e.g. "A. Tapia", "I. Jofre", "Iñigo Jofre Manzanares") against PLAYER_PROFILES.
 */
export function findCanonicalPlayerByName(rawName: string, category?: TourCategory): PlayerProfile | undefined {
  const norm = baseTokenizePlayerInput(rawName);
  if (!norm) return undefined;

  const key = normalizePlayerKey(rawName, category);
  if (key && PLAYER_PROFILES[key]) {
    const candidate = PLAYER_PROFILES[key];
    if (!category || !candidate.category || candidate.category === category) {
      return candidate;
    }
  }

  const all = Object.values(PLAYER_PROFILES);
  const byId = PLAYER_PROFILES[norm];
  if (byId) return byId;

  const exact = all.find(
    (p) => normalizeMatchToken(p.name) === norm || normalizeMatchToken(p.shortName) === norm
  );
  if (exact) return exact;

  // First initial + surname match (respecting category when provided)
  const parts = norm.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    const firstInitial = parts[0][0];
    const surname = parts.slice(1).join(' ');
    const candidates = all.filter((p) => {
      if (category && p.category && p.category !== category) return false;
      const pNorm = normalizeMatchToken(p.name);
      const pParts = pNorm.split(' ').filter(Boolean);
      if (pParts.length < 2) return false;
      const pInitial = pParts[0][0];
      const pSurname = pParts.slice(1).join(' ');
      return pInitial === firstInitial && (pSurname === surname || pParts[pParts.length - 1] === parts[parts.length - 1]);
    });
    if (candidates.length === 1) return candidates[0];
  }

  return undefined;
}

/**
 * Static fallback catalog with rich biographical info, rankings, and recent highlights
 * for Premier Padel's leading Men's and Women's circuit stars.
 */
export const STATIC_PLAYER_PROFILES: Record<string, ExtendedPlayerCatalogEntry> = {
  tapia: {
    id: 'tapia',
    slug: 'tapia',
    position: 'backhand',
    partnerId: 'coello',
    rankingFip: 1,
    recentTitles: 14,
    recentFinals: 19,
    seasonWinRate: 90,
    bioEs:
      'El "Mozart de Catamarca" es el jugador más desequilibrante del circuito desde el revés. Combina una muñeca privilegiada, voleas cortadas imposibles y una lectura táctica sobresaliente junto a Arturo Coello.',
    bioEn:
      'Known as the "Mozart of Catamarca," Tapia is the circuit’s most electric backhand player. He blends extraordinary touch, deceptive slice volleys, and lethal net finishing alongside Arturo Coello.',
    highlightsEs: ['N.º 1 Ranking FIP', '14 títulos en la temporada 2026', 'Campeón múltiples Majors'],
    highlightsEn: ['World No. 1 FIP', '14 titles in 2026 season', 'Multiple Major champion'],
    featuredMatches: [
      {
        id: 'cat-tapia-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Men',
        partnerId: 'coello',
        partnerName: 'Arturo Coello',
        opponentsNames: 'J. Lebrón / L. Augsburger',
        score: '5-7, 7-6, 6-7',
        won: false,
      },
      {
        id: 'cat-tapia-2',
        tournament: 'Mexico Major 2026',
        dateIso: '2026-11-30',
        round: 'F',
        category: 'Men',
        partnerId: 'coello',
        partnerName: 'Arturo Coello',
        opponentsNames: 'Í. Jofre / J. Esbrí',
        score: '6-2, 4-6, 6-3',
        won: true,
      },
      {
        id: 'cat-tapia-3',
        tournament: 'Milano P1 2026',
        dateIso: '2026-10-18',
        round: 'F',
        category: 'Men',
        partnerId: 'coello',
        partnerName: 'Arturo Coello',
        opponentsNames: 'J. Lebrón / L. Augsburger',
        score: '4-6, 6-3, 6-2',
        won: true,
      },
    ],
  },
  coello: {
    id: 'coello',
    slug: 'coello',
    position: 'forehand',
    partnerId: 'tapia',
    rankingFip: 1,
    recentTitles: 14,
    recentFinals: 19,
    seasonWinRate: 90,
    bioEs:
      'Zurdo dominante desde el drive con una envergadura que cierra la red como nadie. Su remate por tres y su presión constante en los juegos de servicio definen el estándar del pádel moderno.',
    bioEn:
      'A towering left-handed forehand force who blankets the net with unmatched wingspan. His relentless overhead power and dominant service holds set the benchmark for modern padel.',
    highlightsEs: ['N.º 1 Ranking FIP', 'Líder en remates ganadores', 'Bicampeón de Major'],
    highlightsEn: ['World No. 1 FIP', 'Circuit smash leader', 'Multiple Major champion'],
    featuredMatches: [
      {
        id: 'cat-coello-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Men',
        partnerId: 'tapia',
        partnerName: 'Agustín Tapia',
        opponentsNames: 'J. Lebrón / L. Augsburger',
        score: '5-7, 7-6, 6-7',
        won: false,
      },
      {
        id: 'cat-coello-2',
        tournament: 'Mexico Major 2026',
        dateIso: '2026-11-30',
        round: 'F',
        category: 'Men',
        partnerId: 'tapia',
        partnerName: 'Agustín Tapia',
        opponentsNames: 'Í. Jofre / J. Esbrí',
        score: '6-2, 4-6, 6-3',
        won: true,
      },
      {
        id: 'cat-coello-3',
        tournament: 'Milano P1 2026',
        dateIso: '2026-10-18',
        round: 'F',
        category: 'Men',
        partnerId: 'tapia',
        partnerName: 'Agustín Tapia',
        opponentsNames: 'J. Lebrón / L. Augsburger',
        score: '4-6, 6-3, 6-2',
        won: true,
      },
    ],
  },
  galan: {
    id: 'galan',
    slug: 'galan',
    position: 'backhand',
    partnerId: 'chingotto',
    rankingFip: 3,
    recentTitles: 7,
    recentFinals: 14,
    seasonWinRate: 83,
    bioEs:
      'Referente absoluto del pádel agresivo y físico. Desde el revés cubre media pista con aceleración explosiva, bloqueos eléctricos y un remate capaz de definir desde cualquier altura.',
    bioEn:
      'The blueprint for explosive, athletic padel from the backhand side. Galán covers massive court space with lightning reflexes, piercing volleys, and an unstoppable overhead.',
    highlightsEs: ['Top 3 Ranking FIP', '3er lugar Barcelona Finals 2026', 'Campeón Madrid P1 2026'],
    highlightsEn: ['Top 3 FIP Ranking', '3rd place Barcelona Finals 2026', '2026 Madrid P1 Champion'],
    featuredMatches: [
      {
        id: 'cat-galan-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Men',
        partnerId: 'chingotto',
        partnerName: 'Federico Chingotto',
        opponentsNames: 'F. Stupaczuk / J. Sanz',
        score: '7-5, 6-4',
        won: true,
      },
      {
        id: 'cat-galan-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Men',
        partnerId: 'chingotto',
        partnerName: 'Federico Chingotto',
        opponentsNames: 'C. Nieto / M. Yanguas',
        score: '6-4, 5-7, 6-4',
        won: true,
      },
    ],
  },
  chingotto: {
    id: 'chingotto',
    slug: 'chingotto',
    position: 'forehand',
    partnerId: 'galan',
    rankingFip: 4,
    recentTitles: 7,
    recentFinals: 14,
    seasonWinRate: 83,
    bioEs:
      'El "Ratón" es el metrónomo táctico del circuito. Su defensa incansable, chiquitas milimétricas y globos profundos abren el espacio ideal para que su compañero defina arriba.',
    bioEn:
      'Nicknamed "El Ratón," Chingotto is the premier tactical defender on tour. His tireless footwork, surgical chiquitas, and pinpoint lobs consistently unlock attacking chances for his partner.',
    highlightsEs: ['Top 4 Ranking FIP', '3er lugar Barcelona Finals 2026', 'Mejor defensa de drive'],
    highlightsEn: ['Top 4 FIP Ranking', '3rd place Barcelona Finals 2026', 'Elite forehand defense'],
    featuredMatches: [
      {
        id: 'cat-chingotto-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Men',
        partnerId: 'galan',
        partnerName: 'Alejandro Galán',
        opponentsNames: 'F. Stupaczuk / J. Sanz',
        score: '7-5, 6-4',
        won: true,
      },
      {
        id: 'cat-chingotto-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Men',
        partnerId: 'galan',
        partnerName: 'Alejandro Galán',
        opponentsNames: 'C. Nieto / M. Yanguas',
        score: '6-4, 5-7, 6-4',
        won: true,
      },
    ],
  },
  lebron: {
    id: 'lebron',
    slug: 'lebron',
    position: 'forehand',
    partnerId: 'augsburger',
    rankingFip: 5,
    recentTitles: 3,
    recentFinals: 7,
    seasonWinRate: 79,
    bioEs:
      'El "Lobo" revolucionó el pádel profesional con su salto atlético, remate desde fondo y competitividad feroz. Campeón de las Barcelona Finals 2026 y Dubai P1 2026 junto a Leo Augsburger.',
    bioEn:
      '"El Lobo" reshaped professional padel with explosive athleticism, deep-court smashes, and fierce intensity. Crowned 2026 Barcelona Finals and Dubai P1 champion alongside Leo Augsburger.',
    highlightsEs: ['Campeón Barcelona Finals 2026', 'Campeón Dubai P1 2026', 'Ex N.º 1 durante 3 temporadas'],
    highlightsEn: ['2026 Barcelona Finals Champion', '2026 Dubai P1 Champion', '3-year former World No. 1'],
    featuredMatches: [
      {
        id: 'cat-lebron-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Men',
        partnerId: 'augsburger',
        partnerName: 'Leo Augsburger',
        opponentsNames: 'A. Tapia / A. Coello',
        score: '7-5, 6-7, 7-6',
        won: true,
      },
      {
        id: 'cat-lebron-2',
        tournament: 'Dubai P1 2026',
        dateIso: '2026-11-15',
        round: 'F',
        category: 'Men',
        partnerId: 'augsburger',
        partnerName: 'Leo Augsburger',
        opponentsNames: 'T. Libaak / G. Alfonso',
        score: '7-6, 5-7, 6-3',
        won: true,
      },
    ],
  },
  augsburger: {
    id: 'augsburger',
    slug: 'augsburger',
    position: 'backhand',
    partnerId: 'lebron',
    rankingFip: 11,
    recentTitles: 3,
    recentFinals: 7,
    seasonWinRate: 77,
    bioEs:
      'Joven pegador argentino con uno de los remates más potentes del circuito mundial. En 2026 conquistó las Barcelona Finals, Dubai P1 y Brussels P2 junto a Juan Lebrón.',
    bioEn:
      'Explosive Argentine powerhouse boasting one of the heaviest smashes in the sport. Captured the 2026 Barcelona Finals, Dubai P1, and Brussels P2 titles alongside Juan Lebrón.',
    highlightsEs: ['Campeón Barcelona Finals 2026', 'Campeón Dubai P1 y Brussels P2 2026', 'Mayor velocidad de remate'],
    highlightsEn: ['2026 Barcelona Finals Champion', '2026 Dubai P1 & Brussels P2 Winner', 'Top smash velocity on tour'],
    featuredMatches: [
      {
        id: 'cat-augsburger-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Men',
        partnerId: 'lebron',
        partnerName: 'Juan Lebrón',
        opponentsNames: 'A. Tapia / A. Coello',
        score: '7-5, 6-7, 7-6',
        won: true,
      },
      {
        id: 'cat-augsburger-2',
        tournament: 'Dubai P1 2026',
        dateIso: '2026-11-15',
        round: 'F',
        category: 'Men',
        partnerId: 'lebron',
        partnerName: 'Juan Lebrón',
        opponentsNames: 'T. Libaak / G. Alfonso',
        score: '7-6, 5-7, 6-3',
        won: true,
      },
    ],
  },
  stupaczuk: {
    id: 'stupaczuk',
    slug: 'stupaczuk',
    position: 'backhand',
    partnerId: 'sanz',
    rankingFip: 6,
    recentTitles: 2,
    recentFinals: 7,
    seasonWinRate: 74,
    bioEs:
      'Ritmo vertiginoso y mentalidad de guerrero. "Stupa" destaca por su famosa rulo a la verja, aceleración física en cada pelota dividida y regularidad en rondas finales.',
    bioEn:
      'High-tempo competitor famed for his biting rulo to the fence, fearless court coverage, and relentless energy deep into championship weekends.',
    highlightsEs: ['Top 6 Ranking FIP', 'Semifinalista Barcelona Finals 2026', 'Especialista en rulo a la verja'],
    highlightsEn: ['Top 6 FIP Ranking', '2026 Barcelona Finals Semifinalist', 'Signature fence-rulo shot'],
    featuredMatches: [
      {
        id: 'cat-stupa-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Men',
        partnerId: 'sanz',
        partnerName: 'Jon Sanz',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '5-7, 4-6',
        won: false,
      },
      {
        id: 'cat-stupa-2',
        tournament: 'Germany P2 2026',
        dateIso: '2026-10-11',
        round: 'F',
        category: 'Men',
        partnerId: 'sanz',
        partnerName: 'Jon Sanz',
        opponentsNames: 'A. Tapia / A. Coello',
        score: '2-6, 6-7',
        won: false,
      },
    ],
  },
  dinenno: {
    id: 'dinenno',
    slug: 'dinenno',
    position: 'forehand',
    partnerId: 'navarro',
    rankingFip: 7,
    recentTitles: 2,
    recentFinals: 6,
    seasonWinRate: 72,
    bioEs:
      'Cerebro táctico incansable del drive argentino. Su capacidad para devolver bolas imposibles, variar alturas con el globo y sostener la calma bajo presión lo convierte en un socio de lujo.',
    bioEn:
      'One of the smartest right-side players in the world. Di Nenno combines tireless defense, high-margin lobbing, and remarkable composure in decisive points.',
    highlightsEs: ['Top 7 Ranking FIP', 'Campeón de Qatar Major', 'Dúo histórico con Stupa y Paquito'],
    highlightsEn: ['Top 7 FIP Ranking', 'Major champion pedigree', 'Elite defensive consistency'],
    featuredMatches: [
      {
        id: 'cat-dinenno-1',
        tournament: 'Paris Major 2026',
        dateIso: '2026-09-13',
        round: 'SF',
        category: 'Men',
        partnerId: 'navarro',
        partnerName: 'Paquito Navarro',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '4-6, 5-7',
        won: false,
      },
    ],
  },
  navarro: {
    id: 'navarro',
    slug: 'navarro',
    position: 'backhand',
    partnerId: 'dinenno',
    rankingFip: 8,
    recentTitles: 1,
    recentFinals: 5,
    seasonWinRate: 71,
    bioEs:
      'Carisma puro, talento innato y una de las bajadas de pared más temidas de la historia. Paquito domina la psicología de la pista central con dejadas, voleas picantes y espectáculo constante.',
    bioEn:
      'Charismatic showman and legend of the backhand corner. Navarro pairs one of padel’s deadliest wall-bounces with fearless drop shots and big-stage flair.',
    highlightsEs: ['Top 8 Ranking FIP', 'Ex N.º 1 del mundo', 'Maestro de la bajada de pared'],
    highlightsEn: ['Top 8 FIP Ranking', 'Former World No. 1', 'Iconic bajada specialist'],
    featuredMatches: [
      {
        id: 'cat-navarro-1',
        tournament: 'Paris Major 2026',
        dateIso: '2026-09-13',
        round: 'SF',
        category: 'Men',
        partnerId: 'dinenno',
        partnerName: 'Martín Di Nenno',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '4-6, 5-7',
        won: false,
      },
    ],
  },
  yanguas: {
    id: 'yanguas',
    slug: 'yanguas',
    position: 'forehand',
    partnerId: 'nieto',
    rankingFip: 9,
    recentTitles: 1,
    recentFinals: 4,
    seasonWinRate: 70,
    bioEs:
      'Gran altura, agresividad en la volea y un bloque físico muy difícil de superar. Yanguas se ha consolidado en la élite mundial combinando potencia con madurez competitiva.',
    bioEn:
      'Tall, commanding forehand attacker who pairs heavy volleys with relentless grit. Yanguas has cemented himself inside the global top 10.',
    highlightsEs: ['Top 10 Ranking FIP', 'Finalista Madrid P1 2026', 'Gran dominio aéreo'],
    highlightsEn: ['Top 10 FIP Ranking', '2026 Madrid P1 Finalist', 'Commanding aerial game'],
    featuredMatches: [
      {
        id: 'cat-yanguas-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'QF',
        category: 'Men',
        partnerId: 'nieto',
        partnerName: 'Coki Nieto',
        opponentsNames: 'F. Stupaczuk / J. Sanz',
        score: '4-6, 6-7',
        won: false,
      },
      {
        id: 'cat-yanguas-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Men',
        partnerId: 'nieto',
        partnerName: 'Coki Nieto',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '4-6, 7-5, 4-6',
        won: false,
      },
    ],
  },
  nieto: {
    id: 'nieto',
    slug: 'nieto',
    position: 'backhand',
    partnerId: 'yanguas',
    rankingFip: 10,
    recentTitles: 2,
    recentFinals: 5,
    seasonWinRate: 70,
    bioEs:
      'Solidez total desde el revés con una capacidad defensiva sobresaliente y contraataques veloces. Campeón de las Barcelona Finals 2024 y pilar del top 10 masculino.',
    bioEn:
      'Relentless backhand competitor celebrated for airtight defense, rapid transition speed, and his 2024 Barcelona Finals title.',
    highlightsEs: ['Top 10 Ranking FIP', 'Campeón Barcelona Finals 2024', 'Finalista Madrid P1 2026'],
    highlightsEn: ['Top 10 FIP Ranking', '2024 Barcelona Finals Champion', '2026 Madrid P1 Finalist'],
    featuredMatches: [
      {
        id: 'cat-nieto-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'QF',
        category: 'Men',
        partnerId: 'yanguas',
        partnerName: 'Mike Yanguas',
        opponentsNames: 'F. Stupaczuk / J. Sanz',
        score: '4-6, 6-7',
        won: false,
      },
      {
        id: 'cat-nieto-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Men',
        partnerId: 'yanguas',
        partnerName: 'Mike Yanguas',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '4-6, 7-5, 4-6',
        won: false,
      },
    ],
  },
  garrido: {
    id: 'garrido',
    slug: 'garrido',
    position: 'backhand',
    partnerId: 'bergamini',
    rankingFip: 12,
    recentTitles: 1,
    recentFinals: 3,
    seasonWinRate: 66,
    bioEs:
      'Potencia pura desde el fondo de la pista. El cordobés intimida en la red con su remate plano y por tres, capaz de romper partidos en pocos minutos.',
    bioEn:
      'Pure explosive firepower from the left side. Garrido thrives on intimidating flat smashes and quick-strike points around the net.',
    highlightsEs: ['Top 15 Ranking FIP', 'Especialista en pistas rápidas', 'Gran eficacia en remate'],
    highlightsEn: ['Top 15 FIP Ranking', 'Fast-court specialist', 'High-velocity smasher'],
    featuredMatches: [
      {
        id: 'cat-garrido-1',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'QF',
        category: 'Men',
        partnerId: 'bergamini',
        partnerName: 'Lucas Bergamini',
        opponentsNames: 'M. Yanguas / C. Nieto',
        score: '6-7, 4-6',
        won: false,
      },
    ],
  },
  sanz: {
    id: 'sanz',
    slug: 'sanz',
    position: 'forehand',
    partnerId: 'stupaczuk',
    rankingFip: 10,
    recentTitles: 2,
    recentFinals: 6,
    seasonWinRate: 71,
    bioEs:
      'Zurdo eléctrico con una velocidad de piernas y reflejos de otro planeta. Campeón de las Barcelona Finals 2024 y referente de agresividad desde la derecha.',
    bioEn:
      'Electric left-hander with blistering foot speed and razor-sharp reflexes. 2024 Barcelona Finals champion who turns defense into instant attack on the forehand wing.',
    highlightsEs: ['Top 10 Ranking FIP', 'Campeón Barcelona Finals 2024', 'Velocidad explosiva'],
    highlightsEn: ['Top 10 FIP Ranking', '2024 Barcelona Finals Champion', 'Blistering court speed'],
    featuredMatches: [
      {
        id: 'cat-sanz-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Men',
        partnerId: 'stupaczuk',
        partnerName: 'Franco Stupaczuk',
        opponentsNames: 'A. Galán / F. Chingotto',
        score: '5-7, 4-6',
        won: false,
      },
      {
        id: 'cat-sanz-2',
        tournament: 'Germany P2 2026',
        dateIso: '2026-10-11',
        round: 'F',
        category: 'Men',
        partnerId: 'stupaczuk',
        partnerName: 'Franco Stupaczuk',
        opponentsNames: 'A. Tapia / A. Coello',
        score: '2-6, 6-7',
        won: false,
      },
    ],
  },
  triay: {
    id: 'triay',
    slug: 'triay',
    position: 'backhand',
    partnerId: 'brea',
    rankingFip: 1,
    recentTitles: 7,
    recentFinals: 14,
    seasonWinRate: 85,
    bioEs:
      'Autoridad absoluta en el juego aéreo femenino. Gemma domina con una bandeja profunda, voleas limpias de tenis y mentalidad ganadora en cada final.',
    bioEn:
      'Commanding force in the women’s game. Triay dictates tempo with a heavy bandeja, textbook volleys, and championship poise on the biggest stages.',
    highlightsEs: ['Top 2 Ranking FIP Femenino', 'Campeona Kuwait Major e Italy Major 2026', 'Múltiple campeona Major'],
    highlightsEn: ['Top 2 Women’s FIP', '2026 Kuwait & Italy Major Winner', 'Multiple Major winner'],
    featuredMatches: [
      {
        id: 'cat-triay-1',
        tournament: 'Kuwait Major 2026',
        dateIso: '2026-10-31',
        round: 'F',
        category: 'Women',
        partnerId: 'brea',
        partnerName: 'Delfina Brea',
        opponentsNames: 'A. Sánchez / A. Ustero',
        score: '3-6, 6-1, 6-1',
        won: true,
      },
      {
        id: 'cat-triay-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Women',
        partnerId: 'brea',
        partnerName: 'Delfina Brea',
        opponentsNames: 'P. Josemaría / B. González',
        score: '6-4, 6-3',
        won: true,
      },
    ],
  },
  fernandez: {
    id: 'fernandez',
    slug: 'fernandez',
    position: 'forehand',
    partnerId: 'calvo',
    rankingFip: 4,
    recentTitles: 6,
    recentFinals: 12,
    seasonWinRate: 81,
    bioEs:
      'Prodigio madrileña con una madurez táctica sorprendente para su edad. Campeona de las Barcelona Finals 2025 junto a Bea González y finalista en Barcelona Finals 2026 con Martina Calvo.',
    bioEn:
      'Madrid prodigy displaying remarkable composure and tactical IQ. Crowned 2025 Barcelona Finals champion with Bea González and 2026 finalist alongside Martina Calvo.',
    highlightsEs: ['Top 4 Ranking FIP Femenino', 'Campeona Barcelona Finals 2025', 'Finalista Barcelona Finals 2026'],
    highlightsEn: ['Top 4 Women’s FIP', '2025 Barcelona Finals Champion', '2026 Barcelona Finals Runner-up'],
    featuredMatches: [
      {
        id: 'cat-fernandez-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Women',
        partnerId: 'calvo',
        partnerName: 'Martina Calvo',
        opponentsNames: 'P. Josemaría / B. González',
        score: '4-6, 2-6',
        won: false,
      },
      {
        id: 'cat-fernandez-2',
        tournament: 'Dubai P1 2026',
        dateIso: '2026-11-15',
        round: 'F',
        category: 'Women',
        partnerId: 'calvo',
        partnerName: 'Martina Calvo',
        opponentsNames: 'P. Josemaría / B. González',
        score: '6-4, 7-5',
        won: true,
      },
    ],
  },
  sanchez: {
    id: 'sanchez',
    slug: 'sanchez',
    position: 'backhand',
    partnerId: 'ustero',
    rankingFip: 2,
    recentTitles: 5,
    recentFinals: 10,
    seasonWinRate: 81,
    bioEs:
      'La magia de Reus. Ari lee el juego como pocas jugadoras en la historia, mezclando víboras envenenadas, cambios de dirección y títulos Major en 2026 junto a Andrea Ustero.',
    bioEn:
      'The magician from Reus. Ari Sánchez blends unmatched tactical vision with venomous víboras and captured Major honors in 2026 alongside Andrea Ustero.',
    highlightsEs: ['Top 3 Ranking FIP Femenino', 'Campeona Paris Major y Milano P1 2026', 'Más de 30 títulos profesionales'],
    highlightsEn: ['Top 3 Women’s FIP', '2026 Paris Major & Milano P1 Winner', '30+ pro titles'],
    featuredMatches: [
      {
        id: 'cat-sanchez-1',
        tournament: 'Milano P1 2026',
        dateIso: '2026-10-18',
        round: 'F',
        category: 'Women',
        partnerId: 'ustero',
        partnerName: 'Andrea Ustero',
        opponentsNames: 'P. Josemaría / B. González',
        score: '7-6, 6-3',
        won: true,
      },
      {
        id: 'cat-sanchez-2',
        tournament: 'Paris Major 2026',
        dateIso: '2026-09-13',
        round: 'F',
        category: 'Women',
        partnerId: 'ustero',
        partnerName: 'Andrea Ustero',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-2, 6-0',
        won: true,
      },
    ],
  },
  josemaria: {
    id: 'josemaria',
    slug: 'josemaria',
    position: 'forehand',
    partnerId: 'bgonzalez',
    rankingFip: 1,
    recentTitles: 8,
    recentFinals: 14,
    seasonWinRate: 86,
    bioEs:
      '"Dinamita" zurda imparable desde la derecha. Su intensidad física, presión constante en la red y remate agresivo la llevaron a conquistar el Mexico Major y las Barcelona Finals 2026 junto a Bea González.',
    bioEn:
      'Left-handed "Dinamita" brings ferocious intensity and aggressive net pressure. Crowned 2026 Mexico Major and Barcelona Finals champion alongside Bea González.',
    highlightsEs: ['Campeona Barcelona Finals 2026', 'Campeona Mexico Major 2026', 'N.º 1 Ranking FIP Femenino'],
    highlightsEn: ['2026 Barcelona Finals Champion', '2026 Mexico Major Champion', 'World No. 1 Women’s FIP'],
    featuredMatches: [
      {
        id: 'cat-josemaria-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Women',
        partnerId: 'bgonzalez',
        partnerName: 'Beatriz González',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-4, 6-2',
        won: true,
      },
      {
        id: 'cat-josemaria-2',
        tournament: 'Mexico Major 2026',
        dateIso: '2026-11-30',
        round: 'F',
        category: 'Women',
        partnerId: 'bgonzalez',
        partnerName: 'Beatriz González',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-4, 6-3',
        won: true,
      },
    ],
  },
  bgonzalez: {
    id: 'bgonzalez',
    slug: 'bgonzalez',
    position: 'backhand',
    partnerId: 'josemaria',
    rankingFip: 2,
    recentTitles: 8,
    recentFinals: 14,
    seasonWinRate: 86,
    bioEs:
      '"La Perla de El Palo" combina potencia física, agresividad sin miedo y una volea de revés devastadora. Bicampeona consecutiva de las Barcelona Finals (2025 y 2026).',
    bioEn:
      'Malaga’s "Perla" fuses explosive athleticism with fearless backhand attacking. Back-to-back Barcelona Finals champion (2025 & 2026).',
    highlightsEs: ['Campeona Barcelona Finals 2025 y 2026', 'Campeona Mexico Major 2026', 'Mejor remate del cuadro femenino'],
    highlightsEn: ['2025 & 2026 Barcelona Finals Winner', '2026 Mexico Major Champion', 'Elite overhead power'],
    featuredMatches: [
      {
        id: 'cat-bgonzalez-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Women',
        partnerId: 'josemaria',
        partnerName: 'Paula Josemaría',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-4, 6-2',
        won: true,
      },
      {
        id: 'cat-bgonzalez-2',
        tournament: 'Mexico Major 2026',
        dateIso: '2026-11-30',
        round: 'F',
        category: 'Women',
        partnerId: 'josemaria',
        partnerName: 'Paula Josemaría',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-4, 6-3',
        won: true,
      },
    ],
  },
  brea: {
    id: 'brea',
    slug: 'brea',
    position: 'forehand',
    partnerId: 'triay',
    rankingFip: 3,
    recentTitles: 6,
    recentFinals: 14,
    seasonWinRate: 82,
    bioEs:
      'Talento argentino de máxima precisión en el drive. Destaca por su velocidad de manos en los duelos de volea, lectura táctica brillante y títulos Major junto a Gemma Triay.',
    bioEn:
      'Composed Argentine forehand star known for lightning-quick volley exchanges, sharp tactical awareness, and Major triumphs alongside Gemma Triay.',
    highlightsEs: ['Top 3 Ranking FIP Femenino', 'Campeona Kuwait Major e Italy Major 2026', 'Múltiple campeona P1'],
    highlightsEn: ['Top 3 Women’s FIP', '2026 Kuwait & Italy Major Winner', 'Multiple P1 champion'],
    featuredMatches: [
      {
        id: 'cat-brea-1',
        tournament: 'Kuwait Major 2026',
        dateIso: '2026-10-31',
        round: 'F',
        category: 'Women',
        partnerId: 'triay',
        partnerName: 'Gemma Triay',
        opponentsNames: 'A. Sánchez / A. Ustero',
        score: '3-6, 6-1, 6-1',
        won: true,
      },
      {
        id: 'cat-brea-2',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'F',
        category: 'Women',
        partnerId: 'triay',
        partnerName: 'Gemma Triay',
        opponentsNames: 'P. Josemaría / B. González',
        score: '6-4, 6-3',
        won: true,
      },
    ],
  },
  ustero: {
    id: 'ustero',
    slug: 'ustero',
    position: 'forehand',
    partnerId: 'sanchez',
    rankingFip: 8,
    recentTitles: 5,
    recentFinals: 10,
    seasonWinRate: 78,
    bioEs:
      'La gran joya zurda de la nueva generación española. Andrea conquistó el Paris Major, Milano P1 y Valencia P1 en 2026 formando una dupla explosiva con Ari Sánchez.',
    bioEn:
      'The breakout left-handed jewel of Spain’s new generation. Ustero captured the 2026 Paris Major, Milano P1, and Valencia P1 alongside Ari Sánchez.',
    highlightsEs: ['Top 10 Ranking FIP Femenino', 'Campeona Paris Major 2026', 'Jugadora revelación del circuito'],
    highlightsEn: ['Top 10 Women’s FIP', '2026 Paris Major Champion', 'Breakout star of the season'],
    featuredMatches: [
      {
        id: 'cat-ustero-1',
        tournament: 'Milano P1 2026',
        dateIso: '2026-10-18',
        round: 'F',
        category: 'Women',
        partnerId: 'sanchez',
        partnerName: 'Ariana Sánchez',
        opponentsNames: 'P. Josemaría / B. González',
        score: '7-6, 6-3',
        won: true,
      },
      {
        id: 'cat-ustero-2',
        tournament: 'Paris Major 2026',
        dateIso: '2026-09-13',
        round: 'F',
        category: 'Women',
        partnerId: 'sanchez',
        partnerName: 'Ariana Sánchez',
        opponentsNames: 'C. Fernández / M. Calvo',
        score: '6-2, 6-0',
        won: true,
      },
    ],
  },
  ortega: {
    id: 'ortega',
    slug: 'ortega',
    position: 'forehand',
    partnerId: 'araujo',
    rankingFip: 6,
    recentTitles: 3,
    recentFinals: 7,
    seasonWinRate: 75,
    bioEs:
      '"La Doctora" es sinónimo de regularidad, inteligencia táctica y espíritu inagotable. Un muro desde la derecha que siempre eleva el nivel en las grandes citas.',
    bioEn:
      'Known as "La Doctora," Ortega exemplifies consistency, court IQ, and relentless fighting spirit on the forehand side.',
    highlightsEs: ['Top 6 Ranking FIP Femenino', 'Semifinalista Barcelona Finals 2026', 'Múltiple campeona Major'],
    highlightsEn: ['Top 6 Women’s FIP', '2026 Barcelona Finals Semifinalist', 'Multiple Major winner'],
    featuredMatches: [
      {
        id: 'cat-ortega-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Women',
        partnerId: 'araujo',
        partnerName: 'Sofia Araújo',
        opponentsNames: 'T. Icardo / C. Jensen',
        score: '1-6, 3-6',
        won: false,
      },
    ],
  },
  araujo: {
    id: 'araujo',
    slug: 'araujo',
    position: 'backhand',
    partnerId: 'ortega',
    rankingFip: 7,
    recentTitles: 3,
    recentFinals: 7,
    seasonWinRate: 74,
    bioEs:
      'La "Leona" portuguesa destaca por su potencia demoledora en el remate y su carácter competitivo. Lidera el crecimiento internacional del pádel femenino.',
    bioEn:
      'Portugal’s "Leona" brings booming overhead power and fearless intensity, spearheading the global rise of women’s padel.',
    highlightsEs: ['Top 7 Ranking FIP Femenino', 'Semifinalista Barcelona Finals 2026', 'Gran pegada desde el revés'],
    highlightsEn: ['Top 7 Women’s FIP', '2026 Barcelona Finals Semifinalist', 'Heavy backhand power'],
    featuredMatches: [
      {
        id: 'cat-araujo-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Women',
        partnerId: 'ortega',
        partnerName: 'Marta Ortega',
        opponentsNames: 'T. Icardo / C. Jensen',
        score: '1-6, 3-6',
        won: false,
      },
    ],
  },
  icardo: {
    id: 'icardo',
    slug: 'icardo',
    position: 'backhand',
    partnerId: 'jensen',
    rankingFip: 9,
    recentTitles: 2,
    recentFinals: 5,
    seasonWinRate: 73,
    bioEs:
      'Garra valenciana y gran orden táctico desde el revés. Campeona del Bordeaux P2 y 3er lugar en las Barcelona Finals 2026 junto a Claudia Jensen.',
    bioEn:
      'Gritty Valencian backhand player prized for tactical discipline and relentless defense. Won Bordeaux P2 and claimed 3rd place at the 2026 Barcelona Finals with Claudia Jensen.',
    highlightsEs: ['Top 10 Ranking FIP Femenino', '3er lugar Barcelona Finals 2026', 'Campeona Bordeaux P2 2026'],
    highlightsEn: ['Top 10 Women’s FIP', '3rd place Barcelona Finals 2026', '2026 Bordeaux P2 Champion'],
    featuredMatches: [
      {
        id: 'cat-icardo-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Women',
        partnerId: 'jensen',
        partnerName: 'Claudia Jensen',
        opponentsNames: 'M. Ortega / S. Araújo',
        score: '6-3, 6-1',
        won: true,
      },
      {
        id: 'cat-icardo-2',
        tournament: 'Bordeaux P2 2026',
        dateIso: '2026-07-05',
        round: 'F',
        category: 'Women',
        partnerId: 'jensen',
        partnerName: 'Claudia Jensen',
        opponentsNames: 'G. Triay / D. Brea',
        score: '6-4, 7-5',
        won: true,
      },
    ],
  },
  jensen: {
    id: 'jensen',
    slug: 'jensen',
    position: 'forehand',
    partnerId: 'icardo',
    rankingFip: 10,
    recentTitles: 2,
    recentFinals: 5,
    seasonWinRate: 73,
    bioEs:
      'Zurda argentina de enorme talento natural y calma competitiva. Junto a Tamara Icardo ganó Bordeaux P2 y subió al podio de las Barcelona Finals 2026 en 3er lugar.',
    bioEn:
      'Supremely gifted left-handed Argentine forehand star. Joined Tamara Icardo to win Bordeaux P2 and finish 3rd at the 2026 Barcelona Finals.',
    highlightsEs: ['Top 10 Ranking FIP Femenino', '3er lugar Barcelona Finals 2026', 'Campeona Bordeaux P2 2026'],
    highlightsEn: ['Top 10 Women’s FIP', '3rd place Barcelona Finals 2026', '2026 Bordeaux P2 Champion'],
    featuredMatches: [
      {
        id: 'cat-jensen-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: '3rd Place',
        category: 'Women',
        partnerId: 'icardo',
        partnerName: 'Tamara Icardo',
        opponentsNames: 'M. Ortega / S. Araújo',
        score: '6-3, 6-1',
        won: true,
      },
      {
        id: 'cat-jensen-2',
        tournament: 'Bordeaux P2 2026',
        dateIso: '2026-07-05',
        round: 'F',
        category: 'Women',
        partnerId: 'icardo',
        partnerName: 'Tamara Icardo',
        opponentsNames: 'G. Triay / D. Brea',
        score: '6-4, 7-5',
        won: true,
      },
    ],
  },
  calvo: {
    id: 'calvo',
    slug: 'calvo',
    position: 'backhand',
    partnerId: 'fernandez',
    rankingFip: 12,
    recentTitles: 3,
    recentFinals: 7,
    seasonWinRate: 76,
    bioEs:
      'Una de las grandes revelaciones del circuito femenino. En 2026 conquistó London P1, Germany P2 y Dubai P1 y alcanzó la final de las Barcelona Finals junto a Claudia Fernández.',
    bioEn:
      'Breakout Spanish standout who captured London P1, Germany P2, and Dubai P1 in 2026 while reaching the Barcelona Finals championship match with Claudia Fernández.',
    highlightsEs: ['Finalista Barcelona Finals 2026', 'Campeona Dubai P1 y London P1 2026', 'Potencia de revés'],
    highlightsEn: ['2026 Barcelona Finals Finalist', '2026 Dubai P1 & London P1 Winner', 'Attacking backhand style'],
    featuredMatches: [
      {
        id: 'cat-calvo-1',
        tournament: 'Barcelona Premier Padel Finals 2026',
        dateIso: '2026-12-13',
        round: 'F',
        category: 'Women',
        partnerId: 'fernandez',
        partnerName: 'Claudia Fernández',
        opponentsNames: 'P. Josemaría / B. González',
        score: '4-6, 2-6',
        won: false,
      },
      {
        id: 'cat-calvo-2',
        tournament: 'Dubai P1 2026',
        dateIso: '2026-11-15',
        round: 'F',
        category: 'Women',
        partnerId: 'fernandez',
        partnerName: 'Claudia Fernández',
        opponentsNames: 'P. Josemaría / B. González',
        score: '6-4, 7-5',
        won: true,
      },
    ],
  },
  bergamini: {
    id: 'bergamini',
    slug: 'bergamini',
    position: 'forehand',
    partnerId: 'garrido',
    rankingFip: 15,
    recentTitles: 1,
    recentFinals: 3,
    seasonWinRate: 65,
    bioEs:
      'Trabajo silencioso, reflejos felinos y colocación milimétrica desde el drive brasileño. Un pilar defensivo que hace brillar a cualquier pegador.',
    bioEn:
      'Silent workhorse from Brazil prized for cat-like reflexes, sharp placement, and rock-solid forehand support beside big hitters.',
    highlightsEs: ['Top 15 Ranking FIP', 'N.º 1 de Brasil', 'Finalista Buenos Aires P1 2025'],
    highlightsEn: ['Top 15 FIP Ranking', 'Brazil’s No. 1', '2025 Buenos Aires P1 Finalist'],
    featuredMatches: [
      {
        id: 'cat-bergamini-1',
        tournament: 'Comunidad De Madrid P1 2026',
        dateIso: '2026-09-06',
        round: 'QF',
        category: 'Men',
        partnerId: 'garrido',
        partnerName: 'Javi Garrido',
        opponentsNames: 'M. Yanguas / C. Nieto',
        score: '6-7, 4-6',
        won: false,
      },
    ],
  },
};

function formatMatchDateIso(match: PadelMatch): string {
  if (match.startTimestamp && Number.isFinite(match.startTimestamp)) {
    try {
      return new Date(match.startTimestamp).toISOString().slice(0, 10);
    } catch {
      // fall through
    }
  }
  if (match.updatedAt && Number.isFinite(match.updatedAt)) {
    try {
      return new Date(match.updatedAt).toISOString().slice(0, 10);
    } catch {
      // fall through
    }
  }
  return '2026-12-31';
}

function formatSetsText(match: PadelMatch): string {
  if (!match.sets || match.sets.length === 0) return match.scheduledTime || 'TBD';
  return match.sets.map((s) => `${s.teamA}-${s.teamB}`).join(' · ');
}

function formatOrientedSets(match: PadelMatch, side: 'A' | 'B'): string {
  if (!match.sets || match.sets.length === 0) return match.scheduledTime || 'TBD';
  return match.sets
    .map((s) => (side === 'A' ? `${s.teamA}-${s.teamB}` : `${s.teamB}-${s.teamA}`))
    .join(', ');
}

/**
 * Splits a PlayerPair into clickable individual player link targets.
 * Preserves canonical IDs when known via normalizePlayerKey, or generates clean stable slugs for unknown players.
 */
export function resolvePairPlayersForLinks(pair: PlayerPair, category?: TourCategory): PlayerLinkTarget[] {
  const pairResolved = resolvePairPlayers(pair);
  const nameParts = pair.names
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (nameParts.length <= 1) {
    const p = pairResolved[0];
    const normKey = normalizePlayerKey(pair.names, category);
    const canonical =
      PLAYER_PROFILES[p.id] ??
      (normKey ? PLAYER_PROFILES[normKey] : undefined) ??
      findCanonicalPlayerByName(pair.names, category);
    const label = pair.names || p.shortName || p.name;
    return [
      {
        id: canonical?.id ?? slugifyPlayerName(label),
        slug: canonical?.id ?? slugifyPlayerName(label),
        label,
        fullName: canonical?.name ?? label,
        category: canonical?.category ?? category,
        country: canonical?.country ?? p.country,
      },
    ];
  }

  return nameParts.slice(0, 2).map((rawPart, idx) => {
    const resolved = pairResolved[idx];
    const normKey = normalizePlayerKey(rawPart, category);
    const canonical =
      (resolved && PLAYER_PROFILES[resolved.id]) ||
      (normKey ? PLAYER_PROFILES[normKey] : undefined) ||
      findCanonicalPlayerByName(rawPart, category);
    const fallbackSlug = slugifyPlayerName(rawPart);
    return {
      id: canonical?.id ?? fallbackSlug,
      slug: canonical?.id ?? fallbackSlug,
      label: rawPart,
      fullName: canonical?.name ?? rawPart,
      category: canonical?.category ?? category,
      country: canonical?.country ?? resolved?.country ?? 'INT',
    };
  });
}

function findPlayerInPair(
  pair: PlayerPair,
  category: TourCategory,
  targetId: string,
  targetSlug: string,
  targetNormName: string
): { found: boolean; self: PlayerLinkTarget | null; partner: PlayerLinkTarget | null } {
  const links = resolvePairPlayersForLinks(pair, category);
  const targetNormKey = normalizePlayerKey(targetNormName || targetSlug || targetId, category);

  const idx = links.findIndex((item) => {
    if (item.id === targetId || item.slug === targetSlug) return true;
    const itemFullKey = normalizePlayerKey(item.fullName, category);
    const itemLabelKey = normalizePlayerKey(item.label, category);
    if (
      (itemFullKey && (itemFullKey === targetId || itemFullKey === targetSlug || itemFullKey === targetNormKey)) ||
      (itemLabelKey && (itemLabelKey === targetId || itemLabelKey === targetSlug || itemLabelKey === targetNormKey))
    ) {
      return true;
    }
    const itemNorm = normalizeMatchToken(item.fullName);
    const itemLabelNorm = normalizeMatchToken(item.label);
    if (targetNormName && (itemNorm === targetNormName || itemLabelNorm === targetNormName)) {
      return true;
    }
    // Check surname + first initial fallback for dynamic slugs from uncatalogued matches
    if (targetNormName && targetNormName.split(' ').length >= 2) {
      const targetSurname = getSurname(targetNormName);
      if (targetSurname.length >= 4 && getSurname(item.fullName) === targetSurname) {
        return itemNorm[0] === targetNormName[0];
      }
    }
    return false;
  });

  if (idx === -1) return { found: false, self: null, partner: null };
  return {
    found: true,
    self: links[idx],
    partner: links[idx === 0 ? 1 : 0] ?? null,
  };
}

function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

function buildPartnerSummary(
  partnerId: string | undefined,
  fallbackName: string | undefined,
  fallbackSlug: string | undefined
): ResolvedPlayerProfile['partner'] {
  const canonical = partnerId ? PLAYER_PROFILES[partnerId] : undefined;
  if (canonical) {
    return {
      id: canonical.id,
      slug: canonical.id,
      name: canonical.name,
      avatarUrl: canonical.avatarUrl,
      initials: canonical.initials,
      accentColor: canonical.accentColor,
    };
  }
  if (!fallbackName) return null;
  const slug = fallbackSlug || slugifyPlayerName(fallbackName);
  return {
    id: slug,
    slug,
    name: fallbackName,
    initials: deriveInitials(fallbackName),
    accentColor: '#38BDF8',
  };
}

/**
 * Returns numeric rank for a tournament round so deduplication always keeps
 * the latest/highest round played by the player in each stop:
 * Final > 3rd Place > Semifinal > Quarterfinal > R16 > R32 > R64 > Previa > Group.
 */
export function getRoundRank(round: string): number {
  const norm = normalizeMatchToken(round);
  if (!norm) return 0;

  if (/\b(3rd|third|3er|tercer|bronze|bronce)\b/.test(norm)) return 90;
  if (/\b(sf|semi|semifinal|semifinals|semifinales)\b/.test(norm)) return 80;
  if (/\b(qf|quarter|quarterfinal|quarterfinals|cuartos)\b/.test(norm)) return 70;
  if (/\b(r16|octavos|round of 16|1 8|last 16)\b/.test(norm)) return 60;
  if (/\b(r32|dieciseisavos|round of 32|1 16|last 32)\b/.test(norm)) return 50;
  if (/\b(r64|round of 64|1 32|last 64)\b/.test(norm)) return 40;
  if (/\b(previa|qualy|qualifying|qualif|qr|q1|q2|q3)\b/.test(norm)) return 20;
  if (/\b(rr|group|grupo|fase de grupos)\b/.test(norm)) return 10;
  if (/^f$/.test(norm) || /\b(final|finals|finales)\b/.test(norm)) return 100;

  return 30;
}

const TOURNAMENT_STOP_ALIASES: Array<{ pattern: RegExp; key: string; display: string }> = [
  { pattern: /\b(finals|tour finals|barcelona finals|master final)\b/, key: 'finals', display: 'Premier Padel Finals' },
  { pattern: /\b(qatar|doha)\b/, key: 'qatar-major', display: 'Qatar Major' },
  { pattern: /\b(italy|italia|roma|rome)\b/, key: 'italy-major', display: 'Italy Major' },
  { pattern: /\b(paris|roland garros)\b/, key: 'paris-major', display: 'Paris Major' },
  { pattern: /\bacapulco\b.*\bp1\b|\bp1\b.*\bacapulco\b/, key: 'acapulco-p1', display: 'Acapulco P1' },
  { pattern: /\b(mexico|acapulco|monterrey)\b/, key: 'mexico-major', display: 'Mexico Major' },
  { pattern: /\b(kuwait)\b/, key: 'kuwait-major', display: 'Kuwait Major' },
  { pattern: /\b(milan|milano)\b/, key: 'milano-p1', display: 'Milano P1' },
  { pattern: /\b(madrid)\b/, key: 'madrid-p1', display: 'Comunidad De Madrid P1' },
  { pattern: /\b(tarragona)\b/, key: 'tarragona-p1', display: 'Cupra Costa Daurada Tarragona P1' },
  { pattern: /\b(malaga)\b/, key: 'malaga-p1', display: 'Andalucia Malaga P1' },
  { pattern: /\b(riyadh|riad)\b/, key: 'riyadh-p1', display: 'Riyadh Season P1' },
  { pattern: /\b(dubai)\b/, key: 'dubai-p1', display: 'Dubai P1' },
  { pattern: /\b(miami)\b/, key: 'miami-p1', display: 'Miami P1' },
  { pattern: /\b(abu dhabi)\b/, key: 'abu-dhabi-p1', display: 'Abu Dhabi P1' },
  { pattern: /\b(buenos aires)\b/, key: 'buenos-aires-p1', display: 'Buenos Aires P1' },
  { pattern: /\b(mendoza)\b/, key: 'mendoza-p1', display: 'Mendoza P1' },
  { pattern: /\b(mar del plata)\b/, key: 'mar-del-plata-p1', display: 'Mar del Plata P1' },
  { pattern: /\b(santiago)\b/, key: 'santiago-p1', display: 'Santiago P1' },
  { pattern: /\b(london|londres)\b/, key: 'london-p1', display: 'London P1' },
  { pattern: /\b(pretoria)\b/, key: 'pretoria-p1', display: 'Pretoria P1' },
  { pattern: /\b(valencia)\b/, key: 'valencia-p1', display: 'Valencia P1' },
  { pattern: /\b(rotterdam)\b/, key: 'rotterdam-p2', display: 'Rotterdam P2' },
  { pattern: /\b(germany|dusseldorf)\b/, key: 'germany-p2', display: 'Germany P2' },
  { pattern: /\b(newgiza|new giza|giza|egypt|egipto)\b/, key: 'newgiza-p2', display: 'Newgiza P2' },
  { pattern: /\b(brussels|bruselas)\b/, key: 'brussels-p2', display: 'Brussels P2' },
  { pattern: /\b(asuncion)\b/, key: 'asuncion-p2', display: 'Asunción P2' },
  { pattern: /\b(valladolid)\b/, key: 'valladolid-p2', display: 'Valladolid P2' },
  { pattern: /\b(bordeaux|burdeos)\b/, key: 'bordeaux-p2', display: 'Bordeaux P2' },
  { pattern: /\b(gijon)\b/, key: 'gijon-p2', display: 'Gijón P2' },
  { pattern: /\b(cancun)\b/, key: 'cancun-p2', display: 'Cancún P2' },
  { pattern: /\b(finland|finlandia|nokia)\b/, key: 'finland-p2', display: 'Finland P2' },
  { pattern: /\b(sevilla|seville)\b/, key: 'sevilla-p2', display: 'Sevilla P2' },
  { pattern: /\b(genova|genoa)\b/, key: 'genoa-p2', display: 'Genoa P2' },
  { pattern: /\b(puerto cabello|venezuela)\b/, key: 'puerto-cabello-p2', display: 'Puerto Cabello P2' },
  { pattern: /\b(durban)\b/, key: 'durban-p1', display: 'Durban P1' },
];

function extractYearFromTournament(name: string, dateIso: string): string {
  const isoMatch = /^(\d{4})-/.exec(dateIso || '');
  if (isoMatch) return isoMatch[1];
  const nameMatch = /\b(20\d{2})\b/.exec(name || '');
  if (nameMatch) return nameMatch[1];
  return '2026';
}

/**
 * Normalizes tournament names & aliases (e.g. "Barcelona Premier Padel Finals 2026"
 * and "Premier Padel Finals" in Dec 2026) and cross-references STATIC_OFFICIAL_TOURNAMENTS
 * (plus any active tournamentsCatalog) so every stop+year maps to exactly one canonical key.
 */
export function normalizeTournamentAliasKey(
  rawName: string,
  dateIso: string,
  tournamentsCatalog: UpcomingTournament[] = STATIC_OFFICIAL_TOURNAMENTS
): { key: string; season: string; canonicalName: string } {
  const season = extractYearFromTournament(rawName, dateIso);
  const norm = normalizeMatchToken(rawName)
    .replace(/\b20\d{2}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const catalogPool =
    tournamentsCatalog && tournamentsCatalog.length > 0
      ? tournamentsCatalog
      : STATIC_OFFICIAL_TOURNAMENTS;

  // Check explicit alias dictionary first
  for (const alias of TOURNAMENT_STOP_ALIASES) {
    if (alias.pattern.test(norm)) {
      return {
        key: `${alias.key}-${season}`,
        season,
        canonicalName: rawName.replace(/\s*\b20\d{2}\b\s*/g, ' ').replace(/\s+/g, ' ').trim() || alias.display,
      };
    }
  }

  // Cross-reference tournamentsCatalog / STATIC_OFFICIAL_TOURNAMENTS by date window (+-3 days)
  const ts = Date.parse(`${dateIso}T12:00:00Z`);
  if (Number.isFinite(ts)) {
    const windowMs = 3 * 86400 * 1000;
    const matchedStop = catalogPool.find((stop) => {
      const startMs = Date.parse(stop.startDateUtc);
      const endMs = Date.parse(stop.endDateUtc) + 24 * 3600 * 1000;
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return false;
      return ts >= startMs - windowMs && ts <= endMs + windowMs;
    });
    if (matchedStop) {
      const stopSeason = matchedStop.year ? String(matchedStop.year) : season;
      return {
        key: `${slugifyPlayerName(matchedStop.name)}-${stopSeason}`,
        season: stopSeason,
        canonicalName: matchedStop.name,
      };
    }
  }

  // Generic normalized fallback stripping sponsor/tour noise words
  const cleaned = norm
    .replace(/\b(premier padel|cupra|season|comunidad de|andalucia|qatar airways|bnl|greenweez|oysho|motorola|betclic|gnp|tour|open)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const baseKey = slugifyPlayerName(cleaned || norm || 'tournament');
  return {
    key: `${baseKey}-${season}`,
    season,
    canonicalName: rawName.replace(/\s*\b20\d{2}\b\s*/g, ' ').replace(/\s+/g, ' ').trim() || rawName,
  };
}

function shouldReplaceTournamentMatch(
  existing: PlayerHistoryMatch,
  candidate: PlayerHistoryMatch
): boolean {
  const existingRank = getRoundRank(existing.round);
  const candidateRank = getRoundRank(candidate.round);

  if (candidateRank !== existingRank) {
    return candidateRank > existingRank;
  }

  // Same round: prefer LIVE > FINAL > UPCOMING
  const statusWeight = { LIVE: 3, FINAL: 2, UPCOMING: 1 } as const;
  if (statusWeight[candidate.status] !== statusWeight[existing.status]) {
    return statusWeight[candidate.status] > statusWeight[existing.status];
  }

  // Prefer live app record over static catalog entry
  if (candidate.source !== existing.source) {
    return candidate.source === 'app';
  }

  return candidate.dateIso.localeCompare(existing.dateIso) > 0;
}

function flipScorePerspective(rawScore: string): string {
  if (!rawScore) return rawScore;
  return rawScore.replace(/\b(\d+)\s*-\s*(\d+)\b/g, '$2-$1');
}

function collectCrossCatalogCareerMatches(
  targetId: string,
  hasCanonicalMatch: boolean
): CareerHistoryRecord[] {
  if (!hasCanonicalMatch || !targetId) return [];

  const synthesized: CareerHistoryRecord[] = [];
  const sources: Array<[string, CareerHistoryRecord[]]> = [
    ...Object.entries(STATIC_PLAYER_CAREER_HISTORY),
    ...Object.entries(SUPPLEMENTAL_PLAYER_CAREER_HISTORY),
    ...Object.entries(STATIC_PLAYER_PROFILES).map(([id, entry]): [string, CareerHistoryRecord[]] => [
      id,
      entry.featuredMatches,
    ]),
  ];

  for (const [ownerId, records] of sources) {
    if (ownerId === targetId) continue;
    const ownerProfile = PLAYER_PROFILES[ownerId];
    const ownerShortName = ownerProfile?.shortName ?? ownerProfile?.name ?? ownerId;

    for (const item of records) {
      // Case 1: targetId appears as the owner's partner in this tournament record
      const partnerKey = item.partnerId || (item.partnerName ? normalizePlayerKey(item.partnerName, item.category) : '');
      if (partnerKey === targetId) {
        synthesized.push({
          id: `${item.id}-rev-partner-${targetId}`,
          tournament: item.tournament,
          dateIso: item.dateIso,
          round: item.round,
          category: item.category,
          partnerId: ownerId,
          partnerName: ownerProfile?.name ?? ownerShortName,
          opponentsNames: item.opponentsNames,
          score: item.score,
          won: item.won,
        });
        continue;
      }

      // Case 2: targetId appears among opponentsNames
      const oppParts = item.opponentsNames
        .split('/')
        .map((part) => part.trim())
        .filter(Boolean);
      const matchedOppIdx = oppParts.findIndex((part) => normalizePlayerKey(part, item.category) === targetId);
      if (matchedOppIdx !== -1) {
        const oppPartnerRaw = oppParts.length > 1 ? oppParts[matchedOppIdx === 0 ? 1 : 0] : undefined;
        const oppPartnerCanonical = oppPartnerRaw
          ? PLAYER_PROFILES[normalizePlayerKey(oppPartnerRaw, item.category)] ??
            findCanonicalPlayerByName(oppPartnerRaw, item.category)
          : undefined;
        const ownerPartnerShort = item.partnerId
          ? (PLAYER_PROFILES[item.partnerId]?.shortName ?? item.partnerName)
          : item.partnerName;

        synthesized.push({
          id: `${item.id}-rev-opp-${targetId}`,
          tournament: item.tournament,
          dateIso: item.dateIso,
          round: item.round,
          category: item.category,
          partnerId: oppPartnerCanonical?.id ?? (oppPartnerRaw ? slugifyPlayerName(oppPartnerRaw) : undefined),
          partnerName: oppPartnerCanonical?.name ?? oppPartnerRaw ?? '',
          opponentsNames: ownerPartnerShort ? `${ownerShortName} / ${ownerPartnerShort}` : ownerShortName,
          score: flipScorePerspective(item.score),
          won: !item.won,
        });
      }
    }
  }

  return synthesized;
}

/**
 * Resolves a complete player profile for any player slug/id/name.
 * Combines MASTER_PLAYER_METADATA + STATIC_PLAYER_PROFILES + STATIC_PLAYER_RACKETS
 * + STATIC_PLAYER_CAREER_HISTORY + SUPPLEMENTAL_PLAYER_CAREER_HISTORY + cross-catalog reverse lookup
 * + PLAYER_PROFILES + live/recent appMatches, and generates a clean fallback for any unlisted player.
 * Enforces strictly 1 match record per tournament stop+year (keeping the latest/highest round).
 */
export function resolvePlayerProfile(
  slugOrId: string,
  appMatches: PadelMatch[],
  fallbackDisplayName?: string,
  tournamentsCatalog: UpcomingTournament[] = STATIC_OFFICIAL_TOURNAMENTS
): ResolvedPlayerProfile {
  const rawSlug = decodeURIComponent(slugOrId || '').trim();
  const normalizedSlug = slugifyPlayerName(rawSlug);
  const normKeyFromSlug = normalizePlayerKey(rawSlug);
  const normKeyFromHint = fallbackDisplayName ? normalizePlayerKey(fallbackDisplayName) : '';

  // Match canonical catalog entry by id, slug, normalized alias key, or name lookup
  let canonical: PlayerProfile | undefined =
    PLAYER_PROFILES[rawSlug] ??
    PLAYER_PROFILES[normalizedSlug] ??
    (normKeyFromSlug ? PLAYER_PROFILES[normKeyFromSlug] : undefined) ??
    (normKeyFromHint ? PLAYER_PROFILES[normKeyFromHint] : undefined) ??
    findCanonicalPlayerByName(fallbackDisplayName || rawSlug.replace(/-/g, ' '));

  const catalogEntry: ExtendedPlayerCatalogEntry | undefined =
    (canonical && STATIC_PLAYER_PROFILES[canonical.id]) ||
    STATIC_PLAYER_PROFILES[normalizedSlug] ||
    (normKeyFromSlug ? STATIC_PLAYER_PROFILES[normKeyFromSlug] : undefined);

  if (!canonical && catalogEntry) {
    canonical = PLAYER_PROFILES[catalogEntry.id];
  }

  const targetId = canonical?.id ?? catalogEntry?.id ?? normalizedSlug;
  const targetSlug = catalogEntry?.slug ?? canonical?.id ?? normalizedSlug;
  const master: MasterPlayerMetadata | undefined =
    MASTER_PLAYER_METADATA[targetId] ??
    MASTER_PLAYER_METADATA[normalizedSlug] ??
    (normKeyFromSlug ? MASTER_PLAYER_METADATA[normKeyFromSlug] : undefined);

  const targetDisplayName = canonical?.name ?? fallbackDisplayName?.trim() ?? humanizeSlug(normalizedSlug);
  const targetNormName = normalizeMatchToken(targetDisplayName);

  // Scan all app matches for appearances (independent of scoreboard UI filters)
  const appHistory: PlayerHistoryMatch[] = [];
  let detectedPartnerLink: PlayerLinkTarget | null = null;
  let detectedCategory: TourCategory | undefined = canonical?.category;
  let detectedCountry: string | undefined = canonical?.country ?? master?.countryCode;

  for (const match of appMatches) {
    const hitA = findPlayerInPair(match.teamA, match.category, targetId, targetSlug, targetNormName);
    const hitB = hitA.found
      ? { found: false, self: null, partner: null }
      : findPlayerInPair(match.teamB, match.category, targetId, targetSlug, targetNormName);

    if (!hitA.found && !hitB.found) continue;

    const side: 'A' | 'B' = hitA.found ? 'A' : 'B';
    const self = side === 'A' ? hitA.self : hitB.self;
    const partner = side === 'A' ? hitA.partner : hitB.partner;
    const opponents = side === 'A' ? match.teamB : match.teamA;

    if (!detectedPartnerLink && partner) detectedPartnerLink = partner;
    if (!detectedCategory) detectedCategory = match.category;
    if (!detectedCountry && self?.country && self.country !== 'INT') {
      detectedCountry = self.country;
    }

    const won =
      match.status === 'FINAL'
        ? match.winner
          ? match.winner === side
          : false
        : false;

    const dateIso = formatMatchDateIso(match);
    const tourMeta = normalizeTournamentAliasKey(match.tournament, dateIso, tournamentsCatalog);

    appHistory.push({
      id: `app-${match.id}`,
      inAppMatchId: match.id,
      tournament: tourMeta.canonicalName,
      tournamentKey: tourMeta.key,
      season: tourMeta.season,
      dateIso,
      round: match.round,
      category: match.category,
      partnerName: partner?.fullName ?? partner?.label ?? (side === 'A' ? match.teamA.names : match.teamB.names),
      partnerId: partner?.slug,
      opponentsNames: opponents.names,
      score: formatOrientedSets(match, side) || formatSetsText(match),
      won,
      status: match.status,
      source: 'app',
    });
  }

  // Merge direct multi-season career records + supplemental catalog + featured + cross-catalog reverse-lookup
  const directCareerRecords: CareerHistoryRecord[] = [
    ...(STATIC_PLAYER_CAREER_HISTORY[targetId] ?? []),
    ...(SUPPLEMENTAL_PLAYER_CAREER_HISTORY[targetId] ?? []),
    ...(catalogEntry?.featuredMatches ?? []),
  ];
  const reverseCareerRecords = collectCrossCatalogCareerMatches(
    targetId,
    Boolean(canonical || catalogEntry || master)
  );
  const rawCatalogMatches = [...directCareerRecords, ...reverseCareerRecords];

  const catalogHistory: PlayerHistoryMatch[] = rawCatalogMatches.map((item) => {
    const tourMeta = normalizeTournamentAliasKey(item.tournament, item.dateIso, tournamentsCatalog);
    return {
      id: item.id,
      tournament: tourMeta.canonicalName,
      tournamentKey: tourMeta.key,
      season: tourMeta.season,
      dateIso: item.dateIso,
      round: item.round,
      category: item.category,
      partnerId: item.partnerId,
      partnerName: item.partnerName,
      opponentsNames: item.opponentsNames,
      score: item.score,
      won: item.won,
      status: 'FINAL',
      source: 'catalog',
    };
  });

  // Deduplicate strictly to 1 record per tournament + year (keeping latest/highest round)
  const byTournamentKey = new Map<string, PlayerHistoryMatch>();

  for (const entry of [...appHistory, ...catalogHistory]) {
    const existing = byTournamentKey.get(entry.tournamentKey);
    if (!existing) {
      byTournamentKey.set(entry.tournamentKey, entry);
      continue;
    }

    if (shouldReplaceTournamentMatch(existing, entry)) {
      byTournamentKey.set(entry.tournamentKey, {
        ...entry,
        inAppMatchId: entry.inAppMatchId ?? existing.inAppMatchId,
      });
    } else if (!existing.inAppMatchId && entry.inAppMatchId) {
      byTournamentKey.set(entry.tournamentKey, {
        ...existing,
        inAppMatchId: entry.inAppMatchId,
      });
    }
  }

  const mergedHistory = Array.from(byTournamentKey.values());

  // Sort strictly newest first (LIVE first, then dateIso desc, then app source)
  mergedHistory.sort((a, b) => {
    if (a.status === 'LIVE' && b.status !== 'LIVE') return -1;
    if (b.status === 'LIVE' && a.status !== 'LIVE') return 1;
    const cmp = b.dateIso.localeCompare(a.dateIso);
    if (cmp !== 0) return cmp;
    if (a.source === 'app' && b.source !== 'app') return -1;
    if (b.source === 'app' && a.source !== 'app') return 1;
    return 0;
  });

  const seasons = Array.from(new Set(mergedHistory.map((m) => m.season))).sort((a, b) =>
    b.localeCompare(a)
  );

  // Compute win/loss stats from completed matches
  const completed = mergedHistory.filter((m) => m.status === 'FINAL');
  const winsCount = completed.filter((m) => m.won).length;
  const lossesCount = completed.length - winsCount;
  const computedWinRate =
    completed.length > 0 ? Math.round((winsCount / completed.length) * 100) : null;

  const countryMeta = getCountryMeta(detectedCountry ?? master?.countryCode ?? canonical?.country);
  const finalCategory: TourCategory = detectedCategory ?? 'Men';

  const preferredPartnerId = catalogEntry?.partnerId ?? master?.partnerId;
  const partnerObj = preferredPartnerId
    ? buildPartnerSummary(preferredPartnerId, undefined, undefined)
    : detectedPartnerLink
      ? buildPartnerSummary(detectedPartnerLink.id, detectedPartnerLink.fullName, detectedPartnerLink.slug)
      : null;

  const accentColor = canonical?.accentColor ?? '#C8F135';
  const shortName = canonical?.shortName ?? targetDisplayName;
  const initials = canonical?.initials ?? deriveInitials(targetDisplayName);

  const defaultBioEs = partnerObj
    ? `${finalCategory === 'Women' ? 'Jugadora profesional' : 'Jugador profesional'} del circuito internacional de pádel (${finalCategory === 'Men' ? 'cuadro masculino' : 'cuadro femenino'}). Compite actualmente junto a ${partnerObj.name} y cuenta con ${mergedHistory.length} ${mergedHistory.length === 1 ? 'torneo registrado' : 'torneos registrados'} en PadelPulse.`
    : `${finalCategory === 'Women' ? 'Jugadora profesional' : 'Jugador profesional'} del circuito internacional de pádel (${finalCategory === 'Men' ? 'cuadro masculino' : 'cuadro femenino'}). Consulta aquí su actividad reciente, estadísticas y resultados registrados en la temporada.`;

  const defaultBioEn = partnerObj
    ? `Professional competitor on the international pro padel tour (${finalCategory === 'Men' ? "Men's draw" : "Women's draw"}). Currently competing alongside ${partnerObj.name} with ${mergedHistory.length} recorded ${mergedHistory.length === 1 ? 'tournament' : 'tournaments'} in PadelPulse.`
    : `Professional competitor on the international pro padel tour (${finalCategory === 'Men' ? "Men's draw" : "Women's draw"}). Explore recent activity, statistics, and results recorded this season.`;

  const recentTitlesDynamic = completed.filter(
    (m) => m.won && getRoundRank(m.round) === 100
  ).length;
  const recentFinalsDynamic = completed.filter(
    (m) => getRoundRank(m.round) === 100
  ).length;

  const rackets: PlayerRacketCatalogEntry | null =
    STATIC_PLAYER_RACKETS[targetId] ??
    (master
      ? {
          currentRacket: master.currentRacket,
          brand: master.racketBrand,
          previousRackets: master.pastRackets,
        }
      : null);

  return {
    id: targetId,
    slug: targetSlug,
    name: targetDisplayName,
    shortName,
    initials,
    countryCode: countryMeta.code,
    countryNameEs: countryMeta.es,
    countryNameEn: countryMeta.en,
    flag: countryMeta.flag,
    category: finalCategory,
    avatarUrl: canonical?.avatarUrl,
    accentColor,
    position: catalogEntry?.position ?? master?.side ?? null,
    hand: master?.hand ?? null,
    partner: partnerObj,
    rankingFip: catalogEntry?.rankingFip ?? master?.fipRank ?? null,
    points: master?.points ?? null,
    recentTitles: catalogEntry
      ? catalogEntry.recentTitles
      : master
        ? master.recentTitles
        : recentTitlesDynamic,
    recentFinals: catalogEntry
      ? catalogEntry.recentFinals
      : master
        ? master.recentFinals
        : recentFinalsDynamic,
    seasonWinRate: catalogEntry
      ? catalogEntry.seasonWinRate
      : master
        ? master.seasonWinRate
        : computedWinRate,
    winsCount,
    lossesCount,
    totalCompletedMatches: completed.length,
    bioEs: catalogEntry?.bioEs ?? master?.bioEs ?? defaultBioEs,
    bioEn: catalogEntry?.bioEn ?? master?.bioEn ?? defaultBioEn,
    highlightsEs: catalogEntry?.highlightsEs ?? master?.highlightsEs ?? [],
    highlightsEn: catalogEntry?.highlightsEn ?? master?.highlightsEn ?? [],
    isExtendedCatalog: Boolean(catalogEntry || master),
    rackets,
    seasons,
    matches: mergedHistory,
  };
}

export type TournamentPlacementKey =
  | 'champion'
  | 'runnerUp'
  | 'thirdPlace'
  | 'fourthPlace'
  | 'semifinals'
  | 'quarterfinals'
  | 'r16'
  | 'r32'
  | 'r64'
  | 'qualifiers'
  | 'groupStage'
  | 'inProgress'
  | 'scheduled';

export type PlacementTone = 'gold' | 'silver' | 'bronze' | 'accent' | 'neutral';

export interface TournamentPlacementInfo {
  key: TournamentPlacementKey;
  tone: PlacementTone;
}

/**
 * Automatically computes the tournament placement / round reached for any player
 * from the latest match played at that stop (round + won + status).
 */
export function resolveTournamentPlacement(
  match: Pick<PlayerHistoryMatch, 'round' | 'won' | 'status'>
): TournamentPlacementInfo {
  if (match.status === 'LIVE') {
    return { key: 'inProgress', tone: 'accent' };
  }
  if (match.status === 'UPCOMING') {
    return { key: 'scheduled', tone: 'neutral' };
  }

  const rank = getRoundRank(match.round);

  if (rank === 100) {
    return match.won ? { key: 'champion', tone: 'gold' } : { key: 'runnerUp', tone: 'silver' };
  }
  if (rank === 90) {
    return match.won ? { key: 'thirdPlace', tone: 'bronze' } : { key: 'fourthPlace', tone: 'neutral' };
  }
  if (rank === 80) {
    return match.won ? { key: 'runnerUp', tone: 'silver' } : { key: 'semifinals', tone: 'neutral' };
  }
  if (rank === 70) {
    return match.won ? { key: 'semifinals', tone: 'neutral' } : { key: 'quarterfinals', tone: 'neutral' };
  }
  if (rank === 60) {
    return match.won ? { key: 'quarterfinals', tone: 'neutral' } : { key: 'r16', tone: 'neutral' };
  }
  if (rank === 50) {
    return match.won ? { key: 'r16', tone: 'neutral' } : { key: 'r32', tone: 'neutral' };
  }
  if (rank === 40) {
    return match.won ? { key: 'r32', tone: 'neutral' } : { key: 'r64', tone: 'neutral' };
  }
  if (rank === 20) {
    return match.won ? { key: 'r32', tone: 'neutral' } : { key: 'qualifiers', tone: 'neutral' };
  }
  if (rank === 10) {
    return { key: 'groupStage', tone: 'neutral' };
  }

  return match.won ? { key: 'r16', tone: 'neutral' } : { key: 'r32', tone: 'neutral' };
}

