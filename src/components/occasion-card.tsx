import { useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useOccasionTransition } from '@/components/occasion-transition';
import { occasions, type OccasionId } from '@/data/sample-closet';
import { useAppTheme } from '@/profile/profile';

export function OccasionCard({ id }: { id: OccasionId }) {
  const theme = useAppTheme();
  const open = useOccasionTransition();
  const card = useRef<ComponentRef<typeof View>>(null);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const occasion = occasions[id];

  return (
    <Animated.View ref={card} collapsable={false} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }, animatedStyle]}>
      <Pressable testID={`occasion-card-${id}`} accessibilityRole="button" accessibilityLabel={`${occasion.title}, ${occasion.subtitle}`} onPress={() => open(id, card, scale)} style={styles.content}>
        <Svg width={54} height={8} viewBox="0 0 54 8" aria-hidden>
          <Path d="M1 4H53" fill="none" stroke={theme.bronze} strokeWidth={1.5} strokeDasharray="4 4" />
        </Svg>
        <Text style={[styles.title, { color: theme.ink }]}>{occasion.title}</Text>
        <Text style={[styles.subtitle, { color: theme.mute }]}>{occasion.subtitle}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 4, minHeight: 128 },
  content: { minHeight: 126, paddingHorizontal: 14, paddingVertical: 14 },
  title: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 17, lineHeight: 22, marginTop: 16 },
  subtitle: { fontFamily: 'Jost_400Regular', fontSize: 12, lineHeight: 17, marginTop: 3 },
});
