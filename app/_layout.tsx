import React from 'react';
import { Stack } from 'expo-router';
import { useFonts, Jersey25_400Regular } from '@expo-google-fonts/jersey-25';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider } from '../src/context/StoreContext';
import { theme } from '../src/constants/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Jersey25_400Regular,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.needleRed} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.bg },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="stores" />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: theme.colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
