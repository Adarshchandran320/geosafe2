// src/screens/ManagementReports.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, SafeAreaView, RefreshControl
} from 'react-native';
import { useAuth } from '../services/AuthContext';
import { getManagementReport, DashboardStats, IncidentReport } from '../services/reportService';
import { COLORS } from '../constants/colors';

export default function ManagementReports() {
  const { signOut } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const data = await getManagementReport();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'HIGH': return '#EF4444'; // Red
      case 'MEDIUM': return '#F59E0B'; // Orange
      default: return '#10B981'; // Green
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Executive Overview</Text>
          <Text style={styles.subtitle}>Monthly Safety & Attendance Report</Text>
        </View>

        {/* KPI CARDS ROW */}
        <View style={styles.statsRow}>

          {/* CARD 1: ATTENDANCE */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Attendance Rate</Text>
            <Text style={[styles.statValue, { color: COLORS.primary }]}>
              {stats ? `${(stats.attendanceRate * 100).toFixed(0)}%` : '--'}
            </Text>
            <Text style={styles.statSubText}>
              {stats?.presentToday} / {stats?.totalStudents} Students Present
            </Text>
          </View>

          {/* CARD 2: SAFETY */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Safety Incidents</Text>
            <Text style={[styles.statValue, { color: COLORS.error }]}>
              {stats?.totalIncidents}
            </Text>
            <Text style={styles.statSubText}>Reported this month</Text>
          </View>

        </View>

        {/* INCIDENT LIST (Hidden per request) */}
        {/* <Text style={styles.sectionTitle}>Recent Safety Incidents</Text>
        
        {stats?.recentIncidents.map((incident: IncidentReport) => (
          <View key={incident.id} style={styles.incidentItem}>
           ...
          </View>
        ))} */}

        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Log Out (Management)</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 24 },

  header: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 16, color: COLORS.textLight, marginTop: 4 },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  statCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16, width: '48%',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3,
    alignItems: 'center'
  },
  statLabel: { fontSize: 14, color: COLORS.textLight, marginBottom: 8 },
  statValue: { fontSize: 32, fontWeight: 'bold', marginBottom: 4 },
  statSubText: { fontSize: 12, color: COLORS.secondary, textAlign: 'center' },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },

  incidentItem: {
    backgroundColor: COLORS.card, borderRadius: 12, marginBottom: 12, flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2
  },
  severityBar: { width: 6, height: '100%' },
  incidentContent: { flex: 1, padding: 16 },
  incidentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  incidentTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  incidentDate: { fontSize: 12, color: COLORS.textLight },

  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },

  logoutButton: {
    marginTop: 32, padding: 16, backgroundColor: '#FEF2F2',
    borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA'
  },
  logoutText: { color: COLORS.error, fontWeight: 'bold' }
});