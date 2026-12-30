import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Fonts } from '../theme/colors';
import { TabName, useRideMap } from '../context/RideMapContext';

export const BottomNavBar: React.FC = () => {
  const { activeTab, setActiveTab, unreadCount, theme } = useRideMap();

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
            <View
              style={[
                styles.unreadDot,
                { backgroundColor: theme.emerald, borderColor: theme.white },
              ]}
            />
          )}
        </View>
        <Text
          style={[
            styles.label,
            { color: active ? theme.limeDeep : theme.textTertiary },
            active && styles.labelActive,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <View
          style={[
            styles.activeDot,
            active && { backgroundColor: theme.lime },
          ]}
        />
      </TouchableOpacity>
    );
  };

  const mapActive = activeTab === 'map';

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: theme.white, borderTopColor: theme.border },
      ]}
    >
      {renderTab(
        'routes',
        'Routes',
        <MaterialCommunityIcons
          name="routes"
          size={22}
          color={activeTab === 'routes' ? theme.lime : theme.textTertiary}
        />
      )}

      {renderTab(
        'boards',
        'Boards',
        <Ionicons
          name={activeTab === 'boards' ? 'document-text' : 'document-text-outline'}
          size={21}
          color={activeTab === 'boards' ? theme.lime : theme.textTertiary}
        />
      )}

      {/* Center Map Tab (automatically selected on launch) */}
      <TouchableOpacity
        style={styles.tabItem}
        activeOpacity={0.8}
        onPress={() => setActiveTab('map')}
      >
        <View
          style={[
            styles.centerMapBtn,
            {
              backgroundColor: mapActive ? theme.lime : theme.surfaceMuted,
              borderColor: mapActive ? theme.lime : theme.border,
            },
          ]}
        >
          <Ionicons
            name={mapActive ? 'map' : 'map-outline'}
            size={21}
            color={mapActive ? '#111827' : theme.textTertiary}
          />
        </View>
        <Text
          style={[
            styles.label,
            { color: mapActive ? theme.limeDeep : theme.textTertiary, marginTop: 2 },
            mapActive && styles.labelActive,
          ]}
          numberOfLines={1}
        >
          Map
        </Text>
      </TouchableOpacity>

      {renderTab(
        'alerts',
        'Alerts',
        <Ionicons
          name={activeTab === 'alerts' ? 'notifications' : 'notifications-outline'}
          size={21}
          color={activeTab === 'alerts' ? theme.lime : theme.textTertiary}
        />,
        unreadCount
      )}

      {renderTab(
        'profile',
        'Profile',
        <Ionicons
          name={activeTab === 'profile' ? 'person' : 'person-outline'}
          size={21}
          color={activeTab === 'profile' ? theme.lime : theme.textTertiary}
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
    borderTopWidth: 1,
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
    marginBottom: 3,
  },
  centerMapBtn: {
    width: 44,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: -1,
    right: -2,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.2,
  },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 11.5,
    fontWeight: '600',
  },
  labelActive: {
    fontFamily: Fonts.bold,
    fontWeight: '700',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
    backgroundColor: 'transparent',
  },
});
