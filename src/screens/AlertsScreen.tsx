import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts, Radius, Shadows } from '../theme/colors';
import { AppNotification, NotificationCategory } from '../data/buses';
import { useRideMap } from '../context/RideMapContext';

type AlertFilter = 'all' | NotificationCategory;

export const AlertsScreen: React.FC = () => {
  const {
    notifications,
    markAllRead,
    markNotificationRead,
    selectBus,
    setActiveTab,
    theme,
  } = useRideMap();

  const [filter, setFilter] = useState<AlertFilter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const todayItems = filtered.filter((n) => n.group === 'TODAY');
  const earlierItems = filtered.filter((n) => n.group === 'EARLIER');

  const pills: Array<{ key: AlertFilter; label: string; count?: number }> = [
    { key: 'all', label: 'All', count: notifications.length },
    { key: 'my_bus', label: 'My Bus' },
    { key: 'delays', label: 'Delays' },
    { key: 'campus', label: 'Campus Alerts' },
  ];

  const renderIcon = (type: AppNotification['iconType']) => {
    switch (type) {
      case 'bell':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.mintBadgeBg }]}>
            <Ionicons name="notifications" size={20} color={Colors.emeraldText} />
          </View>
        );
      case 'delay':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.amberBg }]}>
            <MaterialCommunityIcons
              name="clock-alert-outline"
              size={22}
              color={Colors.amberText}
            />
          </View>
        );
      case 'bus':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.slateIconBg }]}>
            <MaterialCommunityIcons name="bus" size={21} color={Colors.slateIconText} />
          </View>
        );
      case 'announce':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.skyBg }]}>
            <Ionicons name="megaphone-outline" size={20} color={Colors.skyText} />
          </View>
        );
      case 'bell_check':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.mintBadgeBg }]}>
            <MaterialCommunityIcons
              name="bell-check"
              size={20}
              color={Colors.emeraldText}
            />
          </View>
        );
      default:
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.skyBg }]}>
            <Ionicons name="document-text-outline" size={20} color={Colors.skyText} />
          </View>
        );
    }
  };

  const renderCard = (item: AppNotification) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.card, { backgroundColor: theme.white, borderColor: theme.border }]}
      activeOpacity={0.82}
      onPress={() => {
        markNotificationRead(item.id);
        if (item.busId) {
          selectBus(item.busId, true);
        } else if (item.iconType === 'board') {
          setActiveTab('boards');
        }
      }}
    >
      {item.unread && (
        <View style={[styles.unreadCornerDot, { backgroundColor: theme.emerald, borderColor: theme.surface }]} />
      )}
      {renderIcon(item.iconType)}

      <View style={styles.cardContent}>
        <View style={styles.cardTitleRow}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.timeAgo, { color: theme.textTertiary }]}>{item.timeAgo}</Text>
        </View>

        <Text style={[styles.cardBody, { color: theme.textSecondary }]}>{item.body}</Text>

        {item.pillText && (
          <View style={[styles.etaPill, { backgroundColor: theme.mintBadgeBg }]}>
            <View style={[styles.etaDot, { backgroundColor: theme.emerald }]} />
            <Text style={[styles.etaPillText, { color: theme.emeraldDark }]}>{item.pillText}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      {/* Header Title Row */}
      <View style={[styles.headerRow, { backgroundColor: theme.white }]}>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Notifications</Text>
          <Text style={[styles.titleCount, { color: theme.textTertiary }]}>({notifications.length})</Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} onPress={markAllRead}>
          <Text style={[styles.markRead, { color: theme.emeraldText }]}>Mark all as read</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      <View style={[styles.pillsWrap, { backgroundColor: theme.white, borderBottomColor: theme.divider }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
        >
          {pills.map((pill) => {
            const active = filter === pill.key;
            return (
              <TouchableOpacity
                key={pill.key}
                activeOpacity={0.82}
                onPress={() => setFilter(pill.key)}
                style={[
                  styles.pill,
                  { backgroundColor: theme.surfaceMuted },
                  active && { backgroundColor: theme.lime },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: active ? '#111827' : theme.textPrimary },
                    active && styles.pillTextActive,
                  ]}
                >
                  {pill.label}
                </Text>
                {pill.count !== undefined && (
                  <View style={[styles.countCircle, { backgroundColor: theme.white }]}>
                    <Text
                      style={[
                        styles.countCircleText,
                        { color: active ? theme.emeraldDark : theme.textPrimary },
                      ]}
                    >
                      {pill.count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Notification Feed */}
      <ScrollView
        style={styles.feed}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
      >
        {todayItems.length > 0 && (
          <>
            <Text style={styles.groupLabel}>TODAY</Text>
            {todayItems.map(renderCard)}
          </>
        )}

        {earlierItems.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { marginTop: 14 }]}>EARLIER</Text>
            {earlierItems.map(renderCard)}
          </>
        )}

        {filtered.length === 0 && (
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-off-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No alerts in this category yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 23,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  titleCount: {
    fontFamily: Fonts.medium,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textTertiary,
  },
  markRead: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.emeraldText,
  },
  pillsWrap: {
    backgroundColor: Colors.white,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  pillsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  pillActive: {
    backgroundColor: Colors.lime,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pillTextActive: {
    color: Colors.white,
    fontWeight: '800',
  },
  countCircle: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countCircleActive: {
    backgroundColor: Colors.white,
  },
  countCircleText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  countCircleTextActive: {
    color: Colors.emeraldDark,
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 26,
  },
  groupLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  card: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
    ...Shadows.card,
  },
  unreadCornerDot: {
    position: 'absolute',
    top: -3,
    left: -3,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: Colors.emerald,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 3,
  },
  cardTitle: {
    flex: 1,
    fontFamily: Fonts.extraBold,
    fontSize: 15.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  timeAgo: {
    fontFamily: Fonts.medium,
    fontSize: 12.5,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  cardBody: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  etaPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    marginTop: 8,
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
    color: Colors.emeraldDark,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    color: Colors.textTertiary,
  },
});
