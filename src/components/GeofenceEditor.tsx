// src/components/GeofenceEditor.tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE, MapPressEvent } from 'react-native-maps';
import { Button, Surface } from 'react-native-paper';
import * as Location from 'expo-location';

interface GeofenceEditorProps {
  initialLat: number;
  initialLng: number;
  radius: number;
  onSave: (newLat: number, newLng: number) => void;
}

export default function GeofenceEditor({ initialLat, initialLng, radius, onSave }: GeofenceEditorProps) {
  // STATE: Track the marker position locally
  const [region, setRegion] = useState({
    latitude: initialLat || 9.9312, // Default fallback
    longitude: initialLng || 76.2673,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  });

  const [markerCoord, setMarkerCoord] = useState({
    latitude: initialLat,
    longitude: initialLng,
  });

  // HANDLER: Update marker when user drags it
  const handleDragEnd = (e: any) => {
    const newCoord = e.nativeEvent.coordinate;
    setMarkerCoord(newCoord);
  };

  // HANDLER: Update marker when user taps map
  const handleMapPress = (e: MapPressEvent) => {
    const newCoord = e.nativeEvent.coordinate;
    setMarkerCoord(newCoord);
  };

  // EFFECT: Ask for permission to show admin's current location (helpful for finding the campus)
  useEffect(() => {
    (async () => {
      await Location.requestForegroundPermissionsAsync();
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Surface style={styles.instructions} elevation={2}>
        <Text style={styles.instructionText}>
          📍 Drag the Red Pin to set the Campus Center
        </Text>
      </Surface>

      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion} // Keep map centered where user looks
        onPress={handleMapPress} // Allow tapping to set location
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* 1. VISUALIZATION: The Safe Zone Circle */}
        <Circle
          center={markerCoord}
          radius={radius}
          strokeColor="rgba(37, 99, 235, 0.8)" // Blue Outline
          fillColor="rgba(37, 99, 235, 0.2)"   // Light Blue Fill
        />

        {/* 2. CONTROL: The Draggable Marker */}
        <Marker
          coordinate={markerCoord}
          draggable
          onDragEnd={handleDragEnd}
          title="Campus Center"
          description="Hold and drag to move"
          pinColor="red"
        />
      </MapView>

      <View style={styles.footer}>
        <View style={styles.coordDisplay}>
            <Text style={styles.coordLabel}>Lat: {markerCoord.latitude.toFixed(6)}</Text>
            <Text style={styles.coordLabel}>Lng: {markerCoord.longitude.toFixed(6)}</Text>
        </View>
        
        <Button 
          mode="contained" 
          icon="content-save" 
          onPress={() => onSave(markerCoord.latitude, markerCoord.longitude)}
          style={styles.saveBtn}
        >
          Update Geofence
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 500, width: '100%', marginVertical: 10 },
  map: { flex: 1, borderRadius: 12 },
  instructions: {
    position: 'absolute', top: 10, alignSelf: 'center', zIndex: 10,
    backgroundColor: 'white', padding: 8, borderRadius: 20,
    opacity: 0.9
  },
  instructionText: { fontWeight: 'bold', color: '#333', fontSize: 12 },
  footer: { 
    marginTop: 10, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between' 
  },
  coordDisplay: { flex: 1 },
  coordLabel: { fontSize: 10, color: '#64748B', fontFamily: 'monospace' },
  saveBtn: { marginLeft: 10 }
});