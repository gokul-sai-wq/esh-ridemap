export default ({ config }) => {
  const googleMapsAndroidKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY ||
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    '';
  const googleMapsIosKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_IOS_KEY ||
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    '';

  return {
    ...config,
    name: 'RideMap MVIT',
    slug: 'ridemap-mvit',
    version: '2.4.1',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    icon: './assets/images/ridemap-logo.jpg',
    splash: {
      image: './assets/images/ridemap-logo.jpg',
      resizeMode: 'contain',
      backgroundColor: '#000000',
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'in.mvit.ridemap',
      config: {
        googleMapsApiKey: googleMapsIosKey,
      },
    },
    android: {
      package: 'in.mvit.ridemap',
      versionCode: 1,
      permissions: [
        'ACCESS_COARSE_LOCATION',
        'ACCESS_FINE_LOCATION',
        'VIBRATE',
        'INTERNET',
      ],
      adaptiveIcon: {
        foregroundImage: './assets/images/ridemap-logo.jpg',
        backgroundColor: '#000000',
      },
      config: {
        googleMaps: {
          apiKey: googleMapsAndroidKey,
        },
      },
    },
    web: {
      favicon: './assets/images/ridemap-logo.jpg',
      bundler: 'metro',
    },
    extra: {
      hasGoogleMapsKey: Boolean(
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
          process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY ||
          process.env.EXPO_PUBLIC_GOOGLE_MAPS_IOS_KEY
      ),
    },
  };
};
