import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp as getAdminApp, getApps as getAdminApps, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { PLAYER_PROFILES, buildPairPlayers } from './src/padel/players.ts';
import {
  applyPremierPadelSocketUpdate,
  buildAllTournamentsCatalog,
  buildUpcomingTournamentsList,
  detectKnownPlayerIds,
  makePairShortCode,
  mapPremierPadelMatchToPadelMatch,
  parsePremierPadelStatsResponse,
  reconcileThirdPlacePlayoffs,
  shouldPreserveFresherLiveScore,
  type PremierPadelMatchRaw,
} from './src/padel/premierPadelApi.ts';
import { scorePoint } from './src/padel/scoring.ts';
import type {
  MatchStatus,
  PadelMatch,
  PlayerPair,
  SetScore,
  TourCategory,
  UpcomingTournament,
} from './src/padel/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseAppletConfigFile {
  projectId: string;
  firestoreDatabaseId?: string;
}

const firebaseAppletConfig: FirebaseAppletConfigFile = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const firebaseAdminApp =
  getAdminApps().length > 0
    ? getAdminApp()
    : initializeAdminApp({ projectId: firebaseAppletConfig.projectId });
const firebaseAdminAuth = getAdminAuth(firebaseAdminApp);
const SUPER_ADMIN_EMAIL = 'solrac4747@gmail.com';

const PORT = Number(process.env.PORT) || 3000;
const RAPIDAPI_KEY = (process.env.RAPIDAPI_KEY || '').trim();
const RAPIDAPI_HOST = (process.env.RAPIDAPI_HOST || 'sofascore6.p.rapidapi.com').trim();
const PREMIER_PADEL_ONLY = process.env.PREMIER_PADEL_ONLY !== 'false';
const PREMIER_PADEL_WEB_ORIGIN = 'https://premierpadel.com';
const PREMIER_PADEL_API_BASE = 'https://api-prod.premierpadel.com/api';
const PREMIER_PADEL_SOCKET_URL =
  'wss://api-prod.premierpadel.com/socket.io/?socketType=match&EIO=4&transport=websocket';

let matches: PadelMatch[] = [];
let upcomingTournaments: UpcomingTournament[] = [];
let tournamentsCatalog: UpcomingTournament[] = [];
let upcomingTournamentsFetchedAt = 0;
let upcomingRefreshInFlight: Promise<UpcomingTournament[]> | null = null;
let lastTournamentsSyncError: string | null = null;
const tournamentMatchesCache = new Map<
  string,
  { fetchedAt: number; matches: PadelMatch[] }
>();
let autoLiveEnabled = true;
let lastSyncAt = 0;
let quotaCooldownUntil = 0;
let lastSyncError: string | null = null;
let lastRawSample: unknown = null;
let activeDataMode: 'premier_padel_official_live' | 'sofascore6_rapidapi' | 'tour_schedule_fallback' =
  'premier_padel_official_live';
let activeTournamentSlug: string | null = null;
let premierPadelToken: string | null = null;
let premierPadelTokenExpiresAt = 0;
let premierPadelTokenInFlight: Promise<string> | null = null;
let premierPadelSocket: WebSocket | null = null;
let premierPadelSocketConnected = false;
let premierPadelSocketReconnectTimer: ReturnType<typeof setTimeout> | null = null;
const lastSocketUpdateByMatchId = new Map<string, number>();

const statsCache = new Map<
  string,
  {
    fetchedAt: number;
    isFinal: boolean;
    stats: Partial<PadelMatch['stats']>;
    officialStats: NonNullable<PadelMatch['officialStats']>;
    officialStatScopes: NonNullable<PadelMatch['officialStatScopes']>;
  }
>();

type SseClient = express.Response & { write: (chunk: string) => boolean };
const clients = new Set<SseClient>();

type FallbackPadelMatch = PadelMatch & {
  matchId: string;
  score: string;
  pillText: string;
};

type PairSlotInput =
  | { kind: 'profile'; id: string }
  | {
      kind: 'custom';
      id: string;
      name: string;
      shortName: string;
      initials: string;
      country: string;
      accentColor: string;
    };

function makePairFromSlots(
  id: string,
  names: string,
  shortCode: string,
  countries: string,
  seed: number,
  slots: [PairSlotInput, PairSlotInput]
): PlayerPair {
  const resolveSlot = (slot: PairSlotInput) => {
    if (slot.kind === 'profile') {
      const profile = PLAYER_PROFILES[slot.id];
      if (profile) return { ...profile };
    }
    return {
      id: slot.id,
      name: slot.kind === 'custom' ? slot.name : slot.id,
      shortName: slot.kind === 'custom' ? slot.shortName : slot.id,
      initials: slot.kind === 'custom' ? slot.initials : slot.id.slice(0, 2).toUpperCase(),
      country: slot.kind === 'custom' ? slot.country : 'INT',
      accentColor: slot.kind === 'custom' ? slot.accentColor : '#38BDF8',
    };
  };

  const p1 = resolveSlot(slots[0]);
  const p2 = resolveSlot(slots[1]);

  return {
    id,
    names,
    shortCode,
    countries,
    seed,
    playerIds: [p1.id, p2.id],
    players: [p1, p2],
  };
}

interface NextTournamentMatchBlueprint {
  id: string;
  round: string;
  court: string;
  category: TourCategory;
  startUtcMs: number;
  cetLabel: string;
  teamA: PlayerPair;
  teamB: PlayerPair;
  summaryNote: string;
  completedSets?: SetScore[];
  completedWinner?: 'A' | 'B';
}

const BARCELONA_FINALS_END_MS = Date.UTC(2026, 11, 14, 6, 0, 0);

const BARCELONA_FINALS_2026_BLUEPRINTS: NextTournamentMatchBlueprint[] = [
  {
    id: 'bcn-finals-2026-qf1-w',
    round: 'Quarterfinals · Day 1',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 10, 12, 0, 0),
    cetLabel: '10 Dec · 13:00 CET',
    teamA: makePairFromSlots('josemaria-gonzalez', 'P. Josemaría / B. González', 'JOS/GON', 'ESP · ESP', 1, [
      { kind: 'profile', id: 'josemaria' },
      { kind: 'profile', id: 'bgonzalez' },
    ]),
    teamB: makePairFromSlots('alonso-guinart', 'A. Alonso / M. Guinart', 'ALO/GUI', 'ESP · ESP', 8, [
      { kind: 'profile', id: 'alonso' },
      { kind: 'profile', id: 'guinart' },
    ]),
    summaryNote: 'Opening day · Women\'s Quarterfinal 1',
    completedSets: [
      { teamA: 3, teamB: 6 },
      { teamA: 6, teamB: 0 },
      { teamA: 6, teamB: 2 },
    ],
    completedWinner: 'A',
  },
  {
    id: 'bcn-finals-2026-qf2-m',
    round: 'Quarterfinals · Day 1',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 10, 14, 15, 0),
    cetLabel: '10 Dec · 15:15 CET',
    teamA: makePairFromSlots('guerrero-yanguas', 'F. Guerrero / M. Yanguas', 'GUE/YAN', 'ESP · ESP', 5, [
      { kind: 'profile', id: 'guerrero' },
      { kind: 'profile', id: 'yanguas' },
    ]),
    teamB: makePairFromSlots('stupaczuk-sanz', 'F. Stupaczuk / J. Sanz', 'STU/SAN', 'ARG · ESP', 4, [
      { kind: 'profile', id: 'stupaczuk' },
      { kind: 'profile', id: 'sanz' },
    ]),
    summaryNote: 'Followed by opening women\'s quarterfinal',
    completedSets: [
      { teamA: 2, teamB: 6 },
      { teamA: 4, teamB: 6 },
    ],
    completedWinner: 'B',
  },
  {
    id: 'bcn-finals-2026-qf3-w',
    round: 'Quarterfinals · Day 1',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 10, 16, 0, 0),
    cetLabel: '10 Dec · 17:00 CET',
    teamA: makePairFromSlots('araujo-ortega', 'S. Araújo / M. Ortega', 'ARA/ORT', 'POR · ESP', 6, [
      { kind: 'profile', id: 'araujo' },
      { kind: 'profile', id: 'ortega' },
    ]),
    teamB: makePairFromSlots('triay-salazar', 'G. Triay / A. Salazar', 'TRI/SAL', 'ESP · ESP', 4, [
      { kind: 'profile', id: 'triay' },
      { kind: 'profile', id: 'salazar' },
    ]),
    summaryNote: 'Afternoon session · Not before 5:00 PM CET',
  },
  {
    id: 'bcn-finals-2026-qf4-m',
    round: 'Quarterfinals · Day 1',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 10, 17, 35, 0),
    cetLabel: '10 Dec · 18:35 CET',
    teamA: makePairFromSlots('coello-tapia', 'A. Coello / A. Tapia', 'COE/TAP', 'ESP · ARG', 1, [
      { kind: 'profile', id: 'coello' },
      { kind: 'profile', id: 'tapia' },
    ]),
    teamB: makePairFromSlots('navarro-dinenno', 'P. Navarro / M. Di Nenno', 'NAV/DIN', 'ESP · ARG', 6, [
      { kind: 'profile', id: 'navarro' },
      { kind: 'profile', id: 'dinenno' },
    ]),
    summaryNote: 'Evening headline · Coello / Tapia Barcelona debut',
  },
  {
    id: 'bcn-finals-2026-qf5-w',
    round: 'Quarterfinals · Day 2',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 11, 12, 0, 0),
    cetLabel: '11 Dec · 13:00 CET',
    teamA: makePairFromSlots('icardo-jensen', 'T. Icardo / C. Jensen', 'ICA/JEN', 'ESP · ARG', 7, [
      { kind: 'profile', id: 'icardo' },
      { kind: 'profile', id: 'jensen' },
    ]),
    teamB: makePairFromSlots('sanchez-ustero', 'A. Sánchez / A. Ustero', 'SAN/UST', 'ESP · ESP', 2, [
      { kind: 'profile', id: 'sanchez' },
      { kind: 'profile', id: 'ustero' },
    ]),
    summaryNote: 'Friday opening session · Starting at 1:00 PM CET',
  },
  {
    id: 'bcn-finals-2026-qf6-m',
    round: 'Quarterfinals · Day 2',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 11, 13, 35, 0),
    cetLabel: '11 Dec · 14:35 CET',
    teamA: makePairFromSlots('lebron-augsburger', 'J. Lebrón / L. Augsburger', 'LEB/AUG', 'ESP · ARG', 3, [
      { kind: 'profile', id: 'lebron' },
      { kind: 'profile', id: 'augsburger' },
    ]),
    teamB: makePairFromSlots('arce-tello', 'M. Arce / J. Tello', 'ARC/TEL', 'ARG · ARG', 8, [
      { kind: 'profile', id: 'arce' },
      { kind: 'profile', id: 'tello' },
    ]),
    summaryNote: 'Friday · Followed by Icardo/Jensen vs Sánchez/Ustero',
  },
  {
    id: 'bcn-finals-2026-qf7-w',
    round: 'Quarterfinals · Day 2',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 11, 16, 0, 0),
    cetLabel: '11 Dec · 17:00 CET',
    teamA: makePairFromSlots('fernandez-calvo', 'C. Fernández / M. Calvo', 'FER/CAL', 'ESP · ESP', 3, [
      { kind: 'profile', id: 'fernandez' },
      { kind: 'profile', id: 'calvo' },
    ]),
    teamB: makePairFromSlots('osoro-virseda', 'A. Osoro / V. Virseda', 'OSO/VIR', 'ARG · ESP', 5, [
      { kind: 'profile', id: 'osoro' },
      { kind: 'profile', id: 'virseda' },
    ]),
    summaryNote: 'Friday afternoon session · Not before 5:00 PM CET',
  },
  {
    id: 'bcn-finals-2026-qf8-m',
    round: 'Quarterfinals · Day 2',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 11, 17, 35, 0),
    cetLabel: '11 Dec · 18:35 CET',
    teamA: makePairFromSlots('alfonso-libaak', 'G. Alfonso / T. Libaak', 'ALF/LIB', 'ARG · ARG', 7, [
      { kind: 'profile', id: 'alfonso' },
      { kind: 'profile', id: 'libaak' },
    ]),
    teamB: makePairFromSlots('galan-chingotto', 'A. Galán / F. Chingotto', 'GAL/CHI', 'ESP · ARG', 2, [
      { kind: 'profile', id: 'galan' },
      { kind: 'profile', id: 'chingotto' },
    ]),
    summaryNote: 'Quarterfinal closer · Galán / Chingotto return',
  },
  {
    id: 'bcn-finals-2026-sf1-w',
    round: 'Semifinals · Day 3',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 12, 11, 0, 0),
    cetLabel: '12 Dec · 12:00 CET',
    teamA: makePairFromSlots('josemaria-gonzalez', 'P. Josemaría / B. González', 'JOS/GON', 'ESP · ESP', 1, [
      { kind: 'profile', id: 'josemaria' },
      { kind: 'profile', id: 'bgonzalez' },
    ]),
    teamB: makePairFromSlots('triay-salazar', 'G. Triay / A. Salazar', 'TRI/SAL', 'ESP · ESP', 2, [
      { kind: 'profile', id: 'triay' },
      { kind: 'profile', id: 'salazar' },
    ]),
    summaryNote: 'Saturday morning · Women\'s Semifinal 1',
  },
  {
    id: 'bcn-finals-2026-sf2-m',
    round: 'Semifinals · Day 3',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 12, 16, 0, 0),
    cetLabel: '12 Dec · 17:00 CET',
    teamA: makePairFromSlots('coello-tapia', 'A. Coello / A. Tapia', 'COE/TAP', 'ESP · ARG', 1, [
      { kind: 'profile', id: 'coello' },
      { kind: 'profile', id: 'tapia' },
    ]),
    teamB: makePairFromSlots('galan-chingotto', 'A. Galán / F. Chingotto', 'GAL/CHI', 'ESP · ARG', 2, [
      { kind: 'profile', id: 'galan' },
      { kind: 'profile', id: 'chingotto' },
    ]),
    summaryNote: 'Saturday afternoon · Men\'s Semifinal',
  },
  {
    id: 'bcn-finals-2026-final-w',
    round: 'Championship Final',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Women',
    startUtcMs: Date.UTC(2026, 11, 13, 15, 0, 0),
    cetLabel: '13 Dec · 16:00 CET',
    teamA: makePairFromSlots('sanchez-josemaria', 'A. Sánchez / P. Josemaría', 'SAN/JOS', 'ESP · ESP', 1, [
      { kind: 'profile', id: 'sanchez' },
      { kind: 'profile', id: 'josemaria' },
    ]),
    teamB: makePairFromSlots('triay-fernandez', 'G. Triay / C. Fernández', 'TRI/FER', 'ESP · ESP', 2, [
      { kind: 'profile', id: 'triay' },
      { kind: 'profile', id: 'fernandez' },
    ]),
    summaryNote: 'Sunday · Women\'s Finals Championship',
  },
  {
    id: 'bcn-finals-2026-final-m',
    round: 'Championship Final',
    court: 'Palau Sant Jordi · Centre Court',
    category: 'Men',
    startUtcMs: Date.UTC(2026, 11, 13, 17, 30, 0),
    cetLabel: '13 Dec · 18:30 CET',
    teamA: makePairFromSlots('coello-tapia', 'A. Coello / A. Tapia', 'COE/TAP', 'ESP · ARG', 1, [
      { kind: 'profile', id: 'coello' },
      { kind: 'profile', id: 'tapia' },
    ]),
    teamB: makePairFromSlots('galan-chingotto', 'A. Galán / F. Chingotto', 'GAL/CHI', 'ESP · ARG', 2, [
      { kind: 'profile', id: 'galan' },
      { kind: 'profile', id: 'chingotto' },
    ]),
    summaryNote: 'Sunday headline · Men\'s Finals Championship',
  },
];

interface TourStopTemplate {
  slug: string;
  name: string;
  shortTitle: string;
  venue: string;
  monthIndex: number; // 0-11
  tier: 'Major' | 'P1' | 'P2' | 'Finals';
}

const PREMIER_PADEL_ANNUAL_STOPS: TourStopTemplate[] = [
  { slug: 'riyadh-p1', name: 'Riyadh Season Premier Padel P1', shortTitle: 'Riyadh P1', venue: 'Kingdom Arena · Centre Court', monthIndex: 1, tier: 'P1' },
  { slug: 'gijon-p2', name: 'Gijón Premier Padel P2', shortTitle: 'Gijón P2', venue: 'Palacio de Deportes · Centre Court', monthIndex: 2, tier: 'P2' },
  { slug: 'qatar-major', name: 'Ooredoo Qatar Major Premier Padel', shortTitle: 'Qatar Major', venue: 'Khalifa Complex · Centre Court', monthIndex: 3, tier: 'Major' },
  { slug: 'miami-p1', name: 'Miami Premier Padel P1', shortTitle: 'Miami P1', venue: 'Miami Beach · Centre Court', monthIndex: 3, tier: 'P1' },
  { slug: 'brussels-p2', name: 'Brussels Premier Padel P2', shortTitle: 'Brussels P2', venue: 'Tour & Taxis · Centre Court', monthIndex: 4, tier: 'P2' },
  { slug: 'asuncion-p2', name: 'Asunción Premier Padel P2', shortTitle: 'Asunción P2', venue: 'SND Arena · Centre Court', monthIndex: 4, tier: 'P2' },
  { slug: 'buenos-aires-p1', name: 'Buenos Aires Premier Padel P1', shortTitle: 'Buenos Aires P1', venue: 'Parque Roca · Centre Court', monthIndex: 5, tier: 'P1' },
  { slug: 'rome-major', name: 'BNL Italy Major Premier Padel', shortTitle: 'Italy Major', venue: 'Foro Italico · Centrale', monthIndex: 5, tier: 'Major' },
  { slug: 'malaga-p1', name: 'Málaga Premier Padel P1', shortTitle: 'Málaga P1', venue: 'Martín Carpena · Centre Court', monthIndex: 6, tier: 'P1' },
  { slug: 'madrid-p1', name: 'Madrid Premier Padel P1', shortTitle: 'Madrid P1', venue: 'Movistar Arena · Centre Court', monthIndex: 8, tier: 'P1' },
  { slug: 'paris-major', name: 'Alpine Paris Major Premier Padel', shortTitle: 'Paris Major', venue: 'Roland-Garros · Philippe-Chatrier', monthIndex: 9, tier: 'Major' },
  { slug: 'dubai-p1', name: 'Dubai Premier Padel P1', shortTitle: 'Dubai P1', venue: 'Hamdan Sports Complex · Centre Court', monthIndex: 10, tier: 'P1' },
  { slug: 'milano-p1', name: 'Milano Premier Padel P1', shortTitle: 'Milano P1', venue: 'Allianz Cloud · Centre Court', monthIndex: 11, tier: 'P1' },
  { slug: 'barcelona-finals', name: 'Qatar Airways Premier Padel Finals', shortTitle: 'Tour Finals', venue: 'Palau Sant Jordi · Centre Court', monthIndex: 11, tier: 'Finals' },
];

function formatUtcScheduleLabel(utcMs: number): string {
  const d = new Date(utcMs);
  const day = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  return `${day} · ${time} UTC`;
}

function buildRollingFutureTourMatches(nowMs: number): FallbackPadelMatch[] {
  const nowDate = new Date(nowMs);
  const year = nowDate.getUTCFullYear();
  const month = nowDate.getUTCMonth();

  // Select the current or next stop for the current calendar month/year
  let stopIndex = PREMIER_PADEL_ANNUAL_STOPS.findIndex((s) => s.monthIndex >= month);
  let targetYear = year;
  if (stopIndex === -1) {
    stopIndex = 0;
    targetYear = year + 1;
  }

  const currentStop = PREMIER_PADEL_ANNUAL_STOPS[stopIndex];
  const nextStop = PREMIER_PADEL_ANNUAL_STOPS[(stopIndex + 1) % PREMIER_PADEL_ANNUAL_STOPS.length];
  const nextStopYear = stopIndex + 1 >= PREMIER_PADEL_ANNUAL_STOPS.length ? targetYear + 1 : targetYear;

  // Anchor current stop to upcoming weekend window relative to now
  const dayStartUtc = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate(), 12, 0, 0);
  const nextStopStartUtc = dayStartUtc + 7 * 86400000;

  const tourPairs: Array<{
    idSuffix: string;
    round: string;
    category: TourCategory;
    offsetHours: number;
    stop: TourStopTemplate;
    stopYear: number;
    baseUtc: number;
    teamA: PlayerPair;
    teamB: PlayerPair;
    note: string;
  }> = [
    {
      idSuffix: 'qf1-m',
      round: 'Quarterfinals',
      category: 'Men',
      offsetHours: 2,
      stop: currentStop,
      stopYear: targetYear,
      baseUtc: dayStartUtc,
      teamA: makePairFromSlots('coello-tapia', 'A. Coello / A. Tapia', 'COE/TAP', 'ESP · ARG', 1, [
        { kind: 'profile', id: 'coello' },
        { kind: 'profile', id: 'tapia' },
      ]),
      teamB: makePairFromSlots('navarro-dinenno', 'P. Navarro / M. Di Nenno', 'NAV/DIN', 'ESP · ARG', 6, [
        { kind: 'profile', id: 'navarro' },
        { kind: 'profile', id: 'dinenno' },
      ]),
      note: `${currentStop.tier} Centre Court spotlight`,
    },
    {
      idSuffix: 'qf2-w',
      round: 'Quarterfinals',
      category: 'Women',
      offsetHours: 4,
      stop: currentStop,
      stopYear: targetYear,
      baseUtc: dayStartUtc,
      teamA: makePairFromSlots('sanchez-josemaria', 'A. Sánchez / P. Josemaría', 'SAN/JOS', 'ESP · ESP', 1, [
        { kind: 'profile', id: 'sanchez' },
        { kind: 'profile', id: 'josemaria' },
      ]),
      teamB: makePairFromSlots('ortega-araujo', 'M. Ortega / S. Araújo', 'ORT/ARA', 'ESP · POR', 5, [
        { kind: 'profile', id: 'ortega' },
        { kind: 'profile', id: 'araujo' },
      ]),
      note: `${currentStop.tier} Women's Quarterfinal`,
    },
    {
      idSuffix: 'qf3-m',
      round: 'Quarterfinals',
      category: 'Men',
      offsetHours: 6,
      stop: currentStop,
      stopYear: targetYear,
      baseUtc: dayStartUtc,
      teamA: makePairFromSlots('galan-chingotto', 'A. Galán / F. Chingotto', 'GAL/CHI', 'ESP · ARG', 2, [
        { kind: 'profile', id: 'galan' },
        { kind: 'profile', id: 'chingotto' },
      ]),
      teamB: makePairFromSlots('yanguas-nieto', 'M. Yanguas / C. Nieto', 'YAN/NIE', 'ESP · ESP', 5, [
        { kind: 'profile', id: 'yanguas' },
        { kind: 'profile', id: 'nieto' },
      ]),
      note: `${currentStop.tier} Evening Session`,
    },
    {
      idSuffix: 'qf4-w',
      round: 'Quarterfinals',
      category: 'Women',
      offsetHours: 24,
      stop: currentStop,
      stopYear: targetYear,
      baseUtc: dayStartUtc,
      teamA: makePairFromSlots('triay-fernandez', 'G. Triay / C. Fernández', 'TRI/FER', 'ESP · ESP', 2, [
        { kind: 'profile', id: 'triay' },
        { kind: 'profile', id: 'fernandez' },
      ]),
      teamB: makePairFromSlots('brea-gonzalez', 'D. Brea / B. González', 'BRE/GON', 'ARG · ESP', 3, [
        { kind: 'profile', id: 'brea' },
        { kind: 'profile', id: 'bgonzalez' },
      ]),
      note: `${currentStop.tier} Day 2 Showcase`,
    },
    {
      idSuffix: 'qf5-m',
      round: 'Quarterfinals',
      category: 'Men',
      offsetHours: 26,
      stop: currentStop,
      stopYear: targetYear,
      baseUtc: dayStartUtc,
      teamA: makePairFromSlots('lebron-stupaczuk', 'J. Lebrón / F. Stupaczuk', 'LEB/STU', 'ESP · ARG', 3, [
        { kind: 'profile', id: 'lebron' },
        { kind: 'profile', id: 'stupaczuk' },
      ]),
      teamB: makePairFromSlots('sanz-gonzalez', 'J. Sanz / M. González', 'SAN/GON', 'ESP · ESP', 7, [
        { kind: 'profile', id: 'sanz' },
        { kind: 'profile', id: 'mgonzalez' },
      ]),
      note: `${currentStop.tier} Day 2 Quarterfinal`,
    },
    {
      idSuffix: 'next-stop-1',
      round: 'Main Draw · Opening Round',
      category: 'Men',
      offsetHours: 0,
      stop: nextStop,
      stopYear: nextStopYear,
      baseUtc: nextStopStartUtc,
      teamA: makePairFromSlots('coello-tapia', 'A. Coello / A. Tapia', 'COE/TAP', 'ESP · ARG', 1, [
        { kind: 'profile', id: 'coello' },
        { kind: 'profile', id: 'tapia' },
      ]),
      teamB: makePairFromSlots('galan-chingotto', 'A. Galán / F. Chingotto', 'GAL/CHI', 'ESP · ARG', 2, [
        { kind: 'profile', id: 'galan' },
        { kind: 'profile', id: 'chingotto' },
      ]),
      note: `Next stop on Premier Padel calendar (${nextStop.shortTitle} ${nextStopYear})`,
    },
  ];

  return tourPairs.map((item) => {
    const startUtcMs = item.baseUtc + item.offsetHours * 3600000;
    const scheduleLabel = formatUtcScheduleLabel(startUtcMs);
    const id = `${item.stop.slug}-${item.stopYear}-${item.idSuffix}`;
    return {
      id,
      matchId: id,
      tournament: `${item.stop.name} ${item.stopYear}`,
      round: item.round,
      court: item.stop.venue,
      category: item.category,
      status: 'UPCOMING',
      scoringRule: 'advantage',
      scheduledTime: scheduleLabel,
      pillText: `Upcoming · ${item.stop.shortTitle}`,
      durationMinutes: 0,
      serving: 'A',
      teamA: item.teamA,
      teamB: item.teamB,
      sets: [],
      score: scheduleLabel,
      pointsA: 0,
      pointsB: 0,
      isTiebreak: false,
      lastPointSummary: item.note,
      stats: {
        winnersA: 0,
        winnersB: 0,
        unforcedA: 0,
        unforcedB: 0,
        smashMaxA: 0,
        smashMaxB: 0,
        firstServePctA: 0,
        firstServePctB: 0,
        netPointsWonA: 0,
        netPointsWonB: 0,
        breakPointsConvertedA: 0,
        breakPointsTotalA: 0,
        breakPointsConvertedB: 0,
        breakPointsTotalB: 0,
      },
      startTimestamp: startUtcMs,
      dataSource: 'tour_schedule',
      updatedAt: startUtcMs,
    };
  });
}

function buildNextTournamentMatches(): FallbackPadelMatch[] {
  const now = Date.now();
  if (now >= BARCELONA_FINALS_END_MS) {
    return buildRollingFutureTourMatches(now);
  }

  const matchWindowMs = 95 * 60 * 1000;

  const list: FallbackPadelMatch[] = BARCELONA_FINALS_2026_BLUEPRINTS.map((bp) => {
    const hasVerifiedResult = Boolean(bp.completedSets && bp.completedSets.length > 0 && bp.completedWinner);
    const status: MatchStatus = hasVerifiedResult ? 'FINAL' : 'UPCOMING';
    const pillText =
      status === 'FINAL' ? 'Final · Barcelona Finals' : 'Upcoming · Barcelona Finals';

    const sets: SetScore[] = hasVerifiedResult ? bp.completedSets! : [];
    const winner = hasVerifiedResult ? bp.completedWinner : undefined;
    const setsText = sets.map((s) => `${s.teamA}-${s.teamB}`).join(', ');

    return {
      id: bp.id,
      matchId: bp.id,
      tournament: 'Qatar Airways Premier Padel Finals 2026',
      round: bp.round,
      court: bp.court,
      category: bp.category,
      status,
      scoringRule: 'advantage',
      scheduledTime: bp.cetLabel,
      pillText,
      durationMinutes: hasVerifiedResult ? 105 : 0,
      serving: 'A',
      teamA: bp.teamA,
      teamB: bp.teamB,
      sets,
      score: setsText || bp.cetLabel,
      pointsA: 0,
      pointsB: 0,
      isTiebreak: false,
      ...(winner ? { winner } : {}),
      lastPointSummary:
        status === 'FINAL' && setsText
          ? `${winner === 'B' ? bp.teamB.shortCode : bp.teamA.shortCode} win (${setsText})`
          : bp.summaryNote,
      stats: {
        winnersA: 0,
        winnersB: 0,
        unforcedA: 0,
        unforcedB: 0,
        smashMaxA: 0,
        smashMaxB: 0,
        firstServePctA: 0,
        firstServePctB: 0,
        netPointsWonA: 0,
        netPointsWonB: 0,
        breakPointsConvertedA: 0,
        breakPointsTotalA: 0,
        breakPointsConvertedB: 0,
        breakPointsTotalB: 0,
      },
      startTimestamp: bp.startUtcMs,
      dataSource: 'tour_schedule',
      updatedAt: bp.startUtcMs,
    };
  });

  const order: Record<MatchStatus, number> = { LIVE: 0, UPCOMING: 1, FINAL: 2 };
  list.sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    if (a.status === 'UPCOMING') return (a.startTimestamp ?? a.updatedAt) - (b.startTimestamp ?? b.updatedAt);
    return (b.startTimestamp ?? b.updatedAt) - (a.startTimestamp ?? a.updatedAt);
  });

  return list;
}

function getActiveOrNextMatches(): PadelMatch[] {
  return matches.length > 0 ? matches : buildNextTournamentMatches();
}

function buildStreamPayload() {
  return {
    matches: getActiveOrNextMatches(),
    upcomingTournaments,
    tournamentsCatalog,
    autoLiveEnabled,
    serverTime: Date.now(),
  };
}

function broadcastState(eventType: 'snapshot' | 'update' = 'update') {
  const payload = JSON.stringify(buildStreamPayload());
  for (const res of clients) {
    res.write(`event: ${eventType}\n`);
    res.write(`data: ${payload}\n\n`);
  }
}

// Uses shared detectKnownPlayerIds & makePairShortCode from ./src/padel/premierPadelApi.ts
function makeShortCode(names: string): string {
  return makePairShortCode(names);
}

function buildSofascorePair(rawTeam: any, fallbackLabel: string, category: TourCategory): PlayerPair {
  const subTeams = Array.isArray(rawTeam?.subTeams)
    ? rawTeam.subTeams
    : Array.isArray(rawTeam?.sub_teams)
      ? rawTeam.sub_teams
      : [];

  const names =
    (subTeams.length > 0
      ? subTeams
          .map((p: any) => p?.shortName || p?.short_name || p?.name)
          .filter(Boolean)
          .join(' / ')
      : '') ||
    rawTeam?.shortName ||
    rawTeam?.short_name ||
    rawTeam?.name ||
    fallbackLabel;

  const countries =
    (subTeams.length > 0
      ? subTeams
          .map((p: any) => (p?.country?.alpha3 || p?.country?.alpha2 || '').toUpperCase())
          .filter(Boolean)
          .join(' · ')
      : '') || 'INT · INT';

  const playerIds = detectKnownPlayerIds(names, category);
  const players = playerIds ? buildPairPlayers(playerIds[0], playerIds[1]) : undefined;

  return {
    id: String(rawTeam?.id || names.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    names,
    shortCode: makeShortCode(names),
    countries,
    seed: Number(rawTeam?.seed) || 0,
    ...(playerIds ? { playerIds, players } : {}),
  };
}

function mapSofascoreStatus(statusObj: any): MatchStatus {
  const type = String(statusObj?.type || statusObj?.status || '').toLowerCase();
  if (type === 'inprogress' || type === 'in_progress' || type === 'live') return 'LIVE';
  if (type === 'finished' || type === 'ended') return 'FINAL';
  return 'UPCOMING';
}

function parseGamePoints(raw: unknown, isTiebreak: boolean): number {
  if (raw === null || raw === undefined) return 0;
  const str = String(raw).trim().toUpperCase();
  if (isTiebreak) {
    const num = Number(str);
    return Number.isFinite(num) ? num : 0;
  }
  if (str === '0' || str === '') return 0;
  if (str === '15' || str === '1') return 1;
  if (str === '30' || str === '2') return 2;
  if (str === '40' || str === '3') return 3;
  if (str === 'AD' || str === 'A' || str === '4' || str === 'ADV') return 4;
  return 0;
}

function extractSofascoreSets(ev: any): SetScore[] {
  const sets: SetScore[] = [];
  const home = ev?.homeScore || ev?.home_score || {};
  const away = ev?.awayScore || ev?.away_score || {};

  for (let i = 1; i <= 3; i++) {
    const a = home[`period${i}`] ?? home[`period_${i}`];
    const b = away[`period${i}`] ?? away[`period_${i}`];
    if (a !== undefined && b !== undefined) {
      const tbA = home[`period${i}TieBreak`] ?? home[`period_${i}_tie_break`];
      const tbB = away[`period${i}TieBreak`] ?? away[`period_${i}_tie_break`];
      sets.push({
        teamA: Number(a) || 0,
        teamB: Number(b) || 0,
        ...(tbA !== undefined ? { tiebreakA: Number(tbA) } : {}),
        ...(tbB !== undefined ? { tiebreakB: Number(tbB) } : {}),
      });
    }
  }
  return sets;
}

function normalizeEpochMs(rawTs: unknown): number | undefined {
  const ts = Number(rawTs);
  if (!Number.isFinite(ts) || ts <= 0) return undefined;
  return ts > 1e12 ? ts : ts * 1000;
}

function formatSofascoreTime(ev: any, status: MatchStatus): string {
  if (status === 'LIVE') return ev?.status?.description || 'LIVE';
  const tsMs = normalizeEpochMs(ev?.startTimestamp ?? ev?.start_timestamp);
  if (!tsMs) return status === 'FINAL' ? 'FINAL' : 'TBD';

  const d = new Date(tsMs);
  if (status === 'FINAL') {
    const dayLabel = d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC',
    });
    return `FINAL · ${dayLabel}`;
  }

  const nowDay = new Date().toLocaleDateString('en-CA', { timeZone: 'UTC' });
  const matchDay = d.toLocaleDateString('en-CA', { timeZone: 'UTC' });
  const timeStr = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });

  if (nowDay === matchDay) return `${timeStr} UTC`;

  const dayLabel = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
  return `${dayLabel} · ${timeStr} UTC`;
}

function hasMatchStateChanged(prev: PadelMatch | undefined, next: PadelMatch): boolean {
  if (!prev) return true;
  if (
    prev.status !== next.status ||
    prev.pointsA !== next.pointsA ||
    prev.pointsB !== next.pointsB ||
    prev.serving !== next.serving ||
    prev.sets.length !== next.sets.length
  ) {
    return true;
  }
  return next.sets.some(
    (s, i) => !prev.sets[i] || s.teamA !== prev.sets[i].teamA || s.teamB !== prev.sets[i].teamB
  );
}

function mapSofascoreEventToPadelMatch(ev: any, prevMatch?: PadelMatch): PadelMatch {
  const uniqueTourn = ev?.tournament?.uniqueTournament || ev?.tournament?.unique_tournament || {};
  const categoryName = ev?.tournament?.category?.name || uniqueTourn?.category?.name || '';
  const tournament =
    uniqueTourn?.name || ev?.tournament?.name || categoryName || 'Premier Padel';

  const roundObj = ev?.roundInfo || ev?.round_info || {};
  const round = roundObj?.name || (roundObj?.round ? `Round ${roundObj.round}` : 'Main Draw');
  const court = ev?.venue?.stadium?.name || ev?.groundType || 'Centre Court';

  const metaText = `${tournament} ${ev?.tournament?.name || ''} ${ev?.season?.name || ''}`.toLowerCase();
  const category: TourCategory =
    metaText.includes('women') || metaText.includes('femen') || metaText.includes('ladies')
      ? 'Women'
      : 'Men';

  const status = mapSofascoreStatus(ev?.status);
  const teamA = buildSofascorePair(ev?.homeTeam || ev?.home_team, 'Pair A', category);
  const teamB = buildSofascorePair(ev?.awayTeam || ev?.away_team, 'Pair B', category);

  const sets = extractSofascoreSets(ev);
  const currentSet = sets[sets.length - 1];
  const isTiebreak = Boolean(currentSet && currentSet.teamA === 6 && currentSet.teamB === 6);

  const homeScore = ev?.homeScore || ev?.home_score || {};
  const awayScore = ev?.awayScore || ev?.away_score || {};
  const pointsA = status === 'LIVE' ? parseGamePoints(homeScore?.point, isTiebreak) : 0;
  const pointsB = status === 'LIVE' ? parseGamePoints(awayScore?.point, isTiebreak) : 0;

  const firstToServe = Number(ev?.firstToServe ?? ev?.first_to_serve);
  const serving: 'A' | 'B' = firstToServe === 2 ? 'B' : 'A';

  let winner: 'A' | 'B' | undefined;
  const winnerCode = Number(ev?.winnerCode ?? ev?.winner_code);
  if (status === 'FINAL') {
    if (winnerCode === 1) winner = 'A';
    else if (winnerCode === 2) winner = 'B';
    else if (sets.length > 0) {
      const setsA = sets.filter((s) => s.teamA > s.teamB).length;
      const setsB = sets.filter((s) => s.teamB > s.teamA).length;
      winner = setsA >= setsB ? 'A' : 'B';
    }
  }

  const startTimestamp = normalizeEpochMs(ev?.startTimestamp ?? ev?.start_timestamp);
  const scheduledTime = formatSofascoreTime(ev, status);
  const setsText = sets.map((s) => `${s.teamA}-${s.teamB}`).join(', ');
  const lastPointSummary =
    status === 'LIVE'
      ? `${ev?.status?.description || 'In play'} · ${setsText || 'Set 1'}`
      : status === 'FINAL'
        ? `${tournament} · ${winner === 'B' ? teamB.shortCode : teamA.shortCode} win (${setsText})`
        : `${tournament} · ${round}`;

  const mapped: PadelMatch = {
    id: String(ev?.id || `${teamA.id}-vs-${teamB.id}`),
    tournament,
    round,
    court,
    category,
    status,
    scoringRule: 'advantage',
    scheduledTime,
    durationMinutes: status === 'LIVE' ? Math.max(15, sets.length * 38) : status === 'FINAL' ? 90 : 0,
    serving,
    teamA,
    teamB,
    sets,
    pointsA,
    pointsB,
    isTiebreak,
    ...(winner ? { winner } : {}),
    lastPointSummary,
    stats: {
      winnersA: 0,
      winnersB: 0,
      unforcedA: 0,
      unforcedB: 0,
      smashMaxA: 0,
      smashMaxB: 0,
      firstServePctA: 0,
      firstServePctB: 0,
      netPointsWonA: 0,
      netPointsWonB: 0,
      breakPointsConvertedA: 0,
      breakPointsTotalA: 0,
      breakPointsConvertedB: 0,
      breakPointsTotalB: 0,
    },
    ...(startTimestamp ? { startTimestamp } : {}),
    dataSource: 'live_api',
    updatedAt: prevMatch ? prevMatch.updatedAt : Date.now(),
  };

  if (prevMatch && hasMatchStateChanged(prevMatch, mapped)) {
    mapped.updatedAt = Date.now();
  }

  return mapped;
}

class RapidApiQuotaError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function fetchRapidSofascore(endpointPath: string, saveAsSample = false): Promise<any[]> {
  const url = `https://${RAPIDAPI_HOST}${endpointPath}`;
  const res = await fetch(url, {
    headers: {
      'X-RapidAPI-Key': RAPIDAPI_KEY,
      'X-RapidAPI-Host': RAPIDAPI_HOST,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(12000),
  });

  const rawText = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(rawText);
  } catch {
    json = { rawText: rawText.slice(0, 400) };
  }

  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.events)
      ? json.events
      : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.matches)
          ? json.matches
          : Array.isArray(json?.tournaments)
            ? json.tournaments
            : [];

  if (!res.ok || (saveAsSample && list.length > 0)) {
    lastRawSample = {
      url,
      status: res.status,
      ok: res.ok,
      count: list.length,
      firstItem: list[0] ?? json,
    };
  }

  if (!res.ok) {
    if (res.status === 429 || res.status === 401 || res.status === 403) {
      throw new RapidApiQuotaError(res.status, `HTTP ${res.status} on ${endpointPath}: ${rawText.slice(0, 180)}`);
    }
    throw new Error(`HTTP ${res.status} on ${endpointPath}: ${rawText.slice(0, 180)}`);
  }

  return list;
}

// Keep API usage lean: today only during live play, today + next 2 days when idle
function getScheduleDates(liveOnly = false): string[] {
  const now = new Date();
  const offsets = liveOnly ? [0] : [0, 1, 2];
  return offsets.map((offsetDays) => {
    const d = new Date(now.getTime() + offsetDays * 86400000);
    return d.toISOString().slice(0, 10);
  });
}

async function getPremierPadelToken(forceRefresh = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && premierPadelToken && now < premierPadelTokenExpiresAt) {
    return premierPadelToken;
  }

  if (!forceRefresh && premierPadelTokenInFlight) {
    return premierPadelTokenInFlight;
  }

  const request = (async () => {
    const res = await fetch(`${PREMIER_PADEL_WEB_ORIGIN}/api/api-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0',
      },
      body: JSON.stringify({ refresh: forceRefresh }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Premier Padel token HTTP ${res.status}`);
    }

    const json: any = await res.json();
    const token = json?.data?.apiToken;
    if (!token || typeof token !== 'string') {
      throw new Error('Premier Padel token missing in response');
    }

    premierPadelToken = token;
    premierPadelTokenExpiresAt = Date.now() + 25 * 60 * 1000;
    return token;
  })().finally(() => {
    if (premierPadelTokenInFlight === request) {
      premierPadelTokenInFlight = null;
    }
  });

  premierPadelTokenInFlight = request;
  return request;
}

async function fetchPremierPadelApi<T = any>(
  endpointPath: string,
  method: 'GET' | 'POST' = 'POST',
  body?: unknown,
  retryAuth = true
): Promise<T> {
  const token = await getPremierPadelToken(false);
  const url = `${PREMIER_PADEL_API_BASE}${endpointPath}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      language_code: 'en',
      'User-Agent': 'Mozilla/5.0',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(12000),
  });

  if ((res.status === 401 || res.status === 403) && retryAuth) {
    await getPremierPadelToken(true);
    return fetchPremierPadelApi<T>(endpointPath, method, body, false);
  }

  const rawText = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw new Error(`Non-JSON response from Premier Padel ${endpointPath} (${res.status})`);
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${endpointPath}: ${rawText.slice(0, 180)}`);
  }

  return json as T;
}

async function fetchPremierPadelMatchStatsCached(
  rawMatchId: string,
  isFinal: boolean
): Promise<{
  stats: Partial<PadelMatch['stats']>;
  officialStats: NonNullable<PadelMatch['officialStats']>;
  officialStatScopes: NonNullable<PadelMatch['officialStatScopes']>;
} | null> {
  const cached = statsCache.get(rawMatchId);
  const now = Date.now();
  if (cached) {
    if (cached.isFinal || now - cached.fetchedAt < 20000) {
      return {
        stats: cached.stats,
        officialStats: cached.officialStats,
        officialStatScopes: cached.officialStatScopes,
      };
    }
  }

  try {
    const res = await fetchPremierPadelApi<any>(
      '/tournament/getTournamentMatchDetailsByType',
      'POST',
      { match_id: rawMatchId, type: 'Stats' }
    );
    const parsed = parsePremierPadelStatsResponse(res?.data);
    if (parsed.officialStats.length > 0) {
      statsCache.set(rawMatchId, {
        fetchedAt: now,
        isFinal,
        stats: parsed.stats,
        officialStats: parsed.officialStats,
        officialStatScopes: parsed.officialStatScopes,
      });
      return parsed;
    }
  } catch {
    // Non-fatal: match may not have stats yet
  }
  return cached
    ? {
        stats: cached.stats,
        officialStats: cached.officialStats,
        officialStatScopes: cached.officialStatScopes,
      }
    : null;
}

function sortMatchesList(list: PadelMatch[]): PadelMatch[] {
  const order: Record<MatchStatus, number> = { LIVE: 0, UPCOMING: 1, FINAL: 2 };
  return [...list].sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const tsA = a.startTimestamp ?? a.updatedAt;
    const tsB = b.startTimestamp ?? b.updatedAt;
    if (a.status === 'UPCOMING') return tsA - tsB;
    return tsB - tsA;
  });
}

function extractTournamentArray(res: any): any[] {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.tournaments)) return res.data.tournaments;
  if (Array.isArray(res?.tournaments)) return res.tournaments;
  return [];
}

async function runTournamentCalendarFetch(): Promise<{
  builtUpcoming: UpcomingTournament[];
  builtCatalog: UpcomingTournament[];
}> {
  const currentYear = new Date().getUTCFullYear();
  const candidates: any[] = [];
  let stripSlug: string | undefined;

  const [stripRes, liveRes, y1UpcomingRes, y2UpcomingRes, y1PastRes] = await Promise.all([
    fetchPremierPadelApi<any>('/tournament/getTournamentStrip', 'GET').catch((err) => {
      console.warn('[PadelPulse] getTournamentStrip failed:', err?.message || err);
      return null;
    }),
    fetchPremierPadelApi<any>('/tournament/getLiveTournament', 'POST', {}).catch(() => null),
    fetchPremierPadelApi<any>('/tournament/getTournaments', 'POST', {
      type: 'upcoming',
      year: currentYear,
    }).catch((err) => {
      console.warn(`[PadelPulse] getTournaments upcoming ${currentYear} failed:`, err?.message || err);
      return null;
    }),
    fetchPremierPadelApi<any>('/tournament/getTournaments', 'POST', {
      type: 'upcoming',
      year: currentYear + 1,
    }).catch((err) => {
      console.warn(`[PadelPulse] getTournaments upcoming ${currentYear + 1} failed:`, err?.message || err);
      return null;
    }),
    fetchPremierPadelApi<any>('/tournament/getTournaments', 'POST', {
      type: 'past',
      year: currentYear,
    }).catch((err) => {
      console.warn(`[PadelPulse] getTournaments past ${currentYear} failed:`, err?.message || err);
      return null;
    }),
  ]);

  if (stripRes?.data?.slug) {
    stripSlug = String(stripRes.data.slug);
    candidates.push(stripRes.data);
  }
  candidates.push(...extractTournamentArray(liveRes));
  candidates.push(...extractTournamentArray(y1UpcomingRes));
  candidates.push(...extractTournamentArray(y2UpcomingRes));
  candidates.push(...extractTournamentArray(y1PastRes));

  const fetchNow = Date.now();
  return {
    builtUpcoming: buildUpcomingTournamentsList(candidates, fetchNow, stripSlug),
    builtCatalog: buildAllTournamentsCatalog(candidates, fetchNow, stripSlug),
  };
}

async function refreshUpcomingTournaments(force = false): Promise<UpcomingTournament[]> {
  const now = Date.now();
  if (
    !force &&
    upcomingTournaments.length > 0 &&
    tournamentsCatalog.length > 0 &&
    now - upcomingTournamentsFetchedAt < 30 * 60 * 1000
  ) {
    return upcomingTournaments;
  }

  if (upcomingRefreshInFlight) {
    return upcomingRefreshInFlight;
  }

  upcomingRefreshInFlight = (async () => {
    let { builtUpcoming, builtCatalog } = await runTournamentCalendarFetch();

    // Retry once with a fresh Premier Padel token if cold start or transient failure returned empty lists
    if (builtUpcoming.length === 0 && builtCatalog.length === 0) {
      try {
        await getPremierPadelToken(true);
      } catch (err: any) {
        console.warn('[PadelPulse] Token refresh before tournament retry failed:', err?.message || err);
      }
      ({ builtUpcoming, builtCatalog } = await runTournamentCalendarFetch());
    }

    const fetchNow = Date.now();
    let updated = false;
    if (builtUpcoming.length > 0) {
      upcomingTournaments = builtUpcoming;
      updated = true;
    }
    if (builtCatalog.length > 0) {
      tournamentsCatalog = builtCatalog;
      updated = true;
    }

    if (builtUpcoming.length > 0 && builtCatalog.length > 0) {
      upcomingTournamentsFetchedAt = fetchNow;
      lastTournamentsSyncError = null;
      console.log(
        `[PadelPulse] Tournaments synced: ${builtUpcoming.length} upcoming, ${builtCatalog.length} catalog`
      );
    } else if (builtUpcoming.length === 0 && upcomingTournaments.length === 0) {
      lastTournamentsSyncError = 'No se pudieron obtener torneos próximos desde la API oficial.';
      console.warn('[PadelPulse] refreshUpcomingTournaments returned 0 upcoming stops');
    }

    if (updated) {
      broadcastState('update');
    }

    return upcomingTournaments;
  })().finally(() => {
    upcomingRefreshInFlight = null;
  });

  return upcomingRefreshInFlight;
}

async function fetchTournamentRawMatches(slug: string): Promise<{
  rawList: PremierPadelMatchRaw[];
}> {
  const baseMatchesRes = await fetchPremierPadelApi<any>('/tournament/getTournamentMatches', 'POST', {
    slug,
  });
  const dates: string[] = Array.isArray(baseMatchesRes?.data?.date)
    ? baseMatchesRes.data.date.slice(0, 10)
    : [];

  const [padelZoneRes, ...dateResponses] = await Promise.all([
    fetchPremierPadelApi<any>('/tournament/getPadelZone', 'POST', { slug }).catch(() => null),
    ...dates.map((date) =>
      fetchPremierPadelApi<any>('/tournament/getTournamentMatches', 'POST', { slug, date }).catch(
        () => null
      )
    ),
  ]);

  const rawMatchById = new Map<string, PremierPadelMatchRaw>();
  const ingestMatches = (rawList: PremierPadelMatchRaw[] = [], courtFallback?: string) => {
    for (const raw of rawList) {
      const id = String(raw?.match_id || '');
      if (!id) continue;
      const existing = rawMatchById.get(id);
      rawMatchById.set(id, {
        ...(existing || {}),
        ...raw,
        court: raw.court || existing?.court || courtFallback,
      });
    }
  };

  for (const res of [baseMatchesRes, ...dateResponses]) {
    const courts = Array.isArray(res?.data?.courts) ? res.data.courts : [];
    for (const court of courts) {
      ingestMatches(court?.matches, court?.court_name);
    }
  }

  // PadelZone often holds freshest live/finished state for featured matches
  if (Array.isArray(padelZoneRes?.data?.match)) {
    ingestMatches(padelZoneRes.data.match);
  }

  return { rawList: Array.from(rawMatchById.values()) };
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  if (items.length === 0) return;
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(workers);
}

async function syncFromPremierPadelOfficial(): Promise<PadelMatch[]> {
  // 0. Keep official upcoming tournament calendar fresh in parallel
  const upcomingPromise = refreshUpcomingTournaments(false).catch(() => upcomingTournaments);

  // 1. Build ordered candidate tournaments so we never break during off-season when the next stop has 0 matches yet
  const candidateTournaments: any[] = [];
  const seenSlugs = new Set<string>();
  const pushCandidate = (t: any) => {
    const slug = String(t?.slug || '').trim();
    if (!slug || seenSlugs.has(slug)) return;
    seenSlugs.add(slug);
    candidateTournaments.push(t);
  };

  try {
    const liveRes = await fetchPremierPadelApi<any>('/tournament/getLiveTournament', 'POST', {});
    const liveList = Array.isArray(liveRes?.data) ? liveRes.data : [];
    for (const t of liveList) pushCandidate(t);
  } catch {
    // Continue to tournament strip
  }

  try {
    const stripRes = await fetchPremierPadelApi<any>('/tournament/getTournamentStrip', 'GET');
    if (stripRes?.data?.slug) pushCandidate(stripRes.data);
  } catch {
    // Continue to tournaments list
  }

  const year = new Date().getUTCFullYear();
  for (const type of ['live', 'past']) {
    try {
      const listRes = await fetchPremierPadelApi<any>('/tournament/getTournaments', 'POST', {
        type,
        year,
      });
      const items = Array.isArray(listRes?.data) ? listRes.data : [];
      if (type === 'past' && items.length > 0) {
        pushCandidate(items[items.length - 1]);
      } else {
        for (const t of items.slice(0, 2)) pushCandidate(t);
      }
    } catch {
      // Try next type
    }
  }

  let activeTournament: any = null;
  let rawList: PremierPadelMatchRaw[] = [];

  for (const candidate of candidateTournaments) {
    const slug = String(candidate.slug);
    try {
      const fetched = await fetchTournamentRawMatches(slug);
      if (fetched.rawList.length > 0) {
        activeTournament = candidate;
        rawList = fetched.rawList;
        break;
      }
    } catch {
      // Try next candidate
    }
  }

  await upcomingPromise;

  if (!activeTournament?.slug || rawList.length === 0) {
    throw new Error('No Premier Padel tournament with published matches found');
  }

  const slug = String(activeTournament.slug);
  activeTournamentSlug = slug;

  const ctx = {
    tournamentName: String(
      activeTournament.full_name || activeTournament.name || 'Premier Padel'
    ),
    venue: String(activeTournament.venue || activeTournament.city || 'Centre Court'),
    city: String(activeTournament.city || ''),
    timezone: String(activeTournament.timezone || 'Europe/Paris'),
  };

  // Sort chronologically by date + match_id so sequential "Followed by" timestamps stay ordered
  rawList.sort((a, b) => {
    const dateCmp = String(a.date || '').localeCompare(String(b.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return (Number(a.match_id) || 0) - (Number(b.match_id) || 0);
  });

  lastRawSample = {
    source: 'premier_padel_official_live',
    slug,
    count: rawList.length,
    firstItem: rawList[0],
  };

  const prevById = new Map(matches.map((m) => [m.id, m]));
  const lastSlotByDayCourt = new Map<string, number>();

  const mappedList: Array<{ rawId: string; match: PadelMatch }> = [];
  for (const raw of rawList) {
    const rawId = String(raw.match_id || '');
    const key = `${raw.date || ''}:${raw.court || 'CENTER COURT'}`;
    const prevSlotMs = lastSlotByDayCourt.get(key);
    const prevMatch = prevById.get(`pp-${rawId}`);
    let mapped = mapPremierPadelMatchToPadelMatch(raw, ctx, {
      prevSlotMs,
      prevMatch,
    });
    if (
      prevMatch &&
      shouldPreserveFresherLiveScore(
        prevMatch,
        mapped,
        lastSocketUpdateByMatchId.get(mapped.id)
      )
    ) {
      mapped = {
        ...mapped,
        status: prevMatch.status,
        statusLabel: prevMatch.statusLabel,
        scheduledTime: prevMatch.scheduledTime,
        serving: prevMatch.serving,
        sets: prevMatch.sets,
        pointsA: prevMatch.pointsA,
        pointsB: prevMatch.pointsB,
        isTiebreak: prevMatch.isTiebreak,
        lastPointSummary: prevMatch.lastPointSummary,
        updatedAt: prevMatch.updatedAt,
      };
    }
    if (mapped.startTimestamp) {
      lastSlotByDayCourt.set(key, mapped.startTimestamp);
    }
    mappedList.push({ rawId, match: mapped });
  }

  // 3. Hydrate official match statistics for ALL LIVE & FINAL matches (no slice truncation!)
  // Prioritize LIVE matches first, then newest completed rounds (Finals -> Semifinals -> Quarterfinals)
  const statsTargets = mappedList
    .filter((entry) => entry.match.status === 'LIVE' || entry.match.status === 'FINAL')
    .sort((a, b) => {
      if (a.match.status !== b.match.status) return a.match.status === 'LIVE' ? -1 : 1;
      return (Number(b.rawId) || 0) - (Number(a.rawId) || 0);
    });

  await runWithConcurrency(statsTargets, 6, async (entry) => {
    const statsData = await fetchPremierPadelMatchStatsCached(
      entry.rawId,
      entry.match.status === 'FINAL'
    );
    if (statsData) {
      entry.match.stats = {
        ...entry.match.stats,
        ...statsData.stats,
      };
      if (statsData.officialStats.length > 0) {
        entry.match.officialStats = statsData.officialStats;
      }
      if (statsData.officialStatScopes.length > 0) {
        entry.match.officialStatScopes = statsData.officialStatScopes;
      }
    }
  });

  return sortMatchesList(
    reconcileThirdPlacePlayoffs(mappedList.map((entry) => entry.match))
  );
}

function schedulePremierPadelSocketReconnect() {
  if (premierPadelSocketReconnectTimer || !autoLiveEnabled) return;
  premierPadelSocketReconnectTimer = setTimeout(() => {
    premierPadelSocketReconnectTimer = null;
    connectPremierPadelSocket();
  }, 10000);
}

function connectPremierPadelSocket() {
  if (typeof WebSocket !== 'function' || !autoLiveEnabled) return;
  if (
    premierPadelSocket &&
    (premierPadelSocket.readyState === WebSocket.OPEN ||
      premierPadelSocket.readyState === WebSocket.CONNECTING)
  ) {
    return;
  }

  try {
    const ws = new WebSocket(PREMIER_PADEL_SOCKET_URL);
    premierPadelSocket = ws;

    ws.onmessage = (event) => {
      const msg = typeof event.data === 'string' ? event.data : '';
      if (!msg) return;

      if (msg.startsWith('0')) {
        ws.send('40');
        return;
      }
      if (msg.startsWith('40')) {
        premierPadelSocketConnected = true;
        return;
      }
      if (msg === '2') {
        ws.send('3');
        return;
      }
      if (msg.startsWith('42')) {
        try {
          const parsed = JSON.parse(msg.slice(2));
          if (Array.isArray(parsed) && parsed[0] === 'match' && parsed[1]) {
            const payload = parsed[1] as PremierPadelMatchRaw;
            const targetId = `pp-${payload.match_id}`;
            const idx = matches.findIndex((m) => m.id === targetId);
            if (idx !== -1) {
              const { match: updated, changed } = applyPremierPadelSocketUpdate(
                matches[idx],
                payload
              );
              if (changed) {
                lastSocketUpdateByMatchId.set(targetId, Date.now());
                matches = sortMatchesList(
                  matches.map((m, i) => (i === idx ? updated : m))
                );
                broadcastState('update');
                // Refresh official match stats in background when points/games change
                if (updated.status === 'LIVE' || updated.status === 'FINAL') {
                  void fetchPremierPadelMatchStatsCached(
                    String(payload.match_id),
                    updated.status === 'FINAL'
                  ).then((statsData) => {
                    if (!statsData) return;
                    const i2 = matches.findIndex((m) => m.id === targetId);
                    if (i2 !== -1) {
                      matches[i2] = {
                        ...matches[i2],
                        stats: { ...matches[i2].stats, ...statsData.stats },
                        ...(statsData.officialStats.length > 0
                          ? { officialStats: statsData.officialStats }
                          : {}),
                        ...(statsData.officialStatScopes.length > 0
                          ? { officialStatScopes: statsData.officialStatScopes }
                          : {}),
                        updatedAt: Date.now(),
                      };
                      broadcastState('update');
                    }
                  });
                }
              }
            } else {
              // New match went live that wasn't matched cleanly — trigger quick REST sync
              void syncPremierPadelMatches(true);
            }
          }
        } catch {
          // Ignore malformed frame
        }
      }
    };

    ws.onclose = () => {
      premierPadelSocketConnected = false;
      premierPadelSocket = null;
      schedulePremierPadelSocketReconnect();
    };

    ws.onerror = () => {
      premierPadelSocketConnected = false;
    };
  } catch {
    premierPadelSocketConnected = false;
    schedulePremierPadelSocketReconnect();
  }
}

function getMinSyncIntervalMs(): number {
  const hasLive = matches.some((m) => m.status === 'LIVE');
  if (hasLive) return 15000;
  const now = Date.now();
  const hasUpcomingSoon = matches.some(
    (m) =>
      m.status === 'UPCOMING' &&
      typeof m.startTimestamp === 'number' &&
      Math.abs(m.startTimestamp - now) < 6 * 3600 * 1000
  );
  return hasUpcomingSoon ? 25000 : 180000;
}

async function syncPremierPadelMatches(force = false) {
  if (!autoLiveEnabled) return;
  const now = Date.now();
  const minInterval = getMinSyncIntervalMs();
  if (!force && now - lastSyncAt < minInterval) return;

  lastSyncAt = now;

  // 1. Primary Official Source: Premier Padel Live REST API + Real-Time WebSocket
  try {
    const officialMatches = await syncFromPremierPadelOfficial();
    if (officialMatches.length > 0) {
      matches = officialMatches;
      activeDataMode = 'premier_padel_official_live';
      lastSyncError = null;
      connectPremierPadelSocket();
      broadcastState('update');
      return;
    }
  } catch (ppErr: any) {
    lastSyncError = `Premier Padel sync warning: ${ppErr?.message || String(ppErr)}`;
    console.warn('[PadelPulse] Premier Padel official API issue, checking fallback:', lastSyncError);
  }

  // 2. Secondary Fallback: RapidAPI SofaScore (only if key configured and not in quota cooldown)
  if (!RAPIDAPI_KEY || (!force && now < quotaCooldownUntil)) {
    if (matches.length === 0) activeDataMode = 'tour_schedule_fallback';
    return;
  }

  try {
    // Live matches first (single lightweight call)
    const liveAll = await fetchRapidSofascore('/api/sofascore/v1/match/live?sport_slug=padel', true);
    const livePadel = liveAll.filter((ev) => {
      const sportSlug = String(
        ev?.tournament?.category?.sport?.slug || ev?.sport?.slug || ''
      ).toLowerCase();
      const catSlug = String(ev?.tournament?.category?.slug || '').toLowerCase();
      return !sportSlug || sportSlug === 'padel' || catSlug.includes('padel');
    });

    const dates = getScheduleDates(matches.some((m) => m.status === 'LIVE') && !force);
    const flatTournaments: Array<{ date: string; item: any }> = [];

    for (const date of dates) {
      const items = await fetchRapidSofascore(
        `/api/sofascore/v1/match/scheduled-tournaments?sport_slug=padel&date=${date}`,
        true
      );
      for (const item of items) {
        flatTournaments.push({ date, item });
      }
      await new Promise((r) => setTimeout(r, 300));
    }

    let selectedTournaments = flatTournaments;
    if (PREMIER_PADEL_ONLY) {
      const premierOrFip = flatTournaments.filter(({ item }) => {
        const label = `${item?.category?.name || ''} ${item?.tournament?.category?.name || ''} ${item?.name || ''} ${item?.tournament?.name || ''} ${item?.uniqueTournament?.name || item?.unique_tournament?.name || ''}`;
        return /premier\s*padel|fip|major|p1|p2|finals|cupra|hexagon|master/i.test(label);
      });
      if (premierOrFip.length > 0) {
        selectedTournaments = premierOrFip;
      }
    }

    const queries = new Map<string, { date: string; uniqueTournamentId: number }>();
    for (const { date, item } of selectedTournaments) {
      const utId = Number(
        item?.uniqueTournament?.id ??
          item?.unique_tournament?.id ??
          item?.tournament?.uniqueTournament?.id ??
          item?.tournament?.unique_tournament?.id ??
          item?.tournament?.id ??
          item?.id
      );
      if (Number.isFinite(utId) && utId > 0) {
        queries.set(`${date}:${utId}`, { date, uniqueTournamentId: utId });
      }
      if (queries.size >= 8) break;
    }

    const allEvents: any[] = [];
    for (const { date, uniqueTournamentId } of queries.values()) {
      const evs = await fetchRapidSofascore(
        `/api/sofascore/v1/match/scheduled?unique_tournament_id=${uniqueTournamentId}&date=${date}`,
        true
      );
      allEvents.push(...evs);
      await new Promise((r) => setTimeout(r, 300));
    }

    const mergedById = new Map<string, any>();
    for (const ev of [...allEvents, ...livePadel]) {
      if (!ev?.id) continue;
      mergedById.set(String(ev.id), { ...(mergedById.get(String(ev.id)) || {}), ...ev });
    }

    const prevById = new Map(matches.map((m) => [m.id, m]));
    const allMapped = sortMatchesList(
      Array.from(mergedById.values()).map((ev) =>
        mapSofascoreEventToPadelMatch(ev, prevById.get(String(ev?.id)))
      )
    );

    if (allMapped.length > 0) {
      matches = allMapped;
      activeDataMode = 'sofascore6_rapidapi';
    }

    quotaCooldownUntil = 0;
    lastSyncError = null;
    broadcastState('update');
  } catch (err: any) {
    const errMsg = err?.message || String(err);
    lastSyncError = errMsg;
    if (err instanceof RapidApiQuotaError) {
      const isMonthlyExceeded = /monthly/i.test(errMsg);
      quotaCooldownUntil = Date.now() + (isMonthlyExceeded ? 6 * 60 * 60 * 1000 : 15 * 60 * 1000);
    } else {
      console.warn('[PadelPulse] Transient fallback sync issue:', errMsg);
    }
    if (matches.length === 0) activeDataMode = 'tour_schedule_fallback';
  }
}

setInterval(() => {
  if (autoLiveEnabled) {
    void syncPremierPadelMatches(false);
  }
}, 15000);

setInterval(() => {
  for (const res of clients) {
    res.write(': keepalive\n\n');
  }
}, 20000);

async function verifyCallerAccess(
  req: express.Request,
  requireAdmin = false
): Promise<
  | { ok: true; uid: string; email: string; role: 'super_admin' | 'member' }
  | { ok: false; statusCode: number; error: string }
> {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const idToken = match?.[1]?.trim();

  if (!idToken) {
    return { ok: false, statusCode: 401, error: 'missing_auth_token' };
  }

  let decoded;
  try {
    decoded = await firebaseAdminAuth.verifyIdToken(idToken);
  } catch (err: any) {
    console.warn('[PadelPulse] verifyIdToken failed:', err?.code || err?.message || 'unknown_error');
    return { ok: false, statusCode: 401, error: 'invalid_auth_token' };
  }

  const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
  if (!email || decoded.email_verified !== true) {
    return { ok: false, statusCode: 403, error: 'email_not_verified' };
  }

  if (email === SUPER_ADMIN_EMAIL) {
    return { ok: true, uid: decoded.uid, email, role: 'super_admin' };
  }

  if (requireAdmin) {
    return { ok: false, statusCode: 403, error: 'super_admin_required' };
  }

  const dbId = firebaseAppletConfig.firestoreDatabaseId || '(default)';
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseAppletConfig.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/users/${encodeURIComponent(decoded.uid)}`;

  try {
    const firestoreRes = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!firestoreRes.ok) {
      return { ok: false, statusCode: 403, error: 'approval_required' };
    }
    const docJson: any = await firestoreRes.json();
    const userStatus = docJson?.fields?.status?.stringValue;
    if (userStatus !== 'approved') {
      return { ok: false, statusCode: 403, error: `status_${userStatus || 'pending'}` };
    }
    return { ok: true, uid: decoded.uid, email, role: 'member' };
  } catch {
    return { ok: false, statusCode: 503, error: 'access_verification_unavailable' };
  }
}

const requireApprovedAccess: express.RequestHandler = async (req, res, next) => {
  const result = await verifyCallerAccess(req, false);
  if (!result.ok) {
    res.status(result.statusCode).json({ error: result.error });
    return;
  }
  next();
};

const requireSuperAdminAccess: express.RequestHandler = async (req, res, next) => {
  const result = await verifyCallerAccess(req, true);
  if (!result.ok) {
    res.status(result.statusCode).json({ error: result.error });
    return;
  }
  next();
};

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'PadelPulse',
      mode: activeDataMode,
      lastSyncAt,
    });
  });

  app.get('/api/debug/raw', requireSuperAdminAccess, (_req, res) => {
    res.json({
      mode: activeDataMode,
      tournamentSlug: activeTournamentSlug,
      nextTournament: upcomingTournaments.find((t) => t.isNext) ?? upcomingTournaments[0] ?? null,
      upcomingCount: upcomingTournaments.length,
      catalogCount: tournamentsCatalog.length,
      lastTournamentsSyncError,
      socketConnected: premierPadelSocketConnected,
      premierPadelOnly: PREMIER_PADEL_ONLY,
      totalMatches: matches.length,
      usingFallback: matches.length === 0,
      quotaCooldownUntil,
      lastSyncAt,
      lastSyncError,
      sample: lastRawSample,
    });
  });

  app.get('/api/tournaments', requireApprovedAccess, async (req, res) => {
    const force = req.query.force === '1' || req.query.force === 'true';
    await refreshUpcomingTournaments(force);
    res.json({
      upcomingTournaments,
      tournamentsCatalog,
      lastTournamentsSyncError,
      serverTime: Date.now(),
    });
  });

  app.get('/api/matches', requireApprovedAccess, async (_req, res) => {
    const minInterval = getMinSyncIntervalMs();
    const needsTournaments =
      upcomingTournaments.length === 0 || tournamentsCatalog.length === 0;
    const tasks: Promise<unknown>[] = [];
    if (needsTournaments) {
      tasks.push(refreshUpcomingTournaments(false));
    }
    if (autoLiveEnabled && Date.now() - lastSyncAt > minInterval) {
      tasks.push(syncPremierPadelMatches(false));
    }
    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
    res.json(buildStreamPayload());
  });

  app.get('/api/tournaments/:slug/matches', requireApprovedAccess, async (req, res) => {
    const rawSlug = String(req.params.slug || '').trim().toLowerCase();
    if (!rawSlug || rawSlug.length > 120 || !/^[a-z0-9_-]+$/.test(rawSlug)) {
      res.status(400).json({ error: 'invalid_tournament_slug' });
      return;
    }

    if (rawSlug === activeTournamentSlug && matches.length > 0) {
      res.json({ slug: rawSlug, matches });
      return;
    }

    const cached = tournamentMatchesCache.get(rawSlug);
    const now = Date.now();
    if (cached && now - cached.fetchedAt < 10 * 60 * 1000) {
      res.json({ slug: rawSlug, matches: cached.matches });
      return;
    }

    const catalogEntry =
      tournamentsCatalog.find((t) => t.slug === rawSlug) ??
      upcomingTournaments.find((t) => t.slug === rawSlug);

    try {
      const fetched = await fetchTournamentRawMatches(rawSlug);
      const rawList = [...fetched.rawList].sort((a, b) => {
        const dateCmp = String(a.date || '').localeCompare(String(b.date || ''));
        if (dateCmp !== 0) return dateCmp;
        return (Number(a.match_id) || 0) - (Number(b.match_id) || 0);
      });

      const ctx = {
        tournamentName: catalogEntry?.name || rawSlug,
        venue: catalogEntry?.venue || catalogEntry?.city || 'Centre Court',
        city: catalogEntry?.city || '',
        timezone: catalogEntry?.timezone || 'Europe/Paris',
      };

      const mapped = sortMatchesList(
        reconcileThirdPlacePlayoffs(
          rawList.map((raw) => mapPremierPadelMatchToPadelMatch(raw, ctx))
        )
      );

      // Hydrate stats for final/live matches smoothly
      await runWithConcurrency(mapped.slice(0, 12), 4, async (m) => {
        if (m.status === 'UPCOMING') return;
        const rawId = m.id.startsWith('pp-') ? m.id.slice(3) : m.id;
        const fetchedStats = await fetchPremierPadelMatchStatsCached(rawId, m.status === 'FINAL');
        if (fetchedStats) {
          m.stats = { ...m.stats, ...fetchedStats.stats };
          m.officialStats = fetchedStats.officialStats;
          m.officialStatScopes = fetchedStats.officialStatScopes;
        }
      });

      tournamentMatchesCache.set(rawSlug, { fetchedAt: now, matches: mapped });
      res.json({ slug: rawSlug, matches: mapped });
    } catch {
      res.json({ slug: rawSlug, matches: cached?.matches ?? [] });
    }
  });

  app.post('/api/sync', requireApprovedAccess, async (req, res) => {
    const force = req.body?.force === true;
    await Promise.all([
      refreshUpcomingTournaments(force),
      syncPremierPadelMatches(force),
    ]);
    res.json({
      ...buildStreamPayload(),
      lastSyncError,
      lastTournamentsSyncError,
      quotaCooldownUntil,
    });
  });

  app.get('/api/stream', requireApprovedAccess, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    clients.add(res as SseClient);
    const minInterval = getMinSyncIntervalMs();
    if (upcomingTournaments.length === 0 || tournamentsCatalog.length === 0) {
      void refreshUpcomingTournaments(false);
    }
    if (autoLiveEnabled && Date.now() - lastSyncAt > minInterval) {
      void syncPremierPadelMatches(false);
    }

    const snapshot = JSON.stringify(buildStreamPayload());
    res.write('event: snapshot\n');
    res.write(`data: ${snapshot}\n\n`);

    (req as any).on('close', () => {
      clients.delete(res as SseClient);
    });
  });

  app.post('/api/matches/:id/point', requireApprovedAccess, (req, res) => {
    const { id } = req.params;
    const side = req.body?.side === 'B' ? 'B' : 'A';
    const shot = typeof req.body?.shot === 'string' ? req.body.shot : 'Smash X3';

    if (matches.length === 0) {
      matches = buildNextTournamentMatches();
    }

    const idx = matches.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    if (matches[idx].status === 'UPCOMING') {
      matches[idx] = { ...matches[idx], status: 'LIVE', sets: [{ teamA: 0, teamB: 0 }] };
    }
    matches[idx] = scorePoint(matches[idx], side, shot);
    broadcastState('update');
    res.json({ match: matches[idx], ...buildStreamPayload() });
  });

  app.post('/api/matches/:id/reset', requireApprovedAccess, async (_req, res) => {
    matches = [];
    await syncPremierPadelMatches(true);
    broadcastState('update');
    res.json(buildStreamPayload());
  });

  app.post('/api/stream/toggle', requireApprovedAccess, async (req, res) => {
    if (typeof req.body?.enabled === 'boolean') {
      autoLiveEnabled = req.body.enabled;
    } else {
      autoLiveEnabled = !autoLiveEnabled;
    }
    if (autoLiveEnabled) {
      connectPremierPadelSocket();
      await syncPremierPadelMatches(true);
    } else {
      if (premierPadelSocketReconnectTimer) {
        clearTimeout(premierPadelSocketReconnectTimer);
        premierPadelSocketReconnectTimer = null;
      }
      if (premierPadelSocket) {
        try {
          premierPadelSocket.close();
        } catch {
          // ignore
        }
        premierPadelSocket = null;
      }
      premierPadelSocketConnected = false;
    }
    broadcastState('update');
    res.json(buildStreamPayload());
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PadelPulse server listening on http://localhost:${PORT}`);
    void refreshUpcomingTournaments(true);
    void syncPremierPadelMatches(false);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PadelPulse server:', err);
  process.exit(1);
});