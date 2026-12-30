import { LatLng } from '../data/buses';

export interface RouteStep {
  instruction: string;
  modifier?: string;
  type?: string;
  distanceMeters: number;
  roadName?: string;
}

export interface RoadRouteResult {
  coordinates: LatLng[];
  steps: RouteStep[];
  distanceKm: number;
  durationMins: number;
}

const routeCache = new Map<string, RoadRouteResult>();
const inFlight = new Map<string, Promise<RoadRouteResult>>();

function buildCacheKey(busId: string, waypoints: LatLng[]): string {
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  return `${busId}:${waypoints.length}:${first.latitude.toFixed(3)},${first.longitude.toFixed(3)}->${last.latitude.toFixed(3)},${last.longitude.toFixed(3)}`;
}

function formatStepInstruction(step: any): string {
  const type = step?.maneuver?.type || 'continue';
  const mod = step?.maneuver?.modifier || '';
  const road = step?.name ? ` onto ${step.name}` : '';

  if (type === 'depart') {
    return `Head ${mod || 'forward'}${step?.name ? ` on ${step.name}` : ''}`;
  }
  if (type === 'arrive') {
    return step?.name ? `Arrive at ${step.name}` : 'Arrive at destination';
  }
  if (type === 'turn' || type === 'end of road' || type === 'fork') {
    const dir = mod ? mod.replace(/-/g, ' ') : 'ahead';
    return `Turn ${dir}${road}`;
  }
  if (type === 'roundabout' || type === 'rotary') {
    return `Take roundabout${road}`;
  }
  return `Continue${road || ' along route'}`;
}

/**
 * Fetches a real road-following driving route + turn-by-turn steps from OSRM.
 * Caches results in memory so switching buses is instant and WebSocket ticks never spam requests.
 */
export async function fetchRoadRoute(
  busId: string,
  waypoints: LatLng[]
): Promise<RoadRouteResult> {
  const fallback: RoadRouteResult = {
    coordinates: waypoints || [],
    steps: [],
    distanceKm: 0,
    durationMins: 0,
  };
  if (!waypoints || waypoints.length < 2) return fallback;

  const cleaned: LatLng[] = [];
  for (const pt of waypoints) {
    const prev = cleaned[cleaned.length - 1];
    if (
      !prev ||
      Math.abs(pt.latitude - prev.latitude) > 0.0015 ||
      Math.abs(pt.longitude - prev.longitude) > 0.0015
    ) {
      cleaned.push(pt);
    }
  }
  if (cleaned.length < 2) return fallback;

  const sampled =
    cleaned.length <= 12
      ? cleaned
      : [
          cleaned[0],
          ...cleaned
            .slice(1, -1)
            .filter((_, idx) => idx % Math.ceil((cleaned.length - 2) / 10) === 0)
            .slice(0, 10),
          cleaned[cleaned.length - 1],
        ];

  const key = buildCacheKey(busId, sampled);
  const cached = routeCache.get(key);
  if (cached) return cached;

  const pending = inFlight.get(key);
  if (pending) return pending;

  const coordsStr = sampled
    .map((p) => `${p.longitude.toFixed(5)},${p.latitude.toFixed(5)}`)
    .join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson&steps=true`;

  const req = fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      const route = json?.routes?.[0];
      const coords: Array<[number, number]> | undefined = route?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length > 1) {
        const roadPath: LatLng[] = coords.map(([lng, lat]) => ({
          latitude: lat,
          longitude: lng,
        }));

        const rawSteps: any[] = Array.isArray(route?.legs)
          ? route.legs.flatMap((leg: any) => (Array.isArray(leg.steps) ? leg.steps : []))
          : [];

        const steps: RouteStep[] = rawSteps
          .filter((s) => s?.maneuver)
          .slice(0, 12)
          .map((s) => ({
            instruction: formatStepInstruction(s),
            modifier: s.maneuver?.modifier,
            type: s.maneuver?.type,
            distanceMeters: Math.round(s.distance ?? 0),
            roadName: s.name || undefined,
          }));

        const result: RoadRouteResult = {
          coordinates: roadPath,
          steps,
          distanceKm: Number(((route.distance ?? 0) / 1000).toFixed(1)),
          durationMins: Math.max(1, Math.round((route.duration ?? 0) / 60)),
        };
        routeCache.set(key, result);
        return result;
      }
      return fallback;
    })
    .catch(() => fallback)
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, req);
  return req;
}
