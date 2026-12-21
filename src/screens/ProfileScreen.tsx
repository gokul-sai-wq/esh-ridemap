import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows } from '../theme/colors';
import { STUDENT_PROFILE } from '../data/buses';
import { useRideMap } from '../context/RideMapContext';
import { CustomToggle } from '../components/CustomToggle';

const studentAvatar = require('../../assets/images/student-avatar.jpg');

export const ProfileScreen: React.FC = () => {
  const {
    buses,
    pinnedBusId,
    myStop,
    stopAlertEnabled,
    setStopAlertEnabled,
    boardNotificationsEnabled,
    setBoardNotificationsEnabled,
    setCommuteModalVisible,
    setContactsModalVisible,
    setFeedbackModalVisible,
    showToast,
  } = useRideMap();

  const pinnedBus = buses.find((b) => b.id === pinnedBusId) || buses[0];

  const handleLogout = () => {
    Alert.alert(
      'Log Out of RideMap',
      'Are you sure you want to log out of your MVIT RideMap account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => showToast('Signed out (demo mode)'),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Student Profile Card (Mint Tint) */}
      <View style={styles.profileCard}>
        <View style={styles.avatarOuter}>
          <Image source={studentAvatar} style={styles.avatarImg} />
        </View>

        <View style={styles.profileMeta}>
          <Text style={styles.studentName}>{STUDENT_PROFILE.name}</Text>
          <Text style={styles.studentSub}>{STUDENT_PROFILE.subtitle}</Text>
          <Text style={styles.studentId}>
            ID: {STUDENT_PROFILE.id} • {STUDENT_PROFILE.email}
          </Text>
          <View style={styles.commuterBadge}>
            <View style={styles.commuterDot} />
            <Text style={styles.commuterText}>Commuter ({pinnedBus.label})</Text>
          </View>
        </View>
      </View>

      {/* MY COMMUTE Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>MY COMMUTE</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setCommuteModalVisible(true)}
        >
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.commuteCard}>
        <View style={styles.commuteTop}>
          <View style={styles.commuteTitleRow}>
            <MaterialCommunityIcons name="bus" size={20} color={Colors.textPrimary} />
            <Text style={styles.commuteBusTitle} numberOfLines={1}>
              {pinnedBus.label} • {pinnedBus.routeName}
            </Text>
          </View>
          <View style={styles.platePill}>
            <Text style={styles.platePillText}>{pinnedBus.plate}</Text>
          </View>
        </View>

        {/* Vertical 3-Step Route Timeline */}
        <View style={styles.vTimeline}>
          <View style={styles.vLine} />

          <View style={styles.vRow}>
            <View style={styles.vDotHollow} />
            <Text style={styles.vText} numberOfLines={1}>
              {pinnedBus.stopsShort}
            </Text>
          </View>

          <View style={styles.vRow}>
            <View style={styles.vDotActiveOuter}>
              <View style={styles.vDotActiveInner} />
            </View>
            <View style={styles.vStopWrap}>
              <Text style={styles.vStopText}>
                My Stopping: <Text style={styles.vStopBold}>{myStop}</Text>
              </Text>
              <Ionicons name="star" size={13} color={Colors.lime} />
              <View style={styles.arrivingPill}>
                <Text style={styles.arrivingPillText}>
                  Arriving in {pinnedBus.etaMins} mins
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.vRow}>
            <View style={styles.vDotHollow} />
            <Text style={styles.vText}>
              Destination: {STUDENT_PROFILE.destination}
            </Text>
          </View>
        </View>
      </View>

      {/* COMMUTE PREFERENCES */}
      <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 8 }]}>
        COMMUTE PREFERENCES
      </Text>

      <View style={styles.prefsCard}>
        {/* Toggle Row 1 */}
        <View style={styles.prefRow}>
          <View style={[styles.prefIcon, { backgroundColor: Colors.mintBg }]}>
            <Ionicons name="notifications-outline" size={19} color={Colors.emeraldText} />
          </View>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Stop Alert Notifications</Text>
            <Text style={styles.prefSub}>Alert me 5 mins before {myStop}</Text>
          </View>
          <CustomToggle value={stopAlertEnabled} onValueChange={setStopAlertEnabled} />
        </View>

        <View style={styles.prefDivider} />

        {/* Toggle Row 2 */}
        <View style={styles.prefRow}>
          <View style={[styles.prefIcon, { backgroundColor: Colors.skyBg }]}>
            <Ionicons name="document-text-outline" size={19} color={Colors.skyText} />
          </View>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Official Route Boards</Text>
            <Text style={styles.prefSub}>Notify when route board changes</Text>
          </View>
          <CustomToggle
            value={boardNotificationsEnabled}
            onValueChange={setBoardNotificationsEnabled}
          />
        </View>

        <View style={styles.prefDivider} />

        {/* Nav Row 1 */}
        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.7}
          onPress={() => setCommuteModalVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: Colors.peachBg }]}>
            <Ionicons name="location-outline" size={19} color={Colors.peachText} />
          </View>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Preferred Stopping Point</Text>
            <Text style={styles.prefSub}>{myStop} (Default)</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.prefDivider} />

        {/* Nav Row 2 */}
        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.7}
          onPress={() => setContactsModalVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: Colors.lavenderBg }]}>
            <Ionicons name="call-outline" size={19} color={Colors.lavenderText} />
          </View>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Bus Incharge Contacts</Text>
            <Text style={styles.prefSub}>Emergency & driver contacts list</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.prefDivider} />

        {/* Nav Row 3 */}
        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.7}
          onPress={() => setFeedbackModalVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: Colors.slateIconBg }]}>
            <Ionicons name="help-circle-outline" size={20} color={Colors.slateIconText} />
          </View>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Support & Feedback</Text>
            <Text style={styles.prefSub}>Report a bus delay or issue</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ACCOUNT ACTIONS */}
      <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 8 }]}>
        ACCOUNT ACTIONS
      </Text>

      <TouchableOpacity
        style={styles.logoutCard}
        activeOpacity={0.78}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
        <Text style={styles.logoutText}>Log Out of RideMap</Text>
      </TouchableOpacity>

      <Text style={styles.footerVersion}>{STUDENT_PROFILE.version}</Text>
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
    paddingTop: 12,
    paddingBottom: 26,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.mintBg,
    borderWidth: 1,
    borderColor: Colors.mintBorder,
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 18,
    ...Shadows.card,
  },
  avatarOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
    borderColor: Colors.emerald,
    padding: 3,
    backgroundColor: Colors.white,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
  },
  profileMeta: {
    flex: 1,
  },
  studentName: {
    fontSize: 18.5,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  studentSub: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.emeraldText,
    marginTop: 1,
  },
  studentId: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  commuterBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: Radius.pill,
    marginTop: 7,
  },
  commuterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.emerald,
  },
  commuterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.emeraldDark,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.6,
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.emeraldText,
  },
  commuteCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    ...Shadows.card,
  },
  commuteTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  commuteTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  commuteBusTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  platePill: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.xs,
  },
  platePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  vTimeline: {
    position: 'relative',
    gap: 11,
    paddingLeft: 2,
  },
  vLine: {
    position: 'absolute',
    left: 7,
    top: 8,
    bottom: 8,
    width: 1.5,
    backgroundColor: Colors.borderStrong,
  },
  vRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  vDotHollow: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.textMuted,
  },
  vDotActiveOuter: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: Colors.mintBadgeBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -2,
  },
  vDotActiveInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.emerald,
  },
  vText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  vStopWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  vStopText: {
    fontSize: 12.5,
    color: Colors.textPrimary,
  },
  vStopBold: {
    fontWeight: '800',
  },
  arrivingPill: {
    backgroundColor: Colors.mintBadgeBg,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: Radius.xs,
  },
  arrivingPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.emeraldText,
  },
  prefsCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  prefIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefText: {
    flex: 1,
  },
  prefTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  prefSub: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  prefDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginLeft: 62,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    ...Shadows.card,
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.danger,
  },
  footerVersion: {
    fontSize: 11.5,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
  },
});
