import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { db, auth } from './firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

// 1. Export Task Names
export const LOCATION_TASK_NAME = 'background-location-task';
export const GEOFENCE_TASK_NAME = 'background-geofence-task';

// --- Task 1: Continuous Location Tracking (Already Async) ---
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Location Task Error:', error);
    return;
  }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };
    const location = locations[0];
    if (location) {
      try {
        const userId = auth.currentUser?.uid;
        // Only save if user is logged in
        if (userId) {
          await addDoc(collection(db, "locations"), {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: serverTimestamp(),
            userId: userId,
          });
          console.log("Location logged for user:", userId);
        }
      } catch (err) {
        console.error("Firestore Error:", err);
      }
    }
  }
});

// --- Task 2: Geofencing Handler ---
TaskManager.defineTask(GEOFENCE_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Geofence Task Error:', error);
    return;
  }

  if (data) {
    const { eventType, region } = data as {
      eventType: Location.GeofencingEventType;
      region: Location.LocationRegion;
    };

    const user = auth.currentUser;
    if (!user) {
      console.log("User not logged in, cannot log geofence event");
      return;
    }

    try {
      if (eventType === Location.GeofencingEventType.Enter) {
        console.log("You've entered the region:", region.identifier);
        await addDoc(collection(db, "attendance"), {
          status: 'Present',
          timestamp: serverTimestamp(),
          userId: user.uid,
          email: user.email?.toLowerCase(),
          regionId: region.identifier,
          dateString: new Date().toISOString().split('T')[0] // For daily queries
        });

      } else if (eventType === Location.GeofencingEventType.Exit) {
        console.log("You've left the region:", region.identifier);

        // Logic: Mark absent if leaving between 3:00 PM - 3:30 PM
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        // Check if time is between 15:00 (3pm) and 15:30 (3:30pm)
        const isTargetWindow = hours === 15 && minutes >= 0 && minutes <= 30;

        const status = isTargetWindow ? 'Absent' : 'Outside';

        await addDoc(collection(db, "attendance"), {
          status: status,
          timestamp: serverTimestamp(),
          userId: user.uid,
          email: user.email?.toLowerCase(), // Important for Parent Portal linking
          regionId: region.identifier,
          dateString: new Date().toISOString().split('T')[0]
        });
        console.log(`Geofence Exit logged: ${status}`);
      }
    } catch (err) {
      console.error("Error updating geofence status:", err);
    }
  }
});