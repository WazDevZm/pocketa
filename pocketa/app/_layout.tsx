import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { AtomicAge_400Regular } from '@expo-google-fonts/atomic-age';
import { Skranji_400Regular } from '@expo-google-fonts/skranji';
import { Unbounded_300Light } from '@expo-google-fonts/unbounded';
import { Colors, applyThemeColors, type ThemeMode } from '../constants';
import { getNotificationsEnabled, getThemeMode } from '../utils/storage';
import { ThemeModeProvider } from '../context/ThemeModeContext';
import {
  cancelDailyOfflineReminders,
  configureNotificationHandler,
  scheduleDailyOfflineReminders,
} from '../utils/notifications';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    AtomicAge_400Regular,
    Skranji_400Regular,
    Unbounded_300Light,
  });
  const [themeMode, setThemeMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    const initTheme = async () => {
      const savedThemeMode = await getThemeMode();
      applyThemeColors(savedThemeMode);
      setThemeMode(savedThemeMode);
    };

    initTheme();
  }, []);

  useEffect(() => {
    const initNotifications = async () => {
      configureNotificationHandler();
      const enabled = await getNotificationsEnabled();
      if (enabled) {
        await scheduleDailyOfflineReminders();
      } else {
        await cancelDailyOfflineReminders();
      }
    };

    initNotifications();
  }, []);

  useEffect(() => {
    if (fontsLoaded && themeMode) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, themeMode]);

  if (!fontsLoaded || !themeMode) {
    return null;
  }

  return (
    <ThemeModeProvider initialThemeMode={themeMode}>
      <>
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="login" options={{ animation: 'fade' }} />
          <Stack.Screen name="signup" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="dashboard" options={{ animation: 'fade' }} />
          <Stack.Screen 
            name="add-expense" 
            options={{ 
              animation: 'slide_from_bottom',
              presentation: 'modal',
            }} 
          />
          <Stack.Screen 
            name="add-income" 
            options={{ 
              animation: 'slide_from_bottom',
              presentation: 'modal',
            }} 
          />
          <Stack.Screen 
            name="voice-expense" 
            options={{ 
              animation: 'slide_from_bottom',
              presentation: 'modal',
            }} 
          />
          <Stack.Screen 
            name="insights" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="profile" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="education" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="transactions" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="budget-settings" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="student-tools" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="chilimba" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="bursaries" 
            options={{ 
              animation: 'slide_from_right',
            }} 
          />
        </Stack>
      </>
    </ThemeModeProvider>
  );
}
