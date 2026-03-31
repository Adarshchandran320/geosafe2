// src/screens/TeacherHome.tsx
import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, FlatList, TouchableOpacity, ScrollView, Dimensions, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text, Avatar, Surface, Button, IconButton, useTheme, Card, Chip
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { db, auth } from '../services/firebaseConfig';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { COLORS } from '../constants/colors';
import { useAuth } from '../services/AuthContext';

const { width } = Dimensions.get('window');

interface AttendanceRecord {
  id: string;
  studentName?: string;
  email?: string;
  status: string;
  timestamp: any;
}

export default function TeacherHome({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [attendanceLog, setAttendanceLog] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // BVET has ~25 students [cite: 15]
  const TOTAL_STUDENTS = 25;
  const todayStr = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  useEffect(() => {
    // Listen for live attendance updates (Limit to recent 10 for dashboard)
    const attendanceRef = collection(db, 'attendance');
    const q = query(attendanceRef, orderBy('timestamp', 'desc'), limit(10));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveData: AttendanceRecord[] = [];
      snapshot.forEach((doc) => {
        liveData.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
      });
      setAttendanceLog(liveData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching attendance:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Safe Timestamp Formatter
  const formatTime = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Safe Date Formatter
  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    let dateObj;
    if (timestamp.seconds) {
      dateObj = new Date(timestamp.seconds * 1000);
    } else {
      dateObj = new Date(timestamp);
    }
    return dateObj.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const handleManualAttendance = () => {
    navigation.navigate('ManualAttendance');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* 1. HEADER */}
        <View style={styles.header}>
          <View>
            <Text variant="titleMedium" style={{ color: COLORS.textLight }}>{todayStr}</Text>
            <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: '#064E3B' }}>
              Hello, {user?.fullName?.split(' ')[0] || 'Teacher'}
            </Text>
          </View>
          <IconButton icon="logout" iconColor="red" onPress={signOut} />
        </View>

        {/* 2. STATS CARDS */}
        <View style={styles.statsRow}>
          <Surface style={styles.statCard} elevation={0}>
            <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
              <MaterialCommunityIcons name="account-check" size={24} color="#059669" />
            </View>
            <View>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#065F46' }}>
                {attendanceLog.filter(a => a.status === 'PRESENT').length}
              </Text>
              <Text variant="labelMedium" style={{ color: COLORS.textLight }}>Present Now</Text>
            </View>
          </Surface>

          <Surface style={styles.statCard} elevation={0}>
            <View style={[styles.iconBox, { backgroundColor: '#F0F9FF' }]}>
              <MaterialCommunityIcons name="percent" size={24} color="#0284C7" />
            </View>
            <View>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#0C4A6E' }}>
                {Math.round((attendanceLog.length / TOTAL_STUDENTS) * 100)}%
              </Text>
              <Text variant="labelMedium" style={{ color: COLORS.textLight }}>Attendance</Text>
            </View>
          </Surface>
        </View>

        {/* 3. QUICK ACTIONS GRID */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Classroom Actions</Text>
        <View style={styles.actionGrid}>

          {/* Action: Mark Attendance */}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#D1FAE5' }]}
            onPress={handleManualAttendance}
          >
            <MaterialCommunityIcons name="playlist-check" size={32} color="#059669" />
            <Text style={[styles.actionText, { color: '#064E3B' }]}>Mark Attendance</Text>
          </TouchableOpacity>

          {/* Action: View Class */}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#E0F2FE' }]}
            onPress={() => navigation.navigate('ManageStudents')} // Reuse the student list
          >
            <MaterialCommunityIcons name="account-group" size={32} color="#0284C7" />
            <Text style={[styles.actionText, { color: '#0C4A6E' }]}>View My Class</Text>
          </TouchableOpacity>

          {/* Action: View Parents - NEW */}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#FEF3C7' }]}
            onPress={() => navigation.navigate('ManageParents')}
          >
            <MaterialCommunityIcons name="face-man-profile" size={32} color="#D97706" />
            <Text style={[styles.actionText, { color: '#92400E' }]}>Contact Parents</Text>
          </TouchableOpacity>

          {/* Action: Pending Profile Edits */}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#F3E8FF' }]}
            onPress={() => navigation.navigate('PendingChanges')}
          >
            <MaterialCommunityIcons name="account-edit" size={32} color="#6B21A8" />
            <Text style={[styles.actionText, { color: '#6B21A8' }]}>Review Edits</Text>
          </TouchableOpacity>
        </View>

        {/* 4. LIVE FEED */}
        <View style={styles.feedHeader}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Live Feed</Text>
          <Chip icon="radiobox-marked" style={{ backgroundColor: '#FEF2F2' }} textStyle={{ color: '#DC2626', fontSize: 10 }}>LIVE</Chip>
        </View>

        {attendanceLog.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="clock-outline" size={40} color={COLORS.textLight} />
            <Text style={{ marginTop: 8, color: COLORS.textLight }}>Waiting for arrivals...</Text>
          </View>
        ) : (
          attendanceLog.map((item, index) => (
            <Surface key={item.id} style={styles.logCard} elevation={0}>
              <View style={styles.logLeft}>
                <View style={styles.timelineLine} />
                <View style={[styles.dot, { backgroundColor: index === 0 ? '#10B981' : '#CBD5E1' }]} />
              </View>
              <View style={styles.logContent}>
                <Text style={styles.logName}>{item.studentName || 'Unknown Student'}</Text>
                <Text style={styles.logTime}>{formatDate(item.timestamp)}, {formatTime(item.timestamp)} • Geofence Entry</Text>
              </View>
              <View style={styles.logBadge}>
                <Text style={styles.badgeText}>PRESENT</Text>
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
  scrollContent: { padding: 20 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24
  },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard: {
    flex: 0.48, flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9'
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12
  },

  sectionTitle: { fontWeight: 'bold', marginBottom: 16, color: '#334155' },

  actionGrid: { flexDirection: 'row', gap: 16, marginBottom: 32, flexWrap: 'wrap' },
  actionBtn: {
    flex: 1, padding: 20, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 8
  },
  actionText: { fontWeight: 'bold', fontSize: 14 },

  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },

  logCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    padding: 16, borderRadius: 16, marginBottom: 12,
  },
  logLeft: { marginRight: 16, alignItems: 'center', justifyContent: 'center' },
  timelineLine: { position: 'absolute', top: -20, bottom: -20, width: 2, backgroundColor: '#F1F5F9', zIndex: -1 },
  dot: { width: 10, height: 10, borderRadius: 5 },

  logContent: { flex: 1 },
  logName: { fontWeight: 'bold', color: '#334155', fontSize: 15 },
  logTime: { fontSize: 12, color: '#94A3B8', marginTop: 2 },

  logBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#15803D' },

  emptyState: { alignItems: 'center', padding: 40, opacity: 0.6 }
});