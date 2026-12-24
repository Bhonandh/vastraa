import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { Easing, interpolate, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useAppTheme, useProfile } from '@/profile/profile';
import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';

export const threadPath = 'M8 30C18 6 30 14 36 30L60 92 84 30C90 14 102 6 112 30M38 56Q60 40 82 56';
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function Opening({ onFinish }: { onFinish: () => void }) {
  const { profile } = useProfile();
  const theme = useAppTheme();
  const reducedMotion = useReducedMotionPreference();
  const [welcome, setWelcome] = useState(false);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion === null) return;
    progress.value = reducedMotion ? 1 : withTiming(1, { duration: 2600, easing: Easing.linear });
  }, [progress, reducedMotion]);

  const ready = reducedMotion !== null;
  useEffect(() => {
    if (!ready) return;
    const greeting = setTimeout(() => setWelcome(true), 2800);
    const finish = setTimeout(onFinish, 4500);
    return () => { clearTimeout(greeting); clearTimeout(finish); };
  }, [onFinish, ready]);

  const phraseStyle = useAnimatedStyle(() => ({ opacity: reducedMotion ? 1 : interpolate(progress.value, [0, 0.3], [0, 1], 'clamp') }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: reducedMotion ? 1 : interpolate(progress.value, [0.35, 0.7], [0, 1], 'clamp') }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: reducedMotion ? 1 : interpolate(progress.value, [0.6, 0.9], [0, 1], 'clamp') }));
  const pathProps = useAnimatedProps(() => ({ strokeDashoffset: reducedMotion ? 0 : interpolate(progress.value, [0.08, 0.66], [350, 0], 'clamp') }));

  return (
    <LinearGradient colors={[theme.card, theme.bg2]} style={StyleSheet.absoluteFill} start={{ x: 0.5, y: 0.2 }} end={{ x: 0.5, y: 1 }}>
      <SafeAreaView style={styles.container} accessibilityViewIsModal>
        {reducedMotion !== null && (welcome ? (
          <View style={styles.center}>
            <Text style={[styles.greeting, { color: theme.ink }]}>Welcome back, @{profile.name.trim() || 'friend'}!</Text>
            <Text style={[styles.message, { color: theme.ink }]}>Let&apos;s find your style today.</Text>
          </View>
        ) : (
          <View style={styles.center}>
            {reducedMotion
              ? <Text style={[styles.phrase, { color: theme.bronze }]}>THE ART OF DRESSING</Text>
              : <Animated.Text style={[styles.phrase, { color: theme.bronze }, phraseStyle]}>THE ART OF DRESSING</Animated.Text>}
            <Svg width={150} height={138} viewBox="0 0 120 110" style={styles.logo} aria-label="VASTRAA thread logo">
              {reducedMotion
                ? <Path d={threadPath} fill="none" stroke={theme.accent} strokeWidth={2.5} strokeLinecap="round" />
                : <AnimatedPath d={threadPath} fill="none" stroke={theme.accent} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="350 350" animatedProps={pathProps} />}
            </Svg>
            {reducedMotion ? <>
              <Text style={[styles.name, { color: theme.ink }]}>VASTRAA</Text>
              <Text style={[styles.subtitle, { color: theme.mute }]}>EVERY THREAD CONNECTS.</Text>
            </> : <>
              <Animated.Text style={[styles.name, { color: theme.ink }, nameStyle]}>VASTRAA</Animated.Text>
              <Animated.Text style={[styles.subtitle, { color: theme.mute }, subtitleStyle]}>EVERY THREAD CONNECTS.</Animated.Text>
            </>}
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.skip}>
          <Text style={[styles.skipText, { color: theme.mute }]}>Skip</Text>
        </Pressable>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  center: { alignItems: 'center', width: '100%' },
  phrase: { fontFamily: 'Jost_400Regular', fontSize: 12, letterSpacing: 4, textAlign: 'center' },
  logo: { marginVertical: 20 },
  name: { fontFamily: 'BodoniModa_400Regular', fontSize: 38, letterSpacing: 5, textAlign: 'center' },
  subtitle: { fontFamily: 'Jost_400Regular', fontSize: 11, letterSpacing: 3, textAlign: 'center' },
  greeting: { fontFamily: 'BodoniModa_400Regular_Italic', fontSize: 32, textAlign: 'center' },
  message: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 6, textAlign: 'center' },
  skip: { position: 'absolute', bottom: 30, padding: 12 },
  skipText: { fontFamily: 'Jost_400Regular', fontSize: 12, textDecorationLine: 'underline' },
});
