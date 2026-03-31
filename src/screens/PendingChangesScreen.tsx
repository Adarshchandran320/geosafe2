import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Surface, Button, ActivityIndicator, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';

import { db } from '../services/firebaseConfig';
import { COLORS } from '../constants/colors';
import { getPendingChanges, approveChangeRequest, rejectChangeRequest } from '../services/profileService';
import { PendingChange, UserProfile } from '../types';
import { useAuth } from '../services/AuthContext';

export default function PendingChangesScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<(PendingChange & { studentName?: string })[]>([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const pending = await getPendingChanges();
      
      // Fetch student names for display
      const enrichedRequests = await Promise.all(
        pending.map(async (req) => {
          try {
            const studentDoc = await getDoc(doc(db, 'users', req.studentId));
            if (studentDoc.exists()) {
              const studentData = studentDoc.data() as UserProfile;
              return { ...req, studentName: studentData.fullName };
            }
          } catch (e) {
             console.error("Error fetching name for", req.studentId);
          }
          return { ...req, studentName: 'Unknown Student' };
        })
      );
      
      setRequests(enrichedRequests);
    } catch (error) {
      Alert.alert("Error", "Could not load pending change requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (request: PendingChange) => {
    if (!user || !request.id) return;
    
    Alert.alert(
      "Approve Changes",
      "Are you sure you want to approve these profile changes?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Approve", 
          onPress: async () => {
            try {
              await approveChangeRequest(request.id!, request.studentId, request.changes, user.uid);
              Alert.alert("Success", "Changes approved!");
              setRequests(prev => prev.filter(r => r.id !== request.id));
            } catch (e) {
              Alert.alert("Error", "Failed to approve changes.");
            }
          } 
        }
      ]
    );
  };

  const handleReject = async (requestId: string) => {
    if (!user) return;

    Alert.alert(
      "Reject Changes",
      "Are you sure you want to reject this request?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Reject", 
          style: "destructive",
          onPress: async () => {
            try {
              await rejectChangeRequest(requestId, user.uid);
              Alert.alert("Success", "Request rejected.");
              setRequests(prev => prev.filter(r => r.id !== requestId));
            } catch (e) {
              Alert.alert("Error", "Failed to reject request.");
            }
          } 
        }
      ]
    );
  };

  const formatChanges = (changes: Partial<UserProfile>) => {
    return Object.entries(changes).map(([key, value]) => {
      // Friendly formatting for fields
      let displayKey = key;
      if (key === 'fullName') displayKey = "Name";
      if (key === 'photoURL') displayKey = "Profile Photo";
      
      return `${displayKey}: ${value === null ? '(removed)' : (key === 'photoURL' ? '(New image)' : value)}`;
    }).join('\n');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator animating={true} color={COLORS.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {requests.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="check-all" size={64} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptyDesc}>No pending profile changes to review.</Text>
          <Button mode="outlined" onPress={fetchRequests} style={{ marginTop: 16 }}>Refresh</Button>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id!}
          contentContainerStyle={styles.listContent}
          refreshing={loading}
          onRefresh={fetchRequests}
          renderItem={({ item }) => (
            <Surface style={styles.card} elevation={1}>
              <View style={styles.cardHeader}>
                 <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
                   {item.studentName}
                 </Text>
                 <Text style={{ fontSize: 12, color: COLORS.textLight }}>
                    {item.requestedAt?.toDate ? item.requestedAt.toDate().toLocaleDateString() : ''}
                 </Text>
              </View>
              
              <Divider style={{ marginVertical: 12 }} />
              
              <Text style={styles.changesLabel}>Requested Changes:</Text>
              <Text style={styles.changesText}>
                {formatChanges(item.changes)}
              </Text>
              
              <View style={styles.actions}>
                <Button 
                   mode="outlined" 
                   textColor={COLORS.error} 
                   style={[styles.actionButton, { borderColor: COLORS.error }]}
                   onPress={() => handleReject(item.id!)}
                >
                  Reject
                </Button>
                <Button 
                   mode="contained" 
                   buttonColor={COLORS.success}
                   style={styles.actionButton}
                   onPress={() => handleApprove(item)}
                >
                  Approve
                </Button>
              </View>
            </Surface>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  listContent: { padding: 16 },
  
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  changesLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  changesText: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    minWidth: 100,
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDesc: {
    color: '#64748B',
    textAlign: 'center',
  }
});
