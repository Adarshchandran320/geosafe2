// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { 
  View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ScrollView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Text, TextInput, Button, useTheme, Avatar, Surface 
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../services/AuthContext';
import { COLORS } from '../constants/colors';

export default function LoginScreen({ route, navigation }: any) {
  // 1. Get the Role passed from WelcomeScreen
  const { role } = route.params; 
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const { signIn } = useAuth();

  // 2. Define Theme Colors based on Role
  const getRoleTheme = () => {
    switch(role) {
      case 'PARENT': return { color: '#F59E0B', icon: 'human-male-female-child', label: 'Parent' };
      case 'TEACHER': return { color: '#10B981', icon: 'human-male-board', label: 'Staff' };
      case 'MANAGEMENT': return { color: '#8B5CF6', icon: 'shield-account', label: 'Admin' };
      default: return { color: COLORS.primary, icon: 'school', label: 'Student' };
    }
  };

  const themeData = getRoleTheme();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      // AuthContext will automatically redirect you based on your role
    } catch (e: any) {
      Alert.alert("Login Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{flex: 1}}>
        <ScrollView contentContainerStyle={styles.content}>
          
          {/* HEADER SECTION */}
          <View style={styles.header}>
            <Surface style={[styles.iconCircle, { backgroundColor: themeData.color + '20' }]} elevation={0}>
              <Avatar.Icon 
                size={64} 
                icon={themeData.icon} 
                style={{ backgroundColor: 'transparent' }} 
                color={themeData.color} 
              />
            </Surface>
            <Text variant="headlineMedium" style={[styles.title, { color: themeData.color }]}>
              {themeData.label} Login
            </Text>
            <Text variant="bodyLarge" style={styles.subtitle}>
              Please sign in to continue
            </Text>
          </View>

          {/* FORM SECTION */}
          <View style={styles.form}>
            <TextInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              left={<TextInput.Icon icon="email-outline" color={themeData.color} />}
              style={styles.input}
              activeOutlineColor={themeData.color}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              left={<TextInput.Icon icon="lock-outline" color={themeData.color} />}
              right={
                <TextInput.Icon 
                  icon={secureText ? "eye" : "eye-off"} 
                  onPress={() => setSecureText(!secureText)} 
                />
              }
              secureTextEntry={secureText}
              style={styles.input}
              activeOutlineColor={themeData.color}
            />

            <Button 
              mode="contained" 
              onPress={handleLogin}
              loading={loading}
              contentStyle={{ height: 50 }}
              style={[styles.button, { backgroundColor: themeData.color }]}
              labelStyle={{ fontSize: 16, fontWeight: 'bold' }}
            >
              Sign In
            </Button>

            {/* REGISTER LINK */}
            <View style={styles.footer}>
              <Text style={{ color: COLORS.textLight }}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register', { role })}>
                <Text style={[styles.link, { color: themeData.color }]}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
      
      {/* Footer Gradient matching the role color */}
      <LinearGradient
        colors={['transparent', themeData.color]} 
        style={styles.bottomGradient}
        pointerEvents="none" 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  content: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  
  header: { alignItems: 'center', marginBottom: 40 },
  iconCircle: {
    width: 100, height: 100, borderRadius: 50,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20
  },
  title: { fontWeight: 'bold', marginBottom: 8 },
  subtitle: { color: COLORS.textLight },

  form: { width: '100%' },
  input: { backgroundColor: 'white', marginBottom: 16 },
  
  button: { borderRadius: 12, marginTop: 8 },
  
  footer: { 
    flexDirection: 'row', justifyContent: 'center', marginTop: 24 
  },
  link: { fontWeight: 'bold' },

  bottomGradient: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: '20%', 
    opacity: 0.1,
    zIndex: -1
  }
});