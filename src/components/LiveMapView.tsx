import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, {
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
  UrlTile,
} from 'react-native-maps';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { BusRecord, MVIT_CAMPUS_COORD } from '../data/buses';
import { Colors, Fonts, Shadows } from '../theme/colors';
import { MapCommand } from './StyledMapCanvas';

interface LiveMapViewProps {
  buses: BusRecord[];
  selectedBusId: string;
  onSelectBus: (id: string) => void;
  mapStyle: 'standard' | 'satellite';
  mapCommand: MapCommand | null;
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
  'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png';
const SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const INITIAL_REGION: Region = {
  latitude: 11.9335,
  longitude: 79.745,
  latitudeDelta: 0.14,
  longitudeDelta: 0.25,
};

export const LiveMapView: React.FC<LiveMapViewProps> = ({
  buses,
  selectedBusId,
  onSelectBus,
  mapStyle,
  mapCommand,
}) => {
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(INITIAL_REGION);
  const hasGoogleKey = Boolean(Constants.expoConfig?.extra?.hasGoogleMapsKey);

  useEffect(() => {
    if (!mapCommand || !mapRef.current) return;
    const activeBus = buses.find((b) => b.id === selectedBusId) || buses[0];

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

      {activeBus?.path?.length > 1 && (
        <>
          <Polyline
            coordinates={activeBus.path}
            strokeColor="rgba(132, 219, 24, 0.28)"
            strokeWidth={11}
          />
          <Polyline
            coordinates={activeBus.path}
            strokeColor={Colors.lime}
            strokeWidth={5}
          />
        </>
      )}

      <Marker coordinate={MVIT_CAMPUS_COORD} title="MVIT Campus">
        <View style={styles.campusDot}>
          <Ionicons name="school" size={12} color={Colors.white} />
        </View>
      </Marker>

      {buses
        .filter((b) => b.status !== 'nodata')
        .map((bus) => {
          const selected = bus.id === selectedBusId;
        return (
          <Marker
            key={bus.id}
            coordinate={bus.coordinate}
            onPress={() => onSelectBus(bus.id)}
          >
            <View
              style={[
                styles.busPill,
                selected ? styles.busPillActive : styles.busPillWhite,
              ]}
            >
              <Text style={styles.busText}>{bus.label}</Text>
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    ...Shadows.floating,
  },
  busPillActive: {
    backgroundColor: '#E5F8C5',
    borderColor: Colors.lime,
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
