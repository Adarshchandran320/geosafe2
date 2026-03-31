import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Text, Avatar, Surface, Card, Chip, IconButton
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
// 1. Import Auth Context
import { useAuth } from '../services/AuthContext';
import { db } from '../services/firebaseConfig';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { COLORS } from '../constants/colors';

// 🎨 Warm Palette for Parents
const BG_COLOR = '#FFFBEB';     // Light Amber Bg

interface AttendanceRecord {
  id: string;
  status: string;
  timestamp: any;
  studentName?: string;
}

export default function ParentHome() {
  // 2. FIXED: Destructure 'signOut' instead of 'logout'
  const { user, signOut } = useAuth();
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Check if today's attendance exists
  const isPresentToday = logs.length > 0 &&
    new Date(logs[0].timestamp.seconds * 1000).getDate() === new Date().getDate();

  useEffect(() => {
    if (!user?.linkedStudentEmail) return;

    setLoading(true);
    // Query attendance ONLY for the linked student email
    const q = query(
      collection(db, 'attendance'),
      where('email', '==', user.linkedStudentEmail.toLowerCase()), // Ensure case matches
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: AttendanceRecord[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
      });
      setLogs(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.linkedStudentEmail]);

  const handleCallCentre = () => {
    Linking.openURL('tel:+919447209639'); // LifeSkills Director Number
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>

        {/* 1. HEADER */}
        <View style={styles.header}>
          <View>
            <Text variant="titleMedium" style={{ color: '#92400E' }}>Parent Portal</Text>
            <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: '#78350F' }}>
              Hello, {user?.fullName?.split(' ')[0]}
            </Text>
          </View>
          {/* 3. FIXED: Use signOut here */}
          <IconButton icon="logout" iconColor="red" onPress={signOut} />
        </View>

        {/* 2. MAIN STATUS CARD */}
        {!user?.linkedStudentEmail ? (
          // STATE A: NOT LINKED
          <Card style={styles.warningCard}>
            <Card.Content style={{ alignItems: 'center', padding: 20 }}>
              <Avatar.Icon size={60} icon="link-variant-off" style={{ backgroundColor: '#FECACA' }} color="#DC2626" />
              <Text variant="titleLarge" style={{ fontWeight: 'bold', marginTop: 16, color: '#DC2626' }}>
                Account Not Linked
              </Text>
              <Text style={{ textAlign: 'center', marginVertical: 8, color: '#7F1D1D' }}>
                Your account is not yet connected to a student profile. Please ask the Director to link your email:
              </Text>
              <Chip icon="email" style={{ backgroundColor: 'white', marginTop: 8 }}>{user?.email}</Chip>
            </Card.Content>
          </Card>
        ) : (
          // STATE B: LINKED & ACTIVE
          <>
            {(() => {
              // Determine current status based on latest log
              const latestLog = logs[0];
              const isToday = latestLog && new Date(latestLog.timestamp.seconds * 1000).getDate() === new Date().getDate();
              const currentStatus = isToday ? latestLog.status : 'No Data'; // 'Present', 'Outside', 'Absent', or 'No Data'

              // Helpers for UI state
              const isSafe = currentStatus === 'Present' || currentStatus === 'Inside';
              const isAbsent = currentStatus === 'Absent';

              let statusText = "Not In Class";
              let statusColor = '#991B1B'; // Red text
              let bgColor = styles.absentBg;
              let iconName = "clock-alert-outline";

              if (isSafe) {
                statusText = "Present";
                statusColor = '#166534';
                bgColor = styles.presentBg;
                iconName = "check-decagram";
              } else if (isAbsent) {
                statusText = "Absent";
              } else if (currentStatus === 'Outside') {
                statusText = "Left Campus";
              }

              return (
                <Surface style={[styles.statusCard, bgColor]} elevation={2}>
                  <View style={styles.statusHeader}>
                    <Text variant="titleMedium" style={{ color: statusColor, fontWeight: 'bold' }}>
                      CURRENT STATUS
                    </Text>
                    {isSafe && <MaterialCommunityIcons name="check-decagram" size={24} color="#15803D" />}
                  </View>

                  <Text variant="displayMedium" style={{ fontWeight: 'bold', color: statusColor, marginVertical: 10 }}>
                    {statusText}
                  </Text>

                  <View style={styles.statusFooter}>
                    <MaterialCommunityIcons
                      name={isSafe ? "clock-check-outline" : "clock-alert-outline"}
                      size={18}
                      color={statusColor}
                    />
                    <Text style={{ marginLeft: 6, color: statusColor, fontWeight: '500' }}>
                      {isToday && latestLog
                        ? `Last update: ${formatTime(latestLog.timestamp).split(',')[1]}`
                        : "No activity recorded today"}
                    </Text>
                  </View>
                </Surface>
              );
            })()}

            {/* 3. RECENT ACTIVITY */}
            <Text variant="titleMedium" style={styles.sectionTitle}>Recent Activity</Text>
            {logs.length === 0 ? (
              <Text style={{ color: COLORS.textLight, fontStyle: 'italic' }}>No attendance records found yet.</Text>
            ) : (
              logs.map((log) => (
                <Surface key={log.id} style={styles.logCard} elevation={0}>
                  <View style={styles.iconCircle}>
                    <MaterialCommunityIcons
                      name={log.status === 'Present' ? "map-marker-check" : "map-marker-off"}
                      size={24}
                      color={log.status === 'Present' ? "#15803D" : "#DC2626"}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleMedium" style={{ fontWeight: 'bold', color: '#78350F' }}>
                      {log.status === 'Present' ? 'Geofence Entry' : 'Geofence Exit'}
                    </Text>
                    <Text variant="bodySmall" style={{ color: '#92400E' }}>{formatTime(log.timestamp)}</Text>
                  </View>
                  <Chip
                    style={{ backgroundColor: log.status === 'Present' ? '#DCFCE7' : '#FEE2E2' }}
                    textStyle={{ color: log.status === 'Present' ? '#166534' : '#991B1B', fontSize: 10, fontWeight: 'bold' }}
                  >
                    {log.status?.toUpperCase() || 'UNKNOWN'}
                  </Chip>
                </Surface>
              ))
            )}
          </>
        )}

        {/* 4. CONTACT HELPLINE */}
        <TouchableOpacity style={styles.helpButton} onPress={handleCallCentre}>
          <MaterialCommunityIcons name="phone" size={24} color="white" />
          <Text style={styles.helpText}>Call Centre Helpline</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG_COLOR },
  content: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  warningCard: { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1 },
  statusCard: {
    borderRadius: 20, padding: 20, marginBottom: 30,
    borderWidth: 1,
  },
  presentBg: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' }, // Green
  absentBg: { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }, // Red
  statusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  sectionTitle: { fontWeight: 'bold', marginBottom: 12, color: '#78350F' },
  logCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    padding: 16, borderRadius: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#FEF3C7'
  },
  iconCircle: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF7ED',
    justifyContent: 'center', alignItems: 'center', marginRight: 12
  },
  helpButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EA580C', padding: 16, borderRadius: 12, marginTop: 20,
    shadowColor: '#EA580C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 4
  },
  helpText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 8 }
});