import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';

import AppNavigator from './navigation/AppNavigator';
import LoginScreen from './screens/LoginScreen';
import { initializeEmpresas } from './services/EmpresaStorage';
import { initializeVacantes } from './services/VacanteStorage';
import { initializeCandidatos } from './services/CandidatoStorage';
export default function App() {
  return (
    <PaperProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </PaperProvider>
  );
}