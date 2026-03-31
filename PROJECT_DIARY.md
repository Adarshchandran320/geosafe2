# CSD416 Project Diary: Automatic Attendance Register (AAR)

## Developer: [Your Name]
## Supervisor: Dr. Syam Mohan

---

### Entry 1: Project Initialization
**Date:** December 12, 2025
**Phase:** 1 - Architecture & Setup

**Tasks Completed:**
1. **Environment Setup:** Initialized React Native Expo project with TypeScript.
2. **Architecture:** Implemented "Clean Architecture" folder structure (src/services, src/screens, etc.) to ensure modularity.
3. **Backend Configuration:** Created Firebase Project (AAR-Project). Enabled Authentication (Email/Password) and Firestore Database (Test Mode).
4. **Integration:** Linked Firebase credentials to the Expo app via `firebaseConfig.ts`.
5. **Dependencies:** Installed critical libraries:
   - `expo-location` (Geofencing core)
   - `firebase` (Backend)
   - `react-navigation` (App routing)

**Next Steps:** Define Firestore Schema and implement User Authentication.
---

### Entry 2: Core Development & MVP Completion
**Date:** December 13, 2025
**Phase:** 2-5 (Implementation to Delivery)

**Tasks Completed:**
1.  **User Authentication:** Implemented Firebase Auth with Role-Based Access Control (RBAC). 
    - Created Context API (`AuthContext`) to manage session state.
    - Differentiated logic for `Student` vs `Teacher` dashboards.
2.  **Geofencing Engine:**
    - Integrated `expo-location` and `expo-task-manager`.
    - Defined background task `GEOFENCE_TRACKING_TASK` to monitor entry events.
    - Implemented business logic: Attendance accepted only between **09:00 - 09:30 AM**.
3.  **Security Implementation (CO5):**
    - **Client-Side:** Added `location.mocked` check to reject Fake GPS spoofing.
    - **Server-Side:** Deployed Firestore Security Rules to prevent unauthorized database writes.
4.  **User Interface:**
    - Developed modern, blue-themed UI with `SafeAreaView` context.
    - Created Teacher Dashboard to view real-time class attendance lists.

**Outcome:** The MVP is fully functional. The app successfully detects zone entry, validates the time window, checks for spoofing, and logs the record to the Cloud Database.

**Next Steps:** Field testing on physical Android devices (requires building APK via EAS).
---

### Entry 3: Final Feature & System Integration
**Date:** December 13, 2025
**Phase:** 6 (Completion)

**Tasks Completed:**
1.  **Refactored Authentication Flow:** - Separated `Login` and `Register` screens for better UX.
    - Fixed a critical bug in Firestore data submission where optional fields (Student ID) caused `undefined` errors.
2.  **Management Dashboard (Requirement F-6):**
    - Implemented `ManagementReports.tsx` to visualize high-level metrics.
    - Created `reportService.ts` to aggregate attendance data and display mock safety incidents.
    - Configured the Router to strictly separate `MANAGEMENT` users from `STUDENT` and `TEACHER` views.
3.  **System verification:**
    - Confirmed Geofencing triggers on physical devices.
    - Verified strict 9:00 AM - 9:30 AM time window logic.
    - Validated Role-Based Access Control (RBAC) by manually promoting a user to 'MANAGEMENT' via Firebase Console.

**Outcome:** The application meets all "Must-Have" requirements. We have a secure, location-aware Android app that serves three distinct user roles (Student, Teacher, Manager) with a live cloud backend.

**Status:** READY FOR SUBMISSION.