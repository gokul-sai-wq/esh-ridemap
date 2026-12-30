import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts, Radius, Shadows } from '../theme/colors';
import { OFFICIAL_ROUTE_BOARDS } from '../data/buses';
import { useRideMap } from '../context/RideMapContext';
import { MvitCrestBadge, OfficialBoardBusStrip } from '../components/RideMapLogo';

export const BusListScreen: React.FC = () => {
  const { setContactsModalVisible, theme } = useRideMap();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.surface }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Row */}
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Bus List</Text>
          <Text style={[styles.subtitle, { color: theme.textTertiary }]}>Official Route Boards</Text>
        </View>
      </View>

      {/* Last Updated Mint Banner */}
      <View style={[styles.updateBanner, { backgroundColor: theme.mintBg, borderColor: theme.mintBorder }]}>
        <View style={styles.updateRow}>
          <Ionicons name="time-outline" size={18} color={theme.emeraldText} />
          <Text style={[styles.updateTitle, { color: theme.emeraldDark }]}>Last Updated Jan 12, 2026, 4:23 PM</Text>
        </View>
        <Text style={[styles.updateSub, { color: theme.textSecondary }]}>
          Contact Bus Incharge to update Bus List
        </Text>
        <TouchableOpacity
          style={[styles.contactBtn, { backgroundColor: theme.lime }]}
          activeOpacity={0.85}
          onPress={() => setContactsModalVisible(true)}
        >
          <Ionicons name="call-outline" size={15} color="#111827" />
          <Text style={styles.contactBtnText}>Contact</Text>
        </TouchableOpacity>
      </View>

      {/* Official Route Board Cards */}
      {OFFICIAL_ROUTE_BOARDS.map((board) => (
        <View key={board.id} style={[styles.boardCard, { backgroundColor: theme.white, borderColor: theme.border }]}>
          {/* Board Header */}
          <View style={styles.boardHeader}>
            <View style={styles.boardHeaderLeft}>
              <View style={[styles.smallBusIcon, { backgroundColor: theme.mintBadgeBg }]}>
                <MaterialCommunityIcons name="bus" size={15} color={theme.emeraldText} />
              </View>
              <MvitCrestBadge size={20} />
              <Text
                style={[
                  styles.boardTitle,
                  board.titleColor === 'navy'
                    ? { color: theme.boardNavy }
                    : { color: theme.boardMaroon },
                ]}
                numberOfLines={1}
              >
                {board.title}
              </Text>
            </View>

            <View style={[styles.datePill, { backgroundColor: theme.surfaceAlt }]}>
              <Text style={[styles.datePillText, { color: theme.textPrimary }]}>{board.date}</Text>
            </View>
          </View>

          {/* Compact Route Table */}
          <View style={styles.rowsContainer}>
            {board.rows.map((r, idx) => (
              <View key={r.code + idx} style={styles.routeRow}>
                <Text style={[styles.routeOrigin, { color: theme.textPrimary }]} numberOfLines={1}>
                  {r.code} - {r.origin}
                </Text>
                <Text style={[styles.routeVia, { color: theme.textSecondary }]} numberOfLines={1}>
                  - {r.via}
                </Text>
              </View>
            ))}
          </View>

          {/* Decorative RideMap Bus Strip + Lime Departure Time Pill */}
          <View style={styles.boardFooter}>
            <OfficialBoardBusStrip />
            <View style={[styles.timePill, { backgroundColor: theme.lime }]}>
              <Text style={styles.timePillText}>{board.departureTime}</Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 28,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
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
    fontSize: 14,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  backPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  updateBanner: {
    backgroundColor: Colors.mintBg,
    borderWidth: 1,
    borderColor: Colors.mintBorder,
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 16,
  },
  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  updateTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.emeraldDark,
  },
  updateSub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 10,
  },
  contactBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.lime,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  contactBtnText: {
    fontFamily: Fonts.extraBold,
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  boardCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 13,
    marginBottom: 14,
    ...Shadows.card,
  },
  boardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  boardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  smallBusIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: Colors.mintBadgeBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  datePill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: Radius.xs,
  },
  datePillText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  rowsContainer: {
    gap: 6,
    marginBottom: 10,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  routeOrigin: {
    width: '42%',
    fontFamily: Fonts.bold,
    fontSize: 11.5,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  routeVia: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  boardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  timePill: {
    backgroundColor: Colors.lime,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9,
  },
  timePillText: {
    fontFamily: Fonts.extraBold,
    fontSize: 13.5,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
});
