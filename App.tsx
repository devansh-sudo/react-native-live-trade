/**
 * Main App Component
 * Entry point for the Live Trade Chart application
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import HomeScreen from './src/screens/HomeScreen';
import { theme } from './src/constants/theme';

function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={theme.colors.background}
        />
        <HomeScreen />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
