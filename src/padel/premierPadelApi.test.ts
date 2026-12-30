import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPremierPadelSocketUpdate,
  buildAllTournamentsCatalog,
  buildUpcomingTournamentsList,
  getTournamentFipPoints,
  mapPremierPadelMatchToPadelMatch,
  parsePremierPadelStatsResponse,
  reconcileThirdPlacePlayoffs,
  resolveOfficialBroadcastLink,
  resolvePremierPadelStartTimestamp,
  shouldPreserveFresherLiveScore,
} from './premierPadelApi.ts';

test('maps completed Premier Padel Finals match accurately with player portraits and tie-ignores', () => {
  const mapped = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19236',
      status: 'F',
      status_title: 'COMPLETED',
      round_name: 'QF',
      date: '2026-12-10',
      start_time: '13:00',
      duration: '01:56:24',
      start_date_time: '2026-12-10 12:00:00',
      draw_type: 'WD',
      day: '1',
      winner_id: '1',
      server: 0,
      court: 'CENTER COURT',
      header: 'Starting at 1:00 PM',
      teams: [
        {
          team_no: 1,
          seed_number: 1,
          score: { set1: 3, set2: 6, set3: 6, tie1: -1, tie2: -1, tie3: -1, points: null },
          players: [
            { first_name: 'Paula', last_name: 'Josemaria Martin', partner_type: 'main', country_code: 'ESP' },
            { first_name: 'Beatriz', last_name: 'Gonzalez Fernandez', partner_type: 'partner', country_code: 'ESP' },
          ],
        },
        {
          team_no: 2,
          seed_number: '',
          score: { set1: 6, set2: 0, set3: 2, tie1: -1, tie2: -1, tie3: -1, points: null },
          players: [
            { first_name: 'Marina', last_name: 'Guinart España', partner_type: 'partner', country_code: 'ESP' },
            { first_name: 'Alejandra', last_name: 'Alonso De Villa', partner_type: 'main', country_code: 'ESP' },
          ],
        },
      ],
    },
    {
      tournamentName: 'PREMIER PADEL FINALS',
      venue: 'PALAU SANT JORDI',
      city: 'BARCELONA',
      timezone: 'Europe/Paris',
    }
  );

  assert.equal(mapped.id, 'pp-19236');
  assert.equal(mapped.status, 'FINAL');
  assert.equal(mapped.winner, 'A');
  assert.equal(mapped.category, 'Women');
  assert.equal(mapped.durationMinutes, 116);
  assert.deepEqual(mapped.sets, [
    { teamA: 3, teamB: 6 },
    { teamA: 6, teamB: 0 },
    { teamA: 6, teamB: 2 },
  ]);
  assert.deepEqual(mapped.teamA.playerIds, ['josemaria', 'bgonzalez']);
  assert.deepEqual(mapped.teamB.playerIds, ['alonso', 'guinart']);
  assert.equal(mapped.startTimestamp, Date.UTC(2026, 11, 10, 12, 0, 0));
});

test('resolves Not before 5:00 PM in Europe/Paris (CET) to 16:00 UTC', () => {
  const ts = resolvePremierPadelStartTimestamp(
    {
      date: '2026-12-10',
      header: 'Not before 5:00 PM',
      start_date_time: '2026-12-10 12:00:00',
    },
    'Europe/Paris'
  );
  assert.equal(ts, Date.UTC(2026, 11, 10, 16, 0, 0));
});

test('applies live Socket.IO match updates with tiebreak and server mapping', () => {
  const base = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19238',
      status: 'N',
      draw_type: 'WD',
      round_name: 'QF',
      date: '2026-12-10',
      header: 'Not before 5:00 PM',
      teams: [
        { team_no: 1, players: [{ first_name: 'Sofia', last_name: 'Araujo', partner_type: 'main' }, { first_name: 'Marta', last_name: 'Ortega', partner_type: 'partner' }] },
        { team_no: 2, players: [{ first_name: 'Gemma', last_name: 'Triay', partner_type: 'main' }, { first_name: 'Alejandra', last_name: 'Salazar', partner_type: 'partner' }] },
      ],
    },
    { tournamentName: 'PREMIER PADEL FINALS', venue: 'PALAU SANT JORDI', timezone: 'Europe/Paris' }
  );

  const { match: live, changed } = applyPremierPadelSocketUpdate(base, {
    match_id: '19238',
    status: 'P',
    duration: '00:42:10',
    server: 4,
    teams: [
      { team_no: 1, score: { set1: 6, set2: 2, tie1: 5, points: '30' } },
      { team_no: 2, score: { set1: 7, set2: 3, tie1: 7, points: '40' } },
    ],
  });

  assert.equal(changed, true);
  assert.equal(live.status, 'LIVE');
  assert.equal(live.serving, 'B');
  assert.equal(live.pointsA, 2);
  assert.equal(live.pointsB, 3);
  assert.equal(live.sets[0].tiebreakA, 5);
  assert.equal(live.sets[0].tiebreakB, 7);
});

test('parses official Premier Padel Match Stats response cleanly across Match and Set scopes', () => {
  const parsed = parsePremierPadelStatsResponse({
    match_state: [
      {
        title: 'Match',
        service: [
          { title: 'Aces', team_1: { title: '1' }, team_2: { title: '3' } },
          { title: 'Double Faults', team_1: { title: '2' }, team_2: { title: '0' } },
          {
            title: 'First Serve Points Won',
            team_1: { won: 34, played: 65, percentage: 52, is_winner: 'No' },
            team_2: { won: 28, played: 47, percentage: 60, is_winner: 'Yes' },
          },
          {
            title: 'Second Serve Points Won',
            team_1: { won: 2, played: 9, percentage: 22, is_winner: 'No' },
            team_2: { won: 5, played: 5, percentage: 100, is_winner: 'Yes' },
          },
          { title: 'Services Games Played', team_1: { title: '9' }, team_2: { title: '9' } },
        ],
        return: [
          {
            title: 'First Return Points Won',
            team_1: { won: 19, played: 47, percentage: 40, is_winner: 'No' },
            team_2: { won: 31, played: 65, percentage: 48, is_winner: 'Yes' },
          },
        ],
        total_points: [
          {
            title: 'Total Points Won',
            team_1: { won: 55, played: 126, percentage: 44, is_winner: 'No' },
            team_2: { won: 71, played: 126, percentage: 56, is_winner: 'Yes' },
          },
          { title: 'Longest Points Won Streak', team_1: { title: '5', is_winner: 'No' }, team_2: { title: '6', is_winner: 'Yes' } },
        ],
      },
      {
        title: 'Set 1',
        service: [
          {
            title: 'First Serve Points Won',
            team_1: { won: 13, played: 27, percentage: 48, is_winner: 'No' },
            team_2: { won: 14, played: 21, percentage: 67, is_winner: 'Yes' },
          },
        ],
        return: [],
        total_points: [
          {
            title: 'Total Points Won',
            team_1: { won: 21, played: 52, percentage: 40, is_winner: 'No' },
            team_2: { won: 31, played: 52, percentage: 60, is_winner: 'Yes' },
          },
        ],
      },
    ],
  });

  assert.equal(parsed.stats.firstServePctA, 88);
  assert.equal(parsed.stats.firstServePctB, 90);
  assert.equal(parsed.officialStats.length, 9);
  assert.equal(parsed.officialStats[0].label, 'Total Points Won');
  assert.equal(parsed.officialStats[0].winnerSide, 'B');
  assert.equal(parsed.officialStatScopes.length, 2);
  assert.equal(parsed.officialStatScopes[1].title, 'Set 1');
});

test('shouldPreserveFresherLiveScore prevents stale REST polls from reverting recent Socket.IO scores', () => {
  const base = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19238',
      status: 'P',
      draw_type: 'WD',
      round_name: 'QF',
      date: '2026-12-10',
      teams: [
        { team_no: 1, score: { set1: 2, points: '30' } },
        { team_no: 2, score: { set1: 2, points: '15' } },
      ],
    },
    { tournamentName: 'PREMIER PADEL FINALS', venue: 'PALAU SANT JORDI', timezone: 'Europe/Paris' }
  );

  const now = Date.now();
  const staleRestBehindPoints = { ...base, pointsA: 1, pointsB: 1 };
  assert.equal(shouldPreserveFresherLiveScore(base, staleRestBehindPoints, now - 4000, now), true);

  const staleRestExpired = { ...base, pointsA: 1, pointsB: 1 };
  assert.equal(shouldPreserveFresherLiveScore(base, staleRestExpired, now - 30000, now), false);

  const validNextGame = { ...base, sets: [{ teamA: 3, teamB: 2 }], pointsA: 0, pointsB: 0, serving: 'B' as const };
  assert.equal(shouldPreserveFresherLiveScore(base, validNextGame, now - 4000, now), false);
});

test('buildUpcomingTournamentsList filters past stops, deduplicates slugs, sorts chronologically, and marks next stop', () => {
  const nowMs = Date.parse('2026-12-29T12:00:00.000Z');
  const list = buildUpcomingTournamentsList(
    [
      {
        id: '10',
        slug: 'finals-2026',
        name: 'PREMIER PADEL FINALS',
        city: 'BARCELONA',
        country: 'Spain',
        country_code: 'ESP',
        type: 'FINALS',
        start_date_utc: '2026-12-10T00:00:00.000Z',
        end_date_utc: '2026-12-13T00:00:00.000Z',
      },
      {
        id: '20',
        slug: 'gijon-p2-2027',
        name: 'GIJÓN P2',
        city: 'GIJÓN',
        country: 'Spain',
        country_code: 'ESP',
        type: 'P2',
        start_date_utc: '2027-03-01T00:00:00.000Z',
        end_date_utc: '2027-03-07T00:00:00.000Z',
      },
      {
        id: '19',
        slug: 'abu-dhabi-p1-2027',
        name: 'ABU DHABI P1',
        city: 'ABU DHABI',
        country: 'United Arab Emirates',
        country_code: 'UAE',
        type: 'P1',
        start_date_utc: '2027-02-15T00:00:00.000Z',
        end_date_utc: '2027-02-21T00:00:00.000Z',
      },
      {
        id: '19',
        slug: 'abu-dhabi-p1-2027',
        name: 'ABU DHABI P1',
        city: 'ABU DHABI',
        country: 'United Arab Emirates',
        country_code: 'UAE',
        venue: 'ADNEC Marina Hall',
        type: 'P1',
        start_date_utc: '2027-02-15T00:00:00.000Z',
        end_date_utc: '2027-02-21T00:00:00.000Z',
      },
    ],
    nowMs,
    'abu-dhabi-p1-2027'
  );

  assert.equal(list.length, 2);
  assert.equal(list[0].slug, 'abu-dhabi-p1-2027');
  assert.equal(list[0].isNext, true);
  assert.equal(list[0].venue, 'Adnec Marina Hall');
  assert.equal(list[1].slug, 'gijon-p2-2027');
  assert.equal(list[1].isNext, false);
});

test('buildAllTournamentsCatalog retains live, upcoming, and final stops in sorted order', () => {
  const nowMs = Date.parse('2026-12-29T12:00:00.000Z');
  const catalog = buildAllTournamentsCatalog(
    [
      {
        id: '10',
        slug: 'finals-2026',
        name: 'PREMIER PADEL FINALS',
        city: 'BARCELONA',
        country: 'Spain',
        country_code: 'ESP',
        type: 'FINALS',
        status: 'F',
        start_date_utc: '2026-12-10T00:00:00.000Z',
        end_date_utc: '2026-12-13T00:00:00.000Z',
      },
      {
        id: '11',
        slug: 'qatar-major-2026',
        name: 'QATAR MAJOR',
        city: 'DOHA',
        country: 'Qatar',
        country_code: 'QAT',
        type: 'MAJOR',
        status: 'F',
        start_date_utc: '2026-04-12T00:00:00.000Z',
        end_date_utc: '2026-04-18T00:00:00.000Z',
      },
      {
        id: '19',
        slug: 'abu-dhabi-p1-2027',
        name: 'ABU DHABI P1',
        city: 'ABU DHABI',
        country: 'United Arab Emirates',
        country_code: 'UAE',
        type: 'P1',
        start_date_utc: '2027-02-15T00:00:00.000Z',
        end_date_utc: '2027-02-21T00:00:00.000Z',
      },
      {
        id: '18',
        slug: 'holiday-cup-2026',
        name: 'HOLIDAY EXHIBITION',
        city: 'MADRID',
        country: 'Spain',
        country_code: 'ESP',
        type: 'P1',
        status: 'P',
        start_date_utc: '2026-12-28T00:00:00.000Z',
        end_date_utc: '2026-12-30T00:00:00.000Z',
      },
    ],
    nowMs,
    'abu-dhabi-p1-2027'
  );

  assert.equal(catalog.length, 4);
  // LIVE first, then UPCOMING (chronological), then FINAL (most recent first)
  assert.deepEqual(
    catalog.map((t) => [t.slug, t.status]),
    [
      ['holiday-cup-2026', 'LIVE'],
      ['abu-dhabi-p1-2027', 'UPCOMING'],
      ['finals-2026', 'FINAL'],
      ['qatar-major-2026', 'FINAL'],
    ]
  );
  assert.equal(catalog.find((t) => t.slug === 'abu-dhabi-p1-2027')?.isNext, true);
});

test('getTournamentFipPoints returns official FIP tiers and resolveOfficialBroadcastLink falls back cleanly', () => {
  assert.equal(getTournamentFipPoints('Major').winner, 2000);
  assert.equal(getTournamentFipPoints('Finals').winner, 1500);
  assert.equal(getTournamentFipPoints('P1').winner, 1000);
  assert.equal(getTournamentFipPoints('P2').winner, 500);

  const yt = resolveOfficialBroadcastLink({
    id: '1',
    slug: 'abu-dhabi-p1-2027',
    name: 'Abu Dhabi P1',
    city: 'Abu Dhabi',
    country: 'UAE',
    countryCode: 'UAE',
    category: 'P1',
    type: 'P1',
    startDateUtc: '2027-02-15T00:00:00.000Z',
    endDateUtc: '2027-02-21T00:00:00.000Z',
    broadcastType: 'youtube',
  });
  assert.equal(yt.url, 'https://www.youtube.com/@PremierPadelOfficial');

  const rb = resolveOfficialBroadcastLink({
    id: '2',
    slug: 'qatar-major',
    name: 'Qatar Major',
    city: 'Doha',
    country: 'Qatar',
    countryCode: 'QAT',
    category: 'Major',
    type: 'MAJOR',
    startDateUtc: '2027-04-01T00:00:00.000Z',
    endDateUtc: '2027-04-07T00:00:00.000Z',
    broadcastType: 'redbulltv',
    whereToWatchUrl: 'https://www.redbull.com/custom',
  });
  assert.equal(rb.url, 'https://www.redbull.com/custom');
});

test('reconcileThirdPlacePlayoffs relabels 3rd-place playoff matches using semifinal results', () => {
  const ctx = {
    tournamentName: 'Premier Padel Finals',
    venue: 'Palau Sant Jordi',
    city: 'Barcelona',
    timezone: 'Europe/Paris',
  };

  const sf1 = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19245',
      status: 'F',
      round_name: 'SF',
      draw_type: 'MD',
      date: '2026-12-12',
      winner_id: '1',
      teams: [
        {
          id: 't1',
          team_no: 1,
          score: { set1: 7, set2: 3, set3: 7 },
          players: [
            { first_name: 'Arturo', last_name: 'Coello' },
            { first_name: 'Agustin', last_name: 'Tapia' },
          ],
        },
        {
          id: 't2',
          team_no: 2,
          score: { set1: 5, set2: 6, set3: 5 },
          players: [
            { first_name: 'Franco', last_name: 'Stupaczuk' },
            { first_name: 'Jon', last_name: 'Sanz' },
          ],
        },
      ],
    },
    ctx
  );

  const sf2 = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19247',
      status: 'F',
      round_name: 'SF',
      draw_type: 'MD',
      date: '2026-12-12',
      winner_id: '1',
      teams: [
        {
          id: 't3',
          team_no: 1,
          score: { set1: 4, set2: 6, set3: 6 },
          players: [
            { first_name: 'Juan', last_name: 'Lebron' },
            { first_name: 'Leandro', last_name: 'Augsburger' },
          ],
        },
        {
          id: 't4',
          team_no: 2,
          score: { set1: 6, set2: 4, set3: 2 },
          players: [
            { first_name: 'Alejandro', last_name: 'Galan' },
            { first_name: 'Federico', last_name: 'Chingotto' },
          ],
        },
      ],
    },
    ctx
  );

  const thirdPlace = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19249',
      status: 'F',
      round_name: 'F',
      draw_type: 'MD',
      date: '2026-12-13',
      header: 'Not before 1:00 PM',
      winner_id: '2',
      teams: [
        {
          id: 't5',
          team_no: 1,
          score: { set1: 5, set2: 4 },
          players: [
            { first_name: 'Franco', last_name: 'Stupaczuk' },
            { first_name: 'Jon', last_name: 'Sanz' },
          ],
        },
        {
          id: 't6',
          team_no: 2,
          score: { set1: 7, set2: 6 },
          players: [
            { first_name: 'Alejandro', last_name: 'Galan' },
            { first_name: 'Federico', last_name: 'Chingotto' },
          ],
        },
      ],
    },
    ctx
  );

  const realFinal = mapPremierPadelMatchToPadelMatch(
    {
      match_id: '19251',
      status: 'F',
      round_name: 'F',
      draw_type: 'MD',
      date: '2026-12-13',
      header: 'Followed by',
      winner_id: '2',
      teams: [
        {
          id: 't7',
          team_no: 1,
          score: { set1: 5, set2: 7, set3: 6 },
          players: [
            { first_name: 'Arturo', last_name: 'Coello' },
            { first_name: 'Agustin', last_name: 'Tapia' },
          ],
        },
        {
          id: 't8',
          team_no: 2,
          score: { set1: 7, set2: 6, set3: 7 },
          players: [
            { first_name: 'Juan', last_name: 'Lebron' },
            { first_name: 'Leandro', last_name: 'Augsburger' },
          ],
        },
      ],
    },
    ctx
  );

  const reconciled = reconcileThirdPlacePlayoffs([sf1, sf2, thirdPlace, realFinal]);
  const outThird = reconciled.find((m) => m.id === 'pp-19249');
  const outFinal = reconciled.find((m) => m.id === 'pp-19251');

  assert.equal(outThird?.round, '3rd Place Playoff');
  assert.equal(outThird?.winner, 'B');
  assert.equal(outFinal?.round, 'Championship Final');
  assert.equal(outFinal?.winner, 'B');
});



