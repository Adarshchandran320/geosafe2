// src/screens/RegisterScreen.tsx
import React, { useState } from 'react';
import { 
  View, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput, Text, Chip, HelperText } from 'react-native-paper';
import { useAuth } from '../services/AuthContext';
import { COLORS } from '../constants/colors';

export default function RegisterScreen({ navigation, route }: any) {
  const { signUp } = useAuth();
  
  const targetRole = route.params?.role || 'STUDENT';

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Student Specific Fields
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }
    
    // Validate Student specific fields
    if (targetRole === 'STUDENT') {
      if (!studentId) {
          Alert.alert("Error", "Student ID is required.");
          return;
      }
      if (!gender) {
          Alert.alert("Error", "Please select a gender.");
          return;
      }
      if (!dob) {
          Alert.alert("Error", "Date of Birth is required.");
          return;
      }
    }

    setLoading(true);
    try {
      // CRITICAL FIX: Always force email to lowercase to match ParentHome queries
      const cleanEmail = email.trim().toLowerCase();
      
      await signUp(cleanEmail, password, name, targetRole, studentId, gender, dob);
      
      // Navigation is handled by AuthContext or listener, 
      // but if we are here, success is likely.
    } catch (e: any) {
      Alert.alert("Registration Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDobChange = (text: string) => {
    if (text.length === 2 && dob.length === 1) text += '/';
    if (text.length === 5 && dob.length === 4) text += '/';
    if (text.length <= 10) setDob(text);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>Create Account</Text>
            <Text variant="bodyLarge" style={styles.subtitle}>Registering as: {targetRole}</Text>
          </View>

          <View style={styles.formCard}>
            
            <TextInput
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.paperInput}
              outlineColor={COLORS.inputBorder}
              activeOutlineColor={COLORS.primary}
              left={<TextInput.Icon icon="account-outline" color={COLORS.textLight} />}
            />

            {targetRole === 'STUDENT' && (
              <>
                <TextInput
                  label="Student ID"
                  placeholder="CSD-001"
                  value={studentId}
                  onChangeText={setStudentId}
                  mode="outlined"
                  style={styles.paperInput}
                  outlineColor={COLORS.inputBorder}
                  activeOutlineColor={COLORS.primary}
                  autoCapitalize="characters"
                  left={<TextInput.Icon icon="card-account-details-outline" color={COLORS.textLight} />}
                />

                <View style={styles.fieldContainer}>
                  <Text variant="bodyMedium" style={styles.fieldLabel}>Gender</Text>
                  <View style={styles.genderRow}>
                    <Chip 
                      selected={gender === 'Male'} 
                      onPress={() => setGender('Male')}
                      mode="outlined"
                      showSelectedOverlay
                      style={[styles.genderChip, gender === 'Male' && styles.genderChipSelected]}
                      textStyle={gender === 'Male' ? {color: 'white', fontWeight: 'bold'} : {}}
                      icon="face-man"
                    >
                      Male
                    </Chip>
                    <Chip 
                      selected={gender === 'Female'} 
                      onPress={() => setGender('Female')}
                      mode="outlined"
                      showSelectedOverlay
                      style={[styles.genderChip, gender === 'Female' && styles.genderChipSelected]}
                      textStyle={gender === 'Female' ? {color: 'white', fontWeight: 'bold'} : {}}
                      icon="face-woman"
                    >
                      Female
                    </Chip>
                  </View>
                </View>

                <TextInput
                  label="Date of Birth"
                  placeholder="DD/MM/YYYY"
                  value={dob}
                  onChangeText={handleDobChange}
                  mode="outlined"
                  style={styles.paperInput}
                  outlineColor={COLORS.inputBorder}
                  activeOutlineColor={COLORS.primary}
                  keyboardType="numeric"
                  left={<TextInput.Icon icon="calendar" color={COLORS.textLight} />}
                />
              </>
            )}

            <TextInput
              label="Email"
              placeholder="user@college.edu"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              style={styles.paperInput}
              outlineColor={COLORS.inputBorder}
              activeOutlineColor={COLORS.primary}
              autoCapitalize="none"
              keyboardType="email-address"
              left={<TextInput.Icon icon="email-outline" color={COLORS.textLight} />}
            />

            <TextInput
              label="Password"
              placeholder="Min 6 characters"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              style={styles.paperInput}
              outlineColor={COLORS.inputBorder}
              activeOutlineColor={COLORS.primary}
              secureTextEntry={!showPassword}
              left={<TextInput.Icon icon="lock-outline" color={COLORS.textLight} />}
              right={
                <TextInput.Icon 
                  icon={showPassword ? "eye-off" : "eye"} 
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />

            <Button 
              mode="contained" 
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              buttonColor={COLORS.primary}
              style={styles.paperButton}
              contentStyle={{ paddingVertical: 6 }}
              labelStyle={{ fontSize: 16, fontWeight: 'bold' }}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login', { role: targetRole })}>
                <Text style={styles.linkText}>Log In</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { marginBottom: 32, alignItems: 'center' },
  
  title: { fontWeight: 'bold', color: COLORS.primary, marginBottom: 8 },
  subtitle: { color: COLORS.textLight, textTransform: 'uppercase', fontWeight: '600' },
  
  formCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  
  paperInput: {
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },
  
  fieldContainer: { marginBottom: 16 },
  fieldLabel: { marginBottom: 8, color: COLORS.text, fontWeight: '600' },
  genderRow: { flexDirection: 'row', gap: 12 },
  genderChip: { flex: 1, backgroundColor: 'white', borderColor: COLORS.inputBorder },
  genderChipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },

  paperButton: {
    borderRadius: 8,
    marginTop: 12, 
    marginBottom: 20,
  },
  
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { color: COLORS.textLight },
  linkText: { color: COLORS.primary, fontWeight: 'bold' },
});