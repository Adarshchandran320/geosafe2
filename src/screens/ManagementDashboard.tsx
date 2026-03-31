import React from 'react';
import {
  View, StyleSheet, ScrollView, Dimensions, TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text, useTheme, Surface, IconButton
} from 'react-native-paper';
// 1. Check this path matches where you saved your context
import { useAuth } from '../services/AuthContext';
import { COLORS } from '../constants/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ManagementDashboard({ navigation }: any) {
  // 2. FIXED: Destructure 'signOut' instead of 'logout'
  const { user, signOut } = useAuth();
  const theme = useTheme();

  // Real Stats from DB
  const [stats, setStats] = React.useState({
    totalStudents: 0,
    presentToday: 0,
  });

  React.useEffect(() => {
    const fetchStats = async () => {
      // We can reuse reportService or query directly. Querying directly for speed here.
      try {
        // This reuses the logic we just put in reportService, but let's keep it simple here
        // so the dashboard loads fast without full report overhead if possible.
        // Actually, importing getManagementReport is cleaner.
        const data = await import('../services/reportService').then(m => m.getManagementReport());
        setStats({
          totalStudents: data.totalStudents,
          presentToday: data.presentToday
        });
      } catch (e) {
        console.log("Dashboard stats error", e);
      }
    };
    fetchStats();
  }, []);

  const menuItems = [
    {
      title: 'Students',
      subtitle: 'Manage Profiles',
      icon: 'school',
      bgColor: '#DBEAFE', // Pastel Blue
      iconColor: '#1E40AF',
      route: 'ManageStudents'
    },
    {
      title: 'Teachers',
      subtitle: 'Staff Roster',
      icon: 'human',
      bgColor: '#D1FAE5', // Pastel Green
      iconColor: '#065F46',
      route: 'ManageTeachers'
    },
    {
      title: 'Parents',
      subtitle: 'Guardian Links',
      icon: 'human-male-female-child',
      bgColor: '#FEF3C7', // Pastel Yellow
      iconColor: '#92400E',
      route: 'ManageParents'
    },
    {
      title: 'Reports',
      subtitle: 'Attendance Logs',
      icon: 'file-chart',
      bgColor: '#F3E8FF', // Pastel Purple
      iconColor: '#6B21A8',
      route: 'ManagementReports'
    },
    {
      title: 'Requests',
      subtitle: 'Pending Edits',
      icon: 'account-edit',
      bgColor: '#FFEDD5', // Pastel Orange
      iconColor: '#C2410C',
      route: 'PendingChanges'
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text variant="titleMedium" style={{ color: COLORS.textLight }}>Welcome, Director</Text>
            <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: COLORS.primary }}>
              {user?.fullName || 'Administrator'}
            </Text>
          </View>
          {/* 3. FIXED: Use signOut here */}
          <IconButton icon="logout" iconColor="red" onPress={signOut} />
        </View>

        {/* QUICK STATS ROW */}
        <View style={styles.statsRow}>
          <Surface style={styles.statCard} elevation={0}>
            <View style={[styles.miniIconBox, { backgroundColor: '#EFF6FF' }]}>
              <MaterialCommunityIcons name="account-group" size={24} color={COLORS.primary} />
            </View>
            <View>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: COLORS.primary }}>{stats.totalStudents}</Text>
              <Text variant="labelMedium" style={{ color: COLORS.textLight }}>Total Students</Text>
            </View>
          </Surface>

          <Surface style={styles.statCard} elevation={0}>
            <View style={[styles.miniIconBox, { backgroundColor: '#F0FDF4' }]}>
              <MaterialCommunityIcons name="chart-timeline-variant" size={24} color="#166534" />
            </View>
            <View>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#166534' }}>{stats.presentToday}</Text>
              <Text variant="labelMedium" style={{ color: COLORS.textLight }}>Present Today</Text>
            </View>
          </Surface>
        </View>

        {/* MAIN MENU GRID */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Dashboard</Text>
        <View style={styles.gridContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.gridCard, { backgroundColor: item.bgColor }]}
              onPress={() => navigation.navigate(item.route)}
              activeOpacity={0.9}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
                  <MaterialCommunityIcons name={item.icon as any} size={28} color={item.iconColor} />
                </View>
                <MaterialCommunityIcons name="arrow-top-right" size={20} color={item.iconColor} style={{ opacity: 0.6 }} />
              </View>

              <View style={styles.cardFooter}>
                <Text variant="titleMedium" style={{ fontWeight: 'bold', color: '#1F2937' }}>{item.title}</Text>
                <Text variant="bodySmall" style={{ color: '#4B5563', marginTop: 2 }}>{item.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* SYSTEM CONTROLS */}
        <Text variant="titleMedium" style={styles.sectionTitle}>System</Text>
        <TouchableOpacity
          style={styles.systemCard}
          onPress={() => navigation.navigate('GeofenceSettings')}
          activeOpacity={0.9}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2', marginRight: 16 }]}>
            <MaterialCommunityIcons name="map-marker-radius" size={28} color="#DC2626" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>Geofence Configuration</Text>
            <Text variant="bodySmall" style={{ color: COLORS.textLight }}>Set campus boundaries & safe zones</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.textLight} />
        </TouchableOpacity>

        {/* 4. FIXED: Use signOut for the explicit Logout button too */}
        <TouchableOpacity
          style={[styles.systemCard, { marginTop: 12 }]}
          onPress={signOut}
          activeOpacity={0.9}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#F3F4F6', marginRight: 16 }]}>
            <MaterialCommunityIcons name="logout" size={24} color={COLORS.textLight} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: COLORS.textLight }}>Sign Out</Text>
          </View>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  miniIconBox: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginRight: 12
  },
  sectionTitle: { fontWeight: 'bold', marginBottom: 16, color: '#334155', fontSize: 18 },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24
  },
  gridCard: {
    width: (width - 48) / 2,
    height: 160,
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    justifyContent: 'space-between'
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  iconCircle: {
    width: 48, height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  cardFooter: {
    marginTop: 8
  },
  systemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  }
});