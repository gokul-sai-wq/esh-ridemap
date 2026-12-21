import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, ActivityIndicator } from 'react-native';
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

const RideMapShell: React.FC = () => {
  const { activeTab, toastMessage } = useRideMap();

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
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor={Colors.white} />
      <HeaderBar />
      <View style={styles.screenArea}>{renderScreen()}</View>
      <BottomNavBar />
      <RideMapModals />

      {toastMessage && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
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

  // Apply Plus Jakarta Sans globally on Expo Web so all screens & inputs stay uniform
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (!document.getElementById('ridemap-google-font-link')) {
      const link = document.createElement('link');
      link.id = 'ridemap-google-font-link';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
    const styleId = 'ridemap-global-font';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html, body, #root, input, textarea, button, div, span {
        font-family: 'Plus Jakarta Sans', 'PlusJakartaSans_500Medium', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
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
    backgroundColor: Colors.white,
  },
  screenArea: {
    flex: 1,
    backgroundColor: Colors.surface,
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
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    ...Shadows.floating,
  },
  toastText: {
    fontFamily: Fonts.bold,
    color: Colors.white,
    fontSize: 12.5,
  },
});
