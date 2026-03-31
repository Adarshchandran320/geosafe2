// src/screens/EditStudentScreen.tsx
import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import {
  TextInput, Button, Text, Avatar, Card, Chip, IconButton, useTheme, Divider
} from 'react-native-paper';
import { updateStudentProfile } from '../services/userService';
import { COLORS } from '../constants/colors';
import { db } from '../services/firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { useAuth } from '../services/AuthContext';
import { toggleStudentEditingPermission, removeStudentPhoto } from '../services/profileService';
import { Switch } from 'react-native-paper';

export default function EditStudentScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const student: UserProfile = route.params.student;

  // Basic Info
  const [name, setName] = useState(student.fullName);
  const [studentId, setStudentId] = useState(student.studentId || '');
  const [gender, setGender] = useState(student.gender || '');
  const [dob, setDob] = useState(student.dob || '');

  // Demographics (Admin Only)
  const [disabilityCategory, setDisabilityCategory] = useState(student.demographics?.disabilityCategory || '');
  const [disabilityPercentage, setDisabilityPercentage] = useState(student.demographics?.disabilityPercentage || '');
  const [disabilityCertIssueDate, setDisabilityCertIssueDate] = useState(student.demographics?.disabilityCertIssueDate || '');
  const [disabilityCertValidityDate, setDisabilityCertValidityDate] = useState(student.demographics?.disabilityCertValidityDate || '');
  const [iqScore, setIqScore] = useState(student.demographics?.iqScore || '');
  const [hasUdid, setHasUdid] = useState(student.demographics?.hasUdid || false);
  const [udidNumber, setUdidNumber] = useState(student.demographics?.udidNumber || '');
  const [hasPension, setHasPension] = useState(student.demographics?.hasPension || false);
  const [hasNiramaya, setHasNiramaya] = useState(student.demographics?.hasNiramaya || false);
  const [legalGuardianship, setLegalGuardianship] = useState(student.demographics?.legalGuardianship || '');

  // Advanced Info
  const [caseHistory, setCaseHistory] = useState(student.caseHistory || '');
  const [parentEmail, setParentEmail] = useState(student.linkedStudentEmail || '');
  
  // Profile Management
  const [editingEnabled, setEditingEnabled] = useState(student.editingEnabled || false);

  const [loading, setLoading] = useState(false);
  const [markingPresent, setMarkingPresent] = useState(false);

  // Helper for DOB Formatting
  const handleDobChange = (text: string) => {
    if (text.length === 2 && dob.length === 1) text += '/';
    if (text.length === 5 && dob.length === 4) text += '/';
    if (text.length <= 10) setDob(text);
  };

  const handleMarkPresent = async () => {
    setMarkingPresent(true);
    try {
      await addDoc(collection(db, 'attendance'), {
        studentId: student.uid,
        studentName: student.fullName,
        email: student.email,
        status: 'PRESENT',
        method: 'MANUAL_BUTTON',
        timestamp: new Date(),
        dateString: new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
      });
      Alert.alert("Success", "Student marked as PRESENT.");
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setMarkingPresent(false);
    }
  };

  const handleSave = async () => {
    if (!name || !studentId) {
      Alert.alert("Required", "Name and Student ID are mandatory.");
      return;
    }

    setLoading(true);
    try {
      let updatePayload: any = {
        fullName: name,
        studentId: studentId,
        gender: gender,
        dob: dob,
        caseHistory: caseHistory,
        linkedParentEmail: parentEmail.toLowerCase().trim()
      };

      if (user?.role === 'MANAGEMENT') {
          updatePayload.demographics = {
              disabilityCategory,
              disabilityPercentage,
              disabilityCertIssueDate,
              disabilityCertValidityDate,
              iqScore,
              hasUdid,
              udidNumber: hasUdid ? udidNumber : '',
              hasPension,
              hasNiramaya,
              legalGuardianship,
          };
      }

      // Sending fields to Firestore
      await updateStudentProfile(student.uid, updatePayload);
      
      // Update the editing permission explicitly if changed
      if (editingEnabled !== !!student.editingEnabled) {
         await toggleStudentEditingPermission(student.uid, editingEnabled);
      }

      Alert.alert("Success", "Student profile updated successfully.");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Update Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePhoto = () => {
    Alert.alert(
      "Remove Photo?",
      "Are you sure you want to remove this student's profile photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
             try {
                setLoading(true);
                await removeStudentPhoto(student.uid);
                // Temporarily update local object state so avatar resets on screen
                student.photoURL = undefined; 
                Alert.alert("Success", "Photo removed.");
             } catch (e) {
                Alert.alert("Error", "Could not remove photo.");
             } finally {
                setLoading(false);
             }
          }
        }
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Student?",
      "This action cannot be undone. All attendance and case history will be lost.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => Alert.alert("Admin Feature", "Please contact database admin to perform hard deletes.")
        }
      ]
    );
  };

  const initials = student.fullName
    ? student.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2)
    : 'ST';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER PROFILE */}
        <View style={styles.header}>
          {student.photoURL ? (
            <Avatar.Image size={80} source={{ uri: student.photoURL }} />
          ) : (
            <Avatar.Text size={80} label={initials} style={{ backgroundColor: COLORS.primary }} />
          )}
          <Text variant="headlineSmall" style={styles.headerName}>{name || 'Student Name'}</Text>

        </View>

        {/* 1. BASIC INFO CARD */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Basic Info" left={(props) => <Avatar.Icon {...props} icon="account-details" style={{ backgroundColor: '#E0E7FF' }} color={COLORS.primary} />} />
          <Card.Content>
            <TextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              activeOutlineColor={COLORS.primary}
            />

            <View style={styles.row}>
              <TextInput
                label="Student ID"
                value={studentId}
                onChangeText={setStudentId}
                mode="outlined"
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                activeOutlineColor={COLORS.primary}
              />
              <TextInput
                label="DOB (DD/MM/YYYY)"
                value={dob}
                onChangeText={handleDobChange}
                mode="outlined"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                activeOutlineColor={COLORS.primary}
              />
            </View>

            <Text variant="bodyMedium" style={{ marginTop: 8, marginBottom: 8, fontWeight: 'bold' }}>Gender</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip
                selected={gender === 'Male'}
                onPress={() => setGender('Male')}
                mode="outlined"
                showSelectedOverlay
                icon="face-man"
                style={gender === 'Male' ? styles.selectedChip : {}}
              >
                Male
              </Chip>
              <Chip
                selected={gender === 'Female'}
                onPress={() => setGender('Female')}
                mode="outlined"
                showSelectedOverlay
                icon="face-woman"
                style={gender === 'Female' ? styles.selectedChip : {}}
              >
                Female
              </Chip>
            </View>
          </Card.Content>
        </Card>

        {/* 1.5. DEMOGRAPHICS & COMPLIANCE (ADMIN ONLY) */}
        {user?.role === 'MANAGEMENT' && (
          <Card style={styles.card} mode="elevated">
            <Card.Title title="Demographics & Special Needs" left={(props) => <Avatar.Icon {...props} icon="card-account-details-star" style={{ backgroundColor: '#FEE2E2' }} color="#991B1B" />} />
            <Card.Content>
              <TextInput
                label="Disability Category"
                value={disabilityCategory}
                onChangeText={setDisabilityCategory}
                mode="outlined"
                style={styles.input}
                activeOutlineColor="#991B1B"
              />
              <View style={styles.row}>
                <TextInput
                  label="Percentage of Disability (%)"
                  value={disabilityPercentage}
                  onChangeText={setDisabilityPercentage}
                  mode="outlined"
                  keyboardType="numeric"
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  activeOutlineColor="#991B1B"
                />
                <TextInput
                  label="IQ Score"
                  value={iqScore}
                  onChangeText={setIqScore}
                  mode="outlined"
                  keyboardType="numeric"
                  style={[styles.input, { flex: 1 }]}
                  activeOutlineColor="#991B1B"
                />
              </View>

              <View style={styles.row}>
                <TextInput
                  label="Date of Issue (Dis. Cert.)"
                  value={disabilityCertIssueDate}
                  onChangeText={setDisabilityCertIssueDate}
                  mode="outlined"
                  placeholder="DD/MM/YYYY"
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  activeOutlineColor="#991B1B"
                />
                <TextInput
                  label="Validity Date (Dis. Cert.)"
                  value={disabilityCertValidityDate}
                  onChangeText={setDisabilityCertValidityDate}
                  mode="outlined"
                  placeholder="DD/MM/YYYY"
                  style={[styles.input, { flex: 1 }]}
                  activeOutlineColor="#991B1B"
                />
              </View>

              <Divider style={{ marginVertical: 12 }} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View style={{ flex: 1, paddingRight: 16 }}>
                  <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>UDID Card Available?</Text>
                </View>
                <Switch value={hasUdid} onValueChange={setHasUdid} color="#991B1B" />
              </View>

              {hasUdid ? (
                <TextInput
                  label="UDID Number"
                  value={udidNumber}
                  onChangeText={setUdidNumber}
                  mode="outlined"
                  style={styles.input}
                  activeOutlineColor="#991B1B"
                />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', padding: 12, borderRadius: 8, marginBottom: 16 }}>
                  <Text style={{ fontSize: 20, marginRight: 8 }}>⚠️</Text>
                  <Text style={{ color: '#991B1B', fontWeight: 'bold' }}>UDID Card action required</Text>
                </View>
              )}

              <Divider style={{ marginVertical: 12 }} />

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View style={{ flex: 1, paddingRight: 16 }}>
                  <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>Pension</Text>
                </View>
                <Switch value={hasPension} onValueChange={setHasPension} color="#991B1B" />
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View style={{ flex: 1, paddingRight: 16 }}>
                  <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>Niramaya Insurance</Text>
                </View>
                <Switch value={hasNiramaya} onValueChange={setHasNiramaya} color="#991B1B" />
              </View>

              <TextInput
                label="Legal Guardianship Details"
                value={legalGuardianship}
                onChangeText={setLegalGuardianship}
                mode="outlined"
                style={styles.input}
                activeOutlineColor="#991B1B"
              />

            </Card.Content>
          </Card>
        )}

        {/* 2. ATTENDANCE ACTIONS (NEW) */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Attendance Actions" left={(props) => <Avatar.Icon {...props} icon="calendar-check" style={{ backgroundColor: '#D1FAE5' }} color="#059669" />} />
          <Card.Content>
            <Text variant="bodySmall" style={{ marginBottom: 16 }}>
              Manually mark this student physically present.
            </Text>
            <Button
              mode="contained"
              icon="check"
              buttonColor="#059669"
              loading={markingPresent}
              onPress={handleMarkPresent}
            >
              Mark Present Now
            </Button>
          </Card.Content>
        </Card>

        {/* 3. PARENT LINK CARD */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Parent Guardian Link" left={(props) => <Avatar.Icon {...props} icon="human-male-female-child" style={{ backgroundColor: '#DCFCE7' }} color="#166534" />} />
          <Card.Content>
            <Text variant="bodySmall" style={{ marginBottom: 12, color: COLORS.textLight }}>
              Link a registered parent account to enable safety alerts and geofence notifications.
            </Text>
            <TextInput
              label="Parent Email Address"
              value={parentEmail}
              onChangeText={setParentEmail}
              mode="outlined"
              placeholder="parent@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              activeOutlineColor="#166534"
              right={<TextInput.Icon icon="link-variant" />}
            />
          </Card.Content>
        </Card>

        {/* 3. CASE MANAGEMENT (THERAPY NOTES) */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="Case History & Notes" left={(props) => <Avatar.Icon {...props} icon="clipboard-text-clock" style={{ backgroundColor: '#FEF3C7' }} color="#B45309" />} />
          <Card.Content>
            <TextInput
              mode="outlined"
              value={caseHistory}
              onChangeText={setCaseHistory}
              multiline
              numberOfLines={6}
              placeholder="Enter medical notes, behavioral observations, IEP goals, or critical incidents..."
              style={{ backgroundColor: '#FFFBEB', minHeight: 120 }}
              activeOutlineColor="#B45309"
            />
          </Card.Content>
        </Card>

        {/* 4. PROFILE MANAGEMENT */}
        <Card style={styles.card} mode="elevated">
          <Card.Title title="App Settings" left={(props) => <Avatar.Icon {...props} icon="account-cog" style={{ backgroundColor: '#F3E8FF' }} color="#6B21A8" />} />
          <Card.Content>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <View style={{ flex: 1, paddingRight: 16 }}>
                <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>Allow Profile Edits</Text>
                <Text variant="bodySmall" style={{ color: COLORS.textLight, marginTop: 4 }}>
                  Permit student to submit profile update requests.
                </Text>
              </View>
              <Switch value={editingEnabled} onValueChange={setEditingEnabled} color={COLORS.primary} />
            </View>
            <Divider style={{ marginVertical: 12 }} />
            <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 8 }}>Profile Photo</Text>
            <Button 
              mode="outlined" 
              icon="camera-off" 
              textColor={COLORS.error} 
              style={{ borderColor: COLORS.error }}
              onPress={handleRemovePhoto}
              disabled={!student.photoURL}
            >
              Remove Current Photo
            </Button>
          </Card.Content>
        </Card>

        {/* ACTIONS */}
        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
          contentStyle={{ paddingVertical: 6 }}
        >
          Save Changes
        </Button>

        <Button
          mode="text"
          onPress={handleDelete}
          textColor={COLORS.error}
          icon="delete"
          style={{ marginBottom: 40 }}
        >
          Delete Student Record
        </Button>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#F8FAFC' },

  header: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
  headerName: { fontWeight: 'bold', marginTop: 12, color: COLORS.text },

  card: { marginBottom: 20, backgroundColor: 'white' },
  input: { marginBottom: 12, backgroundColor: 'white' },
  row: { flexDirection: 'row' },

  selectedChip: { backgroundColor: '#E0E7FF', borderColor: COLORS.primary },

  saveButton: { borderRadius: 8, marginBottom: 16, backgroundColor: COLORS.primary },
});