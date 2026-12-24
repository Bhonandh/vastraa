import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import { resolveTheme } from '@/theme';

export default function HomeScreen() {
  const theme = resolveTheme('system', useColorScheme());

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <View style={styles.content}>
        <Text style={[styles.opening, { color: theme.bronze }]}>
          THE ART OF DRESSING
        </Text>
        <Text style={[styles.brand, { color: theme.ink }]}>VASTRAA</Text>
        <View style={[styles.stitch, { backgroundColor: theme.accent }]} />
        <Text style={[styles.subtitle, { color: theme.mute }]}>
          EVERY THREAD CONNECTS.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  opening: {
    fontFamily: 'Jost_500Medium',
    fontSize: 12,
    letterSpacing: 4,
    marginBottom: 20,
  },
  brand: {
    fontFamily: 'BodoniModa_600SemiBold',
    fontSize: 42,
    letterSpacing: 7,
  },
  stitch: {
    height: 1,
    marginVertical: 18,
    width: 52,
  },
  subtitle: {
    fontFamily: 'Jost_400Regular',
    fontSize: 11,
    letterSpacing: 3,
  },
});
