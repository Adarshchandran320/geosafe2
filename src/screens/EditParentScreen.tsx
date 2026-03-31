// src/screens/EditParentScreen.tsx
import React, { useState } from 'react';
import { 
  View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { 
  TextInput, Button, Text, Avatar, Card, IconButton, useTheme 
} from 'react-native-paper';
import { updateStudentProfile } from '../services/userService'; // Reusing the generic update function
import { COLORS } from '../constants/colors';
import { UserProfile } from '../types';

export default function EditParentScreen({ route, navigation }: any) {
  const parent: UserProfile = route.params.parent;
  
  const [name, setName] = useState(parent.fullName);
  const [linkedEmail, setLinkedEmail] = useState(parent.linkedStudentEmail || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name) {
      Alert.alert("Required", "Parent name cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      // updateStudentProfile works for any user in the 'users' collection
      await updateStudentProfile(parent.uid, {
        fullName: name,
        linkedStudentEmail: linkedEmail.toLowerCase().trim()
      });
      Alert.alert("Success", "Parent profile updated.");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert("Admin Only", "Please contact database admin to delete users permanently.");
  };

  const initials = parent.fullName 
    ? parent.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2) 
    : 'PT';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{flex: 1}}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <Avatar.Text size={80} label={initials} style={{ backgroundColor: '#F59E0B' }} />
          <Text variant="headlineSmall" style={styles.headerName}>{name}</Text>
          <Text variant="bodyMedium" style={{ color: COLORS.textLight }}>{parent.email}</Text>
        </View>

        {/* 1. EDIT DETAILS */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Parent Details" left={(props) => <Avatar.Icon {...props} icon="account-edit" style={{backgroundColor: '#FEF3C7'}} color="#B45309"/>} />
          <Card.Content>
            <TextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              activeOutlineColor="#F59E0B"
            />
          </Card.Content>
        </Card>

        {/* 2. STUDENT LINKING (CRITICAL) */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Link Child Account" left={(props) => <Avatar.Icon {...props} icon="link-variant" style={{backgroundColor: '#DCFCE7'}} color="#166534"/>} />
          <Card.Content>
            <Text variant="bodySmall" style={{ marginBottom: 12, color: COLORS.textLight }}>
              Enter the **Student's Email** below. This connects the parent to that student's attendance alerts.
            </Text>
            <TextInput
              label="Student Email Address"
              value={linkedEmail}
              onChangeText={setLinkedEmail}
              mode="outlined"
              placeholder="student@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              activeOutlineColor="#166534"
              right={<TextInput.Icon icon={linkedEmail ? "check-circle" : "alert-circle-outline"} color={linkedEmail ? "green" : "orange"} />}
            />
          </Card.Content>
        </Card>

        {/* ACTIONS */}
        <Button 
          mode="contained" 
          onPress={handleSave} 
          loading={loading}
          style={styles.saveButton}
          buttonColor="#F59E0B"
        >
          Save Changes
        </Button>

        <Button 
          mode="text" 
          onPress={handleDelete} 
          textColor={COLORS.error}
          icon="delete"
        >
          Delete Parent
        </Button>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#FFF7ED' }, // Warm background
  header: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
  headerName: { fontWeight: 'bold', marginTop: 12, color: '#78350F' },
  card: { marginBottom: 20, backgroundColor: 'white' },
  input: { marginBottom: 12, backgroundColor: 'white' },
  saveButton: { borderRadius: 8, marginBottom: 16 },
});