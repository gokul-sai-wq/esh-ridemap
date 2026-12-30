import { BusRecord, BusStatus, BusStop, LatLng, MVIT_CAMPUS_COORD } from '../data/buses';

export const RIDEMAP_WS_URL = 'wss://map.ridemap365.in/bus/mvit';

export interface RawStop {
  name?: string | null;
  lat?: number | null;
  lon?: number | null;
}

export interface RawBusPayload {
  busID?: string;
  busNo?: string;
  trackNumber?: string;
  platenumber?: string;
  boarding?: string;
  stops?: RawStop[];
  latitude?: number;
  longitude?: number;
  speed?: number;
  course?: number;
  accstatus?: number;
  datastatus?: number;
  driverPhone?: string | null;
  staffPhone?: string | null;
  seatCount?: number;
  battery?: number;
  busImage?: string | null;
  lastBusStop?: string | null;
  address?: string | null;
  systemtime?: number;
  isOverspeed?: boolean;
}

function formatStopName(raw?: string | null): string {
  if (!raw) return 'Stop';
  return raw
    .replace(/^\.+/, '')
    .replace(/_/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

const IDLE_TO_PARKED_MS = 10 * 60 * 1000; // 10 minutes

interface BusTelemetryState {
  idleSinceMs: number | null;
  lastCoord: LatLng | null;
  lastSampleMs: number;
}

const busTelemetryMap = new Map<string, BusTelemetryState>();

function toEpochMs(epochSec?: number): number {
  if (!epochSec || Number.isNaN(epochSec)) return Date.now();
  return epochSec > 1e12 ? epochSec : epochSec * 1000;
}

function computeSpeedAndStatus(
  id: string,
  raw: RawBusPayload,
  coord: LatLng | null
): { status: BusStatus; speedKmh: number } {
  const hasCoords =
    coord !== null &&
    coord.latitude !== 0 &&
    coord.longitude !== 0;

  if (raw.datastatus === 4 || !hasCoords || !coord) {
    return { status: 'nodata', speedKmh: 0 };
  }

  const nowMs = Date.now();
  const sampleMs = toEpochMs(raw.systemtime);
  const prev = busTelemetryMap.get(id) ?? {
    idleSinceMs: null,
    lastCoord: null,
    lastSampleMs: sampleMs,
  };

  // Calculate speed: prefer GPS speed if > 0, else derive from coordinate delta / elapsed time
  let speedKmh = Math.max(0, Math.round(raw.speed ?? 0));
  if (speedKmh === 0 && prev.lastCoord) {
    const dtHours = (nowMs - prev.lastSampleMs) / 3_600_000;
    const movedKm = haversineKm(prev.lastCoord, coord);
    if (dtHours > 0.0002 && movedKm > 0.015) {
      const derived = Math.round(movedKm / dtHours);
      if (derived <= 95) {
        speedKmh = derived;
      }
    }
  }

  // Update last known position & timestamp
  const coordMoved =
    !prev.lastCoord || haversineKm(prev.lastCoord, coord) > 0.015;
  prev.lastCoord = coord;
  if (coordMoved) {
    prev.lastSampleMs = nowMs;
  }

  // 1. Moving if speed > 2 km/h
  if (speedKmh > 2) {
    prev.idleSinceMs = null;
    busTelemetryMap.set(id, prev);
    return { status: 'moving', speedKmh };
  }

  // 2. Ignition OFF -> Parked
  if (raw.accstatus !== 1) {
    prev.idleSinceMs = null;
    busTelemetryMap.set(id, prev);
    return { status: 'parked', speedKmh: 0 };
  }

  // 3. Ignition ON & stationary -> Idle for up to 10 mins, then Parked
  if (prev.idleSinceMs === null) {
    // If last GPS update is already older than 10 mins, count from sampleMs
    prev.idleSinceMs = nowMs - sampleMs >= IDLE_TO_PARKED_MS ? sampleMs : nowMs;
  }

  const idleDurationMs = nowMs - prev.idleSinceMs;
  busTelemetryMap.set(id, prev);

  if (idleDurationMs >= IDLE_TO_PARKED_MS) {
    return { status: 'parked', speedKmh: 0 };
  }

  return { status: 'idle', speedKmh: 0 };
}

function formatTimeFromEpoch(epochSec?: number): string {
  if (!epochSec) return 'Live';
  const ms = epochSec > 1e12 ? epochSec : epochSec * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return 'Live';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function headingToCompass(deg?: number): string {
  if (typeof deg !== 'number' || Number.isNaN(deg)) return 'N';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
}

// Known Pondicherry / Tamil Nadu stop coordinates so routes render accurately even when WS stop lat/lon is null
const KNOWN_STOP_COORDS: Array<[string, LatLng]> = [
  ['mvit', MVIT_CAMPUS_COORD],
  ['mit', MVIT_CAMPUS_COORD],
  ['kalitheerthalkuppam', MVIT_CAMPUS_COORD],
  ['madagadipet', { latitude: 11.9195, longitude: 79.6345 }],
  ['thirubuvanai', { latitude: 11.919, longitude: 79.653 }],
  ['villianur', { latitude: 11.9135, longitude: 79.7565 }],
  ['villiyanur', { latitude: 11.9135, longitude: 79.7565 }],
  ['moolakulam', { latitude: 11.9285, longitude: 79.782 }],
  ['reddiarpalayam', { latitude: 11.9305, longitude: 79.791 }],
  ['pavazha', { latitude: 11.9325, longitude: 79.7945 }],
  ['nellithope', { latitude: 11.9336, longitude: 79.7964 }],
  ['indira gandhi', { latitude: 11.9332, longitude: 79.8035 }],
  ['ig square', { latitude: 11.9332, longitude: 79.8035 }],
  ['sunway', { latitude: 11.9345, longitude: 79.8075 }],
  ['odian salai', { latitude: 11.934, longitude: 79.8215 }],
  ['newbusstand', { latitude: 11.9315, longitude: 79.814 }],
  ['new bus stand', { latitude: 11.9315, longitude: 79.814 }],
  ['bus stand', { latitude: 11.9315, longitude: 79.814 }],
  ['kamatchi', { latitude: 11.9338, longitude: 79.817 }],
  ['marapalam', { latitude: 11.9225, longitude: 79.8175 }],
  ['ariyankuppam', { latitude: 11.9035, longitude: 79.8145 }],
  ['ariankuppam', { latitude: 11.9035, longitude: 79.8145 }],
  ['murungapakkam', { latitude: 11.9155, longitude: 79.812 }],
  ['thavalakuppam', { latitude: 11.884, longitude: 79.807 }],
  ['kirumampakkam', { latitude: 11.855, longitude: 79.799 }],
  ['kattukuppam', { latitude: 11.832, longitude: 79.789 }],
  ['bahour', { latitude: 11.8065, longitude: 79.7445 }],
  ['cuddalore', { latitude: 11.748, longitude: 79.7714 }],
  ['nellikuppam', { latitude: 11.773, longitude: 79.676 }],
  ['panruti', { latitude: 11.7745, longitude: 79.5535 }],
  ['neyveli', { latitude: 11.598, longitude: 79.486 }],
  ['villupuram', { latitude: 11.9401, longitude: 79.4861 }],
  ['valavanur', { latitude: 11.922, longitude: 79.566 }],
  ['tindivanam', { latitude: 12.2305, longitude: 79.6505 }],
  ['rainbow', { latitude: 11.9465, longitude: 79.812 }],
  ['nathan', { latitude: 11.9435, longitude: 79.814 }],
  ['jipmer', { latitude: 11.9535, longitude: 79.798 }],
  ['gorimedu', { latitude: 11.961, longitude: 79.796 }],
  ['lawspet', { latitude: 11.9555, longitude: 79.82 }],
  ['saradham', { latitude: 11.9465, longitude: 79.823 }],
  ['muthialpet', { latitude: 11.952, longitude: 79.8325 }],
  ['kottakuppam', { latitude: 11.968, longitude: 79.839 }],
  ['aurov', { latitude: 12.0068, longitude: 79.8105 }],
  ['kalapet', { latitude: 12.028, longitude: 79.854 }],
  ['marakkanam', { latitude: 12.198, longitude: 79.946 }],
  ['sedarapet', { latitude: 11.999, longitude: 79.754 }],
  ['sedharapet', { latitude: 11.999, longitude: 79.754 }],
  ['karasur', { latitude: 11.982, longitude: 79.742 }],
  ['saram', { latitude: 11.9415, longitude: 79.8145 }],
  ['korkadu', { latitude: 11.869, longitude: 79.687 }],
  ['mangalam', { latitude: 11.894, longitude: 79.696 }],
  ['katterikuppam', { latitude: 11.955, longitude: 79.686 }],
  ['koodapakkam', { latitude: 11.936, longitude: 79.742 }],
  ['killyanur', { latitude: 12.062, longitude: 79.776 }],
  ['vanur', { latitude: 12.022, longitude: 79.724 }],
  ['mudaliarpet', { latitude: 11.9205, longitude: 79.8075 }],
  ['white town', { latitude: 11.9315, longitude: 79.835 }],
  ['rock beach', { latitude: 11.9315, longitude: 79.835 }],
];

function resolveStopCoord(name: string): LatLng | null {
  const lower = name.toLowerCase();
  for (const [key, coord] of KNOWN_STOP_COORDS) {
    if (lower.includes(key)) return coord;
  }
  return null;
}

export function mapRawBusToRecord(
  id: string,
  raw: RawBusPayload,
  prevBus?: BusRecord
): BusRecord {
  const num = String(raw.busNo || id.slice(0, 2)).padStart(2, '0');
  const rawCoord: LatLng | null =
    typeof raw.latitude === 'number' &&
    typeof raw.longitude === 'number' &&
    raw.latitude !== 0 &&
    raw.longitude !== 0
      ? { latitude: raw.latitude, longitude: raw.longitude }
      : null;

  const { status, speedKmh } = computeSpeedAndStatus(id, raw, rawCoord);
  const coord: LatLng = rawCoord || MVIT_CAMPUS_COORD;

  const distKm = Number(haversineKm(coord, MVIT_CAMPUS_COORD).toFixed(1));
  const effectiveSpeed = speedKmh > 5 ? speedKmh : 28;
  const etaMins =
    status === 'moving'
      ? Math.max(1, Math.round((distKm / effectiveSpeed) * 60))
      : status === 'idle'
        ? Math.max(2, Math.round((distKm / 25) * 60))
        : 0;

  const rawStops = Array.isArray(raw.stops) ? raw.stops : [];
  const stopNames = rawStops
    .map((s) => formatStopName(s.name))
    .filter((n) => n && n !== 'Stop');

  const firstStop = stopNames[0] || 'Origin';
  const boardingClean = (raw.boarding || 'MVIT Route')
    .replace(/\s*-\s*MIT/i, '')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const routeName =
    stopNames.length > 0
      ? `${firstStop} • ${boardingClean}`
      : `${boardingClean} Route`;

  const stopsShort =
    stopNames.length > 0
      ? stopNames.join(' → ')
      : `${boardingClean} → MVIT Campus`;

  const myStop = stopNames[Math.min(1, Math.max(0, stopNames.length - 1))] || 'MVIT Campus';

  const mappedStops: BusStop[] = (stopNames.length > 0
    ? stopNames
    : [boardingClean, 'En Route', 'MVIT Campus']
  ).map((name, idx, arr) => {
    const rawS = rawStops[idx];
    const resolved = resolveStopCoord(name);
    const stopCoord: LatLng =
      rawS && typeof rawS.lat === 'number' && typeof rawS.lon === 'number'
        ? { latitude: rawS.lat, longitude: rawS.lon }
        : resolved || coord;
    return {
      name,
      time: etaMins > 0 ? `+${Math.max(1, idx * 4)}m` : formatTimeFromEpoch(raw.systemtime),
      state: idx === 0 ? 'passed' : idx === 1 ? 'current' : 'upcoming',
      isMyStop: idx === Math.min(1, arr.length - 1),
      etaMins: etaMins > 0 ? Math.max(1, etaMins - (arr.length - 1 - idx) * 2) : undefined,
      coord: stopCoord,
    };
  });

  const resolvedRouteCoords: LatLng[] = mappedStops
    .map((s) => s.coord)
    .filter((c, i, arr) => {
      if (i === 0) return true;
      const prev = arr[i - 1];
      return (
        Math.abs(c.latitude - prev.latitude) > 0.001 ||
        Math.abs(c.longitude - prev.longitude) > 0.001
      );
    });

  // Always include MVIT Campus at the end of the route polyline
  const lastStopCoord = resolvedRouteCoords[resolvedRouteCoords.length - 1];
  if (
    !lastStopCoord ||
    haversineKm(lastStopCoord, MVIT_CAMPUS_COORD) > 0.3
  ) {
    resolvedRouteCoords.push(MVIT_CAMPUS_COORD);
  }

  // Build a real-time GPS breadcrumb trail as live WebSocket coordinates arrive
  const prevTrail = prevBus?.path && prevBus.path.length > 0 ? prevBus.path : [];
  const lastPoint = prevTrail[prevTrail.length - 1];
  const coordChanged =
    !lastPoint ||
    Math.abs(lastPoint.latitude - coord.latitude) > 0.00005 ||
    Math.abs(lastPoint.longitude - coord.longitude) > 0.00005;

  const liveTrail =
    status !== 'nodata'
      ? coordChanged
        ? [...prevTrail.slice(-24), coord]
        : prevTrail
      : prevTrail;

  const path: LatLng[] =
    resolvedRouteCoords.length > 1
      ? resolvedRouteCoords
      : liveTrail.length > 1
        ? liveTrail
        : distKm > 0.15
          ? [coord, MVIT_CAMPUS_COORD]
          : [coord];

  const etaClock =
    etaMins > 0
      ? new Date(Date.now() + etaMins * 60_000).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })
      : '—';

  return {
    id,
    number: num,
    label: `Bus ${num}`,
    routeName,
    plate: raw.platenumber || raw.trackNumber || `MVIT-${num}`,
    status,
    speedKmh,
    distanceKm: distKm,
    etaMins,
    etaClock,
    departedText:
      status === 'moving'
        ? `Live GPS • Updated ${formatTimeFromEpoch(raw.systemtime)}`
        : status === 'idle'
          ? `Engine On (Idle) • ${formatTimeFromEpoch(raw.systemtime)}`
          : status === 'nodata'
            ? 'GPS signal unavailable'
            : distKm < 0.6
              ? 'Parked at MVIT Campus'
              : `Parked • ${distKm} km from campus`,
    totalStops: Math.max(stopNames.length, mappedStops.length),
    stopsShort,
    myStop,
    driverName: raw.driverPhone ? `Driver (${raw.driverPhone})` : 'MVIT Transport',
    driverPhone: raw.driverPhone || raw.staffPhone || '+91 94432 10845',
    heading: raw.course ?? 0,
    coordinate: coord,
    path,
    stops: mappedStops,
    locationText:
      raw.address ||
      raw.lastBusStop ||
      (distKm < 0.6 ? 'MVIT Campus' : `${distKm} km from MVIT`),
    busImage: raw.busImage || undefined,
    seatCount: raw.seatCount,
    battery: typeof raw.battery === 'number' ? raw.battery : undefined,
    accOn: raw.accstatus === 1,
    isOverspeed: Boolean(raw.isOverspeed),
    compassDir: headingToCompass(raw.course),
    lastUpdatedText: formatTimeFromEpoch(raw.systemtime),
  };
}

export function parseBusSnapshot(
  rawJson: unknown,
  existingMap: Record<string, BusRecord> = {}
): Record<string, BusRecord> {
  if (!rawJson || typeof rawJson !== 'object') return existingMap;
  const next = { ...existingMap };
  const obj = rawJson as Record<string, any>;

  if (typeof obj.busID === 'string') {
    next[obj.busID] = mapRawBusToRecord(obj.busID, obj as RawBusPayload, existingMap[obj.busID]);
    return next;
  }

  Object.entries(obj).forEach(([key, val]) => {
    if (val && typeof val === 'object' && ('busNo' in val || 'busID' in val || 'latitude' in val)) {
      const id = String((val as RawBusPayload).busID || key);
      next[id] = mapRawBusToRecord(id, val as RawBusPayload, existingMap[id]);
    }
  });

  return next;
}

export function sortBuses(busMap: Record<string, BusRecord>): BusRecord[] {
  return Object.values(busMap).sort((a, b) => {
    // Moving buses first, then idle, then parked, then nodata, then by bus number
    const rank = (s: BusStatus) =>
      s === 'moving' ? 0 : s === 'idle' ? 1 : s === 'parked' ? 2 : 3;
    const diff = rank(a.status) - rank(b.status);
    if (diff !== 0) return diff;
    return Number(a.number) - Number(b.number);
  });
}
