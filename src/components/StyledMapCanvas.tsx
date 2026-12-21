import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Platform,
} from 'react-native';
import Svg, { Path, Rect, Circle, Polygon, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { BusRecord } from '../data/buses';
import { Colors, Fonts, Shadows } from '../theme/colors';

export interface MapCommand {
  id: number;
  type: 'recenter' | 'zoomIn' | 'zoomOut';
}

interface StyledMapCanvasProps {
  buses: BusRecord[];
  selectedBusId: string;
  onSelectBus: (id: string) => void;
  mapStyle: 'standard' | 'satellite';
  mapCommand?: MapCommand | null;
}

const MIN_SCALE = 0.85;
const MAX_SCALE = 2.6;

export const StyledMapCanvas: React.FC<StyledMapCanvasProps> = ({
  buses,
  selectedBusId,
  onSelectBus,
  mapStyle,
  mapCommand,
}) => {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });

  scaleRef.current = scale;
  panRef.current = pan;

  const clampPan = (x: number, y: number, s: number) => {
    const limitX = 120 * s;
    const limitY = 90 * s;
    return {
      x: Math.max(-limitX, Math.min(limitX, x)),
      y: Math.max(-limitY, Math.min(limitY, y)),
    };
  };

  useEffect(() => {
    if (!mapCommand) return;
    if (mapCommand.type === 'zoomIn') {
      setScale((prev) => Math.min(MAX_SCALE, Number((prev + 0.3).toFixed(2))));
    } else if (mapCommand.type === 'zoomOut') {
      setScale((prev) => {
        const next = Math.max(MIN_SCALE, Number((prev - 0.3).toFixed(2)));
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    } else if (mapCommand.type === 'recenter') {
      setScale(1);
      setPan({ x: 0, y: 0 });
    }
  }, [mapCommand]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        panStartRef.current = { ...panRef.current };
      },
      onPanResponderMove: (_, g) => {
        const next = clampPan(
          panStartRef.current.x + g.dx,
          panStartRef.current.y + g.dy,
          scaleRef.current
        );
        setPan(next);
      },
    })
  ).current;

  const handleWheel =
    Platform.OS === 'web'
      ? {
          onWheel: (e: any) => {
            e.preventDefault?.();
            const delta = e.nativeEvent?.deltaY ?? e.deltaY ?? 0;
            setScale((prev) => {
              const next = Math.max(
                MIN_SCALE,
                Math.min(MAX_SCALE, Number((prev + (delta < 0 ? 0.16 : -0.16)).toFixed(2)))
              );
              setPan((p) => clampPan(p.x, p.y, next));
              return next;
            });
          },
        }
      : {};

  const isSat = mapStyle === 'satellite';
  const bg = isSat ? '#26332D' : '#F3F6FA';
  const parkFill = isSat ? '#2F4639' : '#DFEFE1';
  const minorRoad = isSat ? '#3D4D46' : '#E0E7EF';
  const majorRoad = isSat ? '#54665D' : '#CFD8E3';
  const highway = isSat ? '#6E6648' : '#F3E5C8';
  const roadLabelColor = isSat ? '#E2E8F0' : '#334155';

  const bus33 = buses.find((b) => b.id === 'bus-33');
  const bus16 = buses.find((b) => b.id === 'bus-16');
  const bus06 = buses.find((b) => b.id === 'bus-06');

  const isSelected = (id: string) => selectedBusId === id;

  return (
    <View
      style={[styles.root, { backgroundColor: bg }]}
      {...panResponder.panHandlers}
      {...(handleWheel as any)}
    >
      <View
        style={[
          styles.mapLayer,
          {
            transform: [
              { translateX: pan.x },
              { translateY: pan.y },
              { scale },
            ],
          },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 390 270" preserveAspectRatio="xMidYMid slice">
          <Rect x="0" y="0" width="390" height="270" fill={bg} />

          {/* Subtle green parks */}
          <Polygon points="20,115 95,95 112,155 48,175" fill={parkFill} opacity={0.85} />
          <Polygon points="258,150 320,145 316,205 250,192" fill={parkFill} opacity={0.85} />
          <Circle cx="188" cy="52" r="24" fill={parkFill} opacity={0.75} />

          {/* Subtle urban blocks grid */}
          <Path
            d="M0 36 L140 58 L240 20 L390 48 M30 0 L68 270 M115 0 L155 270 M210 0 L185 270 M280 0 L245 270 M345 0 L328 270 M0 175 L390 130 M0 220 L390 198 M235 80 L390 105 M145 140 L265 118"
            stroke={minorRoad}
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* Extra residential street detail */}
          <Path
            d="M65 88 L120 120 L92 190 M228 168 L288 182 L276 238 M158 62 L222 86 M140 205 L208 228"
            stroke={minorRoad}
            strokeWidth="2.5"
            fill="none"
          />

          {/* Major arterial road: ECR / North-South */}
          <Path d="M352 -10 L320 125 L298 280" stroke={highway} strokeWidth="12" fill="none" />
          <Path d="M352 -10 L320 125 L298 280" stroke={majorRoad} strokeWidth="5" fill="none" />

          {/* Villianur Road -> ECR */}
          <Path
            d="M-10 38 L120 82 L205 104 L395 128"
            stroke={isSat ? '#495A52' : '#FFFFFF'}
            strokeWidth="10"
            fill="none"
          />
          <Path
            d="M-10 38 L120 82 L205 104 L395 128"
            stroke={majorRoad}
            strokeWidth="4"
            fill="none"
          />

          {/* Lower Villianur crossroad */}
          <Path
            d="M-10 158 L112 135 L195 104"
            stroke={majorRoad}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />

          {/* Glowing Lime Route Polyline (Bus 33 -> MVIT Campus) */}
          <Path
            d="M126 236 L128 214 L144 195 L136 168 L138 142 L152 130 L176 112 L206 96 L248 104"
            stroke={Colors.lime}
            strokeWidth="10"
            opacity={0.28}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M126 236 L128 214 L144 195 L136 168 L138 142 L152 130 L176 112 L206 96 L248 104"
            stroke={Colors.lime}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Directional green arrow along route */}
          <Polygon
            points="186,102 169,106 176,118"
            fill={Colors.lime}
            stroke={Colors.white}
            strokeWidth="1"
          />

          {/* Road labels */}
          <SvgText
            x="36"
            y="48"
            fill={roadLabelColor}
            fontSize="12"
            fontWeight="600"
            transform="rotate(20 36 48)"
          >
            Villianur Road
          </SvgText>
          <SvgText
            x="252"
            y="108"
            fill={roadLabelColor}
            fontSize="11.5"
            fontWeight="600"
            transform="rotate(11 252 108)"
          >
            ECR
          </SvgText>

        </Svg>

        {/* MVIT Campus Interactive Pin Overlay */}
        <View style={styles.campusMarker}>
          <View style={styles.campusDot}>
            <Ionicons name="school" size={11} color={Colors.white} />
          </View>
          <Text style={[styles.campusLabel, isSat && { color: Colors.white }]}>MVIT Campus</Text>
        </View>

        {/* Bus 33 Interactive Callout Pill */}
        {bus33 && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSelectBus(bus33.id)}
            style={[
              styles.busPill,
              styles.bus33Pos,
              isSelected(bus33.id) ? styles.busPillActive : styles.busPillWhite,
            ]}
          >
            <Text style={styles.bus33Text}>{bus33.label}</Text>
          </TouchableOpacity>
        )}

        {/* Bus 16 Interactive Callout Pill */}
        {bus16 && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSelectBus(bus16.id)}
            style={styles.bus16Wrap}
          >
            <View style={styles.arrowUp} />
            <View
              style={[
                styles.busPill,
                isSelected(bus16.id) ? styles.busPillActive : styles.busPillWhite,
              ]}
            >
              <Text style={styles.busOtherText}>{bus16.label}</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Bus 06 Interactive Callout Pill */}
        {bus06 && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSelectBus(bus06.id)}
            style={styles.bus06Wrap}
          >
            <View
              style={[
                styles.busPill,
                isSelected(bus06.id) ? styles.busPillActive : styles.busPillWhite,
              ]}
            >
              <Text style={styles.busOtherText}>{bus06.label}</Text>
            </View>
            <View style={styles.arrowDown} />
          </TouchableOpacity>
        )}
      </View>

      {/* Subtle hint badge showing zoom percentage when zoomed */}
      {Math.abs(scale - 1) > 0.05 && (
        <View style={styles.zoomChip}>
          <Text style={styles.zoomChipText}>{Math.round(scale * 100)}%</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  mapLayer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  busPill: {
    paddingHorizontal: 11,
    paddingVertical: 4.5,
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
  bus33Pos: {
    position: 'absolute',
    left: '34%',
    top: '44%',
  },
  bus33Text: {
    fontFamily: Fonts.extraBold,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  bus16Wrap: {
    position: 'absolute',
    right: '24%',
    top: '20%',
    alignItems: 'center',
  },
  bus06Wrap: {
    position: 'absolute',
    right: '17%',
    bottom: '8%',
    alignItems: 'center',
  },
  busOtherText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
    color: Colors.textPrimary,
  },
  arrowUp: {
    width: 0,
    height: 0,
    borderLeftWidth: 4.5,
    borderRightWidth: 4.5,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#64748B',
    marginBottom: 3,
  },
  arrowDown: {
    width: 0,
    height: 0,
    borderLeftWidth: 4.5,
    borderRightWidth: 4.5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#64748B',
    marginTop: 3,
  },
  campusMarker: {
    position: 'absolute',
    left: '21%',
    bottom: '6%',
    alignItems: 'center',
  },
  campusDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4B5563',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    ...Shadows.card,
  },
  campusLabel: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: '#334155',
    marginTop: 3,
    textShadowColor: 'rgba(255,255,255,0.92)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  zoomChip: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  zoomChipText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.textPrimary,
  },
});
