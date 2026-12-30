import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts, Radius } from '../theme/colors';
import { useRideMap } from '../context/RideMapContext';
import { CustomToggle } from '../components/CustomToggle';
import { STUDENT_PROFILE } from '../data/buses';

interface SettingsRow {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  rightSlot?: React.ReactNode;
}

export const SettingsScreen: React.FC = () => {
  const {
    settingsVisible,
    setSettingsVisible,
    isDarkMode,
    toggleDarkMode,
    setDarkMode,
    theme,
    myStop,
    buses,
    pinnedBusId,
    stopAlertEnabled,
    setStopAlertEnabled,
    stopAlertArmed,
    toggleStopAlertArmed,
    boardNotificationsEnabled,
    setBoardNotificationsEnabled,
    setCommuteModalVisible,
    setContactsModalVisible,
    setFeedbackModalVisible,
    showToast,
  } = useRideMap();

  const [query, setQuery] = useState('');
  const pinnedBus = pinnedBusId ? buses.find((b) => b.id === pinnedBusId) : undefined;

  const rows: SettingsRow[] = useMemo(
    () => [
      {
        id: 'appearance',
        icon: isDarkMode ? 'moon-outline' : 'sunny-outline',
        title: 'Appearance',
        subtitle: isDarkMode
          ? 'Dark mode active • Tap to switch to Light mode'
          : 'Light mode active • Tap to switch to Dark mode',
        onPress: () => {
          toggleDarkMode();
          showToast(!isDarkMode ? 'Switched to Dark mode' : 'Switched to Light mode');
        },
        rightSlot: (
          <CustomToggle
            value={isDarkMode}
            onValueChange={(val) => {
              setDarkMode(val);
              showToast(val ? 'Switched to Dark mode' : 'Switched to Light mode');
            }}
          />
        ),
      },
      {
        id: 'commute',
        icon: 'bus-outline',
        title: 'My Commute & Stops',
        subtitle: pinnedBus
          ? `${pinnedBus.label} • Stop: ${myStop}`
          : 'No bus pinned yet • Tap to choose your bus',
        onPress: () => {
          setSettingsVisible(false);
          setCommuteModalVisible(true);
        },
      },
      {
        id: 'notifications',
        icon: 'notifications-outline',
        title: '5-Min Arrival Alert (Push & Sound)',
        subtitle: stopAlertArmed
          ? `Active • Push & sound alert 5 mins before ${myStop}`
          : `Off • Notify with sound 5 mins before ${myStop}`,
        onPress: toggleStopAlertArmed,
        rightSlot: (
          <CustomToggle
            value={stopAlertArmed}
            onValueChange={() => toggleStopAlertArmed()}
          />
        ),
      },
      {
        id: 'boards',
        icon: 'document-text-outline',
        title: 'Official Route Boards',
        subtitle: 'Notify when MVIT route board updates',
        onPress: () => {
          const next = !boardNotificationsEnabled;
          setBoardNotificationsEnabled(next);
          showToast(next ? 'Route board alerts on' : 'Route board alerts off');
        },
        rightSlot: (
          <CustomToggle
            value={boardNotificationsEnabled}
            onValueChange={(val) => {
              setBoardNotificationsEnabled(val);
              showToast(val ? 'Route board alerts on' : 'Route board alerts off');
            }}
          />
        ),
      },
      {
        id: 'contacts',
        icon: 'call-outline',
        title: 'Bus Incharge Contacts',
        subtitle: 'Emergency, transport officer & driver phones',
        onPress: () => {
          setSettingsVisible(false);
          setContactsModalVisible(true);
        },
      },
      {
        id: 'feedback',
        icon: 'chatbubble-ellipses-outline',
        title: 'Support & Feedback',
        subtitle: 'Report a bus delay, route change, or GPS issue',
        onPress: () => {
          setSettingsVisible(false);
          setFeedbackModalVisible(true);
        },
      },
      {
        id: 'about',
        icon: 'information-circle-outline',
        title: 'About',
        subtitle: STUDENT_PROFILE.version,
        onPress: () => {
          showToast('RideMap MVIT v2.4.1 • Live WebSocket Active');
        },
      },
      {
        id: 'logout',
        icon: 'log-out-outline',
        title: 'Log out',
        subtitle: `${STUDENT_PROFILE.id} • ${STUDENT_PROFILE.email}`,
        onPress: () => {
          Alert.alert('Log Out of RideMap', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Log Out',
              style: 'destructive',
              onPress: () => {
                setSettingsVisible(false);
                showToast('Signed out (demo mode)');
              },
            },
          ]);
        },
      },
    ],
    [
      isDarkMode,
      pinnedBus,
      myStop,
      stopAlertEnabled,
      boardNotificationsEnabled,
      toggleDarkMode,
      setDarkMode,
      setSettingsVisible,
      setCommuteModalVisible,
      setContactsModalVisible,
      setFeedbackModalVisible,
      setStopAlertEnabled,
      setBoardNotificationsEnabled,
      showToast,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q)
    );
  }, [rows, query]);

  const bg = isDarkMode ? '#000000' : '#FFFFFF';
  const searchBg = isDarkMode ? '#24262B' : '#F1F3F6';
  const iconColor = isDarkMode ? '#E5E7EB' : '#1F2937';

  return (
    <Modal
      visible={settingsVisible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => setSettingsVisible(false)}
    >
      <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
        <ScrollView
          style={[styles.container, { backgroundColor: bg }]}
          contentContainerStyle={[
            styles.content,
            { maxWidth: 720, width: '100%', alignSelf: 'center' },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top-left X Close Button */}
          <TouchableOpacity
            style={styles.closeBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => setSettingsVisible(false)}
            accessibilityLabel="Close settings"
          >
            <Ionicons name="close" size={26} color={iconColor} />
          </TouchableOpacity>

          {/* Large Clean Settings Title */}
          <Text style={[styles.heading, { color: theme.textPrimary }]}>Settings</Text>

          {/* Pill-shaped Search in settings */}
          <View style={[styles.searchPill, { backgroundColor: searchBg }]}>
            <Ionicons name="search" size={20} color={theme.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search in settings"
              placeholderTextColor={theme.textSecondary}
              style={[styles.searchInput, { color: theme.textPrimary }]}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Spacious Google-Settings-Style Rows */}
          <View style={styles.list}>
            {filtered.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.row}
                activeOpacity={0.7}
                onPress={item.onPress}
              >
                <View style={styles.iconWrap}>
                  <Ionicons
                    name={item.icon}
                    size={23}
                    color={item.id === 'logout' ? theme.danger : iconColor}
                  />
                </View>

                <View style={styles.textWrap}>
                  <Text
                    style={[
                      styles.rowTitle,
                      { color: item.id === 'logout' ? theme.danger : theme.textPrimary },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                    {item.subtitle}
                  </Text>
                </View>

                {item.rightSlot && <View style={styles.rightSlot}>{item.rightSlot}</View>}
              </TouchableOpacity>
            ))}

            {filtered.length === 0 && (
              <View style={styles.emptyBox}>
                <Text style={[styles.emptyText, { color: theme.textTertiary }]}>
                  No matching settings found
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 42,
  },
  closeBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginBottom: 14,
  },
  heading: {
    fontFamily: Fonts.regular,
    fontSize: 30,
    fontWeight: '400',
    letterSpacing: -0.4,
    marginBottom: 20,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.pill,
    paddingHorizontal: 18,
    height: 52,
    gap: 14,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 16,
    paddingVertical: 0,
  },
  list: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 20,
  },
  iconWrap: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: Fonts.medium,
    fontSize: 17,
    fontWeight: '500',
    lineHeight: 22,
  },
  rowSub: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 3,
  },
  rightSlot: {
    marginLeft: 8,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
  },
});
