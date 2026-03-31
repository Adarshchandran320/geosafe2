# CSD416 Project Diary: GeoSafe – Automatic Attendance Register (AAR)

## Developer: [Your Name]
## Supervisor: Dr. Syam Mohan
## Institution: BVET (Backward Village Evaluation Training)

---

> **Note:** This is the updated project diary (Version 2) capturing the complete development history of GeoSafe, including all post-MVP enhancements added after the initial submission. This document supersedes `PROJECT_DIARY.md`.

---

## Project Overview

**GeoSafe** is a React Native (Expo) Android application built to automate student attendance tracking at BVET using GPS geofencing technology. The system supports four distinct user roles — **Student**, **Teacher**, **Parent**, and **Management (Admin)** — each with a tailored experience backed by a live Firebase cloud database. The app evolved significantly beyond its original MVP to include a student profile management system, demographic data collection, a parent monitoring portal, and a teacher-facing workflow for reviewing profile change requests.

---

### Entry 1: Project Initialization
**Date:** December 12, 2025
**Phase:** 1 — Architecture & Setup

**Tasks Completed:**
1. **Environment Setup:** Initialized a React Native project using Expo with TypeScript for type safety. Used `expo-cli` and registered the app with EAS (Expo Application Services) for later APK builds.
2. **Architecture Design:** Adopted a "Clean Architecture" folder structure under `src/`:
   - `src/screens/` — UI screens per role
   - `src/services/` — Firebase logic, Auth context, background tasks
   - `src/navigation/` — Stack navigator
   - `src/components/` — Reusable UI components
   - `src/types/` — TypeScript data models
   - `src/constants/` — App-wide constants (colors, etc.)
   - `src/utils/` — Helper utilities
3. **Firebase Project Setup:** Created Firebase project (`AAR-Project`). Enabled:
   - **Firebase Authentication** (Email/Password)
   - **Firestore Database** (Test Mode initially)
   - **Firebase Storage** (for profile photos — added later)
4. **Integration:** Connected Firebase SDK via `src/services/firebaseConfig.ts`, which initializes Auth, Firestore, and Storage.
5. **Core Dependencies Installed:**
   - `expo-location` — GPS & Geofencing engine
   - `expo-task-manager` — Background service manager
   - `firebase` (v10+) — Backend platform
   - `@react-navigation/native` & `@react-navigation/stack` — Screen routing
   - `react-native-paper` — Material Design UI components
   - `expo-splash-screen` — App launch screen

**Next Steps:** Define Firestore schema and implement User Authentication.

---

### Entry 2: Core Development & MVP Completion
**Date:** December 13, 2025
**Phase:** 2–5 (Full Implementation)

**Tasks Completed:**

1. **User Authentication with RBAC:**
   - Implemented `AuthContext.tsx` using React Context API to manage session state globally.
   - `AuthContext` wraps the app with `signIn`, `signUp`, and `signOut` methods.
   - On login, the user's Firestore profile (`/users/{uid}`) is fetched to determine their role (`STUDENT`, `TEACHER`, `PARENT`, `MANAGEMENT`).
   - Fallback logic: if the user is offline or has no DB profile, a default `STUDENT` role is used to avoid crashes.

2. **TypeScript Data Models (`src/types/index.ts`):**
   - `UserRole` — union type of four roles.
   - `UserProfile` — core user entity with fields: `uid`, `email`, `fullName`, `role`, `gender`, `dob`, `studentId`, `classId`, `caseHistory`, `linkedStudentEmail`, `linkedParentEmail`, `photoURL`, `editingEnabled`, and a nested `demographics` sub-object.
   - `AttendanceRecord` — attendance log entity with `status`, `timestamp`, `method` (GEOFENCE / MANUAL_BUTTON / MANUAL_VERIFIED), and optional `location`.
   - `CampusConfig` — stores geofence zone parameters (latitude, longitude, radius).
   - `PendingChange` — used for the profile change approval workflow.

3. **Background Geofencing Engine (`src/services/LocationTask.ts`):**
   - Defined two background tasks using `expo-task-manager`:
     - `LOCATION_TASK_NAME` (`background-location-task`): Continuously logs GPS coordinates to the `locations` Firestore collection for live parent tracking.
     - `GEOFENCE_TASK_NAME` (`background-geofence-task`): Monitors campus boundary events:
       - **Enter Event:** Immediately writes a `Present` attendance record to Firestore.
       - **Exit Event (3:00 PM–3:30 PM window):** Writes `Absent`; outside this window, writes `Outside`.
   - Geofence coordinates are hardcoded in the student app (BVET campus: Lat 9.282529, Lon 76.817762, Radius 100m).

4. **Security Implementation:**
   - **Client-Side:** GPS spoofing detection via `location.mocked` property check.
   - **Server-Side:** Firestore Security Rules restrict write access to authenticated users only.

5. **Student Dashboard (`StudentHome.tsx`):**
   - Requests both foreground and background location permissions on launch.
   - Starts the geofencing service if not already running.
   - Shows a "Status Hero Card" (green = on campus / red = away).
   - Displays "Days Present", "Day Streak", and "Attendance %" stats row.
   - "Recent Activity" list pulls up to 5 attendance records from Firestore.
   - Pull-to-refresh support.
   - Profile avatar tap navigates to the new Student Profile screen.

6. **Teacher Dashboard (`TeacherHome.tsx`):**
   - Live attendance feed using Firestore `onSnapshot` listener (real-time updates, last 10 records).
   - Stat cards: "Present Now" count and overall attendance percentage.
   - Quick Action grid (4 tiles): Mark Attendance, View My Class, Contact Parents, Review Edits.
   - Timestamp formatter (`formatTime`, `formatDate`) handles both Firestore `Timestamp` objects and raw JS `Date` objects.

7. **App Navigation (`RootNavigator.tsx`):**
   - Single `Stack.Navigator` with conditional rendering based on `user.role`:
     - **MANAGEMENT stack:** ManagementDashboard, Reports, ManageStudents, EditStudent, ManageTeachers, ManageParents, GeofenceSettings, EditParent, EditTeacher, PendingChanges.
     - **TEACHER stack:** TeacherDashboard, ManageStudents, ManualAttendance, ManageParents, EditStudent, EditParent.
     - **PARENT stack:** ParentDashboard (single screen).
     - **STUDENT stack:** StudentDashboard, StudentProfile.
     - **Public stack (unauthenticated):** Welcome, Login, Register.
   - `UniversalLogout` component rendered in every header — shows a red logout icon with a confirmation alert.

**Outcome:** The MVP was fully functional. The app successfully detects zone entry, validates the time window, rejects GPS spoofing, and logs records to Cloud Firestore.

**Next Steps:** Field testing on physical Android devices; deploy APK via EAS Build.

---

### Entry 3: Authentication & UX Refinement
**Date:** December 13, 2025
**Phase:** 6 — Bug Fixes & Completion

**Tasks Completed:**

1. **Refactored Authentication Flow:**
   - Separated `LoginScreen` and `RegisterScreen` into dedicated files for better UX.
   - Fixed a critical bug: optional fields (e.g., `studentId`) caused `undefined` errors during Firestore profile writes. Resolved by conditionally adding fields only when defined.
   - Fixed naming conflict: `signOut` was aliased from Firebase (`firebaseSignOut`) to avoid collision with the locally named context function.
   - `signUp` now forces a second `setUser(newProfile)` call immediately after registration to prevent race conditions with `onAuthStateChanged`.

2. **Management Dashboard (`ManagementDashboard.tsx` + `ManagementReports.tsx`):**
   - Implemented the Admin control panel with stat cards (Total Students, Present, Absent).
   - `ManagementReports.tsx` aggregates attendance data and displays safety summaries.
   - `reportService.ts` provides backend aggregation logic.
   - Navigation strictly separates `MANAGEMENT` users from `STUDENT` and `TEACHER` views.

3. **System Verification:**
   - Confirmed geofencing triggers on physical Android devices.
   - Verified 9:00 AM–9:30 AM entry window and 3:00 PM–3:30 PM exit window.
   - Validated RBAC by manually promoting a test user to `MANAGEMENT` via Firebase Console.

**Outcome:** All "Must-Have" requirements met. Application is a secure, location-aware Android app with live cloud backend serving three initial roles.

**Status at this point:** INITIAL SUBMISSION READY.

---

### Entry 4: Parent Portal & Multi-Role Expansion
**Date:** Post-Initial Submission
**Phase:** Post-MVP — Feature Expansion

**Tasks Completed:**

1. **Parent Home Screen (`ParentHome.tsx`):**
   - Custom warm amber palette (`#FFFBEB`) distinguishes the parent experience.
   - **State A (Unlinked):** Displays a warning card if `user.linkedStudentEmail` is not set, with a prompt to contact the Director.
   - **State B (Linked & Active):** Shows a large "Current Status" card indicating whether the linked student is **Present** (green), **Absent** (red), or **Left Campus** (neutral).
   - Real-time attendance feed via `onSnapshot` query filtered by `linkedStudentEmail`.
   - **"Call Centre Helpline"** button directly dials the LifeSkills Director's phone number (`tel:` link).
   - Displays last 5 geofence entry/exit events in a "Recent Activity" list.

2. **PARENT Role Added to Navigator:**
   - Added `PARENT` as a fourth role in `UserRole` type and `RootNavigator`.
   - Parent users are isolated to a single-screen stack (ParentDashboard) with no access to admin or teacher routes.

3. **Parent Management by Admin/Teacher:**
   - `ManageParentsScreen.tsx` — Lists all registered parent accounts with search.
   - `EditParentScreen.tsx` — Edit parent profile details.
   - Teachers can access "Parent Directory" from their dashboard.

---

### Entry 5: Student Profile Management System
**Date:** Post-Initial Submission
**Phase:** Post-MVP — Student Self-Service Feature

**Tasks Completed:**

1. **Student Profile Screen (`StudentProfileScreen.tsx`):**
   - Students can view their personal details (name, email, gender).
   - **Admin-controlled editing:** The `editingEnabled` flag on the user's Firestore document controls whether the student can request changes. A "lock" badge is shown when editing is disabled.
   - **Photo Upload (`expo-image-picker`):** When editing is enabled, the student can tap their avatar to pick an image from the camera roll. The image is uploaded to Firebase Storage (`profilePhotos/{uid}.jpg`) and a `pendingChanges` record is written for admin review.
   - **Pending Change Request workflow:** Edits do not apply directly. Instead, `requestProfileUpdate()` writes a `PendingChange` document to Firestore. A "Pending Request" amber banner appears to notify the student.
   - Cancel/Submit buttons in edit mode with loading states.

2. **Profile Service (`src/services/profileService.ts`):**
   - `uploadProfilePhoto()` — Fetches image blob and uploads to Firebase Storage.
   - `requestProfileUpdate()` — Creates a `PendingChange` record in Firestore with status `'pending'`.
   - `getPendingChanges()` — Queries all `'pending'` records ordered by `requestedAt`.
   - `approveChangeRequest()` — Updates the user's Firestore doc with the proposed changes AND marks the request as `'approved'` with reviewer ID and timestamp.
   - `rejectChangeRequest()` — Marks the request as `'rejected'` with reviewer info.
   - `toggleStudentEditingPermission()` — Sets `editingEnabled` flag on user doc.
   - `removeStudentPhoto()` — Deletes file from Firebase Storage and clears `photoURL` from Firestore.

3. **Pending Changes Screen (`PendingChangesScreen.tsx`):**
   - Accessible to **Teachers** and **Admins** from their Quick Actions grid.
   - Fetches all pending profile change requests from Firestore.
   - Displays student name (fetched from user doc), date of request, and the list of proposed changes.
   - **Approve Button:** Calls `approveChangeRequest()` — live-updates the student profile and removes the request from the list.
   - **Reject Button:** Calls `rejectChangeRequest()` — marks rejected, removes from list.
   - Pull-to-refresh support. Empty state shows "All Caught Up!" with a check-all icon.

---

### Entry 6: Student Demographics & Compliance Data
**Date:** Post-Initial Submission
**Phase:** Post-MVP — Compliance Feature (Admin-Only)

**Tasks Completed:**

1. **Extended `UserProfile` Type with `demographics` sub-object:**
   - Fields: `disabilityCategory`, `disabilityPercentage`, `disabilityCertIssueDate`, `disabilityCertValidityDate`, `iqScore`, `hasUdid` (boolean), `udidNumber`, `hasPension` (boolean), `hasNiramaya` (boolean), `legalGuardianship`.
   - These fields are only written/read when `user.role === 'MANAGEMENT'`.

2. **Updated Edit Student Screen (`EditStudentScreen.tsx`):**
   - Added a "Demographics & Special Needs" card (rendered only for MANAGEMENT users).
   - Fields: Disability Category, Disability Percentage, IQ Score, Disability Certificate Issue/Validity Dates.
   - Toggle switches for UDID Card, Pension, Niramaya Insurance.
   - If UDID is toggled ON, a UDID Number text input appears. If OFF, a red warning "UDID Card action required" is shown.
   - `legalGuardianship` text field for guardian details.
   - On save, demographics are bundled into a nested object in the Firestore update payload using `updateStudentProfile()` from `userService.ts`.
   - Additionally, the `editingEnabled` permission toggle is in the "App Settings" card of this screen.

3. **Attendance Actions Card (Admin/Teacher):**
   - Teachers and admins can manually mark a student as `PRESENT` directly from their profile via the "Mark Present Now" button.
   - Uses method `'MANUAL_BUTTON'` in the attendance record.
   - Creates a complete attendance document with `studentId`, `studentName`, `email`, `status`, `method`, `timestamp`, and `dateString`.

---

### Entry 7: Teacher Workflow Enhancements & Timestamp Fix
**Date:** March 2026
**Phase:** Ongoing Maintenance & Bug Fixes

**Tasks Completed:**

1. **Date & Time Formatting in Notifications (`TeacherHome.tsx`):**
   - Added a `formatDate()` function alongside the existing `formatTime()` function.
   - The Live Feed now shows **both date and time** for each student arrival event (e.g., "Mon, 30 Mar, 09:15 AM · Geofence Entry").
   - Handles both Firestore `Timestamp` objects (`timestamp.seconds`) and raw JS `Date` objects.
   - Added `timeUtils.ts` (`src/utils/timeUtils.ts`) as a shared utility module for time formatting across the app.

2. **Teacher Quick Actions — "Review Edits" Tile (NEW):**
   - Added a purple "Review Edits" quick action tile to `TeacherHome.tsx`.
   - Navigates to `PendingChangesScreen` so teachers can approve/reject student profile change requests without needing admin access.

3. **Manual Attendance Screen (`ManualAttendanceScreen.tsx`):**
   - Teachers can look up a student and mark them present manually.
   - Used when geofencing fails or a student is physically present but the app failed to register.

4. **Geofence Settings Screen (`GeofenceSettingsScreen.tsx`) & Editor Component (`GeofenceEditor.tsx`):**
   - Admin can visually configure the campus geofence boundary using a map-based editor.
   - Draggable map pin + radius slider to set the zone.
   - ⚠️ **Known Bug:** Saving the geofence configuration fails with "Missing or insufficient permissions" — Firestore Security Rules need to be updated to allow MANAGEMENT users to write to the `campusConfig` collection.

---

### Current System Architecture Summary

```
GeoSafe App
├── Public Screens
│   ├── WelcomeScreen
│   ├── LoginScreen
│   └── RegisterScreen
│
├── Student Role (Stack)
│   ├── StudentHome         ← Geofence status, attendance history, stats
│   └── StudentProfileScreen ← Self-service profile view/edit with approval workflow
│
├── Teacher Role (Stack)
│   ├── TeacherHome          ← Live feed, stats, quick actions, date+time notifications
│   ├── ManageStudentsScreen ← Class list with search
│   ├── EditStudentScreen    ← Edit profile, mark present, view case history
│   ├── ManualAttendanceScreen ← Mark attendance override
│   ├── ManageParentsScreen  ← Parent directory
│   ├── EditParentScreen     ← Edit parent info
│   └── PendingChangesScreen ← Approve/reject student profile edits
│
├── Parent Role (Stack)
│   └── ParentHome           ← Real-time child status, activity feed, call helpline
│
└── Management Role (Stack)
    ├── ManagementDashboard  ← Admin overview
    ├── ManagementReports    ← Attendance report aggregation
    ├── ManageStudentsScreen
    ├── EditStudentScreen    ← (includes Demographics & Compliance fields for MANAGEMENT only)
    ├── ManageTeachersScreen
    ├── EditTeacherScreen
    ├── ManageParentsScreen
    ├── EditParentScreen
    ├── GeofenceSettingsScreen ← Map-based geofence config (save has known bug)
    └── PendingChangesScreen
```

---

### Firestore Database Collections

| Collection | Purpose |
|------------|---------|
| `users` | All user profiles (students, teachers, parents, management) |
| `attendance` | All attendance records (geofence + manual) |
| `locations` | Continuous GPS coordinates (background tracking) |
| `campusConfig` | Geofence zone settings (name, lat, lon, radius) |
| `pendingChanges` | Student profile edit requests awaiting admin approval |

---

### Known Bugs & Incomplete Features

| Issue | Type | Status |
|-------|------|--------|
| Student home not shown after registration | Bug | ⚠️ Open |
| Geofence save fails (Firestore permissions) | Bug | ⚠️ Open |
| Geofence settings do not persist | Bug | ⚠️ Open |
| Student Dashboard tab navigation not implemented | Missing Feature | 📋 Planned |
| Student Tasks screen missing | Missing Feature | 📋 Planned |
| Student Schedule screen missing | Missing Feature | 📋 Planned |
| `editingEnabled` not gated — profile screen shows edit even without flag test | Bug | ⚠️ Open |

---

### Key Technical Decisions

1. **Why React Native + Expo?** — Cross-platform foundation with managed workflow for easy APK building via EAS without needing Android Studio fully configured.
2. **Why Firebase?** — Serverless backend with real-time Firestore listeners, Auth, and Storage as a single integrated platform, avoiding the need to build a custom REST API.
3. **Why `expo-task-manager` for geofencing?** — Provides iOS/Android background task support; the geofence handler runs even when the app is killed, which is critical for automatic attendance logging.
4. **Why a `PendingChange` approval workflow instead of direct edits?** — Students at BVET may have incorrect information; admin oversight prevents data corruption in a sensitive educational/compliance context.
5. **Why is `demographics` Admin-only?** — Medical and compliance data (IQ, UDID, Niramaya, Pension) is sensitive and should only be managed by the Director, not teachers or students.

---

**Final Status as of March 2026:** Application is operational with core features working. Minor bugs in geofence persistence and post-registration navigation remain. New profile management, demographics, and parent portal features have been successfully added and are pending field testing on physical devices.
