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

function deriveStatus(raw: RawBusPayload): BusStatus {
  const hasCoords =
    typeof raw.latitude === 'number' &&
    typeof raw.longitude === 'number' &&
    raw.latitude !== 0 &&
    raw.longitude !== 0;

  if (raw.datastatus === 4 || !hasCoords) return 'nodata';
  if ((raw.speed ?? 0) > 2) return 'moving';
  if (raw.accstatus === 1) return 'idle';
  return 'parked';
}

function formatTimeFromEpoch(epochSec?: number): string {
  if (!epochSec) return 'Live';
  const ms = epochSec > 1e12 ? epochSec : epochSec * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return 'Live';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function mapRawBusToRecord(id: string, raw: RawBusPayload): BusRecord {
  const num = String(raw.busNo || id.slice(0, 2)).padStart(2, '0');
  const status = deriveStatus(raw);
  const speedKmh = Math.max(0, Math.round(raw.speed ?? 0));

  const coord: LatLng =
    typeof raw.latitude === 'number' &&
    typeof raw.longitude === 'number' &&
    raw.latitude !== 0 &&
    raw.longitude !== 0
      ? { latitude: raw.latitude, longitude: raw.longitude }
      : MVIT_CAMPUS_COORD;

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
      ? stopNames.slice(0, 4).join(' → ')
      : `${boardingClean} → MVIT Campus`;

  const myStop = stopNames[Math.min(1, Math.max(0, stopNames.length - 1))] || 'MVIT Campus';

  const mappedStops: BusStop[] = (stopNames.length > 0
    ? stopNames.slice(0, 4)
    : [boardingClean, 'En Route', 'MVIT Campus']
  ).map((name, idx, arr) => {
    const rawS = rawStops[idx];
    const stopCoord: LatLng =
      rawS && typeof rawS.lat === 'number' && typeof rawS.lon === 'number'
        ? { latitude: rawS.lat, longitude: rawS.lon }
        : coord;
    return {
      name,
      time: etaMins > 0 ? `+${Math.max(1, idx * 4)}m` : formatTimeFromEpoch(raw.systemtime),
      state: idx === 0 ? 'passed' : idx === 1 ? 'current' : 'upcoming',
      isMyStop: idx === arr.length - 1,
      etaMins: etaMins > 0 ? Math.max(1, etaMins - (arr.length - 1 - idx) * 2) : undefined,
      coord: stopCoord,
    };
  });

  const pathCoords: LatLng[] = rawStops
    .filter((s) => typeof s.lat === 'number' && typeof s.lon === 'number')
    .map((s) => ({ latitude: s.lat as number, longitude: s.lon as number }));

  const path: LatLng[] =
    pathCoords.length > 1
      ? pathCoords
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
    next[obj.busID] = mapRawBusToRecord(obj.busID, obj as RawBusPayload);
    return next;
  }

  Object.entries(obj).forEach(([key, val]) => {
    if (val && typeof val === 'object' && ('busNo' in val || 'busID' in val || 'latitude' in val)) {
      const id = String((val as RawBusPayload).busID || key);
      next[id] = mapRawBusToRecord(id, val as RawBusPayload);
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
