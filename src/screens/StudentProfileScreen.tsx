import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { Text, Surface, TextInput, Button, ActivityIndicator, HelperText, Avatar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { doc, getDoc } from 'firebase/firestore';

import { useAuth } from '../services/AuthContext';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../constants/colors';
import { uploadProfilePhoto, requestProfileUpdate } from '../services/profileService';
import { UserProfile } from '../types';

export default function StudentProfileScreen({ navigation }: any) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  
  // Editable fields state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState(''); // Assuming phone might be mapped to emergencyContact or similar, we'll store it as 'phone' in changes
  const [gender, setGender] = useState('');
  
  // Edit mode UI state
  const [isEditing, setIsEditing] = useState(false);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        setProfileData(data);
        setFullName(data.fullName || '');
        setGender(data.gender || '');
        // Load other fields if they exist in your DB structure, e.g data.phone
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      Alert.alert("Error", "Could not load profile details.");
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    if (!profileData?.editingEnabled) return;

    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission Required", "Sorry, we need camera roll permissions to make this work!");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0].uri) {
      uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    if (!user) return;
    setSaving(true);
    try {
      const downloadUrl = await uploadProfilePhoto(user.uid, uri);
      
      // Update local state immediately for better UX
      setProfileData(prev => prev ? { ...prev, photoURL: downloadUrl } : null);
      Alert.alert("Success", "Profile photo updated temporarily subject to approval.");
      
      // Submit a change request for the new photo too (so Admins can see/approve it)
      // Or you can save it directly to the user doc. Usually, photo uploads go direct, or via pending.
      // Let's create a pending request for consistency with your requirements:
      await requestProfileUpdate(user.uid, { photoURL: downloadUrl });

    } catch (error) {
       console.error("Upload error", error);
       Alert.alert("Upload Failed", "Could not upload the image.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!user || !profileData) return;
    
    // Basic validation
    if (!fullName.trim()) {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const changes: Partial<UserProfile> = {};
      if (fullName !== profileData.fullName) changes.fullName = fullName;
      if (gender !== profileData.gender) changes.gender = gender;
      
      // Add other fields you want to track

      if (Object.keys(changes).length === 0) {
        setIsEditing(false);
        setSaving(false);
        return; // No changes to submit
      }

      await requestProfileUpdate(user.uid, changes);
      Alert.alert("Success", "Your profile update request has been submitted for approval.");
      setIsEditing(false);
      setHasPendingChanges(true); // Visually indicate to the user
      
    } catch (error) {
      console.error("Save error", error);
      Alert.alert("Error", "Could not submit your request.");
    } finally {
      setSaving(false);
    }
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
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Header */}
        <Surface style={styles.headerCard} elevation={2}>
          <TouchableOpacity 
             onPress={handlePickImage} 
             disabled={!profileData?.editingEnabled || saving}
             style={styles.avatarContainer}
          >
            {profileData?.photoURL ? (
               <Image source={{ uri: profileData.photoURL }} style={styles.avatarImage} />
            ) : (
               <Avatar.Text 
                 size={100} 
                 label={profileData?.fullName ? profileData.fullName[0].toUpperCase() : 'S'} 
                 style={{ backgroundColor: COLORS.primary }} 
               />
            )}
            {profileData?.editingEnabled && (
                <View style={styles.editIconBadge}>
                  <MaterialCommunityIcons name="camera" size={16} color="white" />
                </View>
            )}
          </TouchableOpacity>
          
          <Text variant="headlineSmall" style={styles.nameText}>
            {profileData?.fullName || 'Student Name'}
          </Text>
          <Text variant="bodyLarge" style={styles.emailText}>
            {profileData?.email || 'email@example.com'}
          </Text>

          {profileData?.editingEnabled && !isEditing && (
            <Button 
               mode="outlined" 
               icon="pencil" 
               onPress={() => setIsEditing(true)}
               style={styles.editButton}
            >
              Request Edit
            </Button>
          )}
          
          {!profileData?.editingEnabled && (
            <View style={styles.readOnlyBadge}>
               <MaterialCommunityIcons name="lock" size={14} color="#64748B" />
               <Text style={styles.readOnlyText}>Editing disabled by Admin</Text>
            </View>
          )}

        </Surface>

        {hasPendingChanges && (
            <Surface style={styles.pendingCard} elevation={0}>
              <MaterialCommunityIcons name="clock-alert" size={24} color="#F59E0B" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: 'bold', color: '#B45309' }}>Pending Request</Text>
                <Text style={{ color: '#D97706', fontSize: 12 }}>Your last edit is waiting for approval.</Text>
              </View>
            </Surface>
        )}

        {/* Details Section */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Personal Details</Text>
        <Surface style={styles.detailsCard} elevation={1}>
          
          <TextInput
            label="Full Name"
            value={isEditing ? fullName : profileData?.fullName}
            onChangeText={setFullName}
            disabled={!isEditing}
            mode="outlined"
            style={styles.input}
            outlineColor="#E2E8F0"
            activeOutlineColor={COLORS.primary}
          />

          <TextInput
            label="Email Address"
            value={profileData?.email}
            disabled={true} 
            mode="outlined"
            style={styles.input}
            right={<TextInput.Icon icon="lock" color="#94A3B8" />}
            outlineColor="#E2E8F0"
          />

          <TextInput
            label="Gender"
            value={isEditing ? gender : profileData?.gender || 'Not specified'}
            onChangeText={setGender}
            disabled={!isEditing}
            mode="outlined"
            style={styles.input}
            outlineColor="#E2E8F0"
            activeOutlineColor={COLORS.primary}
          />
          
          {/* Add more fields here as needed: Phone, DOB, etc. */}

        </Surface>

        {isEditing && (
            <View style={styles.actionButtons}>
               <Button 
                  mode="text" 
                  onPress={() => {
                     setIsEditing(false);
                     setFullName(profileData?.fullName || '');
                     setGender(profileData?.gender || '');
                  }}
                  disabled={saving}
                  style={{ flex: 1, marginRight: 8 }}
               >
                 Cancel
               </Button>
               <Button 
                  mode="contained" 
                  onPress={handleSaveChanges}
                  loading={saving}
                  disabled={saving}
                  style={{ flex: 1, marginLeft: 8 }}
               >
                 Submit Request
               </Button>
            </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 24, paddingBottom: 40 },
  
  headerCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  nameText: { fontWeight: 'bold', color: COLORS.text, textAlign: 'center' },
  emailText: { color: COLORS.textLight, marginTop: 4, textAlign: 'center' },
  editButton: { marginTop: 16, borderRadius: 8 },
  readOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
  },
  readOnlyText: { color: '#64748B', fontSize: 12, marginLeft: 6 },

  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },

  sectionTitle: { fontWeight: 'bold', color: COLORS.text, marginBottom: 12, marginLeft: 4 },
  detailsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  }
});
