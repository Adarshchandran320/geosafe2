// src/screens/ManualAttendanceScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Searchbar, Avatar, Button, ActivityIndicator, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getAllStudents } from '../services/userService';
import { UserProfile } from '../types';
import { db } from '../services/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../services/AuthContext';
import { COLORS } from '../constants/colors';

export default function ManualAttendanceScreen({ navigation }: any) {
    const { user } = useAuth();
    const [students, setStudents] = useState<UserProfile[]>([]);
    const [filteredStudents, setFilteredStudents] = useState<UserProfile[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [markingId, setMarkingId] = useState<string | null>(null);

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async () => {
        try {
            const data = await getAllStudents();
            // Sort alphabetically
            data.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
            setStudents(data);
            setFilteredStudents(data);
        } catch (e) {
            Alert.alert("Error", "Failed to load students list.");
        } finally {
            setLoading(false);
        }
    };

    const onChangeSearch = (query: string) => {
        setSearchQuery(query);
        if (query) {
            const newData = students.filter(item => {
                const itemData = item.fullName ? item.fullName.toUpperCase() : ''.toUpperCase();
                return itemData.indexOf(query.toUpperCase()) > -1 || (item.studentId && item.studentId.includes(query.toUpperCase()));
            });
            setFilteredStudents(newData);
        } else {
            setFilteredStudents(students);
        }
    };

    const handleMarkPresent = async (student: UserProfile) => {
        setMarkingId(student.uid);
        try {
            await addDoc(collection(db, "attendance"), {
                status: 'Present',
                method: 'MANUAL_OVERRIDE',
                timestamp: serverTimestamp(),
                userId: student.uid,
                studentId: student.uid, // Redundant but useful for different query patterns
                email: student.email?.toLowerCase(),
                markedBy: user?.email, // Audit trail: who marked them?
                studentName: student.fullName,
                dateString: new Date().toISOString().split('T')[0]
            });

            Alert.alert("Success", `Marked ${student.fullName} as Present.`);
        } catch (error: any) {
            Alert.alert("Error", "Could not mark attendance: " + error.message);
        } finally {
            setMarkingId(null);
        }
    };

    const renderItem = ({ item }: { item: UserProfile }) => {
        const initials = item.fullName
            ? item.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2)
            : 'ST';

        return (
            <View style={styles.card}>
                <View style={styles.cardLeft}>
                    <Avatar.Text
                        size={42}
                        label={initials}
                        style={{ backgroundColor: '#E0F2FE' }}
                        color="#0284C7"
                    />
                    <View style={{ marginLeft: 12 }}>
                        <Text variant="titleMedium" style={{ fontWeight: 'bold', color: COLORS.text }}>{item.fullName}</Text>
                        <Text variant="bodySmall" style={{ color: COLORS.textLight }}>ID: {item.studentId || 'N/A'}</Text>
                    </View>
                </View>

                <Button
                    mode="contained"
                    onPress={() => handleMarkPresent(item)}
                    loading={markingId === item.uid}
                    disabled={markingId !== null}
                    style={{ backgroundColor: '#10B981', borderRadius: 8 }}
                    labelStyle={{ fontWeight: 'bold' }}
                    compact
                >
                    Present
                </Button>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Searchbar
                    placeholder="Search Name or ID..."
                    onChangeText={onChangeSearch}
                    value={searchQuery}
                    style={styles.searchBar}
                    inputStyle={{ minHeight: 0 }}
                    elevation={0}
                />
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredStudents}
                    keyExtractor={(item) => item.uid}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={{ marginTop: 16, color: COLORS.textLight }}>No students found.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    searchBar: {
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        height: 45,
    },
    listContent: { padding: 16 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },

    card: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12,
        borderWidth: 1, borderColor: '#F1F5F9',
        shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2
    },
    cardLeft: { flexDirection: 'row', alignItems: 'center' }
});
