// src/screens/GeofenceSettingsScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, TextInput, Button, Card, Avatar, ActivityIndicator } from 'react-native-paper';
import { getCampusConfig, updateCampusConfig, CampusConfig } from '../services/configService';
import GeofenceEditor from '../components/GeofenceEditor'; // <--- The Star Player
import { COLORS } from '../constants/colors';

export default function GeofenceSettingsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // State
  const [name, setName] = useState('');
  const [radius, setRadius] = useState('50');
  
  // Coordinates managed by the Map
  const [initialRegion, setInitialRegion] = useState({ lat: 9.9312, lng: 76.2673 });
  const [newCoords, setNewCoords] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const config = await getCampusConfig();
      setName(config.campusName);
      setRadius(config.radius.toString());
      setInitialRegion({ lat: config.latitude, lng: config.longitude });
      // Initialize newCoords so we can save even without moving the pin
      setNewCoords({ lat: config.latitude, lng: config.longitude });
    } catch (e) {
      console.log("No existing config, using defaults.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!newCoords) return;

    const radNum = parseInt(radius);
    if (isNaN(radNum) || radNum < 10) {
      Alert.alert("Invalid Input", "Radius must be at least 10 meters.");
      return;
    }

    setSaving(true);
    try {
      const newConfig: CampusConfig = {
        latitude: newCoords.lat,
        longitude: newCoords.lng,
        radius: radNum,
        campusName: name || 'Campus Zone'
      };
      
      await updateCampusConfig(newConfig);
      Alert.alert("Success", "✅ Geofence Updated Successfully!");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Save Error", e.message);
    } finally {
      setSaving(false);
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
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <Avatar.Icon size={56} icon="map-marker-radius" style={{ backgroundColor: '#DBEAFE' }} color="#2563EB" />
          <View style={{ marginLeft: 16, flex: 1 }}>
            <Text variant="headlineSmall" style={styles.title}>Geofence Setup</Text>
            <Text variant="bodyMedium" style={{ color: '#64748B' }}>
              Drag the pin to set the safe zone center.
            </Text>
          </View>
        </View>

        {/* 1. NAME & RADIUS (Text Inputs) */}
        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <TextInput
              label="Campus Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Radius (Meters)"
              value={radius}
              onChangeText={setRadius}
              mode="outlined"
              keyboardType="number-pad"
              right={<TextInput.Affix text="meters" />}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* 2. THE INTERACTIVE MAP */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Visual Boundary Editor</Text>
        
        <GeofenceEditor 
          initialLat={initialRegion.lat}
          initialLng={initialRegion.lng}
          radius={parseInt(radius) || 50}
          onSave={(lat, lng) => setNewCoords({ lat, lng })} 
        />
        
        <Text style={styles.hint}>
          * The blue circle shows the exact area where attendance will be marked automatically.
        </Text>

        {/* 3. SAVE ACTION */}
        <Button 
          mode="contained" 
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
          contentStyle={{ height: 50 }}
        >
          Update Campus Boundary
        </Button>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  title: { fontWeight: 'bold', color: '#1E293B' },
  card: { backgroundColor: 'white', marginBottom: 24 },
  input: { backgroundColor: 'white', marginBottom: 12 },
  sectionTitle: { fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  hint: { fontSize: 12, color: '#64748B', marginTop: 8, fontStyle: 'italic' },
  saveButton: { borderRadius: 12, marginTop: 32, marginBottom: 40, backgroundColor: '#2563EB' },
});