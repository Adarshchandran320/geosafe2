# GeoSafe App - Manual Testing Checklist

Use this checklist to systematically verify the functionality of the GeoSafe application. It includes both implemented features (that need testing), incomplete features, and features that are currently missing from the app.

## 1. Authentication & Onboarding
- [x] **Welcome Screen**
    - [x] Launch app; verify "Welcome" screen loads with correct logo/branding.
    - [x] Verify navigation buttons to "Login" and "Register" work.
- [ ] **Registration**
    - [ ] **Student Registration**: Register a new student. Verify success redirects. (Bug: HOME SCREEN IS NOT SHOWN AFTER REGISTRATION)
    - [x] **Teacher Registration**: Register a new teacher. Verify success.
    - [x] **Management Registration**: Register a manager.
    - [x] **Validation**: Try empty fields, invalid emails, short passwords. Verify error messages.
- [x] **Login**
    - [x] Login with Student, Teacher, and Management accounts.
    - [x] **Failure Case**: Enter wrong password; verify "Invalid credentials" alert.
- [x] **Persistent Session & Logout**
    - [x] Close the app completely and reopen. Verify user remains logged in.
    - [x] Verify "Logout" button works in all dashboards.

## 2. Management Dashboard (Admin)
*Pre-requisite: Log in as a User with `role: 'MANAGEMENT'`*

- [x] **Dashboard Overview**
    - [x] Verify "Total Students", "Present", "Absent" stats cards are visible.
    - [x] Check "Quick Actions" grid (Manage Students, Teachers, Reports, Geofence).
- [ ] **Geofence Settings**
    - [x] **Map Interaction**: Drag map pin and change "Campus Name" and "Radius".
    - [ ] **Save**: Click "Update Campus Boundary". Verify success alert. (Bug: SAVE ERROR "Missing or insufficient permissions")
    - [ ] **Verification**: Settings persistence. (Bug: NOT WORKING, reverts to default)
- [x] **Student Management**
    - [x] **List & Search**: Navigate to "All Students", scroll, and search.
    - [x] **Edit**: Tap a student -> Edit details -> Save. Verify update.
    - [x] **Delete**: Protected by Admin Alert.
- [x] **Staff & Parent Management**
    - [x] Navigate to **"All Teachers"**. Test Search and Edit.
    - [x] Navigate to **"All Parents"**. Test Search and Edit.
- [ ] **Pending Profile Changes** *(New Feature)*
    - [ ] Navigate to **"Pending Edits"**.
    - [ ] Verify list of profile edit requests from students is visible.
    - [ ] **Approve/Reject**: Test approving and rejecting requests and verify student profiles are correctly updated.
- [x] **Reports**
    - [x] Verify charts/graphs or text summaries appear in "Reports".

## 3. Student Interface
*Pre-requisite: Log in as a User with `role: 'STUDENT'`*

- [ ] **Home / Dashboard** *(Needs verification of new UI)*
    - [ ] **Status Hero Card**: Verify Campus Status (Present/Absent based on Geofence).
    - [ ] **Stats Row**: Check accuracy of 'Days Present', 'Day Streak', and 'Attendance %'.
    - [ ] **Recent Activity**: Verify 'History' log shows accurate time and date of geofence entry/exit.
- [x] **Mark Attendance**:
    - [x] **Inside Zone**: Mark attendance inside the Geofence circle.
    - [x] **Outside Zone**: Mark attendance far away. Verify "You are outside the zone" error.
- [ ] **Student Profile** *(New Feature)*
    - [ ] Navigate to **"My Profile"**.
    - [ ] **View Details**: Verify name, email, and gender display correctly.
    - [ ] **Request Edit**: Request a profile text edit and submit. Verify Admin receives request.
    - [ ] **Photo Upload**: Test camera roll integration and photo update.
    - [ ] **Pending Banner**: Verify "Pending Request" banner appears when edits are waiting for admin approval.

## 4. Teacher Interface
*Pre-requisite: Log in as a User with `role: 'TEACHER'`*

- [ ] **Dashboard**
    - [ ] Verify overview of class attendance. (Missing proper class overview beyond list)
    - [x] Check "My Class" list is populated.
- [ ] **Manage Students & Parents**
    - [ ] **Edit Student**: Teacher can edit student profiles in their class.
    - [ ] **Parent Directory**: Teacher can access "Parent Directory" and edit Parent info.
- [x] **Manual Override**
    - [x] Teacher can mark a student present manually via "Manual Entry" / "Mark Attendance".

## 5. Parent Interface
*Pre-requisite: Log in as a User with `role: 'PARENT'`*

- [ ] **Unlinked State**
    - [ ] Verify "Account Not Linked" warning card is shown appropriately if no child is assigned.
- [ ] **Linked State / Child Status**
    - [ ] Verify Current Status shows Present (Green), Absent (Red), or Left Campus accurately.
    - [ ] Verify "Recent Activity" list populates with Geofence Entry/Exit logs.
- [ ] **Contact feature**
    - [ ] Verify "Call Centre Helpline" button dials the correct Director number.

## 6. Offline & Edge Cases
- [x] **Offline Launch**: Turn on Airplane mode. Verify it handles gracefully (Shows Auth Request Failed).
- [x] **Location Permissions**:
    - [x] Deny Location permission on startup. Verify app requests it again or shows "Permission Needed" message.

## 7. Visual & UI/UX
- [ ] **Responsiveness**: Check on small screen vs large screen.
- [x] **Theming**: Ensure Primary Colors are consistent.
- [x] **Loaders**: Verify loading spinners appear during network requests.

---
## 🔴 MISSING / INCOMPLETE FEATURES
Features that are planned but are currently missing from the codebase:

- [ ] **Student Dashboard Tabs**: Tab-based bottom navigation for Students is not yet implemented (currently using standard Stack navigation).
- [ ] **Student Tasks Screen**: The planned screen for managing daily/weekly tasks for students is missing.
- [ ] **Student Schedule Screen**: The planned screen for viewing class schedules/timetables is missing.
