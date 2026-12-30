import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts, Radius } from '../theme/colors';
import { MvitCrestBadge, RideMapPinMark, RideMapWordmark } from './RideMapLogo';
import { useRideMap } from '../context/RideMapContext';

const studentAvatar = require('../../assets/images/student-avatar.jpg');

export const HeaderBar: React.FC = () => {
  const {
    setActiveTab,
    isDarkMode,
    toggleDarkMode,
    setSettingsVisible,
    theme,
    showToast,
  } = useRideMap();

  return (
    <View style={[styles.container, { backgroundColor: theme.white }]}>
      <TouchableOpacity
        style={styles.brandRow}
        activeOpacity={0.8}
        onPress={() => setActiveTab('map')}
      >
        <RideMapPinMark size={25} color={theme.lime} cutoutColor={theme.white} />
        <RideMapWordmark darkTextColor={theme.textPrimary} fontSize={19.5} />
      </TouchableOpacity>

      <View style={styles.rightRow}>
        <TouchableOpacity
          style={[
            styles.campusPill,
            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
          ]}
          activeOpacity={0.8}
          onPress={() => setActiveTab('map')}
        >
          <MvitCrestBadge size={16} />
          <Text style={[styles.campusText, { color: theme.textPrimary }]}>MVIT</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.iconBtn,
            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
          ]}
          activeOpacity={0.8}
          onPress={() => {
            toggleDarkMode();
            showToast(!isDarkMode ? 'Dark mode enabled' : 'Light mode enabled');
          }}
          accessibilityLabel="Toggle dark or light mode"
        >
          <Ionicons
            name={isDarkMode ? 'sunny-outline' : 'moon-outline'}
            size={17}
            color={theme.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.iconBtn,
            { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
          ]}
          activeOpacity={0.8}
          onPress={() => setSettingsVisible(true)}
          accessibilityLabel="Open settings"
        >
          <Ionicons name="settings-outline" size={17} color={theme.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.avatarRing,
            { backgroundColor: theme.limeSoft, borderColor: theme.lime },
          ]}
          activeOpacity={0.8}
          onPress={() => setActiveTab('profile')}
        >
          <Image source={studentAvatar} style={styles.avatar} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  brandText: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  campusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  campusText: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    padding: 2,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
});
