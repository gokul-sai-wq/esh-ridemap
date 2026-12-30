import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Radius } from '../theme/colors';
import { BusRecord, BusStatus } from '../data/buses';
import { useRideMap } from '../context/RideMapContext';

const campusBusImg = require('../../assets/images/campus-bus.jpg');

type StatusTab = 'all' | BusStatus;

export const RoutesScreen: React.FC = () => {
  const {
    buses,
    pinnedBusId,
    selectBus,
    myStop,
    counts,
    theme,
  } = useRideMap();

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<StatusTab>('all');

  const tabs: Array<{ key: StatusTab; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'moving', label: 'Moving', count: counts.moving },
    { key: 'idle', label: 'Idle', count: counts.idle },
    { key: 'parked', label: 'Parked', count: counts.parked },
    { key: 'nodata', label: 'NoData', count: counts.nodata },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buses.filter((b) => {
      if (statusTab !== 'all' && b.status !== statusTab) return false;
      if (!q) return true;
      return (
        b.label.toLowerCase().includes(q) ||
        b.routeName.toLowerCase().includes(q) ||
        b.plate.toLowerCase().includes(q) ||
        b.stopsShort.toLowerCase().includes(q)
      );
    });
  }, [buses, search, statusTab]);

  const renderBusCard = ({ item }: { item: BusRecord }) => {
    const isPinned = item.id === pinnedBusId;
    const isMoving = item.status === 'moving';
    const isIdle = item.status === 'idle';
    const isNoData = item.status === 'nodata';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.78}
        onPress={() => selectBus(item.id, true)}
      >
        <Image
          source={item.busImage ? { uri: item.busImage } : campusBusImg}
          defaultSource={campusBusImg}
          style={[styles.busThumb, { backgroundColor: theme.surfaceMuted }]}
          resizeMode="cover"
        />

        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]} numberOfLines={1}>
              {item.label} • {item.routeName}
            </Text>

            {isPinned ? (
              <View style={[styles.pinnedBadge, { backgroundColor: theme.mintBadgeBg }]}>
                <Ionicons name="star" size={10} color={theme.emeraldText} />
                <Text style={[styles.pinnedBadgeText, { color: theme.emeraldDark }]}>PINNED</Text>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: theme.surfaceMuted },
                  isMoving && { backgroundColor: theme.mintBadgeBg },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: theme.textSecondary },
                    isMoving && { color: theme.emeraldDark },
                  ]}
                >
                  {isMoving ? 'Moving' : isIdle ? 'Idle' : isNoData ? 'NoData' : 'Parked'}
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.plateText, { color: theme.textSecondary }]}>
            {item.plate}
            {item.seatCount ? `  •  ${item.seatCount} Seats` : ''}
          </Text>
          <Text style={[styles.stopsText, { color: theme.textTertiary }]} numberOfLines={3}>
            {item.stopsShort}
          </Text>

          <View style={styles.cardBottomRow}>
            {isPinned || isMoving ? (
              <View style={[styles.etaPill, { backgroundColor: theme.mintBg }]}>
                <View style={[styles.etaDot, { backgroundColor: theme.emerald }]} />
                <Text style={[styles.etaPillText, { color: theme.emeraldText }]} numberOfLines={1}>
                  Arriving in {item.etaMins} mins to {isPinned ? myStop : item.myStop}
                </Text>
              </View>
            ) : (
              <View style={styles.parkedLine}>
                <View style={[styles.parkedDot, { backgroundColor: theme.textMuted }]} />
                <Text style={[styles.parkedText, { color: theme.textTertiary }]}>
                  {isNoData ? 'No GPS • Offline' : `Parked • ${item.locationText}`}
                </Text>
              </View>
            )}

            {isPinned ? (
              <TouchableOpacity
                style={styles.trackAction}
                onPress={() => selectBus(item.id, true)}
              >
                <Ionicons name="map-outline" size={14} color={theme.emeraldText} />
                <Text style={[styles.trackActionText, { color: theme.emeraldDark }]}>Track</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.viewAction}
                onPress={() => selectBus(item.id, true)}
              >
                <Text style={[styles.viewActionText, { color: theme.textPrimary }]}>View</Text>
                <Ionicons name="chevron-forward" size={14} color={theme.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      {/* Title Row */}
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Bus Routes</Text>
          <Text style={[styles.subtitle, { color: theme.textTertiary }]}>{counts.all} total buses</Text>
        </View>
      </View>

      {/* Search Vehicle Input */}
      <View style={styles.searchWrap}>
        <View style={[styles.searchBar, { backgroundColor: theme.surfaceMuted }]}>
          <Ionicons name="search" size={18} color={theme.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search vehicle..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.textPrimary }]}
          />
          <Ionicons name="options-outline" size={19} color={theme.textPrimary} />
        </View>
      </View>

      {/* Status Tabs with Counts */}
      <View style={[styles.tabsRow, { borderBottomColor: theme.border }]}>
        {tabs.map((tab) => {
          const active = statusTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabCell, active && { borderBottomColor: theme.lime }]}
              onPress={() => setStatusTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabLabel,
                  { color: active ? theme.emeraldText : theme.textTertiary },
                  active && styles.tabLabelActive,
                ]}
              >
                {tab.label}
              </Text>
              <Text
                style={[
                  styles.tabCount,
                  { color: active ? theme.emeraldDark : theme.textPrimary },
                ]}
              >
                {tab.count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bus List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderBusCard}
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: theme.divider }]} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 23,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: Fonts.medium,
    fontSize: 13.5,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  boardsSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBg,
    borderWidth: 1,
    borderColor: Colors.mintBorder,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  boardsSwitchText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.emeraldDark,
  },
  searchWrap: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 14.5,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: 8,
  },
  tabCell: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 10,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabCellActive: {
    borderBottomColor: Colors.lime,
  },
  tabLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textTertiary,
    marginBottom: 2,
  },
  tabLabelActive: {
    fontFamily: Fonts.bold,
    color: Colors.emeraldText,
    fontWeight: '700',
  },
  tabCount: {
    fontFamily: Fonts.extraBold,
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  tabCountActive: {
    color: Colors.emeraldDark,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    gap: 12,
  },
  busThumb: {
    width: 72,
    height: 58,
    borderRadius: 12,
    marginTop: 2,
  },
  cardBody: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: Fonts.extraBold,
    fontSize: 16.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  pinnedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.emeraldDark,
    letterSpacing: 0.3,
  },
  statusBadge: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  statusBadgeMoving: {
    backgroundColor: Colors.mintBadgeBg,
  },
  statusBadgeNoData: {
    backgroundColor: '#F3F4F6',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  statusBadgeTextMoving: {
    color: Colors.emeraldDark,
  },
  plateText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  stopsText: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    color: Colors.textTertiary,
    marginTop: 5,
    lineHeight: 19,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.xs,
    flexShrink: 1,
  },
  etaDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.emerald,
  },
  etaPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.emeraldText,
  },
  parkedLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  parkedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.textMuted,
  },
  parkedText: {
    fontSize: 11.5,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  trackAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trackActionText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.emeraldDark,
  },
  viewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.divider,
  },
});
