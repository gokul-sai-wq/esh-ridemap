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
import { Fonts, Radius, Shadows } from '../theme/colors';
import { STUDENT_PROFILE } from '../data/buses';
import { useRideMap } from '../context/RideMapContext';
import { CustomToggle } from '../components/CustomToggle';

const studentAvatar = require('../../assets/images/student-avatar.jpg');

export const ProfileScreen: React.FC = () => {
  const {
    buses,
    pinnedBusId,
    myStop,
    isDarkMode,
    toggleDarkMode,
    setDarkMode,
    setSettingsVisible,
    theme,
    setCommuteModalVisible,
    setContactsModalVisible,
    setFeedbackModalVisible,
    showToast,
  } = useRideMap();

  const pinnedBus = pinnedBusId ? buses.find((b) => b.id === pinnedBusId) : undefined;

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
      style={[styles.container, { backgroundColor: theme.surface }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Student Profile Card */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: theme.mintBg, borderColor: theme.mintBorder },
        ]}
      >
        <View
          style={[
            styles.avatarOuter,
            { borderColor: theme.emerald, backgroundColor: theme.white },
          ]}
        >
          <Image source={studentAvatar} style={styles.avatarImg} />
        </View>

        <View style={styles.profileMeta}>
          <Text style={[styles.studentName, { color: theme.textPrimary }]}>
            {STUDENT_PROFILE.name}
          </Text>
          <Text style={[styles.studentSub, { color: theme.emeraldText }]}>
            {STUDENT_PROFILE.subtitle}
          </Text>
          <Text style={[styles.studentId, { color: theme.textSecondary }]}>
            ID: {STUDENT_PROFILE.id} • {STUDENT_PROFILE.email}
          </Text>
          <View style={[styles.commuterBadge, { backgroundColor: theme.mintBadgeBg }]}>
            <View
              style={[
                styles.commuterDot,
                { backgroundColor: pinnedBus ? theme.emerald : theme.textMuted },
              ]}
            />
            <Text style={[styles.commuterText, { color: theme.emeraldDark }]}>
              {pinnedBus ? `Commuter (${pinnedBus.label})` : 'No bus pinned yet'}
            </Text>
          </View>
        </View>
      </View>

      {/* MY COMMUTE Section */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>MY COMMUTE</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setCommuteModalVisible(true)}
        >
          <Text style={[styles.editLink, { color: theme.emeraldText }]}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.commuteCard,
          { backgroundColor: theme.white, borderColor: theme.border },
        ]}
      >
        {pinnedBus ? (
          <>
            <View style={styles.commuteTop}>
              <View style={styles.commuteTitleRow}>
                <MaterialCommunityIcons name="bus" size={21} color={theme.textPrimary} />
                <Text style={[styles.commuteBusTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                  {pinnedBus.label} • {pinnedBus.routeName}
                </Text>
              </View>
              <View style={[styles.platePill, { backgroundColor: theme.surfaceMuted }]}>
                <Text style={[styles.platePillText, { color: theme.textSecondary }]}>
                  {pinnedBus.plate}
                </Text>
              </View>
            </View>

            <View style={styles.vTimeline}>
              <View style={[styles.vLine, { backgroundColor: theme.borderStrong }]} />

              <View style={styles.vRow}>
                <View
                  style={[
                    styles.vDotHollow,
                    { backgroundColor: theme.white, borderColor: theme.textMuted },
                  ]}
                />
                <Text style={[styles.vText, { color: theme.textSecondary }]} numberOfLines={1}>
                  {pinnedBus.stopsShort}
                </Text>
              </View>

              <View style={styles.vRow}>
                <View style={[styles.vDotActiveOuter, { backgroundColor: theme.mintBadgeBg }]}>
                  <View style={[styles.vDotActiveInner, { backgroundColor: theme.emerald }]} />
                </View>
                <View style={styles.vStopWrap}>
                  <Text style={[styles.vStopText, { color: theme.textPrimary }]}>
                    My Stopping: <Text style={styles.vStopBold}>{myStop}</Text>
                  </Text>
                  <Ionicons name="star" size={14} color={theme.lime} />
                  <View style={[styles.arrivingPill, { backgroundColor: theme.mintBadgeBg }]}>
                    <Text style={[styles.arrivingPillText, { color: theme.emeraldText }]}>
                      {pinnedBus.status === 'moving'
                        ? `Arriving in ${pinnedBus.etaMins} mins`
                        : pinnedBus.locationText}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.vRow}>
                <View
                  style={[
                    styles.vDotHollow,
                    { backgroundColor: theme.white, borderColor: theme.textMuted },
                  ]}
                />
                <Text style={[styles.vText, { color: theme.textSecondary }]}>
                  Destination: {STUDENT_PROFILE.destination}
                </Text>
              </View>
            </View>
          </>
        ) : (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setCommuteModalVisible(true)}
            style={styles.emptyCommute}
          >
            <MaterialCommunityIcons name="bus-marker" size={28} color={theme.textMuted} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.commuteBusTitle, { color: theme.textPrimary }]}>
                No pinned bus selected
              </Text>
              <Text style={[styles.vText, { color: theme.textTertiary, marginTop: 2 }]}>
                Tap here or use Pin on any bus to set your daily commute
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={19} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* APPEARANCE & SETTINGS */}
      <Text style={[styles.sectionTitle, { color: theme.textTertiary, marginTop: 22, marginBottom: 10 }]}>
        PREFERENCES & SETTINGS
      </Text>

      <View
        style={[
          styles.prefsCard,
          { backgroundColor: theme.white, borderColor: theme.border },
        ]}
      >
        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.75}
          onPress={() => {
            toggleDarkMode();
            showToast(!isDarkMode ? 'Switched to Dark mode' : 'Switched to Light mode');
          }}
        >
          <View style={[styles.prefIcon, { backgroundColor: theme.slateIconBg }]}>
            <Ionicons
              name={isDarkMode ? 'moon' : 'sunny-outline'}
              size={20}
              color={theme.slateIconText}
            />
          </View>
          <View style={styles.prefText}>
            <Text style={[styles.prefTitle, { color: theme.textPrimary }]}>Dark Mode</Text>
            <Text style={[styles.prefSub, { color: theme.textTertiary }]}>
              {isDarkMode ? 'Dark theme active' : 'Light theme active'}
            </Text>
          </View>
          <CustomToggle
            value={isDarkMode}
            onValueChange={(val) => {
              setDarkMode(val);
              showToast(val ? 'Switched to Dark mode' : 'Switched to Light mode');
            }}
          />
        </TouchableOpacity>

        <View style={[styles.prefDivider, { backgroundColor: theme.divider }]} />

        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.75}
          onPress={() => setSettingsVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: theme.skyBg }]}>
            <Ionicons name="settings-outline" size={20} color={theme.skyText} />
          </View>
          <View style={styles.prefText}>
            <Text style={[styles.prefTitle, { color: theme.textPrimary }]}>All Settings</Text>
            <Text style={[styles.prefSub, { color: theme.textTertiary }]}>
              Notifications, stops, contacts, about
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color={theme.textMuted} />
        </TouchableOpacity>

        <View style={[styles.prefDivider, { backgroundColor: theme.divider }]} />

        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.75}
          onPress={() => setContactsModalVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: theme.lavenderBg }]}>
            <Ionicons name="call-outline" size={20} color={theme.lavenderText} />
          </View>
          <View style={styles.prefText}>
            <Text style={[styles.prefTitle, { color: theme.textPrimary }]}>
              Bus Incharge Contacts
            </Text>
            <Text style={[styles.prefSub, { color: theme.textTertiary }]}>
              Emergency & driver contacts list
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color={theme.textMuted} />
        </TouchableOpacity>

        <View style={[styles.prefDivider, { backgroundColor: theme.divider }]} />

        <TouchableOpacity
          style={styles.prefRow}
          activeOpacity={0.75}
          onPress={() => setFeedbackModalVisible(true)}
        >
          <View style={[styles.prefIcon, { backgroundColor: theme.peachBg }]}>
            <Ionicons name="help-circle-outline" size={21} color={theme.peachText} />
          </View>
          <View style={styles.prefText}>
            <Text style={[styles.prefTitle, { color: theme.textPrimary }]}>
              Support & Feedback
            </Text>
            <Text style={[styles.prefSub, { color: theme.textTertiary }]}>
              Report a bus delay or issue
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color={theme.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ACCOUNT ACTIONS */}
      <Text style={[styles.sectionTitle, { color: theme.textTertiary, marginTop: 22, marginBottom: 10 }]}>
        ACCOUNT ACTIONS
      </Text>

      <TouchableOpacity
        style={[
          styles.logoutCard,
          { backgroundColor: theme.white, borderColor: theme.border },
        ]}
        activeOpacity={0.78}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={21} color={theme.danger} />
        <Text style={[styles.logoutText, { color: theme.danger }]}>Log Out of RideMap</Text>
      </TouchableOpacity>

      <Text style={[styles.footerVersion, { color: theme.textMuted }]}>
        {STUDENT_PROFILE.version}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 34,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 22,
    ...Shadows.card,
  },
  avatarOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
    padding: 3,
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
    fontFamily: Fonts.extraBold,
    fontSize: 19.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  studentSub: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  studentId: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    marginTop: 3,
  },
  commuterBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    marginTop: 8,
  },
  commuterDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  commuterText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  editLink: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    fontWeight: '700',
  },
  commuteCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 16,
    ...Shadows.card,
  },
  emptyCommute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  commuteTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  commuteTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  commuteBusTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 15.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  platePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.xs,
  },
  platePillText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
    fontWeight: '700',
  },
  vTimeline: {
    position: 'relative',
    gap: 13,
    paddingLeft: 2,
  },
  vLine: {
    position: 'absolute',
    left: 7,
    top: 8,
    bottom: 8,
    width: 1.5,
  },
  vRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vDotHollow: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2,
  },
  vDotActiveOuter: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -2,
  },
  vDotActiveInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  vText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13.5,
  },
  vStopWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  vStopText: {
    fontFamily: Fonts.medium,
    fontSize: 13.5,
  },
  vStopBold: {
    fontFamily: Fonts.extraBold,
    fontWeight: '800',
  },
  arrivingPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  arrivingPillText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    fontWeight: '700',
  },
  prefsCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...Shadows.card,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  prefIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefText: {
    flex: 1,
  },
  prefTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15.5,
    fontWeight: '700',
  },
  prefSub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  prefDivider: {
    height: 1,
    marginLeft: 68,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    ...Shadows.card,
  },
  logoutText: {
    fontFamily: Fonts.bold,
    fontSize: 15.5,
    fontWeight: '700',
  },
  footerVersion: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
  },
});
