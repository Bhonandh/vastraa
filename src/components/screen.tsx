import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '@/profile/profile';

export function Screen({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  return (
    <LinearGradient colors={[theme.bg, theme.bg2]} style={styles.flex} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.flex}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {children}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

export function PlaceholderScreen({ title, message }: { title: string; message: string }) {
  const theme = useAppTheme();
  return (
    <Screen>
      <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
      <Text style={[styles.message, { color: theme.mute }]}>{message}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 28, width: '100%', maxWidth: 430, alignSelf: 'center', flexGrow: 1 },
  title: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 28 },
  message: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 10 },
});
