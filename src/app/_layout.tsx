import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  BodoniModa_400Regular,
  BodoniModa_400Regular_Italic,
  BodoniModa_600SemiBold,
} from '@expo-google-fonts/bodoni-moda';
import {
  Jost_400Regular,
  Jost_500Medium,
  Jost_600SemiBold,
} from '@expo-google-fonts/jost';
import { Opening } from '@/components/opening';
import { OccasionTransitionProvider } from '@/components/occasion-transition';
import { ProfileProvider, useAppTheme, useProfile } from '@/profile/profile';
import { WardrobeProvider, useWardrobe } from '@/wardrobe/store';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BodoniModa_400Regular,
    BodoniModa_400Regular_Italic,
    BodoniModa_600SemiBold,
    Jost_400Regular,
    Jost_500Medium,
    Jost_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return null;
  }

  return <ProfileProvider><WardrobeProvider><AppShell /></WardrobeProvider></ProfileProvider>;
}

function AppShell() {
  const { profile, openingKey } = useProfile();
  const { loading, error, retry } = useWardrobe();
  const theme = useAppTheme();
  const systemScheme = useColorScheme();
  const scheme = profile.theme === 'system' ? systemScheme : profile.theme;
  const [showOpening, setShowOpening] = useState(true);
  const finishOpening = useCallback(() => setShowOpening(false), []);
  useEffect(() => {
    if (openingKey > 0) setShowOpening(true);
  }, [openingKey]);

  if (loading || error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: theme.bg }}>
        <Text accessibilityRole={error ? 'alert' : 'text'} style={{ color: theme.ink, textAlign: 'center' }}>
          {error ? 'Your wardrobe could not be loaded. Your saved data has not been replaced.' : 'Loading your wardrobe…'}
        </Text>
        {error && <Pressable accessibilityRole="button" onPress={retry} style={{ padding: 12 }}>
          <Text style={{ color: theme.accent }}>Try again</Text>
        </Pressable>}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1 }} aria-hidden={showOpening} accessibilityElementsHidden={showOpening} importantForAccessibility={showOpening ? 'no-hide-descendants' : 'auto'}>
        <OccasionTransitionProvider>
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: theme.bg },
              headerShown: false,
            }}>
            <Stack.Screen name="occasion/[id]" options={{ animation: 'none' }} />
          </Stack>
        </OccasionTransitionProvider>
      </View>
      {showOpening && <Opening key={openingKey} onFinish={finishOpening} />}
    </View>
  );
}
