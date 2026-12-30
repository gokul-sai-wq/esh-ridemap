import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BusRecord, LatLng, MVIT_CAMPUS_COORD } from '../data/buses';
import { Colors } from '../theme/colors';
import { MapCommand } from './StyledMapCanvas';
import { useRideMap } from '../context/RideMapContext';
import { fetchRoadRoute, RouteStep } from '../services/roadRouting';

interface LiveMapViewProps {
  buses: BusRecord[];
  selectedBusId: string;
  onSelectBus: (id: string) => void;
  mapStyle: 'standard' | 'satellite';
  mapCommand: MapCommand | null;
  followBus?: boolean;
  onUserPan?: () => void;
  onRouteSteps?: (steps: RouteStep[]) => void;
}

declare global {
  interface Window {
    google?: any;
    L?: any;
    gm_authFailure?: () => void;
  }
}

const GOOGLE_LIGHT_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f3f6fa' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#dfefe1' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#cfd8e3' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f3e5c8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfe4f7' }] },
];

const GOOGLE_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1b1f26' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1b1f26' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1c2b21' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2b313c' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3b4252' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#101826' }] },
];

const LEAFLET_JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';

// Free, reliable OpenStreetMap street tiles (no API key required) + Esri Satellite tiles
const STANDARD_TILE_URL =
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const INITIAL_CENTER: [number, number] = [11.9227, 79.6269];
const INITIAL_ZOOM = 17;

export const LiveMapView: React.FC<LiveMapViewProps> = ({
  buses,
  selectedBusId,
  onSelectBus,
  mapStyle,
  mapCommand,
  followBus = true,
  onUserPan,
  onRouteSteps,
}) => {
  const { isDarkMode, userLocation, commuteDirection } = useRideMap();
  const googleApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gmapRef = useRef<any>(null);
  const gOverlaysRef = useRef<any[]>([]);
  const lmapRef = useRef<any>(null);
  const lTileRef = useRef<any>(null);
  const lRouteGroupRef = useRef<any>(null);
  const lBusMarkersRef = useRef<Map<string, any>>(new Map());
  const lBusAnimsRef = useRef<Map<string, number>>(new Map());
  const lastCenteredBusRef = useRef<string | null>(null);
  const onUserPanRef = useRef(onUserPan);
  const onRouteStepsRef = useRef(onRouteSteps);
  onUserPanRef.current = onUserPan;
  onRouteStepsRef.current = onRouteSteps;

  const [googleReady, setGoogleReady] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const [leafletReady, setLeafletReady] = useState(false);
  const [roadPathState, setRoadPathState] = useState<{ busId: string; coords: LatLng[] }>({
    busId: '',
    coords: [],
  });
  const onSelectBusRef = useRef(onSelectBus);
  onSelectBusRef.current = onSelectBus;

  const useGoogle = Boolean(googleApiKey) && !googleFailed;

  const activeBusForRoute = buses.find((b) => b.id === selectedBusId) || buses[0];
  const activeRouteKey = activeBusForRoute
    ? `${activeBusForRoute.id}:${activeBusForRoute.path?.length ?? 0}`
    : '';

  // Resolve real road-snapped driving geometry + turn-by-turn steps strictly for the selected bus
  useEffect(() => {
    let cancelled = false;
    const busId = activeBusForRoute?.id || '';
    // Clear previous bus's route immediately so no stale route ever flashes when switching buses
    setRoadPathState({ busId, coords: [] });
    if (!activeBusForRoute?.path || activeBusForRoute.path.length < 2) {
      onRouteStepsRef.current?.([]);
      return;
    }
    fetchRoadRoute(busId, activeBusForRoute.path).then((res) => {
      if (!cancelled) {
        setRoadPathState({ busId, coords: res.coordinates });
        onRouteStepsRef.current?.(res.steps);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeRouteKey]);

  // Load Google Maps JS API if key is provided; otherwise load Leaflet for a real interactive street map
  useEffect(() => {
    if (useGoogle) {
      window.gm_authFailure = () => {
        setGoogleFailed(true);
      };
      if (window.google?.maps) {
        setGoogleReady(true);
        return;
      }
      const existing = document.querySelector('script[data-ridemap-gmaps="true"]');
      if (existing) {
        existing.addEventListener('load', () => setGoogleReady(true));
        return;
      }
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${googleApiKey}&libraries=geometry`;
      script.async = true;
      script.defer = true;
      script.dataset.ridemapGmaps = 'true';
      script.onload = () => setGoogleReady(true);
      script.onerror = () => setGoogleFailed(true);
      document.head.appendChild(script);
      return;
    }

    // Load Leaflet CSS + custom RideMap marker styles once
    if (!document.getElementById('ridemap-leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'ridemap-leaflet-css';
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS_URL;
      document.head.appendChild(link);
    }

    if (!document.getElementById('ridemap-leaflet-marker-style')) {
      const style = document.createElement('style');
      style.id = 'ridemap-leaflet-marker-style';
      style.textContent = `
        .leaflet-container {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
          background: #eef3f7;
        }
        .rm-google-look .leaflet-tile-pane {
          filter: saturate(0.78) hue-rotate(-6deg) brightness(1.03) contrast(0.96);
        }
        .rm-dark-tiles .leaflet-tile-pane {
          filter: invert(100%) hue-rotate(180deg) brightness(92%) contrast(90%);
        }
        .rm-bus-marker {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          padding: 4px 9px 4px 6px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 800;
          color: #111827;
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.22);
          cursor: pointer;
          will-change: transform;
          transition: transform 0.15s ease, box-shadow 0.2s ease;
        }
        .rm-bus-marker:hover {
          transform: scale(1.07);
        }
        .rm-bus-marker.moving {
          border-color: #1da955;
        }
        .rm-bus-marker.active {
          background: #84db18;
          color: #111827;
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 5px rgba(132, 219, 24, 0.35), 0 5px 14px rgba(15, 23, 42, 0.3);
          transform: scale(1.1);
        }
        .rm-bus-svg {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .rm-nav-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          border-radius: 9px;
          background: #111827;
          color: #84db18;
          transition: transform 0.65s ease-out;
        }
        .rm-user-dot-wrap {
          position: relative;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .rm-user-halo {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.25);
        }
        .rm-user-dot {
          width: 12px;
          height: 12px;
          border-radius: 6px;
          background: #2563eb;
          border: 2.5px solid #ffffff;
          box-shadow: 0 2px 6px rgba(37, 99, 235, 0.45);
        }
        .rm-campus-pin {
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translate(-50%, -50%);
        }
        .rm-campus-dot {
          width: 28px;
          height: 28px;
          border-radius: 14px;
          background: #334155;
          border: 2.5px solid #ffffff;
          box-shadow: 0 3px 10px rgba(15,23,42,0.24);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 13px;
        }
        .rm-campus-label {
          margin-top: 3px;
          padding: 1px 6px;
          border-radius: 6px;
          background: rgba(255,255,255,0.92);
          font-size: 10.5px;
          font-weight: 800;
          color: #0f172a;
          white-space: nowrap;
          box-shadow: 0 1px 4px rgba(15,23,42,0.12);
        }
        .rm-dest-pin {
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translate(-50%, -88%);
        }
        .rm-dest-dot {
          width: 30px;
          height: 30px;
          border-radius: 15px 15px 15px 3px;
          transform: rotate(-45deg);
          background: #ef4444;
          border: 2.5px solid #ffffff;
          box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.25), 0 4px 12px rgba(15,23,42,0.32);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .rm-dest-inner {
          transform: rotate(45deg);
          color: #ffffff;
          font-size: 13px;
          line-height: 1;
        }
        .rm-dest-label {
          margin-top: 6px;
          padding: 2px 8px;
          border-radius: 999px;
          background: #ef4444;
          color: #ffffff;
          font-size: 10.5px;
          font-weight: 800;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.38);
          border: 1.5px solid #ffffff;
        }
      `;
      document.head.appendChild(style);
    }

    if (window.L) {
      setLeafletReady(true);
      return;
    }

    const existing = document.querySelector('script[data-ridemap-leaflet="true"]');
    if (existing) {
      existing.addEventListener('load', () => setLeafletReady(true));
      return;
    }

    const script = document.createElement('script');
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.defer = true;
    script.dataset.ridemapLeaflet = 'true';
    script.onload = () => setLeafletReady(true);
    document.head.appendChild(script);
  }, [useGoogle, googleApiKey]);

  // --- GOOGLE MAPS MODE (when EXPO_PUBLIC_GOOGLE_MAPS_API_KEY is set) ---
  useEffect(() => {
    if (!useGoogle || !googleReady || !containerRef.current || !window.google?.maps) return;
    const gmaps = window.google.maps;

    if (!gmapRef.current) {
      gmapRef.current = new gmaps.Map(containerRef.current, {
        center: { lat: INITIAL_CENTER[0], lng: INITIAL_CENTER[1] },
        zoom: INITIAL_ZOOM,
        minZoom: 9,
        maxZoom: 20,
        disableDefaultUI: true,
        gestureHandling: 'greedy',
        scrollwheel: true,
        styles: isDarkMode ? GOOGLE_DARK_STYLE : [],
        mapTypeId: mapStyle === 'satellite' ? 'hybrid' : 'roadmap',
      });
      const trafficLayer = new gmaps.TrafficLayer();
      trafficLayer.setMap(gmapRef.current);
      gmapRef.current.addListener('dragstart', () => {
        onUserPanRef.current?.();
      });
    } else {
      gmapRef.current.setOptions({
        mapTypeId: mapStyle === 'satellite' ? 'hybrid' : 'roadmap',
        styles:
          mapStyle === 'standard'
            ? isDarkMode
              ? GOOGLE_DARK_STYLE
              : []
            : [],
      });
    }

    gOverlaysRef.current.forEach((o) => o.setMap(null));
    gOverlaysRef.current = [];

    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];
    const displayRoute =
      roadPathState.busId === activeBus?.id && roadPathState.coords.length > 1
        ? roadPathState.coords
        : activeBus?.path || [];
    if (displayRoute.length > 1) {
      const pathCoords = displayRoute.map((p) => ({ lat: p.latitude, lng: p.longitude }));
      const halo = new gmaps.Polyline({
        path: pathCoords,
        geodesic: true,
        strokeColor: Colors.lime,
        strokeOpacity: 0.28,
        strokeWeight: 11,
      });
      const line = new gmaps.Polyline({
        path: pathCoords,
        geodesic: true,
        strokeColor: Colors.lime,
        strokeOpacity: 1,
        strokeWeight: 5,
      });
      halo.setMap(gmapRef.current);
      line.setMap(gmapRef.current);
      gOverlaysRef.current.push(halo, line);
    }

    const campus = new gmaps.Marker({
      position: { lat: MVIT_CAMPUS_COORD.latitude, lng: MVIT_CAMPUS_COORD.longitude },
      map: gmapRef.current,
      title: 'MVIT Campus (Kalitheerthalkuppam)',
      label: {
        text: 'MVIT',
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: '10px',
      },
      icon: {
        path: gmaps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#334155',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
      },
    });
    gOverlaysRef.current.push(campus);

    // User's live blue GPS dot on Google Maps
    if (userLocation) {
      const userDot = new gmaps.Marker({
        position: { lat: userLocation.latitude, lng: userLocation.longitude },
        map: gmapRef.current,
        title: 'Your Location',
        zIndex: 900,
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: '#2563EB',
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 2.5,
        },
      });
      gOverlaysRef.current.push(userDot);
    }

    buses
      .filter((b) => b.status !== 'nodata')
      .forEach((bus) => {
        const selected = bus.id === selectedBusId;
        const marker = new gmaps.Marker({
          position: { lat: bus.coordinate.latitude, lng: bus.coordinate.longitude },
          map: gmapRef.current,
          title: `${bus.label} • ${bus.routeName}`,
          zIndex: selected ? 1000 : 100,
          label: {
            text: bus.number,
            color: '#111827',
            fontWeight: '800',
            fontSize: '11px',
          },
          icon: {
            path: 'M -18 -11 H 18 A 11 11 0 0 1 29 0 A 11 11 0 0 1 18 11 H -18 A 11 11 0 0 1 -29 0 A 11 11 0 0 1 -18 -11 Z',
            fillColor: selected ? Colors.lime : '#FFFFFF',
            fillOpacity: 1,
            strokeColor: selected ? '#FFFFFF' : bus.status === 'moving' ? Colors.emerald : '#CBD5E1',
            strokeWeight: selected ? 2.5 : 1.5,
            scale: 1,
            anchor: new gmaps.Point(0, 0),
            labelOrigin: new gmaps.Point(0, 0),
          },
        });
        marker.addListener('click', () => onSelectBusRef.current(bus.id));
        gOverlaysRef.current.push(marker);
      });
  }, [useGoogle, googleReady, mapStyle, isDarkMode, selectedBusId, buses, roadPathState, userLocation]);

  // --- REAL INTERACTIVE LEAFLET STREET MAP MODE (works immediately, ZERO API key needed!) ---
  useEffect(() => {
    if (useGoogle || !leafletReady || !containerRef.current || !window.L) return;
    const L = window.L;

    if (!lmapRef.current) {
      lmapRef.current = L.map(containerRef.current, {
        center: INITIAL_CENTER,
        zoom: INITIAL_ZOOM,
        minZoom: 8,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        touchZoom: true,
        dragging: true,
      });

      lTileRef.current = L.tileLayer(
        mapStyle === 'satellite' ? SATELLITE_TILE_URL : STANDARD_TILE_URL,
        { maxZoom: 19 }
      ).addTo(lmapRef.current);

      lRouteGroupRef.current = L.layerGroup().addTo(lmapRef.current);

      lmapRef.current.on('dragstart', () => {
        onUserPanRef.current?.();
      });

      // Ensure map fits exact container size cleanly
      setTimeout(() => {
        lmapRef.current?.invalidateSize?.();
      }, 150);
    } else if (lTileRef.current) {
      const nextUrl = mapStyle === 'satellite' ? SATELLITE_TILE_URL : STANDARD_TILE_URL;
      lTileRef.current.setUrl(nextUrl);
    }

    const containerEl = lmapRef.current.getContainer?.();
    if (containerEl) {
      if (isDarkMode && mapStyle === 'standard') {
        containerEl.classList.remove('rm-google-look');
        containerEl.classList.add('rm-dark-tiles');
        containerEl.style.background = '#14171a';
      } else if (mapStyle === 'standard') {
        containerEl.classList.remove('rm-dark-tiles');
        containerEl.classList.add('rm-google-look');
        containerEl.style.background = '#eef3f7';
      } else {
        containerEl.classList.remove('rm-dark-tiles');
        containerEl.classList.remove('rm-google-look');
        containerEl.style.background = '#14171a';
      }
    }

    const routeGroup = lRouteGroupRef.current;
    routeGroup.clearLayers();

    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];
    const displayRoute =
      roadPathState.busId === activeBus?.id && roadPathState.coords.length > 1
        ? roadPathState.coords
        : activeBus?.path || [];

    // Resolve destination depending on commute direction (to MVIT vs from MVIT to final stop)
    const getDestination = (bus: BusRecord | undefined) => {
      if (!bus) return null;
      if (commuteDirection === 'to_college') {
        return { coord: MVIT_CAMPUS_COORD, label: 'MVIT Campus' };
      }
      const firstStop = bus.stops?.[0];
      if (firstStop && firstStop.coord) {
        return { coord: firstStop.coord, label: firstStop.name };
      }
      return displayRoute.length > 1
        ? { coord: displayRoute[0], label: bus.routeName.split('•')[0].trim() }
        : { coord: MVIT_CAMPUS_COORD, label: 'MVIT Campus' };
    };
    const destInfo = getDestination(activeBus);

    // Split route into already-traveled vs remaining live route toward destination
    const splitIndex = (() => {
      if (!activeBus || displayRoute.length < 2 || activeBus.status !== 'moving') return 0;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < displayRoute.length; i++) {
        const dLat = displayRoute[i].latitude - activeBus.coordinate.latitude;
        const dLng = displayRoute[i].longitude - activeBus.coordinate.longitude;
        const d2 = dLat * dLat + dLng * dLng;
        if (d2 < bestDist) {
          bestDist = d2;
          bestIdx = i;
        }
      }
      return bestIdx;
    })();

    // Glowing RideMap lime road-snapped route polyline for the selected bus (traveled vs remaining)
    if (displayRoute.length > 1) {
      if (splitIndex > 0) {
        const traveledCoords = displayRoute
          .slice(0, splitIndex + 1)
          .map((p) => [p.latitude, p.longitude]);
        L.polyline(traveledCoords, {
          color: '#64748B',
          weight: 4,
          opacity: 0.72,
          dashArray: '6 8',
          lineCap: 'round',
        }).addTo(routeGroup);
      }

      const activeCoords = displayRoute
        .slice(Math.max(0, splitIndex))
        .map((p) => [p.latitude, p.longitude]);

      if (activeCoords.length > 1) {
        L.polyline(activeCoords, {
          color: Colors.lime,
          weight: 13,
          opacity: 0.32,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(routeGroup);
        L.polyline(activeCoords, {
          color: Colors.lime,
          weight: 5.5,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(routeGroup);
      }

      // Draw stop dots at the bus's actual stop waypoints
      (activeBus?.path || []).forEach((pt) => {
        L.circleMarker([pt.latitude, pt.longitude], {
          radius: 4.5,
          fillColor: '#ffffff',
          color: Colors.emerald,
          weight: 2,
          fillOpacity: 1,
        }).addTo(routeGroup);
      });
    }

    // Highlight Destination in a distinct vibrant coral-red pin + pill badge
    if (destInfo) {
      const destIcon = L.divIcon({
        className: '',
        html: `<div class="rm-dest-pin"><div class="rm-dest-dot"><span class="rm-dest-inner">⚑</span></div><div class="rm-dest-label">DEST: ${destInfo.label}</div></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([destInfo.coord.latitude, destInfo.coord.longitude], {
        icon: destIcon,
        zIndexOffset: 850,
      }).addTo(routeGroup);
    }

    // Real MVIT Campus marker (Kalitheerthalkuppam, Puducherry)
    if (commuteDirection !== 'to_college') {
      const campusIcon = L.divIcon({
        className: '',
        html: `<div class="rm-campus-pin"><div class="rm-campus-dot">🎓</div><div class="rm-campus-label">MVIT Campus</div></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([MVIT_CAMPUS_COORD.latitude, MVIT_CAMPUS_COORD.longitude], {
        icon: campusIcon,
        zIndexOffset: 200,
      }).addTo(routeGroup);
    }

    // User's live blue GPS dot (Google Maps style)
    if (userLocation) {
      const userIcon = L.divIcon({
        className: '',
        html: `<div class="rm-user-dot-wrap"><div class="rm-user-halo"></div><div class="rm-user-dot"></div></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker([userLocation.latitude, userLocation.longitude], {
        icon: userIcon,
        zIndexOffset: 900,
      }).addTo(routeGroup);
    }

    const busSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/></svg>`;
    const navArrowSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>`;

    const liveBuses = buses.filter((b) => b.status !== 'nodata');
    const activeIds = new Set(liveBuses.map((b) => b.id));

    // Remove markers no longer in live list
    lBusMarkersRef.current.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        const raf = lBusAnimsRef.current.get(id);
        if (raf) cancelAnimationFrame(raf);
        lBusAnimsRef.current.delete(id);
        marker.remove();
        lBusMarkersRef.current.delete(id);
      }
    });

    // Update existing markers smoothly (60fps glide + live directional heading rotation)
    liveBuses.forEach((bus) => {
      const isSelected = bus.id === selectedBusId;
      const isMoving = bus.status === 'moving';
      const heading = Math.round(bus.heading ?? 0);
      const navHtml = isSelected
        ? `<span class="rm-nav-arrow" style="transform: rotate(${heading}deg)">${navArrowSvg}</span>`
        : '';
      const nextHtml = `<div class="rm-bus-marker ${isMoving ? 'moving' : ''} ${isSelected ? 'active' : ''}">${navHtml}<span class="rm-bus-svg">${busSvg}</span><span>${bus.number}</span></div>`;
      const existing = lBusMarkersRef.current.get(bus.id);

      if (!existing) {
        const pillIcon = L.divIcon({
          className: '',
          html: nextHtml,
          iconSize: [isSelected ? 76 : 58, 28],
          iconAnchor: [isSelected ? 38 : 29, 14],
        });
        const marker = L.marker([bus.coordinate.latitude, bus.coordinate.longitude], {
          icon: pillIcon,
          zIndexOffset: isSelected ? 1000 : isMoving ? 500 : 100,
        }).addTo(lmapRef.current);
        marker.on('click', () => {
          onSelectBusRef.current(bus.id);
        });
        lBusMarkersRef.current.set(bus.id, marker);
        return;
      }

      // Update style/zIndex only if selection or status changed
      existing.setZIndexOffset(isSelected ? 1000 : isMoving ? 500 : 100);
      const prevHtml = existing.options?.icon?.options?.html;
      if (prevHtml !== nextHtml) {
        existing.setIcon(
          L.divIcon({
            className: '',
            html: nextHtml,
            iconSize: [58, 26],
            iconAnchor: [29, 13],
          })
        );
      }

      // Smoothly interpolate position when bus coordinates update
      const cur = existing.getLatLng();
      const targetLat = bus.coordinate.latitude;
      const targetLng = bus.coordinate.longitude;
      const moved =
        Math.abs(cur.lat - targetLat) > 0.00001 ||
        Math.abs(cur.lng - targetLng) > 0.00001;

      if (moved) {
        const prevRaf = lBusAnimsRef.current.get(bus.id);
        if (prevRaf) cancelAnimationFrame(prevRaf);

        const startLat = cur.lat;
        const startLng = cur.lng;
        const startTime = performance.now();
        const duration = 900;

        const step = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          const ease = 1 - Math.pow(1 - t, 3);
          existing.setLatLng([
            startLat + (targetLat - startLat) * ease,
            startLng + (targetLng - startLng) * ease,
          ]);
          if (t < 1) {
            lBusAnimsRef.current.set(bus.id, requestAnimationFrame(step));
          } else {
            lBusAnimsRef.current.delete(bus.id);
          }
        };
        lBusAnimsRef.current.set(bus.id, requestAnimationFrame(step));
      }
    });
  }, [useGoogle, leafletReady, mapStyle, isDarkMode, selectedBusId, buses, roadPathState, userLocation, commuteDirection]);

  // Auto-follow & zoom right onto the selected bus in the visible upper map window
  useEffect(() => {
    const activeBus = buses.find((b) => b.id === selectedBusId);
    if (!activeBus || activeBus.status === 'nodata') return;

    const busChanged = lastCenteredBusRef.current !== activeBus.id;
    if (!busChanged && !followBus) return;
    lastCenteredBusRef.current = activeBus.id;

    if (useGoogle && gmapRef.current) {
      gmapRef.current.panTo({
        lat: activeBus.coordinate.latitude,
        lng: activeBus.coordinate.longitude,
      });
      if (busChanged && (gmapRef.current.getZoom() ?? 17) < 17) {
        gmapRef.current.setZoom(17);
      }
      return;
    }

    if (lmapRef.current && window.L) {
      const map = lmapRef.current;
      map.invalidateSize?.();
      const mapHeight = map.getSize?.().y || 560;
      const targetZoom = busChanged
        ? Math.max(16, map.getZoom() ?? 16)
        : map.getZoom() ?? 16;

      // Shift camera target downward in pixels so the focused bus sits dead-center in the visible upper map
      const busLatLng = window.L.latLng(
        activeBus.coordinate.latitude,
        activeBus.coordinate.longitude
      );
      const centerNow = () => {
        if (!lmapRef.current) return;
        lmapRef.current.invalidateSize?.();
        const h = lmapRef.current.getSize?.().y || mapHeight;
        const targetPoint = lmapRef.current.project(busLatLng, targetZoom);
        const offsetPoint = window.L.point(
          targetPoint.x,
          targetPoint.y + Math.round(h * 0.25)
        );
        const centeredLatLng = lmapRef.current.unproject(offsetPoint, targetZoom);
        lmapRef.current.setView(centeredLatLng, targetZoom, { animate: !busChanged });
      };

      centerNow();
      if (busChanged) {
        setTimeout(centerNow, 180);
      }
    }
  }, [buses, selectedBusId, followBus, useGoogle, leafletReady, googleReady]);

  // Handle Zoom In / Zoom Out / Recenter for BOTH Google Maps and Leaflet
  useEffect(() => {
    if (!mapCommand) return;
    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];

    if (useGoogle && gmapRef.current && window.google?.maps) {
      const map = gmapRef.current;
      if (mapCommand.type === 'zoomIn') {
        map.setZoom(Math.min(20, (map.getZoom() ?? INITIAL_ZOOM) + 1));
      } else if (mapCommand.type === 'zoomOut') {
        map.setZoom(Math.max(9, (map.getZoom() ?? INITIAL_ZOOM) - 1));
      } else if (mapCommand.type === 'recenter' && activeBus) {
        map.panTo({ lat: activeBus.coordinate.latitude, lng: activeBus.coordinate.longitude });
        map.setZoom(17);
      }
      return;
    }

    if (lmapRef.current && window.L) {
      const map = lmapRef.current;
      const mapHeight = map.getSize?.().y || 560;
      if (mapCommand.type === 'zoomIn') {
        map.zoomIn(1, { animate: true });
      } else if (mapCommand.type === 'zoomOut') {
        map.zoomOut(1, { animate: true });
      } else if (mapCommand.type === 'recenter' && activeBus) {
        const z = 17;
        const pt = map.project(
          [activeBus.coordinate.latitude, activeBus.coordinate.longitude],
          z
        );
        const shifted = map.unproject(
          window.L.point(pt.x, pt.y + Math.round(mapHeight * 0.25)),
          z
        );
        map.setView(shifted, z, { animate: true });
      }
    }
  }, [mapCommand, useGoogle, selectedBusId, buses]);

  // Clean up Leaflet instance & marker animations on unmount
  useEffect(() => {
    return () => {
      lBusAnimsRef.current.forEach((raf) => cancelAnimationFrame(raf));
      lBusAnimsRef.current.clear();
      lBusMarkersRef.current.clear();
      if (lmapRef.current) {
        lmapRef.current.remove();
        lmapRef.current = null;
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* @ts-ignore web DOM div for real interactive map */}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#eef3f7',
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
