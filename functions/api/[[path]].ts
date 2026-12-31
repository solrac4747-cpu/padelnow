import {
  getActiveMatchesSnapshot,
  getTournamentCalendar,
  getTournamentMatchesBySlug,
  jsonResponse,
  verifyCallerAccess,
  type PagesEnv,
} from './_shared.ts';

interface EventContext {
  request: Request;
  env: PagesEnv;
  params: { path?: string | string[] };
}

export async function onRequest(context: EventContext): Promise<Response> {
  const { request, env, params } = context;
  const url = new URL(request.url);
  const pathSegments = Array.isArray(params.path)
    ? params.path
    : params.path
      ? [params.path]
      : [];
  const subPath = '/' + pathSegments.join('/');
  const method = request.method.toUpperCase();

  try {
    // Public health check
    if (subPath === '/health' && method === 'GET') {
      return jsonResponse({
        ok: true,
        service: 'PadelPulse',
        runtime: 'cloudflare-pages-functions',
        serverTime: Date.now(),
      });
    }

    // All other /api routes require a valid, approved Firebase ID token
    const access = await verifyCallerAccess(request, env, subPath.startsWith('/debug/'));
    if (!access.ok) {
      return jsonResponse({ error: access.error }, access.statusCode);
    }

    // GET /api/tournaments
    if (subPath === '/tournaments' && method === 'GET') {
      const force = url.searchParams.get('force') === '1' || url.searchParams.get('force') === 'true';
      const calendar = await getTournamentCalendar(force);
      return jsonResponse({
        ...calendar,
        serverTime: Date.now(),
      });
    }

    // GET /api/tournaments/:slug/matches
    const matchesMatch = /^\/tournaments\/([a-z0-9_-]+)\/matches$/i.exec(subPath);
    if (matchesMatch && method === 'GET') {
      const slug = matchesMatch[1].toLowerCase();
      const calendar = await getTournamentCalendar(false);
      const catalogEntry =
        calendar.tournamentsCatalog.find((t) => t.slug === slug) ??
        calendar.upcomingTournaments.find((t) => t.slug === slug);
      try {
        const matches = await getTournamentMatchesBySlug(slug, catalogEntry, 16);
        return jsonResponse({ slug, matches });
      } catch (err) {
        console.warn(`[PadelPulse CF] matches fetch failed for ${slug}:`, err);
        return jsonResponse(
          { slug, matches: [], error: err instanceof Error ? err.message : 'fetch_failed' },
          502
        );
      }
    }

    // GET /api/matches
    if (subPath === '/matches' && method === 'GET') {
      const snapshot = await getActiveMatchesSnapshot(false);
      return jsonResponse({
        matches: snapshot.matches,
        upcomingTournaments: snapshot.upcomingTournaments,
        tournamentsCatalog: snapshot.tournamentsCatalog,
        autoLiveEnabled: true,
        serverTime: Date.now(),
      });
    }

    // POST /api/sync
    if (subPath === '/sync' && method === 'POST') {
      let force = false;
      try {
        const body = (await request.json()) as { force?: boolean };
        force = body?.force === true;
      } catch {
        // ignore empty body
      }
      const snapshot = await getActiveMatchesSnapshot(force);
      return jsonResponse({
        matches: snapshot.matches,
        upcomingTournaments: snapshot.upcomingTournaments,
        tournamentsCatalog: snapshot.tournamentsCatalog,
        autoLiveEnabled: true,
        serverTime: Date.now(),
      });
    }

    // GET /api/stream (single snapshot SSE event compatible with Cloudflare Workers)
    if (subPath === '/stream' && method === 'GET') {
      const snapshot = await getActiveMatchesSnapshot(false);
      const payload = JSON.stringify({
        matches: snapshot.matches,
        upcomingTournaments: snapshot.upcomingTournaments,
        tournamentsCatalog: snapshot.tournamentsCatalog,
        autoLiveEnabled: true,
        serverTime: Date.now(),
      });
      return new Response(`event: snapshot\ndata: ${payload}\n\n`, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
        },
      });
    }

    // POST /api/stream/toggle
    if (subPath === '/stream/toggle' && method === 'POST') {
      const snapshot = await getActiveMatchesSnapshot(false);
      return jsonResponse({
        matches: snapshot.matches,
        upcomingTournaments: snapshot.upcomingTournaments,
        tournamentsCatalog: snapshot.tournamentsCatalog,
        autoLiveEnabled: true,
        serverTime: Date.now(),
      });
    }

    return jsonResponse({ error: 'not_found', path: subPath }, 404);
  } catch (err) {
    console.error('[PadelPulse CF] Unhandled error:', err);
    return jsonResponse(
      { error: 'internal_error', message: err instanceof Error ? err.message : String(err) },
      500
    );
  }
}
