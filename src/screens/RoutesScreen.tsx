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
import { Colors, Radius } from '../theme/colors';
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
          style={styles.busThumb}
          resizeMode="cover"
        />

        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.label} • {item.routeName}
            </Text>

            {isPinned ? (
              <View style={styles.pinnedBadge}>
                <Ionicons name="star" size={10} color={Colors.emeraldText} />
                <Text style={styles.pinnedBadgeText}>PINNED</Text>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBadge,
                  isMoving && styles.statusBadgeMoving,
                  isNoData && styles.statusBadgeNoData,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isMoving && styles.statusBadgeTextMoving,
                  ]}
                >
                  {isMoving ? 'Moving' : isIdle ? 'Idle' : isNoData ? 'NoData' : 'Parked'}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.plateText}>
            No. #{item.number}  •  {item.plate}
          </Text>
          <Text style={styles.stopsText} numberOfLines={2}>
            {item.stopsShort}
          </Text>

          <View style={styles.cardBottomRow}>
            {isPinned || isMoving ? (
              <View style={styles.etaPill}>
                <View style={styles.etaDot} />
                <Text style={styles.etaPillText} numberOfLines={1}>
                  Arriving in {item.etaMins} mins to {isPinned ? myStop : item.myStop}
                </Text>
              </View>
            ) : (
              <View style={styles.parkedLine}>
                <View style={styles.parkedDot} />
                <Text style={styles.parkedText}>
                  {isNoData ? 'No GPS • Offline' : `Parked • ${item.locationText}`}
                </Text>
              </View>
            )}

            {isPinned ? (
              <TouchableOpacity
                style={styles.trackAction}
                onPress={() => selectBus(item.id, true)}
              >
                <Ionicons name="map-outline" size={14} color={Colors.emeraldText} />
                <Text style={styles.trackActionText}>Track</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.viewAction}
                onPress={() => selectBus(item.id, true)}
              >
                <Text style={styles.viewActionText}>View</Text>
                <Ionicons name="chevron-forward" size={14} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Title Row */}
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title}>Bus Routes</Text>
          <Text style={styles.subtitle}>{counts.all} total buses</Text>
        </View>
      </View>

      {/* Search Vehicle Input */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search vehicle..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          <Ionicons name="options-outline" size={19} color={Colors.textPrimary} />
        </View>
      </View>

      {/* Status Tabs with Counts */}
      <View style={styles.tabsRow}>
        {tabs.map((tab) => {
          const active = statusTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabCell, active && styles.tabCellActive]}
              onPress={() => setStatusTab(tab.key)}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              <Text style={[styles.tabCount, active && styles.tabCountActive]}>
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
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginTop: 1,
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
    fontSize: 14,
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
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textTertiary,
    marginBottom: 2,
  },
  tabLabelActive: {
    color: Colors.emeraldText,
    fontWeight: '700',
  },
  tabCount: {
    fontSize: 13.5,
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
    width: 68,
    height: 54,
    borderRadius: 10,
    backgroundColor: Colors.surfaceMuted,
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
    fontSize: 15,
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
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stopsText: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 3,
    lineHeight: 16,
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
