import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/services/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import './src/services/LocationTask'; // Register background tasks

export default function App() {
  return (
    <PaperProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}