// src/navigation/RootNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SplashScreen from 'expo-splash-screen';
import { useAuth } from '../services/AuthContext';
import { IconButton } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { Alert } from 'react-native';
// Auth & Public Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Dashboards
import StudentHome from '../screens/StudentHome';
import TeacherHome from '../screens/TeacherHome';
import ParentHome from '../screens/ParentHome';
import ManagementDashboard from '../screens/ManagementDashboard';

// Management Features
import ManagementReports from '../screens/ManagementReports';
import ManageStudentsScreen from '../screens/ManageStudentsScreen';
import EditStudentScreen from '../screens/EditStudentScreen';
import GeofenceSettingsScreen from '../screens/GeofenceSettingsScreen';
import ManageTeachersScreen from '../screens/ManageTeachersScreen';
import ManageParentsScreen from '../screens/ManageParentsScreen';
import EditParentScreen from '../screens/EditParentScreen';
import EditTeacherScreen from '../screens/EditTeacherScreen';
import ManualAttendanceScreen from '../screens/ManualAttendanceScreen';
import StudentProfileScreen from '../screens/StudentProfileScreen';
import PendingChangesScreen from '../screens/PendingChangesScreen';

const Stack = createStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          // === GLOBAL HEADER STYLES ===
          // This makes every header match your app's primary color
          headerStyle: {
            backgroundColor: COLORS.primary, // Your main app color
            elevation: 0, // Removes shadow on Android for a flat look
            shadowOpacity: 0, // Removes shadow on iOS
          },
          headerRight: () => <UniversalLogout />,
          headerTintColor: '#fff', // White text and back arrow
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerTitleAlign: 'center', // Centers title on Android (default on iOS)
          headerBackTitle: ' ', // Hides "Back" text on iOS
          animation: 'slide_from_right', // Smooth slide animation
        }}
      >
        {user ? (
          // === LOGGED IN STACKS ===
          user.role === 'MANAGEMENT' ? (
            // Director / Admin Stack
            <>
              <Stack.Screen name="ManagementDashboard" component={ManagementDashboard} options={{ headerShown: false }} />
              <Stack.Screen name="ManagementReports" component={ManagementReports} options={{ title: 'Reports' }} />
              <Stack.Screen name="ManageStudents" component={ManageStudentsScreen} options={{ title: 'All Students' }} />
              <Stack.Screen name="EditStudent" component={EditStudentScreen} options={{ title: 'Student Profile' }} />
              <Stack.Screen name="ManageTeachers" component={ManageTeachersScreen} options={{ title: 'All Teachers' }} />
              <Stack.Screen name="ManageParents" component={ManageParentsScreen} options={{ title: 'All Parents' }} />
              <Stack.Screen name="GeofenceSettings" component={GeofenceSettingsScreen} options={{ title: 'Set Geofence' }} />
              <Stack.Screen name="EditParent" component={EditParentScreen} options={{ title: 'Edit Parent' }} />
              <Stack.Screen name="EditTeacher" component={EditTeacherScreen} options={{ title: 'Edit Staff' }} />
              <Stack.Screen name="PendingChanges" component={PendingChangesScreen} options={{ title: 'Pending Edits' }} />
            </>
          ) : user.role === 'TEACHER' ? (
            // Teacher Stack
            // Teacher Stack
            <>
              <Stack.Screen name="TeacherDashboard" component={TeacherHome} options={{ headerShown: false }} />
              <Stack.Screen name="ManageStudents" component={ManageStudentsScreen} options={{ title: 'My Class' }} />
              <Stack.Screen name="ManualAttendance" component={ManualAttendanceScreen} options={{ title: 'Manual Entry' }} />
              <Stack.Screen name="ManageParents" component={ManageParentsScreen} options={{ title: 'Parent Directory' }} />
              <Stack.Screen name="EditStudent" component={EditStudentScreen} options={{ title: 'Student Profile' }} />
              <Stack.Screen name="EditParent" component={EditParentScreen} options={{ title: 'Parent Info' }} />
            </>
          ) : user.role === 'PARENT' ? (
            // Parent Stack
            <Stack.Screen name="ParentDashboard" component={ParentHome} options={{ headerShown: false }} />
          ) : (
            // Student Stack (Default)
            <>
              <Stack.Screen name="StudentDashboard" component={StudentHome} options={{ headerShown: false }} />
              <Stack.Screen name="StudentProfile" component={StudentProfileScreen} options={{ title: 'My Profile' }} />
            </>
          )
        ) : (
          // === PUBLIC STACK ===
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer >
  );
}
const UniversalLogout = () => {
  const { signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", style: "destructive", onPress: signOut }
      ]
    );
  };

  return (
    <IconButton
      icon="logout"
      iconColor="#EF4444" // Red color for attention
      size={24}
      onPress={handleLogout}
    />
  );
};