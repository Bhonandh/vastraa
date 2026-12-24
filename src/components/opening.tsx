import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, Easing, interpolate, interpolateColor, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';
import { useAppTheme, useProfile } from '@/profile/profile';

export const threadPath = 'M8 30C18 6 30 14 36 30L60 92 84 30C90 14 102 6 112 30M38 56Q60 40 82 56';
const AnimatedPath = Animated.createAnimatedComponent(Path);

function LogoLetter({ letter, index, progress, ink, gold }: {
  letter: string; index: number; progress: SharedValue<number>; ink: string; gold: string;
}) {
  const start = 0.2 + index * 0.03;
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [start, start + 0.1], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(progress.value, [start, start + 0.12], [18, 0], 'clamp') }],
    color: interpolateColor(progress.value, [start + 0.1, start + 0.17, start + 0.24], [ink, gold, ink]),
  }));
  return <Animated.Text style={[styles.letter, style]}>{letter}</Animated.Text>;
}

export function Opening({ onFinish }: { onFinish: () => void }) {
  const { profile } = useProfile();
  const theme = useAppTheme();
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotionPreference();
  const [welcome, setWelcome] = useState(false);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion === null) return;
    progress.value = reducedMotion ? 1 : withTiming(1, { duration: 4300, easing: Easing.linear });
    return () => cancelAnimation(progress);
  }, [progress, reducedMotion]);

  const ready = reducedMotion !== null;
  useEffect(() => {
    if (!ready) return;
    const greeting = setTimeout(() => setWelcome(true), 2800);
    const finish = setTimeout(onFinish, 4500);
    return () => { clearTimeout(greeting); clearTimeout(finish); };
  }, [onFinish, ready]);

  const phraseStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0, 0.16], [0, 1], 'clamp') }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0.42, 0.6], [0, 1], 'clamp') }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: reducedMotion ? 1 : interpolate(progress.value, [0.84, 0.9], [1, 0], 'clamp') }));
  const pathProps = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.value, [0.04, 0.52], [350, 0], 'clamp') }));
  const backdropProps = useAnimatedProps(() => {
    const radius = reducedMotion ? 0 : interpolate(progress.value, [0.88, 1], [0, Math.hypot(width / 2, height / 2) + 2], 'clamp');
    const cx = width / 2;
    const cy = height / 2;
    return { d: `M0 0H${width}V${height}H0Z M${cx - radius} ${cy}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 -${radius * 2} 0Z` };
  });

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="opening-gradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={theme.card} />
            <Stop offset="1" stopColor={theme.bg2} />
          </LinearGradient>
        </Defs>
        <AnimatedPath animatedProps={backdropProps} fill="url(#opening-gradient)" fillRule="evenodd" />
      </Svg>
      <SafeAreaView style={styles.container}>
        {reducedMotion !== null && <Animated.View style={[styles.center, contentStyle]}>
          {welcome ? <>
            <Text style={[styles.greeting, { color: theme.ink }]}>Welcome back, @{profile.name.trim() || 'friend'}!</Text>
            <Text style={[styles.message, { color: theme.ink }]}>Let&apos;s find your style today.</Text>
          </> : <>
            {reducedMotion
              ? <Text style={[styles.phrase, { color: theme.bronze }]}>THE ART OF DRESSING</Text>
              : <Animated.Text style={[styles.phrase, { color: theme.bronze }, phraseStyle]}>THE ART OF DRESSING</Animated.Text>}
            <Svg width={150} height={138} viewBox="0 0 120 110" style={styles.logo} aria-label="VASTRAA thread logo">
              {reducedMotion
                ? <Path d={threadPath} fill="none" stroke={theme.bronze} strokeWidth={2.5} strokeLinecap="round" />
                : <AnimatedPath d={threadPath} fill="none" stroke={theme.bronze} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="350 350" animatedProps={pathProps} />}
            </Svg>
            {reducedMotion
              ? <Text style={[styles.name, { color: theme.ink }]}>VASTRAA</Text>
              : <View style={styles.letters} accessible accessibilityRole="text" accessibilityLabel="VASTRAA">
                  {'VASTRAA'.split('').map((letter, index) => <LogoLetter key={index} letter={letter} index={index} progress={progress} ink={theme.ink} gold={theme.bronze} />)}
                </View>}
            {reducedMotion
              ? <Text style={[styles.subtitle, { color: theme.mute }]}>EVERY THREAD CONNECTS.</Text>
              : <Animated.Text style={[styles.subtitle, { color: theme.mute }, subtitleStyle]}>EVERY THREAD CONNECTS.</Animated.Text>}
          </>}
        </Animated.View>}
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.skip}>
          <Text style={[styles.skipText, { color: theme.mute }]}>Skip</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  center: { alignItems: 'center', width: '100%' },
  phrase: { fontFamily: 'Jost_400Regular', fontSize: 12, letterSpacing: 4, textAlign: 'center' },
  logo: { marginVertical: 20 },
  name: { fontFamily: 'BodoniModa_400Regular', fontSize: 38, letterSpacing: 5, textAlign: 'center' },
  letters: { flexDirection: 'row', justifyContent: 'center' },
  letter: { fontFamily: 'BodoniModa_400Regular', fontSize: 38, letterSpacing: 5 },
  subtitle: { fontFamily: 'Jost_400Regular', fontSize: 11, letterSpacing: 3, textAlign: 'center' },
  greeting: { fontFamily: 'BodoniModa_400Regular_Italic', fontSize: 32, textAlign: 'center' },
  message: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 6, textAlign: 'center' },
  skip: { position: 'absolute', bottom: 30, padding: 12 },
  skipText: { fontFamily: 'Jost_400Regular', fontSize: 12, textDecorationLine: 'underline' },
});
