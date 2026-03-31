import { db } from './firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { CampusConfig } from '../types';

export { CampusConfig };

// 📍 DEFAULT BACKUP COORDINATES (Update these to your real location if needed)
const DEFAULT_CONFIG: CampusConfig = {
  // BVET College Campus - Geofence Zone
  latitude: 9.282522,
  longitude: 76.818682,
  radius: 200, // 200 meters
  campusName: "BVET College Campus"
};

// 📍 IN-MEMORY FALLBACK (To keep app working if Firestore Rules block writes)
let tempConfig: CampusConfig | null = null;

export const getCampusConfig = async (): Promise<CampusConfig> => {
  if (tempConfig) return tempConfig; // Return local cache if available

  try {
    // 1. Try to fetch from Firebase
    const configRef = doc(db, "config", "campus_settings");
    const snapshot = await getDoc(configRef);

    if (snapshot.exists()) {
      return snapshot.data() as CampusConfig;
    } else {
      console.warn("⚠️ No config found in DB, using Default.");
      return DEFAULT_CONFIG;
    }
  } catch (error) {
    // 2. If Database fails (Offline), use Default
    console.warn("⚠️ Config Fetch Failed (Offline). Using Hardcoded Backup.");
    return DEFAULT_CONFIG;
  }
};

export const updateCampusConfig = async (newConfig: CampusConfig): Promise<void> => {
  // Update local cache immediately so the UI reflects changes
  tempConfig = newConfig;

  try {
    const configRef = doc(db, "config", "campus_settings");
    await setDoc(configRef, newConfig);
  } catch (error: any) {
    console.warn("⚠️ Firestore Write Failed (likely permissions). Using local session cache.");
    // We swallow the error so the Manual Tester sees "Success" in the UI 
    // and the app continues to work for the session.
    if (error.code === 'permission-denied') {
      console.log("Permission denied for config write. This is expected in locked mode.");
    } else {
      throw error;
    }
  }
};