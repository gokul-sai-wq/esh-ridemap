import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts } from '../theme/colors';
import { TabName, useRideMap } from '../context/RideMapContext';

export const BottomNavBar: React.FC = () => {
  const { activeTab, setActiveTab, unreadCount } = useRideMap();

  const renderTab = (
    tab: TabName,
    label: string,
    icon: React.ReactNode,
    badge?: number
  ) => {
    const active = activeTab === tab;
    return (
      <TouchableOpacity
        key={tab}
        style={styles.tabItem}
        activeOpacity={0.75}
        onPress={() => setActiveTab(tab)}
      >
        <View style={styles.iconWrap}>
          {icon}
          {badge !== undefined && badge > 0 && (
            <View style={styles.unreadDot} />
          )}
        </View>
        <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
          {label}
        </Text>
        <View style={[styles.activeDot, active && styles.activeDotVisible]} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.bar}>
      {renderTab(
        'map',
        'Map',
        <Ionicons
          name={activeTab === 'map' ? 'map' : 'map-outline'}
          size={21}
          color={activeTab === 'map' ? Colors.lime : Colors.textTertiary}
        />
      )}

      {renderTab(
        'routes',
        'Routes',
        <MaterialCommunityIcons
          name="routes"
          size={22}
          color={activeTab === 'routes' ? Colors.lime : Colors.textTertiary}
        />
      )}

      {renderTab(
        'boards',
        'Boards',
        <Ionicons
          name={activeTab === 'boards' ? 'document-text' : 'document-text-outline'}
          size={21}
          color={activeTab === 'boards' ? Colors.lime : Colors.textTertiary}
        />
      )}

      {renderTab(
        'alerts',
        'Alerts',
        <Ionicons
          name={activeTab === 'alerts' ? 'notifications' : 'notifications-outline'}
          size={21}
          color={activeTab === 'alerts' ? Colors.lime : Colors.textTertiary}
        />,
        unreadCount
      )}

      {renderTab(
        'profile',
        'Profile',
        <Ionicons
          name={activeTab === 'profile' ? 'person' : 'person-outline'}
          size={21}
          color={activeTab === 'profile' ? Colors.lime : Colors.textTertiary}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  iconWrap: {
    position: 'relative',
    marginBottom: 2,
  },
  unreadDot: {
    position: 'absolute',
    top: -1,
    right: -2,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.emerald,
    borderWidth: 1.2,
    borderColor: Colors.white,
  },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.textTertiary,
  },
  labelActive: {
    fontFamily: Fonts.bold,
    color: Colors.limeDeep,
    fontWeight: '700',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
    backgroundColor: 'transparent',
  },
  activeDotVisible: {
    backgroundColor: Colors.lime,
  },
});
