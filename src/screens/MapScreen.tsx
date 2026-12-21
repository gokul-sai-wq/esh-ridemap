import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  PanResponder,
  Platform,
  LayoutChangeEvent,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts, Radius, Shadows } from '../theme/colors';
import { useRideMap } from '../context/RideMapContext';
import { LiveMapView } from '../components/LiveMapView';
import { MapCommand } from '../components/StyledMapCanvas';

const PEEK_HEIGHT = 76;

export const MapScreen: React.FC = () => {
  const {
    buses,
    selectedBusId,
    pinnedBusId,
    selectBus,
    myStop,
    setFeedbackModalVisible,
    setActiveTab,
    showToast,
  } = useRideMap();

  const [query, setQuery] = useState('');
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite'>('standard');
  const [mapCommand, setMapCommand] = useState<MapCommand | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(268);

  const maxTranslate = Math.max(120, sheetHeight - PEEK_HEIGHT);
  const translateY = useRef(new Animated.Value(0)).current;
  const dragStartY = useRef(0);
  const collapsedRef = useRef(false);
  const maxTranslateRef = useRef(maxTranslate);
  maxTranslateRef.current = maxTranslate;
  collapsedRef.current = isCollapsed;

  const animateSheet = (collapse: boolean) => {
    setIsCollapsed(collapse);
    Animated.spring(translateY, {
      toValue: collapse ? maxTranslateRef.current : 0,
      useNativeDriver: true,
      damping: 22,
      stiffness: 210,
      mass: 0.9,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        translateY.stopAnimation((val) => {
          dragStartY.current = val;
        });
      },
      onPanResponderMove: (_, g) => {
        const next = Math.max(
          0,
          Math.min(maxTranslateRef.current, dragStartY.current + g.dy)
        );
        translateY.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        const projected = dragStartY.current + g.dy + g.vy * 45;
        const shouldCollapse =
          g.vy > 0.35
            ? true
            : g.vy < -0.35
              ? false
              : projected > maxTranslateRef.current * 0.45;
        animateSheet(shouldCollapse);
      },
    })
  ).current;

  const handleSheetWheel =
    Platform.OS === 'web'
      ? {
          onWheel: (e: any) => {
            const deltaY = e.nativeEvent?.deltaY ?? e.deltaY ?? 0;
            if (deltaY > 12 && !collapsedRef.current) {
              animateSheet(true);
            } else if (deltaY < -12 && collapsedRef.current) {
              animateSheet(false);
            }
          },
        }
      : {};

  const onSheetLayout = (e: LayoutChangeEvent) => {
    const h = Math.round(e.nativeEvent.layout.height);
    if (h > 100 && Math.abs(h - sheetHeight) > 4) {
      setSheetHeight(h);
      if (collapsedRef.current) {
        translateY.setValue(Math.max(120, h - PEEK_HEIGHT));
      }
    }
  };

  const sendMapCommand = (type: MapCommand['type']) => {
    setMapCommand((prev) => ({ id: (prev?.id ?? 0) + 1, type }));
  };

  const activeBus = useMemo(() => {
    if (query.trim().length > 0) {
      const q = query.trim().toLowerCase();
      const match = buses.find(
        (b) =>
          b.label.toLowerCase().includes(q) ||
          b.routeName.toLowerCase().includes(q) ||
          b.stopsShort.toLowerCase().includes(q)
      );
      if (match) return match;
    }
    return buses.find((b) => b.id === selectedBusId) || buses[0];
  }, [buses, query, selectedBusId]);

  const displayStop = activeBus.id === pinnedBusId ? myStop : activeBus.myStop;
  const stops = activeBus.stops.slice(0, 4);

  const myStopIndex = useMemo(() => {
    const exactMatch = stops.findIndex(
      (s) => s.name.toLowerCase() === displayStop.toLowerCase()
    );
    if (exactMatch !== -1) return exactMatch;
    const flagged = stops.findIndex((s) => s.isMyStop);
    if (flagged !== -1) return flagged;
    return Math.max(0, stops.length - 1);
  }, [stops, displayStop]);

  const progressRatio = useMemo(() => {
    if (stops.length <= 1) return 0;
    const currentIdx = stops.findIndex((s) => s.state === 'current');
    if (currentIdx !== -1) {
      return currentIdx / (stops.length - 1);
    }
    const lastPassed = stops.reduce((acc, s, idx) => (s.state === 'passed' ? idx : acc), -1);
    if (lastPassed !== -1) {
      return lastPassed / (stops.length - 1);
    }
    return 0;
  }, [stops]);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search bus, route, or stop..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => showToast('Voice search ready')}
          >
            <Ionicons name="mic-outline" size={19} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={styles.searchDivider} />
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setActiveTab('routes')}
          >
            <Ionicons name="options-outline" size={19} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Full-Height Interactive Map + Google Maps Style Collapsible Bottom Sheet */}
      <View style={styles.mapStage}>
        <View style={styles.fullMap}>
          <LiveMapView
            buses={buses}
            selectedBusId={activeBus.id}
            onSelectBus={(id) => {
              selectBus(id);
              if (collapsedRef.current) animateSheet(false);
            }}
            mapStyle={mapStyle}
            mapCommand={mapCommand}
          />
        </View>

        {/* Floating Map Controls (always accessible on full map) */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.mapFab}
            activeOpacity={0.85}
            onPress={() => {
              sendMapCommand('recenter');
              showToast(`Centered on ${activeBus.label}`);
            }}
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={19} color={Colors.limeDeep} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapFab}
            activeOpacity={0.85}
            onPress={() => setMapStyle((prev) => (prev === 'standard' ? 'satellite' : 'standard'))}
          >
            <Ionicons name="layers-outline" size={19} color={Colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapFab}
            activeOpacity={0.85}
            onPress={() => setFeedbackModalVisible(true)}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.zoomCapsule}>
            <TouchableOpacity
              style={styles.zoomBtn}
              activeOpacity={0.75}
              onPress={() => sendMapCommand('zoomIn')}
              accessibilityLabel="Zoom in"
            >
              <Ionicons name="add" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.zoomDivider} />
            <TouchableOpacity
              style={styles.zoomBtn}
              activeOpacity={0.75}
              onPress={() => sendMapCommand('zoomOut')}
              accessibilityLabel="Zoom out"
            >
              <Ionicons name="remove" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Draggable / Collapsible Google-Maps-Style Overlay Sheet */}
        <Animated.View
          onLayout={onSheetLayout}
          style={[styles.sheet, { transform: [{ translateY }] }]}
          {...panResponder.panHandlers}
          {...(handleSheetWheel as any)}
        >
          {/* Drag Handle + Tap to Collapse / Expand */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => animateSheet(!isCollapsed)}
            style={styles.handleHit}
          >
            <View style={styles.handle} />
          </TouchableOpacity>

          {/* Compact Header Row (always visible even when collapsed!) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => animateSheet(!isCollapsed)}
            style={styles.sheetTopRow}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={styles.pinnedLabelRow}>
                <Ionicons name="star" size={11} color={Colors.lime} />
                <Text style={styles.pinnedLabel}>
                  {activeBus.id === pinnedBusId ? 'PINNED BUS' : activeBus.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.busTitle} numberOfLines={1}>
                {activeBus.label} • {activeBus.routeName}
              </Text>
            </View>

            <View style={styles.sheetTopRight}>
              {isCollapsed && (
                <View style={styles.peekEtaPill}>
                  <View
                    style={[
                      styles.liveDot,
                      {
                        backgroundColor:
                          activeBus.status === 'moving' ? Colors.emerald : Colors.textMuted,
                      },
                    ]}
                  />
                  <Text style={styles.peekEtaText}>
                    {activeBus.status === 'moving' ? `${activeBus.etaMins} min` : 'Parked'}
                  </Text>
                </View>
              )}
              <View style={styles.collapseIconBtn}>
                <Ionicons
                  name={isCollapsed ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={Colors.textSecondary}
                />
              </View>
            </View>
          </TouchableOpacity>

          {/* Expandable Bus Live Details */}
          <View style={styles.sheetDetails}>
            {/* ETA + Live Speed Split Row */}
            <View style={styles.etaRow}>
              <View style={styles.etaBox}>
                <Ionicons name="time-outline" size={22} color={Colors.emeraldText} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.etaHeadline} numberOfLines={1}>
                    {activeBus.status === 'moving'
                      ? `Arriving in ${activeBus.etaMins} mins`
                      : activeBus.status === 'nodata'
                        ? 'Signal unavailable'
                        : 'Parked at Campus'}
                  </Text>
                  <Text style={styles.etaSub} numberOfLines={1}>
                    {activeBus.status === 'moving'
                      ? `ETA ${activeBus.etaClock} to ${displayStop}`
                      : activeBus.locationText}
                  </Text>
                </View>
              </View>

              <View style={styles.liveMeta}>
                <View style={styles.liveBadge}>
                  <View
                    style={[
                      styles.liveDot,
                      {
                        backgroundColor:
                          activeBus.status === 'moving' ? Colors.emerald : Colors.textMuted,
                      },
                    ]}
                  />
                  <Text style={styles.liveBadgeText} numberOfLines={1}>
                    {activeBus.status === 'moving'
                      ? `Live • ${activeBus.speedKmh} km/h`
                      : activeBus.status === 'nodata'
                        ? 'No GPS'
                        : 'Parked'}
                  </Text>
                </View>
                <Text style={styles.myStopMeta} numberOfLines={1}>
                  My Stop: {displayStop}
                </Text>
                <Text style={styles.myStopDist}>({activeBus.distanceKm} km away)</Text>
              </View>
            </View>

            {/* Clean Non-Overlapping Horizontal Stop Timeline */}
            <View style={styles.timelineWrap}>
              <View style={styles.railLayer}>
                <View style={styles.trackBg} />
                <View
                  style={[
                    styles.trackActive,
                    { width: `${Math.max(0, Math.min(100, progressRatio * 100))}%` },
                  ]}
                />
              </View>

              <View style={styles.stopsRow}>
                {stops.map((stop, idx) => {
                  const isPassed = stop.state === 'passed';
                  const isCurrent = stop.state === 'current';
                  const isTarget = idx === myStopIndex;
                  const statusLabel = isPassed
                    ? 'Passed'
                    : isCurrent
                      ? 'Current'
                      : 'Upcoming';

                  return (
                    <View key={stop.name + idx} style={styles.stopCol}>
                      <View style={styles.nodeHolder}>
                        {isPassed ? (
                          <View style={styles.nodePassed}>
                            <Ionicons name="checkmark" size={11} color={Colors.white} />
                          </View>
                        ) : isCurrent ? (
                          <View style={styles.nodeCurrentRing}>
                            <View style={styles.nodeCurrent}>
                              <MaterialCommunityIcons name="bus" size={11} color={Colors.white} />
                            </View>
                          </View>
                        ) : isTarget ? (
                          <View style={styles.nodeStarWrap}>
                            <Ionicons name="star" size={15} color={Colors.lime} />
                          </View>
                        ) : (
                          <View style={styles.nodeUpcoming} />
                        )}
                      </View>

                      {isTarget ? (
                        <View style={styles.targetStopBox}>
                          <Text style={styles.targetStopName} numberOfLines={1}>
                            {activeBus.id === pinnedBusId && idx === myStopIndex
                              ? displayStop
                              : stop.name}
                          </Text>
                          <Text style={styles.targetStopMeta} numberOfLines={1}>
                            My Stop ★
                          </Text>
                          <Text style={styles.targetStopEta} numberOfLines={1}>
                            {activeBus.status === 'moving'
                              ? `${stop.etaMins ?? activeBus.etaMins} min • ${stop.time}`
                              : stop.time}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.stopTextBox}>
                          <Text style={styles.stopName} numberOfLines={1}>
                            {stop.name}
                          </Text>
                          <Text style={styles.stopState} numberOfLines={1}>
                            {statusLabel}
                          </Text>
                          <Text style={styles.stopTime} numberOfLines={1}>
                            {stop.time}
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Clean Footer Caption */}
            <Text style={styles.footerCaption} numberOfLines={1}>
              {activeBus.departedText} • {activeBus.totalStops} stops total • Live GPS
            </Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  searchWrap: {
    paddingHorizontal: 14,
    paddingBottom: 8,
    backgroundColor: Colors.white,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
    ...Shadows.card,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 13.5,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  searchDivider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.border,
  },
  pillsContainer: {
    backgroundColor: Colors.white,
    paddingBottom: 9,
  },
  pillsContent: {
    paddingHorizontal: 14,
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  pillActive: {
    backgroundColor: Colors.lime,
  },
  pillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12.5,
    color: Colors.textPrimary,
  },
  pillTextActive: {
    fontFamily: Fonts.extraBold,
    color: Colors.textPrimary,
  },
  mapStage: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  fullMap: {
    ...StyleSheet.absoluteFillObject,
  },
  mapControls: {
    position: 'absolute',
    right: 12,
    top: 12,
    gap: 8,
    alignItems: 'center',
    zIndex: 5,
  },
  mapFab: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.floating,
  },
  zoomCapsule: {
    backgroundColor: Colors.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginTop: 2,
    ...Shadows.floating,
  },
  zoomBtn: {
    width: 38,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginHorizontal: 7,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingBottom: 14,
    zIndex: 10,
    ...Shadows.sheet,
  },
  handleHit: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: '#CFD7E2',
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  sheetTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  peekEtaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  peekEtaText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
    color: Colors.emeraldDark,
  },
  collapseIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinnedLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 1,
  },
  pinnedLabel: {
    fontFamily: Fonts.extraBold,
    fontSize: 10.5,
    color: Colors.emeraldText,
    letterSpacing: 0.6,
  },
  busTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 18,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  sheetDetails: {
    paddingTop: 2,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  etaBox: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: Colors.mintBg,
    borderWidth: 1,
    borderColor: Colors.mintBorder,
    borderRadius: Radius.md,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  etaHeadline: {
    fontFamily: Fonts.extraBold,
    fontSize: 14.5,
    color: Colors.emeraldDark,
  },
  etaSub: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
    color: Colors.emeraldText,
    marginTop: 1,
  },
  liveMeta: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: Radius.pill,
    marginBottom: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveBadgeText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.emeraldDark,
  },
  myStopMeta: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.textPrimary,
    maxWidth: '100%',
  },
  myStopDist: {
    fontFamily: Fonts.medium,
    fontSize: 10.5,
    color: Colors.textSecondary,
  },
  timelineWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  railLayer: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    height: 3,
    justifyContent: 'center',
  },
  trackBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
  },
  trackActive: {
    position: 'absolute',
    left: 0,
    height: 3,
    backgroundColor: Colors.lime,
    borderRadius: 2,
  },
  stopsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 6,
  },
  stopCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  nodeHolder: {
    height: 22,
    justifyContent: 'center',
    marginBottom: 5,
  },
  nodePassed: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: Colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrentRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.limeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrent: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: Colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeStarWrap: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeUpcoming: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    marginLeft: 2,
  },
  stopTextBox: {
    width: '100%',
    paddingVertical: 3,
  },
  stopName: {
    fontFamily: Fonts.bold,
    fontSize: 10.5,
    lineHeight: 14,
    color: Colors.textPrimary,
  },
  stopState: {
    fontFamily: Fonts.medium,
    fontSize: 9.5,
    lineHeight: 13,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  stopTime: {
    fontFamily: Fonts.semiBold,
    fontSize: 9.5,
    lineHeight: 13,
    color: Colors.textSecondary,
  },
  targetStopBox: {
    width: '100%',
    backgroundColor: Colors.limeTint,
    borderWidth: 1,
    borderColor: Colors.limeBorder,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  targetStopName: {
    fontFamily: Fonts.extraBold,
    fontSize: 10.5,
    lineHeight: 14,
    color: Colors.emeraldDark,
  },
  targetStopMeta: {
    fontFamily: Fonts.bold,
    fontSize: 9.5,
    lineHeight: 13,
    color: Colors.emeraldText,
    marginTop: 1,
  },
  targetStopEta: {
    fontFamily: Fonts.semiBold,
    fontSize: 9,
    lineHeight: 12.5,
    color: Colors.emeraldText,
  },
  footerCaption: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingTop: 2,
  },
});
