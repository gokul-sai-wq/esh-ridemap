import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, {
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
  UrlTile,
} from 'react-native-maps';
import Constants from 'expo-constants';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BusRecord, LatLng, MVIT_CAMPUS_COORD } from '../data/buses';
import { Colors, Fonts, Shadows } from '../theme/colors';
import { MapCommand } from './StyledMapCanvas';
import { fetchRoadRoute, RouteStep } from '../services/roadRouting';
import { useRideMap } from '../context/RideMapContext';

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

const LIGHT_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f3f6fa' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#dfefe1' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#cfd8e3' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f3e5c8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfe4f7' }] },
];

const STANDARD_TILE_URL =
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const INITIAL_REGION: Region = {
  latitude: 11.9227,
  longitude: 79.6269,
  latitudeDelta: 0.005,
  longitudeDelta: 0.006,
};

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
  const mapRef = useRef<MapView>(null);
  const { commuteDirection } = useRideMap();
  const regionRef = useRef<Region>(INITIAL_REGION);
  const lastCenteredBusRef = useRef<string | null>(null);
  const [roadPathState, setRoadPathState] = useState<{ busId: string; coords: LatLng[] }>({
    busId: '',
    coords: [],
  });
  const onRouteStepsRef = useRef(onRouteSteps);
  onRouteStepsRef.current = onRouteSteps;
  const hasGoogleKey = Boolean(Constants.expoConfig?.extra?.hasGoogleMapsKey);

  const activeBusForRoute = buses.find((b) => b.id === selectedBusId) || buses[0];
  const activeRouteKey = activeBusForRoute
    ? `${activeBusForRoute.id}:${activeBusForRoute.path?.length ?? 0}`
    : '';

  useEffect(() => {
    let cancelled = false;
    const busId = activeBusForRoute?.id || '';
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

  useEffect(() => {
    const activeBus = buses.find((b) => b.id === selectedBusId);
    if (!activeBus || activeBus.status === 'nodata' || !mapRef.current) return;
    const busChanged = lastCenteredBusRef.current !== activeBus.id;
    if (!busChanged && !followBus) return;
    lastCenteredBusRef.current = activeBus.id;

    const next: Region = {
      latitude: activeBus.coordinate.latitude,
      longitude: activeBus.coordinate.longitude,
      latitudeDelta: busChanged ? 0.005 : regionRef.current.latitudeDelta,
      longitudeDelta: busChanged ? 0.006 : regionRef.current.longitudeDelta,
    };
    regionRef.current = next;
    mapRef.current.animateToRegion(next, 320);
  }, [buses, selectedBusId, followBus]);

  useEffect(() => {
    if (!mapCommand || !mapRef.current) return;
    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];
  const displayRoute =
    roadPathState.busId === activeBus?.id && roadPathState.coords.length > 1
      ? roadPathState.coords
      : activeBus?.path || [];

    if (mapCommand.type === 'zoomIn') {
      const next: Region = {
        ...regionRef.current,
        latitudeDelta: Math.max(0.004, regionRef.current.latitudeDelta * 0.55),
        longitudeDelta: Math.max(0.004, regionRef.current.longitudeDelta * 0.55),
      };
      regionRef.current = next;
      mapRef.current.animateToRegion(next, 240);
    } else if (mapCommand.type === 'zoomOut') {
      const next: Region = {
        ...regionRef.current,
        latitudeDelta: Math.min(0.65, regionRef.current.latitudeDelta * 1.75),
        longitudeDelta: Math.min(0.65, regionRef.current.longitudeDelta * 1.75),
      };
      regionRef.current = next;
      mapRef.current.animateToRegion(next, 240);
    } else if (mapCommand.type === 'recenter' && activeBus) {
      if (activeBus.path.length > 1) {
        mapRef.current.fitToCoordinates(activeBus.path, {
          edgePadding: { top: 48, right: 56, bottom: 220, left: 48 },
          animated: true,
        });
      } else {
        const next: Region = {
          latitude: activeBus.coordinate.latitude,
          longitude: activeBus.coordinate.longitude,
          latitudeDelta: 0.04,
          longitudeDelta: 0.05,
        };
        regionRef.current = next;
        mapRef.current.animateToRegion(next, 320);
      }
    }
  }, [mapCommand, selectedBusId, buses]);

  const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];
  const displayRoute =
    roadPathState.busId === activeBus?.id && roadPathState.coords.length > 1
      ? roadPathState.coords
      : activeBus?.path || [];

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      provider={hasGoogleKey ? PROVIDER_GOOGLE : undefined}
      mapType={
        hasGoogleKey
          ? mapStyle === 'satellite'
            ? 'hybrid'
            : 'standard'
          : 'none'
      }
      customMapStyle={hasGoogleKey && mapStyle === 'standard' ? LIGHT_MAP_STYLE : undefined}
      initialRegion={INITIAL_REGION}
      onPanDrag={() => onUserPan?.()}
      onRegionChangeComplete={(r) => {
        regionRef.current = r;
      }}
      zoomEnabled
      zoomControlEnabled={false}
      scrollEnabled
      rotateEnabled
      pitchEnabled
      showsCompass={false}
    >
      {/* Real street & satellite tiles even without a Google Maps API key */}
      {!hasGoogleKey && (
        <UrlTile
          urlTemplate={mapStyle === 'satellite' ? SATELLITE_TILE_URL : STANDARD_TILE_URL}
          maximumZ={19}
          flipY={false}
        />
      )}

      {displayRoute.length > 1 && (
        <>
          <Polyline
            coordinates={displayRoute}
            strokeColor="rgba(132, 219, 24, 0.28)"
            strokeWidth={11}
          />
          <Polyline
            coordinates={displayRoute}
            strokeColor={Colors.lime}
            strokeWidth={5}
          />
        </>
      )}

      <Marker coordinate={MVIT_CAMPUS_COORD} title="MVIT Campus">
        <View
          style={[
            styles.campusDot,
            commuteDirection === 'to_college' && { backgroundColor: '#EF4444' },
          ]}
        >
          <Ionicons
            name={commuteDirection === 'to_college' ? 'flag' : 'school'}
            size={12}
            color={Colors.white}
          />
        </View>
      </Marker>

      {commuteDirection === 'from_college' && activeBus?.stops?.[0]?.coord && (
        <Marker
          coordinate={activeBus.stops[0].coord}
          title={`Destination: ${activeBus.stops[0].name}`}
        >
          <View style={[styles.campusDot, { backgroundColor: '#EF4444' }]}>
            <Ionicons name="flag" size={12} color={Colors.white} />
          </View>
        </Marker>
      )}

      {buses
        .filter((b) => b.status !== 'nodata')
        .map((bus) => {
          const selected = bus.id === selectedBusId;
          return (
            <Marker
              key={bus.id}
              coordinate={bus.coordinate}
              onPress={() => onSelectBus(bus.id)}
              zIndex={selected ? 100 : 10}
            >
              <View
                style={[
                  styles.busPill,
                  selected ? styles.busPillActive : styles.busPillWhite,
                ]}
              >
                <MaterialCommunityIcons name="bus-side" size={14} color="#111827" />
                <Text style={styles.busText}>{bus.number}</Text>
              </View>
            </Marker>
          );
        })}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  campusDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    ...Shadows.card,
  },
  busPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    ...Shadows.floating,
  },
  busPillActive: {
    backgroundColor: Colors.lime,
    borderColor: '#FFFFFF',
  },
  busPillWhite: {
    backgroundColor: Colors.white,
    borderColor: '#E2E8F0',
  },
  busText: {
    fontFamily: Fonts.extraBold,
    fontSize: 12,
    color: Colors.textPrimary,
  },
});
