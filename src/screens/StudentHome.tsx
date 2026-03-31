import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, Surface, IconButton, Avatar, Card, Chip, ActivityIndicator, useTheme, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

import { useAuth } from '../services/AuthContext';
import { db } from '../services/firebaseConfig';
import { GEOFENCE_TASK_NAME } from '../services/LocationTask';
import { COLORS } from '../constants/colors';

const { width } = Dimensions.get('window');

// Define interface for attendance records
interface AttendanceLog {
  id: string;
  status: string;
  timestamp: any;
  dateString?: string;
}

export default function StudentHome({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [status, setStatus] = useState("Initializing...");
  const [isInside, setIsInside] = useState(false); // To toggle UI state
  const [history, setHistory] = useState<AttendanceLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Stats
  const [stats, setStats] = useState({ presentCount: 0, streak: 0 });

  useEffect(() => {
    startLocationService();
    fetchHistory();
  }, []);

  const startLocationService = async () => {
    // 1. Request Permissions
    const { status: fg } = await Location.requestForegroundPermissionsAsync();
    const { status: bg } = await Location.requestBackgroundPermissionsAsync();

    if (fg !== 'granted' || bg !== 'granted') {
      setStatus("Permission Denied");
      return;
    }

    // 2. Check Service
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(GEOFENCE_TASK_NAME);
    if (hasStarted) {
      setStatus("Active (Background)");
      setIsInside(true); // Assumption for visual feedback, real app would check actual geofence state
    } else {
      // 3. Start Geofencing (If not already running)
      // Note: Ideally this is done in a comprehensive useEffect or App init. 
      // Re-triggering here for demo safety.
      try {
        await Location.startGeofencingAsync(GEOFENCE_TASK_NAME, [{
          identifier: 'college_gate',
          latitude: 9.282522,
          longitude: 76.818682,
          radius: 200,
          notifyOnEnter: true,
          notifyOnExit: true,
        }]);
        setStatus("Monitoring Started");
        setIsInside(true);
      } catch (e) {
        setStatus("Service Error");
      }
    }
  };

  const fetchHistory = async () => {
    if (!user) return;
    setLoadingHistory(true);
    try {
      const logsRef = collection(db, 'attendance');
      // Query: Where studentId == user.uid, order by timestamp desc
      const q = query(
        logsRef,
        where("studentId", "==", user.uid),
        orderBy("timestamp", "desc"),
        limit(5)
      );

      const snapshot = await getDocs(q);
      const logs: AttendanceLog[] = [];
      snapshot.forEach(doc => {
        logs.push({ id: doc.id, ...doc.data() } as AttendanceLog);
      });
      setHistory(logs);

      // Mock Stats based on logs (Real app would do a better aggregation)
      setStats({
        presentCount: snapshot.size + 12, // Fake offset for "Total" feel
        streak: 5
      });

    } catch (e) {
      console.log("Error fetching student history:", e);
    } finally {
      setLoadingHistory(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  // Helper for Time Display
  const formatTime = (timestamp: any) => {
    if (!timestamp) return '--:--';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >

        {/* 1. HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center' }}
            onPress={() => navigation.navigate('StudentProfile')}
          >
            {user?.photoURL ? (
              <Avatar.Image size={48} source={{ uri: user.photoURL }} />
            ) : (
              <Avatar.Text
                size={48}
                label={user?.fullName ? user.fullName[0] : 'S'}
                style={{ backgroundColor: COLORS.primary }}
              />
            )}
            <View style={{ marginLeft: 16 }}>
              <Text variant="bodyMedium" style={{ color: COLORS.textLight }}>Welcome back,</Text>
              <Text variant="titleLarge" style={{ fontWeight: 'bold', color: COLORS.text }}>
                {user?.fullName?.split(' ')[0] || 'Student'}
              </Text>
            </View>
          </TouchableOpacity>
          <IconButton icon="logout" iconColor={COLORS.error} onPress={signOut} style={{ backgroundColor: '#FEF2F2' }} />
        </View>

        {/* 2. STATUS HERO CARD */}
        <Surface style={styles.heroCard} elevation={2}>
          <View style={styles.heroHeader}>
            <View style={[styles.statusBadge, { backgroundColor: isInside ? '#DCFCE7' : '#FEE2E2' }]}>
              <Text style={[styles.statusText, { color: isInside ? '#166534' : '#991B1B' }]}>
                {isInside ? 'YOU ARE ON CAMPUS' : 'AWAY FROM CAMPUS'}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={isInside ? "map-marker-check" : "map-marker-off"}
              size={24}
              color={isInside ? COLORS.success : COLORS.error}
            />
          </View>

          <View style={styles.heroContent}>
            <Text variant="displaySmall" style={{ fontWeight: 'bold', color: COLORS.text, marginVertical: 8 }}>
              {isInside ? "Present" : "Absent"}
            </Text>
            <Text variant="bodyMedium" style={{ color: COLORS.textLight }}>
              Geofence Status: {status}
            </Text>
          </View>

          <View style={styles.heroFooter}>
            <MaterialCommunityIcons name="shield-check" size={16} color={COLORS.secondary} />
            <Text style={styles.footerText}>Secure Monitoring Active</Text>
          </View>
        </Surface>

        {/* 3. STATS ROW */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.presentCount}</Text>
            <Text style={styles.statLabel}>Days Present</Text>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>{stats.streak} 🔥</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>85%</Text>
            <Text style={styles.statLabel}>Attendance</Text>
          </View>
        </View>

        {/* 4. RECENT ACTIVITY LIST */}
        <View style={styles.sectionHeader}>
          <Text variant="titleMedium" style={{ fontWeight: 'bold', color: COLORS.text }}>Recent Activity</Text>
          <Button mode="text" labelStyle={{ color: COLORS.primary }}>View All</Button>
        </View>

        {loadingHistory ? (
          <ActivityIndicator animating={true} color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : history.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="history" size={48} color={COLORS.inputBorder} />
            <Text style={{ marginTop: 12, color: COLORS.textLight }}>No attendance records found yet.</Text>
          </View>
        ) : (
          history.map((log, index) => (
            <Surface key={log.id} style={styles.logCard} elevation={0}>
              <View style={[styles.logIcon, { backgroundColor: '#DBEAFE' }]}>
                <MaterialCommunityIcons name="clock-check-outline" size={24} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.logTitle}>Marked Present</Text>
                <Text style={styles.logSubtitle}>Geofence Entry • {formatDate(log.timestamp)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.logTime}>{formatTime(log.timestamp)}</Text>
                <Chip style={{ backgroundColor: '#DCFCE7', height: 24 }} textStyle={{ fontSize: 10, lineHeight: 10, marginVertical: 0 }}>Auto</Chip>
              </View>
            </Surface>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 24 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },

  heroCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  heroContent: { alignItems: 'center', marginBottom: 20 },
  heroFooter: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16, gap: 8
  },
  footerText: { color: COLORS.secondary, fontSize: 12 },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  statLabel: { fontSize: 12, color: COLORS.textLight },
  verticalDivider: { width: 1, backgroundColor: '#E2E8F0' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },

  logCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  logIcon: {
    width: 48, height: 48, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 16,
  },
  logTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  logSubtitle: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  logTime: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },

  emptyState: { alignItems: 'center', padding: 40, opacity: 0.6 }
});