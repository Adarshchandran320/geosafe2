import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "GeoSafe",
  slug: "geosafe",
  owner: "joeljain04",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff"
  },
  assetBundlePatterns: [
    "**/*"
  ],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.bvet.geosafe", // Added for consistency
    // REQUIRED: iOS Background Permissions
    infoPlist: {
      UIBackgroundModes: ["location", "fetch"],
      NSLocationAlwaysAndWhenInUseUsageDescription: "GeoSafe needs your location in the background to monitor safety status.",
      NSLocationAlwaysUsageDescription: "GeoSafe needs your location in the background to monitor safety status.",
      NSLocationWhenInUseUsageDescription: "GeoSafe needs your location to track your safety."
    }
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff"
    },
    package: "com.bvet.geosafe",
    // REQUIRED: Android Background Permissions
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "ACCESS_BACKGROUND_LOCATION",
      "FOREGROUND_SERVICE"
    ],
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
      }
    }
  },
  web: {
    favicon: "./assets/favicon.png"
  },
  plugins: [
    [
      "expo-location",
      {
        "locationAlwaysAndWhenInUsePermission": "Allow GeoSafe to use your location."
      }
    ],
    "expo-task-manager",
    "expo-notifications"
  ],
  extra: {
    eas: {
      projectId: "ff8aefa8-34f6-4a26-9783-20d42566264a"
    }
  }
});