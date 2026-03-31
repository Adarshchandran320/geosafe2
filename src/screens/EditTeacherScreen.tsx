// src/screens/EditTeacherScreen.tsx
import React, { useState } from 'react';
import { 
  View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { 
  TextInput, Button, Text, Avatar, Card, useTheme 
} from 'react-native-paper';
import { updateStudentProfile } from '../services/userService';
import { COLORS } from '../constants/colors';
import { UserProfile } from '../types';

export default function EditTeacherScreen({ route, navigation }: any) {
  const teacher: UserProfile = route.params.teacher;
  
  const [name, setName] = useState(teacher.fullName);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name) {
      Alert.alert("Required", "Name cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      await updateStudentProfile(teacher.uid, {
        fullName: name,
        // Add other teacher fields here if needed later (e.g., Department)
      });
      Alert.alert("Success", "Staff profile updated.");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert("Admin Action", "Please contact database admin to remove staff access.");
  };

  const initials = teacher.fullName 
    ? teacher.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2) 
    : 'TR';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{flex: 1}}>
      <ScrollView contentContainerStyle={styles.container}>
        
        <View style={styles.header}>
          <Avatar.Text size={80} label={initials} style={{ backgroundColor: '#10B981' }} />
          <Text variant="headlineSmall" style={styles.headerName}>{name}</Text>
          <Text variant="bodyMedium" style={{ color: COLORS.textLight }}>{teacher.email}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>FACULTY STAFF</Text>
          </View>
        </View>

        <Card style={styles.card} mode="elevated">
          <Card.Title title="Staff Details" left={(props) => <Avatar.Icon {...props} icon="account-details" style={{backgroundColor: '#D1FAE5'}} color="#047857"/>} />
          <Card.Content>
            <TextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              activeOutlineColor="#10B981"
            />
          </Card.Content>
        </Card>

        <Button 
          mode="contained" 
          onPress={handleSave} 
          loading={loading}
          style={styles.saveButton}
          buttonColor="#10B981"
        >
          Save Changes
        </Button>

        <Button 
          mode="text" 
          onPress={handleDelete} 
          textColor={COLORS.error}
          icon="delete"
        >
          Remove Staff Access
        </Button>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#F0FDF4' }, // Mint background
  header: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
  headerName: { fontWeight: 'bold', marginTop: 12, color: '#064E3B' },
  badge: {
    marginTop: 8, backgroundColor: '#D1FAE5', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12
  },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#047857' },
  card: { marginBottom: 20, backgroundColor: 'white' },
  input: { marginBottom: 12, backgroundColor: 'white' },
  saveButton: { borderRadius: 8, marginBottom: 16 },
});