// src/screens/PlaceholderScreens.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

const Placeholder = ({ title }: { title: string }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{title}</Text>
    <Text style={styles.sub}>Coming in Next Step</Text>
  </View>
);

export const ManageTeachersScreen = () => <Placeholder title="Manage Teachers" />;
export const ManageParentsScreen = () => <Placeholder title="Manage Parents" />;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  text: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
  sub: { fontSize: 14, color: COLORS.textLight, marginTop: 8 }
});