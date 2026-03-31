// src/screens/WelcomeScreen.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient'; 
import { COLORS } from '../constants/colors';

export default function WelcomeScreen({ navigation }: any) {

  const handleRoleSelect = (role: 'STUDENT' | 'TEACHER' | 'MANAGEMENT' | 'PARENT') => {
    navigation.navigate('Login', { role });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        <View style={styles.header}>
          <Text variant="displaySmall" style={styles.title}>Welcome!</Text>
          <Text variant="titleMedium" style={styles.subtitle}>Choose your role to continue</Text>
        </View>

        <View style={styles.buttonContainer}>
          
          <Button 
            mode="outlined" 
            onPress={() => handleRoleSelect('STUDENT')}
            style={styles.roleButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Student
          </Button>

          <Button 
            mode="outlined" 
            onPress={() => handleRoleSelect('TEACHER')}
            style={styles.roleButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Staff / Teacher
          </Button>

          <Button 
            mode="outlined" 
            onPress={() => handleRoleSelect('PARENT')}
            style={styles.roleButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Parent
          </Button>

          <Button 
            mode="outlined" 
            onPress={() => handleRoleSelect('MANAGEMENT')}
            style={styles.roleButton}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Admin
          </Button>

        </View>
      </View>

      <LinearGradient
        colors={['transparent', COLORS.primary]} 
        style={styles.bottomGradient}
        pointerEvents="none" 
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 32, flex: 1, justifyContent: 'center', zIndex: 1 }, 
  
  header: { marginBottom: 48, alignItems: 'center' },
  title: { fontWeight: 'bold', color: COLORS.primary, marginBottom: 8 },
  subtitle: { color: COLORS.textLight },
  
  buttonContainer: { gap: 16 },
  
  roleButton: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: COLORS.background, // Matches screen background
  },
  buttonContent: {
    height: 56,
    justifyContent: 'center', // Centered text
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '25%', 
    zIndex: 0,
    opacity: 1 
  }
});