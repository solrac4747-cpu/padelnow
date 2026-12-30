export type TourCategory = 'Men' | 'Women';
export type MatchStatus = 'LIVE' | 'UPCOMING' | 'FINAL';
export type ScoringRule = 'advantage' | 'golden_point';

export interface PlayerProfile {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  country: string;
  category?: TourCategory;
  avatarUrl?: string;
  accentColor: string;
}

export interface PlayerPair {
  id: string;
  names: string;
  shortCode: string;
  countries: string;
  seed: number;
  playerIds?: [string, string];
  players?: [PlayerProfile, PlayerProfile];
}

export interface SetScore {
  teamA: number;
  teamB: number;
  tiebreakA?: number;
  tiebreakB?: number;
}

export interface MatchStats {
  winnersA: number;
  winnersB: number;
  unforcedA: number;
  unforcedB: number;
  smashMaxA: number;
  smashMaxB: number;
  firstServePctA: number;
  firstServePctB: number;
  netPointsWonA: number;
  netPointsWonB: number;
  breakPointsConvertedA: number;
  breakPointsTotalA: number;
  breakPointsConvertedB: number;
  breakPointsTotalB: number;
}

export type OfficialStatCategory = 'points' | 'service' | 'return';

export interface OfficialStatRow {
  id: string;
  label: string;
  category?: OfficialStatCategory;
  valueA: string;
  valueB: string;
  pctA: number;
  pctB: number;
  winnerSide?: 'A' | 'B' | null;
}

export interface OfficialStatScope {
  title: string;
  rows: OfficialStatRow[];
}

export interface PadelMatch {
  id: string;
  tournament: string;
  round: string;
  court: string;
  category: TourCategory;
  status: MatchStatus;
  statusLabel?: string;
  scoringRule: ScoringRule;
  scheduledTime: string;
  durationMinutes: number;
  serving: 'A' | 'B';
  teamA: PlayerPair;
  teamB: PlayerPair;
  sets: SetScore[];
  /** Current game points (0, 1, 2, 3, 4 where 4 = AD; or tiebreak raw integers) */
  pointsA: number;
  pointsB: number;
  isTiebreak: boolean;
  winner?: 'A' | 'B';
  lastPointSummary: string;
  stats: MatchStats;
  officialStats?: OfficialStatRow[];
  officialStatScopes?: OfficialStatScope[];
  startTimestamp?: number;
  dataSource?: 'live_api' | 'tour_schedule';
  updatedAt: number;
}

export interface UpcomingTournament {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  category: string;
  type: string;
  venue?: string;
  surface?: string;
  startDateUtc: string;
  endDateUtc: string;
  timezone?: string;
  timezoneName?: string;
  flagUrl?: string;
  broadcastType?: string;
  broadcastUrl?: string;
  ticketUrl?: string;
  whereToWatchUrl?: string;
  isNext?: boolean;
  status?: MatchStatus;
  statusTitle?: string;
  year?: number;
  prizeMoney?: string;
  balls?: string;
  gender?: string;
  week?: number;
}

export type AlertFrequency = 'every_point' | 'games_sets' | 'crucial_only' | 'sets_final';

export interface AlertPreferences {
  enabled: boolean;
  frequency: AlertFrequency;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  mediaBridgeEnabled: boolean;
  favoritePairIds: string[];
}

export interface AlertEvent {
  id: string;
  matchId: string;
  title: string;
  body: string;
  urgency: 'point' | 'crucial' | 'game' | 'set' | 'match';
  timestamp: number;
}

export interface NowBarPayload {
  matchId: string;
  compactChip: string;
  lockTitle: string;
  lockSubtitle: string;
  pointDisplay: string;
  setsSummary: string;
  servingSide: 'A' | 'B';
  situationTag: string | null;
  status: MatchStatus;
}
