import { PLAYER_PROFILES, buildPairPlayers } from './players.ts';
import { formatGamePoint } from './scoring.ts';
import type {
  MatchStats,
  MatchStatus,
  OfficialStatCategory,
  OfficialStatRow,
  OfficialStatScope,
  PadelMatch,
  PlayerPair,
  SetScore,
  TourCategory,
  UpcomingTournament,
} from './types.ts';

export interface PremierPadelPlayerRaw {
  player_id?: number | string;
  first_name?: string;
  last_name?: string;
  partner_type?: string;
  player_rank?: number | string;
  doubles_rank?: number | string;
  country_code?: string;
  gender?: string;
}

export interface PremierPadelTeamScoreRaw {
  set1?: number | null;
  set2?: number | null;
  set3?: number | null;
  set4?: number | null;
  set5?: number | null;
  tie1?: number | null;
  tie2?: number | null;
  tie3?: number | null;
  tie4?: number | null;
  tie5?: number | null;
  points?: string | number | null;
}

export interface PremierPadelTeamRaw {
  id?: string | number;
  team_no?: number;
  seed_number?: number | string | null;
  team_ranking?: number | string | null;
  score?: PremierPadelTeamScoreRaw;
  players?: PremierPadelPlayerRaw[];
}

export interface PremierPadelMatchRaw {
  match_id?: string | number;
  status?: string;
  status_title?: string;
  round_name?: string;
  current_round?: string;
  date?: string;
  start_time?: string;
  duration?: string;
  start_date_time?: string;
  draw_type?: string;
  day?: string | number;
  winner_id?: string | number;
  winner_display?: string;
  server?: number | string;
  court?: string;
  tournament?: string;
  header?: string;
  teams?: PremierPadelTeamRaw[];
}

export interface PremierPadelTournamentContext {
  tournamentName: string;
  venue: string;
  city?: string;
  timezone?: string;
}

const WOMEN_PLAYER_IDS = new Set(
  Object.values(PLAYER_PROFILES)
    .filter((profile) => profile.category === 'Women')
    .map((profile) => profile.id)
);

const PLAYER_MATCH_TOKENS = Object.values(PLAYER_PROFILES).map((p) => {
  const normFull = p.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const normShort = p.shortName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const parts = normFull.split(/\s+/).filter(Boolean);
  const firstInitial = parts[0]?.[0] ?? '';
  const lastName = parts.length > 2 ? parts.slice(1).join(' ') : parts[parts.length - 1] ?? '';
  return {
    id: p.id,
    category: (p.category ?? (WOMEN_PLAYER_IDS.has(p.id) ? 'Women' : 'Men')) as TourCategory,
    normFull,
    normShort,
    firstInitial,
    lastName,
  };
});

export function detectKnownPlayerIds(
  pairName: string,
  category: TourCategory
): [string, string] | undefined {
  const normalized = pairName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const segments = normalized.split('/').map((s) => s.trim()).filter(Boolean);
  const categoryPool = PLAYER_MATCH_TOKENS.filter((entry) => entry.category === category);
  const matchedIds: string[] = [];

  for (const seg of segments) {
    let hit = categoryPool.find(
      (entry) =>
        !matchedIds.includes(entry.id) &&
        (seg.includes(entry.normFull) ||
          seg.includes(entry.normShort) ||
          (entry.lastName.length >= 4 &&
            seg.includes(entry.lastName) &&
            (seg.startsWith(`${entry.firstInitial}.`) || seg.startsWith(`${entry.firstInitial} `))))
    );

    if (!hit) {
      const segInitialMatch = seg.match(/^([a-z])(?:\.|\s)/);
      hit = categoryPool.find(
        (entry) =>
          !matchedIds.includes(entry.id) &&
          entry.lastName.length >= 4 &&
          seg.includes(entry.lastName) &&
          (!segInitialMatch || segInitialMatch[1] === entry.firstInitial)
      );
    }

    if (hit) matchedIds.push(hit.id);
  }

  return matchedIds.length === 2 ? [matchedIds[0], matchedIds[1]] : undefined;
}

export function makePairShortCode(names: string): string {
  const parts = names.split('/').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const codeA = parts[0].split(/\s+/).pop()?.slice(0, 3).toUpperCase() || 'P1';
    const codeB = parts[1].split(/\s+/).pop()?.slice(0, 3).toUpperCase() || 'P2';
    return `${codeA}/${codeB}`;
  }
  return names.slice(0, 7).toUpperCase();
}

export function mapPremierPadelStatus(rawStatus: unknown): MatchStatus {
  const code = String(rawStatus || '').trim().toUpperCase();
  if (code === 'P' || code === 'W' || code === 'C' || code === 'LIVE') return 'LIVE';
  if (code === 'F' || code === 'COMPLETED') return 'FINAL';
  return 'UPCOMING';
}

export function getPremierPadelStatusBadge(rawStatus: unknown, rawTitle?: string): string {
  const code = String(rawStatus || '').trim().toUpperCase();
  if (code === 'P') return 'LIVE';
  if (code === 'W') return 'WARM-UP';
  if (code === 'C') return 'ON COURT';
  if (code === 'F') return 'FINAL';
  if (rawTitle && rawTitle.trim()) return rawTitle.trim().toUpperCase();
  return 'UPCOMING';
}

export function parsePremierPadelDurationMinutes(duration: unknown): number {
  const text = String(duration || '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return 0;
  const hours = Number(match[1]) || 0;
  const mins = Number(match[2]) || 0;
  const secs = Number(match[3]) || 0;
  return hours * 60 + mins + (secs >= 30 ? 1 : 0);
}

export function parsePremierPadelPoints(rawPoint: unknown, isTiebreak: boolean): number {
  if (rawPoint === null || rawPoint === undefined) return 0;
  const str = String(rawPoint).trim().toUpperCase();
  if (isTiebreak) {
    const num = Number(str);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  }
  if (str === '' || str === '0') return 0;
  if (str === '15' || str === '1') return 1;
  if (str === '30' || str === '2') return 2;
  if (str === '40' || str === '3') return 3;
  if (str === 'AD' || str === 'A' || str === 'ADV' || str === '4') return 4;
  return 0;
}

export function extractPremierPadelSets(
  teamA?: PremierPadelTeamRaw,
  teamB?: PremierPadelTeamRaw
): SetScore[] {
  const scoreA = teamA?.score || {};
  const scoreB = teamB?.score || {};
  const sets: SetScore[] = [];

  for (let i = 1; i <= 5; i++) {
    const rawA = (scoreA as Record<string, unknown>)[`set${i}`];
    const rawB = (scoreB as Record<string, unknown>)[`set${i}`];
    if (
      rawA === null ||
      rawA === undefined ||
      rawB === null ||
      rawB === undefined
    ) {
      continue;
    }
    const a = Number(rawA);
    const b = Number(rawB);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;

    const rawTieA = (scoreA as Record<string, unknown>)[`tie${i}`];
    const rawTieB = (scoreB as Record<string, unknown>)[`tie${i}`];
    const hasTieA = typeof rawTieA === 'number' && rawTieA >= 0;
    const hasTieB = typeof rawTieB === 'number' && rawTieB >= 0;

    sets.push({
      teamA: a,
      teamB: b,
      ...(hasTieA || hasTieB
        ? {
            tiebreakA: hasTieA ? (rawTieA as number) : 0,
            tiebreakB: hasTieB ? (rawTieB as number) : 0,
          }
        : {}),
    });
  }

  return sets;
}

function zonedWallClockToUtcMs(
  dateStr: string,
  hour24: number,
  minute: number,
  timeZone: string
): number | undefined {
  const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) return undefined;
  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);

  const targetUtcGuess = Date.UTC(year, month - 1, day, hour24, minute, 0);
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    const parts = dtf.formatToParts(new Date(targetUtcGuess));
    const getNum = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value || 0);
    const tzAsUtc = Date.UTC(
      getNum('year'),
      getNum('month') - 1,
      getNum('day'),
      getNum('hour'),
      getNum('minute'),
      0
    );
    const offsetMs = tzAsUtc - targetUtcGuess;
    return targetUtcGuess - offsetMs;
  } catch {
    return targetUtcGuess;
  }
}

export function resolvePremierPadelStartTimestamp(
  raw: PremierPadelMatchRaw,
  tournamentTimezone = 'Europe/Paris',
  prevSlotMs?: number
): number | undefined {
  const dateStr = String(raw.date || '').trim();
  const headerStr = String(raw.header || '').trim();

  // Check explicit wall-clock cues in header ("Starting at 1:00 PM", "Not before 5:00 PM")
  const headerClock = headerStr.match(
    /(?:starting at|not before)\s+(\d{1,2})[:.](\d{2})\s*(am|pm)?/i
  );
  if (headerClock && dateStr) {
    let hour = Number(headerClock[1]);
    const minute = Number(headerClock[2]);
    const ampm = headerClock[3]?.toLowerCase();
    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    const zonedMs = zonedWallClockToUtcMs(dateStr, hour, minute, tournamentTimezone);
    if (zonedMs) return zonedMs;
  }

  // "Followed by" matches inherit an estimated sequential slot after the preceding match on the same court/day
  if (/followed by|^fb$/i.test(headerStr) && typeof prevSlotMs === 'number' && prevSlotMs > 0) {
    return prevSlotMs + 95 * 60 * 1000;
  }

  const startDt = String(raw.start_date_time || '').trim();
  if (startDt) {
    const parsed = Date.parse(startDt.replace(' ', 'T') + (startDt.endsWith('Z') ? '' : 'Z'));
    if (Number.isFinite(parsed)) return parsed;
  }

  const startTime = String(raw.start_time || '').trim();
  const hm = startTime.match(/^(\d{1,2}):(\d{2})/);
  if (hm && dateStr) {
    return zonedWallClockToUtcMs(
      dateStr,
      Number(hm[1]),
      Number(hm[2]),
      tournamentTimezone
    );
  }

  return undefined;
}

function orderPremierPadelPlayers(players: PremierPadelPlayerRaw[] = []): PremierPadelPlayerRaw[] {
  return [...players].sort((a, b) => {
    const aMain = a.partner_type === 'main' ? 0 : 1;
    const bMain = b.partner_type === 'main' ? 0 : 1;
    return aMain - bMain;
  });
}

function formatPremierPadelPlayerDisplay(player: PremierPadelPlayerRaw): string {
  const first = String(player.first_name || '').trim();
  const last = String(player.last_name || '').trim();
  if (!first && !last) return 'TBD';
  if (!first) return last;
  const firstSurname = last.split(/\s+/)[0] || last;
  return `${first[0].toUpperCase()}. ${firstSurname}`;
}

export function buildPremierPadelPair(
  rawTeam: PremierPadelTeamRaw | undefined,
  fallbackLabel: string,
  category: TourCategory
): PlayerPair {
  const orderedPlayers = orderPremierPadelPlayers(rawTeam?.players);
  const fullNameQuery = orderedPlayers
    .map((p) => `${p.first_name || ''} ${p.last_name || ''}`.trim())
    .filter(Boolean)
    .join(' / ');

  const displayNamesFromRaw = orderedPlayers
    .map(formatPremierPadelPlayerDisplay)
    .filter(Boolean)
    .join(' / ');

  const playerIds = fullNameQuery
    ? detectKnownPlayerIds(fullNameQuery, category)
    : undefined;
  const profiles = playerIds ? buildPairPlayers(playerIds[0], playerIds[1]) : undefined;

  const canonicalNames = profiles
    ? `${profiles[0].shortName} / ${profiles[1].shortName}`
    : displayNamesFromRaw || fallbackLabel;

  const countries =
    orderedPlayers
      .map((p) => String(p.country_code || '').trim().toUpperCase())
      .filter(Boolean)
      .join(' · ') ||
    (profiles ? `${profiles[0].country} · ${profiles[1].country}` : 'INT · INT');

  const parsedSeed = Number(rawTeam?.seed_number);
  const fallbackRank = orderedPlayers.reduce((min, p) => {
    const r = Number(p.doubles_rank || p.player_rank);
    return Number.isFinite(r) && r > 0 ? Math.min(min, r) : min;
  }, Infinity);

  return {
    id: String(rawTeam?.id || canonicalNames.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    names: canonicalNames,
    shortCode: makePairShortCode(canonicalNames),
    countries,
    seed: Number.isFinite(parsedSeed) && parsedSeed > 0 ? parsedSeed : Number.isFinite(fallbackRank) ? fallbackRank : 0,
    ...(playerIds ? { playerIds, players: profiles } : {}),
  };
}

function formatPremierPadelRound(roundCode: unknown, day?: unknown): string {
  const code = String(roundCode || '').trim().toUpperCase();
  const base =
    code === 'QF'
      ? 'Quarterfinals'
      : code === 'SF'
        ? 'Semifinals'
        : code === 'F' || code === 'FINAL'
          ? 'Championship Final'
          : code === '3RD' || code === '3RD PLACE' || code === 'THIRD' || code === 'TP'
            ? '3rd Place Playoff'
            : code === 'R16'
              ? 'Round of 16'
              : code === 'R32'
                ? 'Round of 32'
                : code || 'Main Draw';
  const dayNum = Number(day);
  if (
    Number.isFinite(dayNum) &&
    dayNum > 0 &&
    base !== 'Championship Final' &&
    base !== '3rd Place Playoff'
  ) {
    return `${base} · Day ${dayNum}`;
  }
  return base;
}

function titleCaseLabel(value: string): string {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatVenueScheduleText(
  raw: PremierPadelMatchRaw,
  status: MatchStatus,
  startTimestamp: number | undefined,
  timezone = 'Europe/Paris'
): string {
  if (status === 'LIVE') {
    return getPremierPadelStatusBadge(raw.status, raw.status_title);
  }
  if (!startTimestamp) {
    return status === 'FINAL' ? 'FINAL' : raw.header || raw.start_time || 'TBD';
  }
  const d = new Date(startTimestamp);
  const dayLabel = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: timezone,
  });
  if (status === 'FINAL') {
    return `FINAL · ${dayLabel}`;
  }
  const timeStr = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  });
  const tzShort =
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    })
      .formatToParts(d)
      .find((p) => p.type === 'timeZoneName')?.value || 'Local';
  return `${dayLabel} · ${timeStr} ${tzShort}`;
}

export function mapPremierPadelServer(serverRaw: unknown): 'A' | 'B' {
  const srv = Number(serverRaw);
  if (srv === 2 || srv === 4) return 'B';
  return 'A';
}

export function mapPremierPadelMatchToPadelMatch(
  raw: PremierPadelMatchRaw,
  ctx: PremierPadelTournamentContext,
  options: { prevSlotMs?: number; prevMatch?: PadelMatch } = {}
): PadelMatch {
  const drawType = String(raw.draw_type || '').toUpperCase();
  const category: TourCategory = drawType.startsWith('W') ? 'Women' : 'Men';
  const status = mapPremierPadelStatus(raw.status);
  const statusLabel = getPremierPadelStatusBadge(raw.status, raw.status_title);

  const sortedTeams = [...(raw.teams || [])].sort(
    (a, b) => (Number(a.team_no) || 0) - (Number(b.team_no) || 0)
  );
  const rawTeamA = sortedTeams[0];
  const rawTeamB = sortedTeams[1];

  const teamA = buildPremierPadelPair(rawTeamA, 'Pair A', category);
  const teamB = buildPremierPadelPair(rawTeamB, 'Pair B', category);

  const sets = extractPremierPadelSets(rawTeamA, rawTeamB);
  const currentSet = sets[sets.length - 1];
  const isTiebreak = Boolean(
    status === 'LIVE' && currentSet && currentSet.teamA === 6 && currentSet.teamB === 6
  );

  const pointsA =
    status === 'LIVE' ? parsePremierPadelPoints(rawTeamA?.score?.points, isTiebreak) : 0;
  const pointsB =
    status === 'LIVE' ? parsePremierPadelPoints(rawTeamB?.score?.points, isTiebreak) : 0;

  let winner: 'A' | 'B' | undefined;
  if (status === 'FINAL') {
    if (String(raw.winner_id) === '1') winner = 'A';
    else if (String(raw.winner_id) === '2') winner = 'B';
    else if (sets.length > 0) {
      const setsA = sets.filter((s) => s.teamA > s.teamB).length;
      const setsB = sets.filter((s) => s.teamB > s.teamA).length;
      winner = setsA >= setsB ? 'A' : 'B';
    }
  }

  const tz = ctx.timezone || 'Europe/Paris';
  const startTimestamp = resolvePremierPadelStartTimestamp(raw, tz, options.prevSlotMs);
  const durationMinutes = parsePremierPadelDurationMinutes(raw.duration);

  const venueName = titleCaseLabel(ctx.venue || ctx.city || 'Premier Padel');
  const rawCourt = String(raw.court || 'Center Court').trim();
  const courtLabel = rawCourt.toUpperCase() === 'CENTER COURT' ? 'Centre Court' : titleCaseLabel(rawCourt);
  const court = `${venueName} · ${courtLabel}`;

  const round = formatPremierPadelRound(raw.round_name || raw.current_round, raw.day);
  const setsText = sets.map((s) => `${s.teamA}-${s.teamB}`).join(', ');
  const pAStr = formatGamePoint(pointsA, pointsB, isTiebreak, 'advantage');
  const pBStr = formatGamePoint(pointsB, pointsA, isTiebreak, 'advantage');

  const lastPointSummary =
    status === 'LIVE'
      ? `${statusLabel} · ${setsText || 'Set 1'}${pointsA || pointsB ? ` (${pAStr}-${pBStr})` : ''}`
      : status === 'FINAL'
        ? `${winner === 'B' ? teamB.shortCode : teamA.shortCode} win (${setsText || 'Completed'})`
        : `${raw.header || 'Scheduled'} · ${round}`;

  const prev = options.prevMatch;
  const scheduledTime = formatVenueScheduleText(raw, status, startTimestamp, tz);

  const emptyStats: MatchStats = {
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
  };

  const stateChanged =
    !prev ||
    prev.status !== status ||
    prev.statusLabel !== statusLabel ||
    prev.pointsA !== pointsA ||
    prev.pointsB !== pointsB ||
    prev.serving !== mapPremierPadelServer(raw.server) ||
    prev.sets.length !== sets.length ||
    sets.some((s, i) => !prev.sets[i] || s.teamA !== prev.sets[i].teamA || s.teamB !== prev.sets[i].teamB);

  return {
    id: `pp-${raw.match_id || `${teamA.id}-${teamB.id}`}`,
    tournament: titleCaseLabel(ctx.tournamentName || raw.tournament || 'Premier Padel'),
    round,
    court,
    category,
    status,
    statusLabel,
    scoringRule: 'advantage',
    scheduledTime,
    durationMinutes: durationMinutes || (status === 'FINAL' ? 90 : 0),
    serving: mapPremierPadelServer(raw.server),
    teamA,
    teamB,
    sets,
    pointsA,
    pointsB,
    isTiebreak,
    ...(winner ? { winner } : {}),
    lastPointSummary,
    stats: prev?.stats ?? emptyStats,
    ...(prev?.officialStats ? { officialStats: prev.officialStats } : {}),
    ...(prev?.officialStatScopes ? { officialStatScopes: prev.officialStatScopes } : {}),
    ...(startTimestamp ? { startTimestamp } : {}),
    dataSource: 'live_api',
    updatedAt: stateChanged ? Date.now() : prev.updatedAt,
  };
}

function getPairIdentityKey(pair: PlayerPair): string {
  if (Array.isArray(pair.playerIds) && pair.playerIds.length > 0) {
    return [...pair.playerIds].map((id) => id.toLowerCase().trim()).sort().join('|');
  }
  return pair.names
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('/')
    .map((s) => s.replace(/[^a-z0-9]+/g, ' ').trim())
    .filter(Boolean)
    .sort()
    .join('|');
}

function isChampionshipFinalRound(round: string): boolean {
  return /final/i.test(round) && !/semi|quarter|3rd|third/i.test(round);
}

/**
 * Premier Padel's API tags both the 3rd-place playoff and the Championship Final
 * with round_name: "F" during Tour Finals. Cross-check against semifinal winners
 * (falling back to schedule order) so 3rd-place matches are accurately relabeled.
 */
export function reconcileThirdPlacePlayoffs(matches: PadelMatch[]): PadelMatch[] {
  const byCategoryFinalIndices = new Map<TourCategory, number[]>();
  matches.forEach((m, idx) => {
    if (isChampionshipFinalRound(m.round)) {
      const list = byCategoryFinalIndices.get(m.category) ?? [];
      list.push(idx);
      byCategoryFinalIndices.set(m.category, list);
    }
  });

  const thirdPlaceIndices = new Set<number>();

  for (const [category, indices] of byCategoryFinalIndices.entries()) {
    if (indices.length <= 1) continue;

    const sfWinners = new Set<string>();
    const sfLosers = new Set<string>();
    for (const m of matches) {
      if (m.category !== category || !/semi/i.test(m.round)) continue;
      if (m.status !== 'FINAL' || !m.winner) continue;
      const winPair = m.winner === 'B' ? m.teamB : m.teamA;
      const losePair = m.winner === 'B' ? m.teamA : m.teamB;
      sfWinners.add(getPairIdentityKey(winPair));
      sfLosers.add(getPairIdentityKey(losePair));
    }

    const classifiedBySf: number[] = [];
    for (const idx of indices) {
      const m = matches[idx];
      const keyA = getPairIdentityKey(m.teamA);
      const keyB = getPairIdentityKey(m.teamB);
      const aLostSf = sfLosers.has(keyA) && !sfWinners.has(keyA);
      const bLostSf = sfLosers.has(keyB) && !sfWinners.has(keyB);
      if (aLostSf && bLostSf) {
        classifiedBySf.push(idx);
      }
    }

    if (classifiedBySf.length > 0 && classifiedBySf.length < indices.length) {
      for (const idx of classifiedBySf) thirdPlaceIndices.add(idx);
    } else {
      // Fallback: earlier match (by timestamp / match id) is 3rd place, latest is the Championship Final
      const sorted = [...indices].sort((ia, ib) => {
        const ma = matches[ia];
        const mb = matches[ib];
        const tsDiff = (ma.startTimestamp ?? 0) - (mb.startTimestamp ?? 0);
        if (tsDiff !== 0) return tsDiff;
        const idA = Number(ma.id.replace(/\D+/g, '')) || 0;
        const idB = Number(mb.id.replace(/\D+/g, '')) || 0;
        return idA - idB;
      });
      for (let i = 0; i < sorted.length - 1; i++) {
        thirdPlaceIndices.add(sorted[i]);
      }
    }
  }

  if (thirdPlaceIndices.size === 0) return matches;

  return matches.map((m, idx) => {
    if (!thirdPlaceIndices.has(idx)) return m;
    return {
      ...m,
      round: '3rd Place Playoff',
      lastPointSummary: m.lastPointSummary.replace(/Championship Final/gi, '3rd Place Playoff'),
    };
  });
}

interface RawStatSide {
  title?: string | number;
  won?: number | string;
  played?: number | string;
  percentage?: number | string;
  is_winner?: string;
}

interface RawStatEntry {
  title?: string;
  team_1?: RawStatSide;
  team_2?: RawStatSide;
}

function ratioPair(a: number, b: number): { pctA: number; pctB: number } {
  const safeA = Number.isFinite(a) && a > 0 ? a : 0;
  const safeB = Number.isFinite(b) && b > 0 ? b : 0;
  const total = safeA + safeB;
  if (total <= 0) return { pctA: 50, pctB: 50 };
  const pctA = Math.round((safeA / total) * 100);
  return { pctA, pctB: 100 - pctA };
}

function detectWinnerSide(entry?: RawStatEntry): 'A' | 'B' | null {
  const w1 = String(entry?.team_1?.is_winner || '').toLowerCase() === 'yes';
  const w2 = String(entry?.team_2?.is_winner || '').toLowerCase() === 'yes';
  if (w1 && !w2) return 'A';
  if (w2 && !w1) return 'B';
  return null;
}

function formatRawStatSide(side?: RawStatSide): { text: string; num: number } {
  if (!side) return { text: '0', num: 0 };
  const hasWonPlayed =
    side.won !== '' &&
    side.won !== null &&
    side.won !== undefined &&
    side.played !== '' &&
    side.played !== null &&
    side.played !== undefined;

  if (hasWonPlayed) {
    const won = Number(side.won) || 0;
    const played = Number(side.played) || 0;
    const pct =
      side.percentage !== '' && side.percentage !== null && side.percentage !== undefined
        ? Number(side.percentage) || 0
        : played > 0
          ? Math.round((won / played) * 100)
          : 0;
    return { text: `${won}/${played} (${pct}%)`, num: pct || won };
  }

  const titleStr = String(side.title ?? '0').trim() || '0';
  const num = Number(titleStr);
  return { text: titleStr, num: Number.isFinite(num) ? num : 0 };
}

function normalizeStatLabel(title: string): string {
  return title.replace(/^Services Games Played$/i, 'Service Games Played').trim();
}

function parseScopeEntries(scope: any): OfficialStatRow[] {
  const rows: OfficialStatRow[] = [];
  const sections: Array<{ key: 'total_points' | 'service' | 'return'; category: OfficialStatCategory }> = [
    { key: 'total_points', category: 'points' },
    { key: 'service', category: 'service' },
    { key: 'return', category: 'return' },
  ];

  const serviceList: RawStatEntry[] = Array.isArray(scope?.service) ? scope.service : [];
  const firstServeEntry = serviceList.find((e) => /first serve points won/i.test(String(e?.title || '')));
  const secondServeEntry = serviceList.find((e) => /second serve points won/i.test(String(e?.title || '')));

  const firstPlayedA = Number(firstServeEntry?.team_1?.played) || 0;
  const secondPlayedA = Number(secondServeEntry?.team_1?.played) || 0;
  const totalServePlayedA = firstPlayedA + secondPlayedA;
  const firstServeInPctA =
    totalServePlayedA > 0 ? Math.round((firstPlayedA / totalServePlayedA) * 100) : 0;

  const firstPlayedB = Number(firstServeEntry?.team_2?.played) || 0;
  const secondPlayedB = Number(secondServeEntry?.team_2?.played) || 0;
  const totalServePlayedB = firstPlayedB + secondPlayedB;
  const firstServeInPctB =
    totalServePlayedB > 0 ? Math.round((firstPlayedB / totalServePlayedB) * 100) : 0;

  for (const { key, category } of sections) {
    const entries: RawStatEntry[] = Array.isArray(scope?.[key]) ? scope[key] : [];

    // Insert derived 1st Serve In % right at top of Service section
    if (key === 'service' && (totalServePlayedA > 0 || totalServePlayedB > 0)) {
      const r = ratioPair(firstServeInPctA, firstServeInPctB);
      rows.push({
        id: 'first-serve-in',
        label: '1st Serve In %',
        category: 'service',
        valueA: `${firstServeInPctA}% (${firstPlayedA}/${totalServePlayedA})`,
        valueB: `${firstServeInPctB}% (${firstPlayedB}/${totalServePlayedB})`,
        pctA: r.pctA,
        pctB: r.pctB,
        winnerSide:
          firstServeInPctA > firstServeInPctB
            ? 'A'
            : firstServeInPctB > firstServeInPctA
              ? 'B'
              : null,
      });
    }

    for (const entry of entries) {
      const rawTitle = String(entry?.title || '').trim();
      if (!rawTitle) continue;
      const label = normalizeStatLabel(rawTitle);
      const sideA = formatRawStatSide(entry.team_1);
      const sideB = formatRawStatSide(entry.team_2);

      // Use raw won counts when both played denominators differ or total points compare directly
      const isTotalPoints = /total points won/i.test(rawTitle);
      const barNumA = isTotalPoints ? Number(entry.team_1?.won) || sideA.num : sideA.num;
      const barNumB = isTotalPoints ? Number(entry.team_2?.won) || sideB.num : sideB.num;
      const r = ratioPair(barNumA, barNumB);

      rows.push({
        id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        label,
        category,
        valueA: sideA.text,
        valueB: sideB.text,
        pctA: r.pctA,
        pctB: r.pctB,
        winnerSide: detectWinnerSide(entry),
      });
    }
  }

  return rows;
}

export function parsePremierPadelStatsResponse(rawData: any): {
  stats: Partial<MatchStats>;
  officialStats: OfficialStatRow[];
  officialStatScopes: OfficialStatScope[];
} {
  const matchStates = Array.isArray(rawData?.match_state) ? rawData.match_state : [];
  if (matchStates.length === 0) {
    return { stats: {}, officialStats: [], officialStatScopes: [] };
  }

  const officialStatScopes: OfficialStatScope[] = matchStates
    .map((scope: any) => ({
      title: String(scope?.title || 'Match').trim() || 'Match',
      rows: parseScopeEntries(scope),
    }))
    .filter((scope: OfficialStatScope) => scope.rows.length > 0);

  const overall =
    matchStates.find((s: any) => String(s?.title || '').toLowerCase() === 'match') ||
    matchStates[0];
  const overallScope =
    officialStatScopes.find((s) => s.title.toLowerCase() === 'match') ||
    officialStatScopes[0];

  const allEntries: RawStatEntry[] = [
    ...(Array.isArray(overall?.service) ? overall.service : []),
    ...(Array.isArray(overall?.return) ? overall.return : []),
    ...(Array.isArray(overall?.total_points) ? overall.total_points : []),
  ];

  const findEntry = (pattern: RegExp) =>
    allEntries.find((e) => pattern.test(String(e?.title || '')));

  const firstServeEntry = findEntry(/first serve points won/i);
  const totalPointsEntry = findEntry(/total points won/i);
  const totalReturnEntry = findEntry(/total return points won/i);
  const secondServeEntry = findEntry(/second serve points won/i);
  const acesEntry = findEntry(/^aces$/i);
  const dfEntry = findEntry(/double faults/i);

  const firstPlayedA = Number(firstServeEntry?.team_1?.played) || 0;
  const secondPlayedA = Number(secondServeEntry?.team_1?.played) || 0;
  const totalServePlayedA = firstPlayedA + secondPlayedA;
  const firstServePctA =
    totalServePlayedA > 0 ? Math.round((firstPlayedA / totalServePlayedA) * 100) : 0;

  const firstPlayedB = Number(firstServeEntry?.team_2?.played) || 0;
  const secondPlayedB = Number(secondServeEntry?.team_2?.played) || 0;
  const totalServePlayedB = firstPlayedB + secondPlayedB;
  const firstServePctB =
    totalServePlayedB > 0 ? Math.round((firstPlayedB / totalServePlayedB) * 100) : 0;

  const acesA = Number(acesEntry?.team_1?.title) || 0;
  const acesB = Number(acesEntry?.team_2?.title) || 0;
  const dfA = Number(dfEntry?.team_1?.title) || 0;
  const dfB = Number(dfEntry?.team_2?.title) || 0;

  return {
    stats: {
      firstServePctA,
      firstServePctB,
      winnersA: Number(totalPointsEntry?.team_1?.won) || acesA,
      winnersB: Number(totalPointsEntry?.team_2?.won) || acesB,
      unforcedA: dfA,
      unforcedB: dfB,
      netPointsWonA: Number(totalReturnEntry?.team_1?.won) || 0,
      netPointsWonB: Number(totalReturnEntry?.team_2?.won) || 0,
    },
    officialStats: overallScope ? overallScope.rows : [],
    officialStatScopes,
  };
}

export function applyPremierPadelSocketUpdate(
  existing: PadelMatch,
  payload: PremierPadelMatchRaw
): { match: PadelMatch; changed: boolean } {
  const nextStatus = payload.status ? mapPremierPadelStatus(payload.status) : existing.status;
  const statusLabel = payload.status
    ? getPremierPadelStatusBadge(payload.status, payload.status_title)
    : existing.statusLabel;

  const sortedTeams = Array.isArray(payload.teams)
    ? [...payload.teams].sort((a, b) => (Number(a.team_no) || 0) - (Number(b.team_no) || 0))
    : [];

  const nextSets =
    sortedTeams.length >= 2
      ? extractPremierPadelSets(sortedTeams[0], sortedTeams[1])
      : existing.sets;

  const currentSet = nextSets[nextSets.length - 1];
  const isTiebreak = Boolean(
    nextStatus === 'LIVE' && currentSet && currentSet.teamA === 6 && currentSet.teamB === 6
  );

  const pointsA =
    nextStatus === 'LIVE' && sortedTeams[0]?.score
      ? parsePremierPadelPoints(sortedTeams[0].score.points, isTiebreak)
      : nextStatus === 'FINAL'
        ? 0
        : existing.pointsA;
  const pointsB =
    nextStatus === 'LIVE' && sortedTeams[1]?.score
      ? parsePremierPadelPoints(sortedTeams[1].score.points, isTiebreak)
      : nextStatus === 'FINAL'
        ? 0
        : existing.pointsB;

  const serving =
    payload.server !== undefined ? mapPremierPadelServer(payload.server) : existing.serving;

  let winner = existing.winner;
  if (nextStatus === 'FINAL') {
    if (String(payload.winner_id) === '1') winner = 'A';
    else if (String(payload.winner_id) === '2') winner = 'B';
    else if (nextSets.length > 0) {
      const setsA = nextSets.filter((s) => s.teamA > s.teamB).length;
      const setsB = nextSets.filter((s) => s.teamB > s.teamA).length;
      winner = setsA >= setsB ? 'A' : 'B';
    }
  }

  const durationMinutes =
    parsePremierPadelDurationMinutes(payload.duration) || existing.durationMinutes;

  const setsText = nextSets.map((s) => `${s.teamA}-${s.teamB}`).join(', ');
  const pAStr = formatGamePoint(pointsA, pointsB, isTiebreak, existing.scoringRule);
  const pBStr = formatGamePoint(pointsB, pointsA, isTiebreak, existing.scoringRule);

  const lastPointSummary =
    nextStatus === 'LIVE'
      ? `${statusLabel || 'LIVE'} · ${setsText || 'Set 1'} (${pAStr}-${pBStr})`
      : nextStatus === 'FINAL'
        ? `${winner === 'B' ? existing.teamB.shortCode : existing.teamA.shortCode} win (${setsText || 'Completed'})`
        : existing.lastPointSummary;

  const changed =
    existing.status !== nextStatus ||
    existing.statusLabel !== statusLabel ||
    existing.pointsA !== pointsA ||
    existing.pointsB !== pointsB ||
    existing.serving !== serving ||
    existing.sets.length !== nextSets.length ||
    nextSets.some(
      (s, i) =>
        !existing.sets[i] ||
        s.teamA !== existing.sets[i].teamA ||
        s.teamB !== existing.sets[i].teamB
    );

  const updated: PadelMatch = {
    ...existing,
    status: nextStatus,
    ...(statusLabel ? { statusLabel } : {}),
    scheduledTime: nextStatus === 'LIVE' ? statusLabel || 'LIVE' : existing.scheduledTime,
    durationMinutes,
    serving,
    sets: nextSets,
    pointsA,
    pointsB,
    isTiebreak,
    ...(winner ? { winner } : {}),
    lastPointSummary,
    updatedAt: changed ? Date.now() : existing.updatedAt,
  };

  return { match: updated, changed };
}

export function shouldPreserveFresherLiveScore(
  prev: PadelMatch | undefined,
  next: PadelMatch,
  lastSocketUpdateMs: number | undefined,
  nowMs = Date.now()
): boolean {
  if (!prev || prev.status !== 'LIVE' || next.status !== 'LIVE') return false;
  if (!lastSocketUpdateMs || nowMs - lastSocketUpdateMs > 25000) return false;

  if (next.sets.length < prev.sets.length) return true;
  if (next.sets.length > prev.sets.length) return false;

  const prevGames = prev.sets.reduce((acc, s) => acc + s.teamA + s.teamB, 0);
  const nextGames = next.sets.reduce((acc, s) => acc + s.teamA + s.teamB, 0);
  if (nextGames < prevGames) return true;
  if (nextGames > prevGames) return false;

  const prevPts = prev.pointsA + prev.pointsB;
  const nextPts = next.pointsA + next.pointsB;
  return nextPts < prevPts && next.serving === prev.serving;
}

function inferTournamentSurface(venue?: string, city?: string, startDateUtc?: string): string {
  const venueLower = (venue || '').toLowerCase();
  const cityLower = (city || '').toLowerCase();
  if (
    venueLower.includes('arena') ||
    venueLower.includes('palau') ||
    venueLower.includes('palacio') ||
    venueLower.includes('movistar') ||
    venueLower.includes('allianz') ||
    venueLower.includes('indoor') ||
    venueLower.includes('ahoy') ||
    venueLower.includes('dome') ||
    venueLower.includes('stadium')
  ) {
    return 'Indoor Mondo Supercourt';
  }
  if (venueLower.includes('roland-garros') || venueLower.includes('foro italico') || venueLower.includes('beach')) {
    return 'Outdoor Mondo Supercourt';
  }
  const month = startDateUtc ? new Date(startDateUtc).getUTCMonth() : -1;
  if (month >= 4 && month <= 8 && !cityLower.includes('madrid')) {
    return 'Outdoor Mondo Supercourt';
  }
  return 'Mondo Supercourt (Tour Official)';
}

function resolveTournamentPhaseStatus(
  rawStatus: unknown,
  startDateUtc: string,
  endDateUtc: string,
  nowMs = Date.now()
): MatchStatus {
  const code = String(rawStatus || '').trim().toUpperCase();
  if (code === 'F' || code === 'COMPLETED') return 'FINAL';
  if (code === 'P' || code === 'W' || code === 'C' || code === 'LIVE') return 'LIVE';

  const startMs = Date.parse(startDateUtc);
  const endMs = Date.parse(endDateUtc);
  const effectiveEndMs = Number.isFinite(endMs) ? endMs + 24 * 3600 * 1000 : startMs + 7 * 86400 * 1000;
  if (Number.isFinite(startMs) && nowMs > effectiveEndMs) return 'FINAL';
  if (Number.isFinite(startMs) && nowMs >= startMs && nowMs <= effectiveEndMs) return 'LIVE';
  return 'UPCOMING';
}

export function mapPremierPadelTournament(
  raw: any,
  isNext = false,
  nowMs = Date.now()
): UpcomingTournament | null {
  const slug = String(raw?.slug || '').trim();
  const startDateUtc = String(raw?.start_date_utc || raw?.start_date || '').trim();
  const endDateUtc = String(raw?.end_date_utc || raw?.end_date || startDateUtc).trim();
  if (!slug || !startDateUtc) return null;

  const rawName = String(raw?.full_name || raw?.display_name || raw?.name || slug).trim();
  const rawCity = String(raw?.city || '').trim();
  const rawType = String(raw?.type || '').trim().toUpperCase() || 'P1';
  const rawCategory = String(raw?.category_name || rawType || 'PREMIER PADEL').trim();
  const rawVenue = raw?.venue ? String(raw.venue).trim().replace(/,+$/, '') : undefined;
  const venueFormatted = rawVenue ? titleCaseLabel(rawVenue) : undefined;
  const cityFormatted = rawCity ? titleCaseLabel(rawCity) : '';
  const status = resolveTournamentPhaseStatus(raw?.status, startDateUtc, endDateUtc, nowMs);
  const prizeMoney =
    raw?.prize_money && String(raw.prize_money).trim() && !/^EUR\s*0$/i.test(String(raw.prize_money).trim())
      ? String(raw.prize_money).trim()
      : undefined;
  const balls = raw?.balls ? String(raw.balls).trim() : undefined;
  const parsedYear = Number(raw?.year);
  const parsedWeek = Number(raw?.week);

  return {
    id: String(raw?.id || slug),
    slug,
    name: titleCaseLabel(rawName).replace(/\bP([12])\b/gi, 'P$1'),
    city: cityFormatted,
    country: String(raw?.country || '').trim(),
    countryCode: String(raw?.country_code || '').trim().toUpperCase(),
    category: titleCaseLabel(rawCategory).replace(/\bP([12])\b/gi, 'P$1'),
    type: rawType,
    ...(venueFormatted ? { venue: venueFormatted } : {}),
    surface: inferTournamentSurface(venueFormatted, cityFormatted, startDateUtc),
    startDateUtc,
    endDateUtc,
    ...(raw?.timezone ? { timezone: String(raw.timezone).trim() } : {}),
    ...(raw?.timezone_name ? { timezoneName: String(raw.timezone_name).trim() } : {}),
    ...(raw?.flag_url ? { flagUrl: String(raw.flag_url).trim() } : {}),
    ...(raw?.broadcast_type ? { broadcastType: String(raw.broadcast_type).trim() } : {}),
    ...(raw?.broadcast_url ? { broadcastUrl: String(raw.broadcast_url).trim() } : {}),
    ...(raw?.ticket_url ? { ticketUrl: String(raw.ticket_url).trim() } : {}),
    ...(raw?.where_to_watch_url ? { whereToWatchUrl: String(raw.where_to_watch_url).trim() } : {}),
    status,
    ...(raw?.status_title ? { statusTitle: String(raw.status_title).trim() } : {}),
    ...(Number.isFinite(parsedYear) && parsedYear > 2000
      ? { year: parsedYear }
      : { year: new Date(startDateUtc).getUTCFullYear() }),
    ...(prizeMoney ? { prizeMoney } : {}),
    ...(balls ? { balls } : {}),
    ...(raw?.gender ? { gender: String(raw.gender).trim() } : {}),
    ...(Number.isFinite(parsedWeek) && parsedWeek > 0 ? { week: parsedWeek } : {}),
    isNext,
  };
}

function mergeTournamentRecords(
  existing: UpcomingTournament,
  incoming: UpcomingTournament
): UpcomingTournament {
  return {
    ...existing,
    ...incoming,
    venue: incoming.venue || existing.venue,
    flagUrl: incoming.flagUrl || existing.flagUrl,
    broadcastUrl: incoming.broadcastUrl || existing.broadcastUrl,
    ticketUrl: incoming.ticketUrl || existing.ticketUrl,
    whereToWatchUrl: incoming.whereToWatchUrl || existing.whereToWatchUrl,
    prizeMoney: incoming.prizeMoney || existing.prizeMoney,
    balls: incoming.balls || existing.balls,
    status: incoming.status === 'LIVE' || existing.status === 'LIVE' ? 'LIVE' : incoming.status,
  };
}

export function buildAllTournamentsCatalog(
  candidates: any[],
  nowMs = Date.now(),
  preferredNextSlug?: string
): UpcomingTournament[] {
  const bySlug = new Map<string, UpcomingTournament>();

  for (const raw of candidates) {
    const mapped = mapPremierPadelTournament(raw, false, nowMs);
    if (!mapped) continue;
    const startMs = Date.parse(mapped.startDateUtc);
    if (!Number.isFinite(startMs)) continue;

    const existing = bySlug.get(mapped.slug);
    bySlug.set(mapped.slug, existing ? mergeTournamentRecords(existing, mapped) : mapped);
  }

  const all = Array.from(bySlug.values());
  const nextUpcomingCandidate =
    (preferredNextSlug &&
      all.find((t) => t.slug === preferredNextSlug && t.status !== 'FINAL')) ||
    all
      .filter((t) => t.status !== 'FINAL')
      .sort((a, b) => Date.parse(a.startDateUtc) - Date.parse(b.startDateUtc))[0];

  const statusRank: Record<MatchStatus, number> = { LIVE: 0, UPCOMING: 1, FINAL: 2 };

  return all
    .map((t) => ({
      ...t,
      isNext: Boolean(nextUpcomingCandidate && t.slug === nextUpcomingCandidate.slug),
    }))
    .sort((a, b) => {
      const sA = a.status || 'UPCOMING';
      const sB = b.status || 'UPCOMING';
      if (statusRank[sA] !== statusRank[sB]) return statusRank[sA] - statusRank[sB];
      const startA = Date.parse(a.startDateUtc);
      const startB = Date.parse(b.startDateUtc);
      if (sA === 'FINAL') return startB - startA;
      return startA - startB;
    });
}

export function buildUpcomingTournamentsList(
  candidates: any[],
  nowMs = Date.now(),
  preferredNextSlug?: string
): UpcomingTournament[] {
  const bySlug = new Map<string, UpcomingTournament>();

  for (const raw of candidates) {
    const mapped = mapPremierPadelTournament(raw, false, nowMs);
    if (!mapped) continue;
    const endMs = Date.parse(mapped.endDateUtc);
    const startMs = Date.parse(mapped.startDateUtc);
    if (!Number.isFinite(startMs)) continue;
    const effectiveEndMs = Number.isFinite(endMs) ? endMs + 24 * 3600 * 1000 : startMs + 7 * 86400 * 1000;
    if (effectiveEndMs < nowMs) continue;

    const existing = bySlug.get(mapped.slug);
    bySlug.set(mapped.slug, existing ? mergeTournamentRecords(existing, mapped) : mapped);
  }

  const sorted = Array.from(bySlug.values()).sort(
    (a, b) => Date.parse(a.startDateUtc) - Date.parse(b.startDateUtc)
  );

  if (sorted.length > 0) {
    const preferredIdx = preferredNextSlug
      ? sorted.findIndex((t) => t.slug === preferredNextSlug)
      : -1;
    const nextIdx = preferredIdx >= 0 ? preferredIdx : 0;
    return sorted.map((t, idx) => ({ ...t, isNext: idx === nextIdx }));
  }

  return sorted;
}

export interface FipRankingPointsBreakdown {
  tierLabel: 'Major' | 'Finals' | 'P1' | 'P2';
  winner: number;
  finalist: number;
  semifinalist: number;
  quarterfinalist: number;
  round16: number;
}

export function getTournamentFipPoints(typeOrCategory: string): FipRankingPointsBreakdown {
  const norm = String(typeOrCategory || '').trim().toUpperCase();
  if (norm.includes('MAJOR')) {
    return { tierLabel: 'Major', winner: 2000, finalist: 1200, semifinalist: 720, quarterfinalist: 360, round16: 180 };
  }
  if (norm.includes('FINAL')) {
    return { tierLabel: 'Finals', winner: 1500, finalist: 900, semifinalist: 540, quarterfinalist: 270, round16: 135 };
  }
  if (norm.includes('P2')) {
    return { tierLabel: 'P2', winner: 500, finalist: 300, semifinalist: 180, quarterfinalist: 90, round16: 45 };
  }
  return { tierLabel: 'P1', winner: 1000, finalist: 600, semifinalist: 360, quarterfinalist: 180, round16: 90 };
}

export function resolveOfficialBroadcastLink(tournament: UpcomingTournament): {
  label: string;
  url: string;
} {
  const direct = tournament.broadcastUrl?.trim() || tournament.whereToWatchUrl?.trim();
  const typeLower = (tournament.broadcastType || '').toLowerCase();

  if (direct && /^https?:\/\//i.test(direct)) {
    const label = typeLower.includes('redbull')
      ? 'Ver en Red Bull TV'
      : typeLower.includes('youtube')
        ? 'Ver en YouTube Premier Padel'
        : 'Dónde ver · Transmisión oficial';
    return { label, url: direct };
  }

  if (typeLower.includes('redbull')) {
    return {
      label: 'Red Bull TV · Premier Padel',
      url: 'https://www.redbull.com/int-en/event-series/premier-padel',
    };
  }
  if (typeLower.includes('youtube')) {
    return {
      label: 'YouTube Oficial Premier Padel',
      url: 'https://www.youtube.com/@PremierPadelOfficial',
    };
  }
  return {
    label: 'Premier Padel · Where to Watch',
    url: 'https://premierpadel.com/en/wheretowatch',
  };
}

function getTournamentYearKey(t: UpcomingTournament): string {
  if (t.year && Number.isFinite(t.year)) return String(t.year);
  const m = /^(\d{4})-/.exec(t.startDateUtc || '');
  return m ? m[1] : '';
}

function normalizeTournamentLookupKey(t: UpcomingTournament): string {
  const year = getTournamentYearKey(t);
  const nameToken = (t.name || t.slug || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b20\d{2}\b/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${nameToken}::${year}`;
}

export function mergeTournamentsCatalog(
  liveCatalog: UpcomingTournament[],
  staticCatalog: UpcomingTournament[]
): UpcomingTournament[] {
  const merged = [...liveCatalog];
  const seenSlugs = new Set(liveCatalog.map((t) => `${t.slug}::${getTournamentYearKey(t)}`));
  const seenNames = new Set(liveCatalog.map((t) => normalizeTournamentLookupKey(t)));

  for (const entry of staticCatalog) {
    const slugKey = `${entry.slug}::${getTournamentYearKey(entry)}`;
    const nameKey = normalizeTournamentLookupKey(entry);
    if (seenSlugs.has(slugKey) || seenNames.has(nameKey)) continue;
    seenSlugs.add(slugKey);
    seenNames.add(nameKey);
    merged.push(entry);
  }

  return merged.sort((a, b) => Date.parse(b.startDateUtc) - Date.parse(a.startDateUtc));
}




