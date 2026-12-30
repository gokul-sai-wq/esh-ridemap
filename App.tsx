import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Colors, Fonts, Radius, Shadows } from './src/theme/colors';
import { RideMapProvider, useRideMap } from './src/context/RideMapContext';
import { HeaderBar } from './src/components/HeaderBar';
import { BottomNavBar } from './src/components/BottomNavBar';
import { RideMapModals } from './src/components/Modals';
import { MapScreen } from './src/screens/MapScreen';
import { RoutesScreen } from './src/screens/RoutesScreen';
import { BusListScreen } from './src/screens/BusListScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

const RideMapShell: React.FC = () => {
  const { activeTab, toastMessage, isDarkMode, theme } = useRideMap();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const isMapTab = activeTab === 'map';

  const renderScreen = () => {
    switch (activeTab) {
      case 'map':
        return <MapScreen />;
      case 'routes':
        return <RoutesScreen />;
      case 'boards':
        return <BusListScreen />;
      case 'alerts':
        return <AlertsScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <MapScreen />;
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.white }]}
      edges={['top']}
    >
      <StatusBar
        style={isDarkMode ? 'light' : 'dark'}
        backgroundColor={theme.white}
      />
      <HeaderBar />
      <View style={[styles.screenArea, { backgroundColor: theme.surface }]}>
        <View
          style={[
            styles.contentFrame,
            !isMapTab && isWide && {
              maxWidth: width >= 1100 ? 860 : 720,
              width: '100%',
              alignSelf: 'center',
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: theme.border,
            },
          ]}
        >
          {renderScreen()}
        </View>
      </View>
      <BottomNavBar />
      <RideMapModals />
      <SettingsScreen />

      {toastMessage && (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: isDarkMode ? '#F3F4F6' : '#111827',
            },
          ]}
        >
          <Text
            style={[
              styles.toastText,
              { color: isDarkMode ? '#111827' : '#FFFFFF' },
            ]}
          >
            {toastMessage}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Load IBM Plex Sans globally on Expo Web for crisp, professional transit typography
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (!document.getElementById('ridemap-google-font-link')) {
      const link = document.createElement('link');
      link.id = 'ridemap-google-font-link';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    const styleId = 'ridemap-global-font';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html, body, #root, input, textarea, button, div, span {
        font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        -webkit-font-smoothing: antialiased;
      }
    `;
    document.head.appendChild(style);
  }, []);

  if (!fontsLoaded && Platform.OS !== 'web') {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="small" color={Colors.lime} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <RideMapProvider>
        <RideMapShell />
      </RideMapProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  contentFrame: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  toast: {
    position: 'absolute',
    bottom: 84,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    ...Shadows.floating,
  },
  toastText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
});
