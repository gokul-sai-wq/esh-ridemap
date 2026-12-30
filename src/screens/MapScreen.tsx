import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  PanResponder,
  Platform,
  LayoutChangeEvent,
  useWindowDimensions,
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
    pinBus,
    myStop,
    commuteDirection,
    setCommuteDirection,
    directionSource,
    stopAlertArmed,
    toggleStopAlertArmed,
    setFeedbackModalVisible,
    setActiveTab,
    showToast,
    wsConnected,
    theme,
    isDarkMode,
  } = useRideMap();

  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const isWide = winWidth >= 768;
  const dynamicScrollMax = Math.max(190, Math.min(340, Math.round(winHeight * 0.4)));

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [followBus, setFollowBus] = useState(true);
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
    return buses.find((b) => b.id === selectedBusId) || buses[0];
  }, [buses, selectedBusId]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return buses
      .filter(
        (b) =>
          b.label.toLowerCase().includes(q) ||
          b.number.toLowerCase().includes(q) ||
          b.routeName.toLowerCase().includes(q) ||
          b.plate.toLowerCase().includes(q) ||
          b.stopsShort.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [buses, query]);

  const displayStop = activeBus.id === pinnedBusId ? myStop : activeBus.myStop;
  const isThisBusPinned = Boolean(pinnedBusId && activeBus.id === pinnedBusId);

  // Build directional stop list:
  // - Home -> MVIT: route stops -> MVIT Campus
  // - MVIT -> Home: MVIT Campus -> reversed route stops back to your stopping
  const stops = useMemo(() => {
    const base = activeBus.stops;
    const campusStop = {
      name: 'MVIT Campus',
      time: activeBus.status === 'moving' ? activeBus.etaClock : 'Campus',
      state: 'upcoming' as const,
      coord: activeBus.coordinate,
    };
    const withoutCampus = base.filter(
      (s) => !s.name.toLowerCase().includes('mvit')
    );

    if (commuteDirection === 'to_college') {
      return [
        ...withoutCampus,
        {
          ...campusStop,
          state:
            activeBus.distanceKm < 0.4
              ? ('current' as const)
              : ('upcoming' as const),
        },
      ];
    }

    const reversed = [...withoutCampus].reverse().map((s, idx) => ({
      ...s,
      state:
        idx === 0
          ? ('current' as const)
          : ('upcoming' as const),
    }));
    return [
      {
        ...campusStop,
        state:
          activeBus.distanceKm < 0.4
            ? ('current' as const)
            : ('passed' as const),
      },
      ...reversed,
    ];
  }, [activeBus, commuteDirection]);

  // Only highlight "My Stop" when the user has actually pinned this bus
  const myStopIndex = useMemo(() => {
    if (!isThisBusPinned) return -1;
    const exactMatch = stops.findIndex(
      (s) => s.name.toLowerCase() === displayStop.toLowerCase()
    );
    if (exactMatch !== -1) return exactMatch;
    const flagged = stops.findIndex((s) => s.isMyStop);
    if (flagged !== -1) return flagged;
    return Math.max(0, stops.length - 1);
  }, [stops, displayStop, isThisBusPinned]);

  return (
    <View style={[styles.container, { backgroundColor: theme.white }]}>
      {/* Search Bar + Live Bus Picker Dropdown */}
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: theme.white },
          isWide && styles.searchWrapWide,
        ]}
      >
        <View
          style={[
            styles.searchBar,
            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
            isWide && { maxWidth: 480, width: '100%' },
          ]}
        >
          <Ionicons name="search" size={19} color={theme.textTertiary} />
          <TextInput
            value={query}
            onChangeText={(txt) => {
              setQuery(txt);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            placeholder="Search bus no., route, or stop..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.textPrimary }]}
          />
          {query.length > 0 && (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => {
                setQuery('');
                setSearchFocused(false);
              }}
            >
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          )}
          <View style={[styles.searchDivider, { backgroundColor: theme.border }]} />
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setActiveTab('routes')}
          >
            <Ionicons name="options-outline" size={19} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>

        {searchFocused && searchResults.length > 0 && (
          <ScrollView
            style={[
              styles.dropdown,
              { backgroundColor: theme.white, borderColor: theme.border },
              isWide && { maxWidth: 480, alignSelf: 'center', left: undefined, right: undefined, width: '100%' },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {searchResults.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={[styles.dropdownItem, { borderBottomColor: theme.divider }]}
                onPress={() => {
                  selectBus(b.id);
                  setFollowBus(true);
                  setQuery('');
                  setSearchFocused(false);
                  if (collapsedRef.current) animateSheet(false);
                  showToast(`Tracking ${b.label} live`);
                }}
              >
                <View
                  style={[
                    styles.dropdownDot,
                    {
                      backgroundColor:
                        b.status === 'moving'
                          ? theme.emerald
                          : b.status === 'idle'
                            ? theme.amberText
                            : theme.textMuted,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dropdownTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                    {b.label} • {b.routeName}
                  </Text>
                  <Text style={[styles.dropdownSub, { color: theme.textTertiary }]} numberOfLines={1}>
                    {b.plate} • {b.stopsShort}
                  </Text>
                </View>
                <Text style={[styles.dropdownMeta, { color: theme.emeraldText }]}>
                  {b.status === 'moving' ? `${b.speedKmh} km/h` : b.status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Full-Height Interactive Map + Google Maps Style Collapsible Bottom Sheet */}
      <View style={styles.mapStage}>
        <View style={styles.fullMap}>
          <LiveMapView
            buses={buses}
            selectedBusId={activeBus.id}
            onSelectBus={(id) => {
              selectBus(id);
              setFollowBus(true);
              setSearchFocused(false);
              if (collapsedRef.current) animateSheet(false);
            }}
            mapStyle={mapStyle}
            mapCommand={mapCommand}
            followBus={followBus}
            onUserPan={() => setFollowBus(false)}
          />
        </View>

        {/* Live WebSocket Status + Satellite Toggle Row (top-left) */}
        <View style={styles.topLeftOverlay}>
          <View
            style={[
              styles.wsBadgeInline,
              {
                backgroundColor: isDarkMode ? 'rgba(18,20,23,0.92)' : 'rgba(255,255,255,0.94)',
                borderColor: theme.border,
              },
            ]}
          >
            <View
              style={[
                styles.wsDot,
                { backgroundColor: wsConnected ? theme.emerald : theme.amberText },
              ]}
            />
            <Text style={[styles.wsText, { color: theme.textPrimary }]}>
              {wsConnected ? 'Live GPS' : 'Connecting...'}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              const next = mapStyle === 'standard' ? 'satellite' : 'standard';
              setMapStyle(next);
              showToast(next === 'satellite' ? 'Satellite view enabled' : 'Street map view enabled');
            }}
            style={[
              styles.satTogglePill,
              {
                backgroundColor:
                  mapStyle === 'satellite'
                    ? theme.lime
                    : isDarkMode
                      ? 'rgba(18,20,23,0.92)'
                      : 'rgba(255,255,255,0.94)',
                borderColor: mapStyle === 'satellite' ? theme.lime : theme.border,
              },
            ]}
          >
            <Ionicons
              name={mapStyle === 'satellite' ? 'map-outline' : 'globe-outline'}
              size={14}
              color={mapStyle === 'satellite' ? '#111827' : theme.textPrimary}
            />
            <Text
              style={[
                styles.satToggleText,
                { color: mapStyle === 'satellite' ? '#111827' : theme.textPrimary },
              ]}
            >
              {mapStyle === 'satellite' ? 'Street Map' : 'Satellite'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Floating Map Controls (Rotating Compass + Layers + Zoom) */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={[
              styles.mapFab,
              { backgroundColor: theme.white, borderColor: theme.border },
            ]}
            activeOpacity={0.85}
            onPress={() => {
              setFollowBus(true);
              sendMapCommand('recenter');
              showToast(`Compass reset • Following ${activeBus.label}`);
            }}
            accessibilityLabel="Compass & Re-center"
          >
            <View style={{ transform: [{ rotate: `${Math.round(activeBus.heading ?? 0)}deg` }] }}>
              <Ionicons name="navigate" size={18} color={theme.limeDeep} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mapFab, { backgroundColor: theme.white, borderColor: theme.border }]}
            activeOpacity={0.85}
            onPress={() => setFeedbackModalVisible(true)}
          >
            <Ionicons name="warning-outline" size={18} color={theme.amberText} />
          </TouchableOpacity>

          <View
            style={[
              styles.zoomCapsule,
              { backgroundColor: theme.white, borderColor: theme.border },
            ]}
          >
            <TouchableOpacity
              style={styles.zoomBtn}
              activeOpacity={0.75}
              onPress={() => sendMapCommand('zoomIn')}
              accessibilityLabel="Zoom in"
            >
              <Ionicons name="add" size={20} color={theme.textPrimary} />
            </TouchableOpacity>
            <View style={[styles.zoomDivider, { backgroundColor: theme.divider }]} />
            <TouchableOpacity
              style={styles.zoomBtn}
              activeOpacity={0.75}
              onPress={() => sendMapCommand('zoomOut')}
              accessibilityLabel="Zoom out"
            >
              <Ionicons name="remove" size={20} color={theme.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Google-Maps-Style Floating Re-center Pill when user pans away */}
        {!followBus && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setFollowBus(true);
              sendMapCommand('recenter');
              showToast(`Re-centered on ${activeBus.label}`);
            }}
            style={[
              styles.recenterPill,
              {
                backgroundColor: theme.white,
                borderColor: theme.border,
                bottom: isCollapsed ? PEEK_HEIGHT + 14 : sheetHeight + 12,
              },
            ]}
          >
            <Ionicons name="navigate" size={15} color={theme.emeraldText} />
            <Text style={[styles.recenterText, { color: theme.textPrimary }]}>Re-center</Text>
          </TouchableOpacity>
        )}

        {/* Draggable / Collapsible Google-Maps-Style Overlay Sheet (docked card on laptop/desktop) */}
        <Animated.View
          onLayout={onSheetLayout}
          style={[
            styles.sheet,
            { backgroundColor: theme.white, borderTopWidth: 1, borderColor: theme.border },
            isWide && styles.sheetWide,
            { transform: [{ translateY }] },
          ]}
          {...panResponder.panHandlers}
          {...(handleSheetWheel as any)}
        >
          {/* Drag Handle + Tap to Collapse / Expand */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => animateSheet(!isCollapsed)}
            style={styles.handleHit}
          >
            <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />
          </TouchableOpacity>

          {/* Compact Header Row (action pills on top row, full-width bus title below) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => animateSheet(!isCollapsed)}
            style={styles.sheetTopBlock}
          >
            <View style={styles.sheetTopRow}>
              <View style={styles.pinnedLabelRow}>
                <Ionicons
                  name={isThisBusPinned ? 'star' : 'radio-outline'}
                  size={12}
                  color={isThisBusPinned ? theme.lime : theme.emeraldText}
                />
                <Text style={[styles.pinnedLabel, { color: theme.emeraldText }]}>
                  {isThisBusPinned
                    ? 'PINNED BUS'
                    : activeBus.status === 'moving'
                      ? 'LIVE TRACKING'
                      : activeBus.status.toUpperCase()}
                </Text>
              </View>

              <View style={styles.sheetTopRight}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={toggleStopAlertArmed}
                  style={[
                    styles.pinActionPill,
                    { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                    stopAlertArmed && {
                      backgroundColor: theme.lime,
                      borderColor: theme.lime,
                    },
                  ]}
                >
                  <Ionicons
                    name={stopAlertArmed ? 'notifications' : 'notifications-outline'}
                    size={13}
                    color={stopAlertArmed ? '#111827' : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.pinActionText,
                      { color: stopAlertArmed ? '#111827' : theme.textSecondary },
                    ]}
                  >
                    {stopAlertArmed ? '5m Alert ON' : '5m Alert'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => pinBus(activeBus.id)}
                  style={[
                    styles.pinActionPill,
                    { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                    activeBus.id === pinnedBusId && {
                      backgroundColor: theme.mintBg,
                      borderColor: theme.mintBorder,
                    },
                  ]}
                >
                  <Ionicons
                    name={activeBus.id === pinnedBusId ? 'star' : 'star-outline'}
                    size={13}
                    color={
                      activeBus.id === pinnedBusId ? theme.emeraldDark : theme.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.pinActionText,
                      {
                        color:
                          activeBus.id === pinnedBusId ? theme.emeraldDark : theme.textSecondary,
                      },
                    ]}
                  >
                    {activeBus.id === pinnedBusId ? 'Pinned' : 'Pin'}
                  </Text>
                </TouchableOpacity>

                {isCollapsed && (
                  <View style={[styles.peekEtaPill, { backgroundColor: theme.mintBadgeBg }]}>
                    <View
                      style={[
                        styles.liveDot,
                        {
                          backgroundColor:
                            activeBus.status === 'moving' ? theme.emerald : theme.textMuted,
                        },
                      ]}
                    />
                    <Text style={[styles.peekEtaText, { color: theme.emeraldDark }]}>
                      {activeBus.status === 'moving' ? `${activeBus.etaMins} min` : 'Parked'}
                    </Text>
                  </View>
                )}

                <View style={[styles.collapseIconBtn, { backgroundColor: theme.surfaceMuted }]}>
                  <Ionicons
                    name={isCollapsed ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={theme.textSecondary}
                  />
                </View>
              </View>
            </View>

            <Text style={[styles.busTitle, { color: theme.textPrimary }]} numberOfLines={2}>
              {activeBus.label} • {activeBus.routeName}
            </Text>
          </TouchableOpacity>

          {/* Expandable & Scrollable Live Bus Details */}
          <ScrollView
            style={[styles.sheetScroll, { maxHeight: dynamicScrollMax }]}
            contentContainerStyle={styles.sheetDetails}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled
          >
            {/* Two-way Commute Direction Switcher (Auto-detected by GPS & bus heading) */}
            <View style={styles.dirHeaderRow}>
              <Text style={[styles.dirAutoTag, { color: theme.emeraldText }]}>
                {directionSource === 'gps'
                  ? '● Auto (Your GPS Location)'
                  : directionSource === 'bus_heading'
                    ? '● Auto (Bus Heading)'
                    : 'Manual Selection'}
              </Text>
            </View>
            <View
              style={[
                styles.dirSwitch,
                { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.dirBtn,
                  commuteDirection === 'to_college' && { backgroundColor: theme.lime },
                ]}
                activeOpacity={0.8}
                onPress={() => setCommuteDirection('to_college')}
              >
                <Ionicons
                  name="home-outline"
                  size={14}
                  color={commuteDirection === 'to_college' ? '#111827' : theme.textSecondary}
                />
                <Text
                  style={[
                    styles.dirBtnText,
                    {
                      color:
                        commuteDirection === 'to_college' ? '#111827' : theme.textSecondary,
                    },
                  ]}
                >
                  Home → MVIT
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.dirBtn,
                  commuteDirection === 'from_college' && { backgroundColor: theme.lime },
                ]}
                activeOpacity={0.8}
                onPress={() => setCommuteDirection('from_college')}
              >
                <Ionicons
                  name="school-outline"
                  size={14}
                  color={commuteDirection === 'from_college' ? '#111827' : theme.textSecondary}
                />
                <Text
                  style={[
                    styles.dirBtnText,
                    {
                      color:
                        commuteDirection === 'from_college' ? '#111827' : theme.textSecondary,
                    },
                  ]}
                >
                  MVIT → Home
                </Text>
              </TouchableOpacity>
            </View>

            {/* ETA + Live Speed Split Row */}
            <View style={styles.etaRow}>
              <View
                style={[
                  styles.etaBox,
                  { backgroundColor: theme.mintBg, borderColor: theme.mintBorder },
                ]}
              >
                <Ionicons name="time-outline" size={24} color={theme.emeraldText} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.etaHeadline, { color: theme.emeraldDark }]} numberOfLines={1}>
                    {activeBus.status === 'moving'
                      ? `Arriving in ${activeBus.etaMins} mins`
                      : activeBus.status === 'idle'
                        ? 'Engine On • Idle'
                        : activeBus.status === 'nodata'
                          ? 'Signal unavailable'
                          : activeBus.distanceKm < 0.6
                            ? 'At MVIT Campus'
                            : `${activeBus.distanceKm} km from MVIT`}
                  </Text>
                  <Text style={[styles.etaSub, { color: theme.emeraldText }]} numberOfLines={1}>
                    {commuteDirection === 'to_college'
                      ? activeBus.status === 'moving'
                        ? `To ${displayStop} & MVIT (${activeBus.etaClock})`
                        : `${activeBus.locationText} → MVIT`
                      : activeBus.status === 'moving'
                        ? `From MVIT → ${displayStop}`
                        : `MVIT Campus → ${displayStop}`}
                  </Text>
                </View>
              </View>

              <View style={styles.liveMeta}>
                <View style={[styles.liveBadge, { backgroundColor: theme.mintBadgeBg }]}>
                  <View
                    style={[
                      styles.liveDot,
                      {
                        backgroundColor:
                          activeBus.status === 'moving' ? theme.emerald : theme.textMuted,
                      },
                    ]}
                  />
                  <Text style={[styles.liveBadgeText, { color: theme.emeraldDark }]} numberOfLines={1}>
                    {activeBus.status === 'moving'
                      ? `Live • ${activeBus.speedKmh} km/h`
                      : activeBus.status === 'idle'
                        ? 'Idle • 0 km/h'
                        : activeBus.status === 'nodata'
                          ? 'No GPS'
                          : 'Parked'}
                  </Text>
                </View>
                <Text style={[styles.myStopMeta, { color: theme.textPrimary }]} numberOfLines={1}>
                  {activeBus.plate}
                </Text>
                <Text style={[styles.myStopDist, { color: theme.textSecondary }]}>
                  {activeBus.distanceKm} km from MVIT
                </Text>
              </View>
            </View>

            {/* Live Vehicle Telemetry Strip */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.telemetryRow}
            >
              {activeBus.seatCount !== undefined && (
                <View style={[styles.telemetryPill, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
                  <Ionicons name="people-outline" size={14} color={theme.textSecondary} />
                  <Text style={[styles.telemetryText, { color: theme.textPrimary }]}>
                    {activeBus.seatCount} Seats
                  </Text>
                </View>
              )}

              {activeBus.isOverspeed && (
                <View style={[styles.telemetryPill, { backgroundColor: theme.dangerBg, borderColor: theme.danger }]}>
                  <Ionicons name="warning-outline" size={14} color={theme.danger} />
                  <Text style={[styles.telemetryText, { color: theme.danger }]}>Overspeed</Text>
                </View>
              )}
            </ScrollView>

            {/* Full Route Vertical Timeline (all live stops, spacious & legible) */}
            <View style={styles.vStopsHeader}>
              <Text style={[styles.vStopsHeading, { color: theme.textTertiary }]}>
                ROUTE STOPS ({stops.length})
              </Text>
              <Text style={[styles.vStopsUpdated, { color: theme.textTertiary }]}>
                Updated {activeBus.lastUpdatedText || 'Live'}
              </Text>
            </View>

            <View style={styles.vTimeline}>
              {stops.map((stop, idx) => {
                const isPassed = stop.state === 'passed';
                const isCurrent = stop.state === 'current';
                const isTarget = idx === myStopIndex;
                const isLast = idx === stops.length - 1;

                return (
                  <View key={stop.name + idx} style={styles.vStopRow}>
                    <View style={styles.vRailCol}>
                      {isPassed ? (
                        <View style={[styles.vNodePassed, { backgroundColor: theme.emerald }]}>
                          <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                        </View>
                      ) : isCurrent ? (
                        <View style={[styles.vNodeCurrentRing, { backgroundColor: theme.limeSoft }]}>
                          <View style={[styles.vNodeCurrent, { backgroundColor: theme.lime }]}>
                            <MaterialCommunityIcons name="bus" size={12} color="#111827" />
                          </View>
                        </View>
                      ) : isTarget ? (
                        <View style={[styles.vNodeStar, { backgroundColor: theme.limeSoft }]}>
                          <Ionicons name="star" size={14} color={theme.lime} />
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.vNodeUpcoming,
                            { backgroundColor: theme.white, borderColor: theme.borderStrong },
                          ]}
                        />
                      )}
                      {!isLast && (
                        <View
                          style={[
                            styles.vConnector,
                            {
                              backgroundColor: isPassed ? theme.lime : theme.border,
                            },
                          ]}
                        />
                      )}
                    </View>

                    <View
                      style={[
                        styles.vStopCard,
                        isTarget && {
                          backgroundColor: theme.limeTint,
                          borderColor: theme.limeBorder,
                          borderWidth: 1,
                          paddingHorizontal: 10,
                          paddingVertical: 8,
                          borderRadius: Radius.sm,
                        },
                      ]}
                    >
                      <View style={styles.vStopTop}>
                        <Text
                          style={[
                            styles.vStopName,
                            { color: isTarget ? theme.emeraldDark : theme.textPrimary },
                          ]}
                        >
                          {activeBus.id === pinnedBusId && idx === myStopIndex
                            ? displayStop
                            : stop.name}
                        </Text>
                        <Text style={[styles.vStopTime, { color: theme.textSecondary }]}>
                          {stop.time}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.vStopStatus,
                          {
                            color: isTarget
                              ? theme.emeraldText
                              : isCurrent
                                ? theme.limeDeep
                                : theme.textTertiary,
                          },
                        ]}
                      >
                        {isTarget
                          ? 'My Stop ★'
                          : isPassed
                            ? 'Passed'
                            : isCurrent
                              ? 'Current Stop'
                              : 'Upcoming'}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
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
    zIndex: 30,
    position: 'relative',
  },
  searchWrapWide: {
    alignItems: 'center',
  },
  dropdown: {
    position: 'absolute',
    top: 48,
    left: 14,
    right: 14,
    maxHeight: 230,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    zIndex: 40,
    ...Shadows.floating,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  dropdownDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dropdownTitle: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  dropdownSub: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  dropdownMeta: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.emeraldText,
    textTransform: 'capitalize',
  },
  topLeftOverlay: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wsBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    ...Shadows.card,
  },
  satTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    ...Shadows.card,
  },
  satToggleText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
  },
  navBannerWrap: {
    position: 'absolute',
    left: 12,
    right: 62,
    top: 10,
    zIndex: 6,
  },
  navBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0B5345',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10,
    ...Shadows.floating,
  },
  navBannerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  navBannerSub: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
    color: '#A7F3D0',
    marginTop: 1,
  },
  navThenPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#083D33',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 4,
    marginLeft: 10,
    ...Shadows.card,
  },
  navThenText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: '#E2E8F0',
  },
  recenterPill: {
    position: 'absolute',
    left: 14,
    zIndex: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    ...Shadows.floating,
  },
  recenterText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  wsDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  wsText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.textPrimary,
  },
  mapFabActive: {
    backgroundColor: Colors.limeSoft,
    borderColor: Colors.lime,
  },
  pinActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pinActionPillActive: {
    backgroundColor: Colors.mintBg,
    borderColor: Colors.mintBorder,
  },
  pinActionText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.textSecondary,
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
  sheetWide: {
    left: 16,
    right: undefined,
    width: 430,
    bottom: 16,
    borderRadius: 22,
    borderWidth: 1,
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
  sheetTopBlock: {
    marginBottom: 10,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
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
    fontSize: 20,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  sheetScroll: {
    maxHeight: 285,
  },
  sheetDetails: {
    paddingTop: 4,
    paddingBottom: 10,
  },
  dirHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  dirAutoTag: {
    fontFamily: Fonts.semiBold,
    fontSize: 11.5,
  },
  dirSwitch: {
    flexDirection: 'row',
    borderRadius: Radius.pill,
    borderWidth: 1,
    padding: 3,
    marginBottom: 12,
    gap: 4,
  },
  dirBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  dirBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  etaBox: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.mintBg,
    borderWidth: 1,
    borderColor: Colors.mintBorder,
    borderRadius: Radius.md,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  etaHeadline: {
    fontFamily: Fonts.extraBold,
    fontSize: 16,
    color: Colors.emeraldDark,
  },
  etaSub: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.emeraldText,
    marginTop: 2,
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
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: Radius.pill,
    marginBottom: 5,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  liveBadgeText: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    color: Colors.emeraldDark,
  },
  myStopMeta: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    color: Colors.textPrimary,
    maxWidth: '100%',
  },
  myStopDist: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  telemetryRow: {
    gap: 8,
    paddingBottom: 14,
  },
  telemetryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  telemetryText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12.5,
  },
  vStopsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  vStopsHeading: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    letterSpacing: 0.7,
  },
  vStopsUpdated: {
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  vTimeline: {
    paddingLeft: 2,
  },
  vStopRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  vRailCol: {
    width: 24,
    alignItems: 'center',
  },
  vNodePassed: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vNodeCurrentRing: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vNodeCurrent: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vNodeStar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vNodeUpcoming: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    marginTop: 4,
  },
  vConnector: {
    width: 2,
    flex: 1,
    minHeight: 18,
    marginVertical: 3,
    borderRadius: 1,
  },
  vStopCard: {
    flex: 1,
    paddingBottom: 14,
  },
  vStopTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  vStopName: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  vStopTime: {
    fontFamily: Fonts.semiBold,
    fontSize: 12.5,
  },
  vStopStatus: {
    fontFamily: Fonts.medium,
    fontSize: 12.5,
    marginTop: 2,
  },
});
