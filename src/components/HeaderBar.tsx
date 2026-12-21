import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Fonts, Radius } from '../theme/colors';
import { MvitCrestBadge, RideMapPinMark } from './RideMapLogo';
import { useRideMap } from '../context/RideMapContext';

const studentAvatar = require('../../assets/images/student-avatar.jpg');

export const HeaderBar: React.FC = () => {
  const { setActiveTab } = useRideMap();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.brandRow}
        activeOpacity={0.8}
        onPress={() => setActiveTab('map')}
      >
        <RideMapPinMark size={24} color={Colors.lime} />
        <Text style={styles.brandText}>RIDEMAP</Text>
      </TouchableOpacity>

      <View style={styles.rightRow}>
        <TouchableOpacity
          style={styles.campusPill}
          activeOpacity={0.8}
          onPress={() => setActiveTab('map')}
        >
          <MvitCrestBadge size={16} />
          <Text style={styles.campusText}>MVIT Campus</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.avatarRing}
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
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: Colors.white,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandText: {
    fontFamily: Fonts.extraBold,
    fontSize: 19.5,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  campusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  campusText: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  avatarRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    padding: 2,
    backgroundColor: Colors.limeSoft,
    borderWidth: 1.5,
    borderColor: Colors.lime,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
});
