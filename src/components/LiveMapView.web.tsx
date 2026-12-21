import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BusRecord, MVIT_CAMPUS_COORD } from '../data/buses';
import { Colors } from '../theme/colors';
import { MapCommand } from './StyledMapCanvas';

interface LiveMapViewProps {
  buses: BusRecord[];
  selectedBusId: string;
  onSelectBus: (id: string) => void;
  mapStyle: 'standard' | 'satellite';
  mapCommand: MapCommand | null;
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

const LEAFLET_JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';

// Clean Google-like vector street tiles (Carto Voyager) + Real Esri Satellite tiles
const STANDARD_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const INITIAL_CENTER: [number, number] = [11.9335, 79.745];
const INITIAL_ZOOM = 12;

export const LiveMapView: React.FC<LiveMapViewProps> = ({
  buses,
  selectedBusId,
  onSelectBus,
  mapStyle,
  mapCommand,
}) => {
  const googleApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gmapRef = useRef<any>(null);
  const gOverlaysRef = useRef<any[]>([]);
  const lmapRef = useRef<any>(null);
  const lTileRef = useRef<any>(null);
  const lOverlayGroupRef = useRef<any>(null);

  const [googleReady, setGoogleReady] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const [leafletReady, setLeafletReady] = useState(false);
  const onSelectBusRef = useRef(onSelectBus);
  onSelectBusRef.current = onSelectBus;

  const useGoogle = Boolean(googleApiKey) && !googleFailed;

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
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
          background: #eef3f7;
        }
        .rm-bus-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 800;
          color: #111827;
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.16);
          cursor: pointer;
          transition: transform 0.15s ease;
        }
        .rm-bus-pill:hover {
          transform: scale(1.06);
        }
        .rm-bus-pill.active {
          background: #e5f8c5;
          border: 2px solid #84db18;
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
        styles: GOOGLE_LIGHT_STYLE,
        mapTypeId: mapStyle === 'satellite' ? 'hybrid' : 'roadmap',
      });
    } else {
      gmapRef.current.setOptions({
        mapTypeId: mapStyle === 'satellite' ? 'hybrid' : 'roadmap',
        styles: mapStyle === 'standard' ? GOOGLE_LIGHT_STYLE : [],
      });
    }

    gOverlaysRef.current.forEach((o) => o.setMap(null));
    gOverlaysRef.current = [];

    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];
    if (activeBus?.path?.length > 1) {
      const pathCoords = activeBus.path.map((p) => ({ lat: p.latitude, lng: p.longitude }));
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
    });
    gOverlaysRef.current.push(campus);

    buses
      .filter((b) => b.status !== 'nodata')
      .forEach((bus) => {
        const selected = bus.id === selectedBusId;
        const marker = new gmaps.Marker({
        position: { lat: bus.coordinate.latitude, lng: bus.coordinate.longitude },
        map: gmapRef.current,
        title: `${bus.label} • ${bus.routeName}`,
        label: {
          text: bus.label,
          color: '#111827',
          fontWeight: '700',
          fontSize: '11px',
        },
        icon: {
          path: 'M -30 -12 H 30 A 12 12 0 0 1 42 0 A 12 12 0 0 1 30 12 H -30 A 12 12 0 0 1 -42 0 A 12 12 0 0 1 -30 -12 Z',
          fillColor: selected ? '#E5F8C5' : '#FFFFFF',
          fillOpacity: 1,
          strokeColor: selected ? Colors.lime : '#CBD5E1',
          strokeWeight: selected ? 2 : 1.5,
          scale: 0.9,
          anchor: new gmaps.Point(0, 0),
          labelOrigin: new gmaps.Point(0, 0),
        },
      });
      marker.addListener('click', () => onSelectBusRef.current(bus.id));
      gOverlaysRef.current.push(marker);
    });
  }, [useGoogle, googleReady, mapStyle, selectedBusId, buses]);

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
        { maxZoom: 19, subdomains: 'abcd' }
      ).addTo(lmapRef.current);

      lOverlayGroupRef.current = L.layerGroup().addTo(lmapRef.current);

      // Ensure map fits exact container size cleanly
      setTimeout(() => {
        lmapRef.current?.invalidateSize?.();
      }, 150);
    } else if (lTileRef.current) {
      const nextUrl = mapStyle === 'satellite' ? SATELLITE_TILE_URL : STANDARD_TILE_URL;
      lTileRef.current.setUrl(nextUrl);
    }

    const group = lOverlayGroupRef.current;
    group.clearLayers();

    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];

    // Glowing RideMap lime route polyline
    if (activeBus?.path?.length > 1) {
      const coords = activeBus.path.map((p) => [p.latitude, p.longitude]);
      L.polyline(coords, {
        color: Colors.lime,
        weight: 10,
        opacity: 0.28,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(group);
      L.polyline(coords, {
        color: Colors.lime,
        weight: 4.5,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(group);
    }

    // Real MVIT Campus marker (Kalitheerthalkuppam, Puducherry)
    const campusIcon = L.divIcon({
      className: '',
      html: `<div class="rm-campus-pin"><div class="rm-campus-dot">🎓</div><div class="rm-campus-label">MVIT Campus</div></div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    L.marker([MVIT_CAMPUS_COORD.latitude, MVIT_CAMPUS_COORD.longitude], {
      icon: campusIcon,
    }).addTo(group);

    // Interactive Bus Callout Pill Markers for all live buses
    buses
      .filter((b) => b.status !== 'nodata')
      .forEach((bus) => {
        const isSelected = bus.id === selectedBusId;
      const pillIcon = L.divIcon({
        className: '',
        html: `<div class="rm-bus-pill ${isSelected ? 'active' : ''}">${bus.label}</div>`,
        iconSize: [64, 26],
        iconAnchor: [32, 13],
      });
      const marker = L.marker([bus.coordinate.latitude, bus.coordinate.longitude], {
        icon: pillIcon,
        zIndexOffset: isSelected ? 500 : 100,
      }).addTo(group);
      marker.on('click', () => {
        onSelectBusRef.current(bus.id);
      });
    });
  }, [useGoogle, leafletReady, mapStyle, selectedBusId, buses]);

  // Handle Zoom In / Zoom Out / Recenter for BOTH Google Maps and Leaflet
  useEffect(() => {
    if (!mapCommand) return;
    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];

    if (useGoogle && gmapRef.current && window.google?.maps) {
      const map = gmapRef.current;
      const gmaps = window.google.maps;
      if (mapCommand.type === 'zoomIn') {
        map.setZoom(Math.min(20, (map.getZoom() ?? INITIAL_ZOOM) + 1));
      } else if (mapCommand.type === 'zoomOut') {
        map.setZoom(Math.max(9, (map.getZoom() ?? INITIAL_ZOOM) - 1));
      } else if (mapCommand.type === 'recenter' && activeBus) {
        if (activeBus.path.length > 1) {
          const bounds = new gmaps.LatLngBounds();
          activeBus.path.forEach((p) => bounds.extend({ lat: p.latitude, lng: p.longitude }));
          map.fitBounds(bounds, { top: 48, right: 64, bottom: 160, left: 48 });
        } else {
          map.panTo({ lat: activeBus.coordinate.latitude, lng: activeBus.coordinate.longitude });
          map.setZoom(14);
        }
      }
      return;
    }

    if (lmapRef.current && window.L) {
      const map = lmapRef.current;
      if (mapCommand.type === 'zoomIn') {
        map.zoomIn(1, { animate: true });
      } else if (mapCommand.type === 'zoomOut') {
        map.zoomOut(1, { animate: true });
      } else if (mapCommand.type === 'recenter' && activeBus) {
        if (activeBus.path.length > 1) {
          const bounds = window.L.latLngBounds(
            activeBus.path.map((p) => [p.latitude, p.longitude])
          );
          map.fitBounds(bounds, {
            paddingTopLeft: [40, 48],
            paddingBottomRight: [60, 220],
            animate: true,
          });
        } else {
          map.setView([activeBus.coordinate.latitude, activeBus.coordinate.longitude], 15, {
            animate: true,
          });
        }
      }
    }
  }, [mapCommand, useGoogle, selectedBusId, buses]);

  // Clean up Leaflet instance on unmount
  useEffect(() => {
    return () => {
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
