import { usePathname, useRouter } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Alert, BackHandler, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { occasions, type OccasionId } from '@/data/sample-closet';
import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';
import { useAppTheme } from '@/profile/profile';

type Frame = { x: number; y: number; width: number; height: number; screenWidth: number; screenHeight: number };
type Transition = { id: OccasionId; frame: Frame };
type ViewRef = ComponentRef<typeof View>;
type OpenOccasion = (id: OccasionId, card: RefObject<ViewRef | null>, scale: SharedValue<number>) => void;

const TransitionContext = createContext<OpenOccasion | null>(null);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function OccasionTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotionPreference();
  const root = useRef<ViewRef>(null);
  const locked = useRef(false);
  const sequence = useRef(0);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scaleRef = useRef<SharedValue<number> | null>(null);
  const targetReached = useRef(false);
  const [busy, setBusy] = useState(false);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [directTarget, setDirectTarget] = useState<OccasionId | null>(null);

  const finish = useCallback(() => {
    sequence.current += 1;
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    if (scaleRef.current) scaleRef.current.value = 1;
    scaleRef.current = null;
    targetReached.current = false;
    locked.current = false;
    setTransition(null);
    setDirectTarget(null);
    setBusy(false);
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => locked.current);
    return () => {
      subscription.remove();
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  useEffect(() => {
    if (directTarget && pathname === `/occasion/${directTarget}`) finish();
  }, [directTarget, finish, pathname]);

  useEffect(() => {
    if (!transition) return;
    if (pathname === `/occasion/${transition.id}`) {
      targetReached.current = true;
    } else if (targetReached.current) {
      finish();
    }
  }, [finish, pathname, transition]);

  const open = useCallback<OpenOccasion>((id, card, scale) => {
    if (locked.current) return;
    locked.current = true;
    const request = ++sequence.current;
    scaleRef.current = scale;
    setBusy(true);
    timeout.current = setTimeout(() => {
      if (sequence.current !== request) return;
      console.error('Timed out while opening occasion:', id);
      finish();
      Alert.alert('Unable to open occasion', 'Please try again.');
    }, 8000);

    const navigate = () => {
      try {
        router.push({ pathname: '/occasion/[id]', params: { id } });
      } catch (error) {
        console.error('Unable to open occasion:', error);
        finish();
        Alert.alert('Unable to open occasion', 'Please try again.');
      }
    };

    if (reducedMotion !== false) {
      setDirectTarget(id);
      navigate();
      return;
    }

    const measureCard = () => {
      if (sequence.current !== request) return;
      const cardView = card.current;
      const rootView = root.current;
      if (!cardView || !rootView) {
        finish();
        Alert.alert('Unable to open occasion', 'Please try again.');
        return;
      }
      cardView.measureInWindow((x, y, width, height) => {
        if (sequence.current !== request) return;
        rootView.measureInWindow((rootX, rootY, screenWidth, screenHeight) => {
          if (sequence.current !== request) return;
          if (width <= 0 || height <= 0 || screenWidth <= 0 || screenHeight <= 0) {
            finish();
            Alert.alert('Unable to open occasion', 'Please try again.');
            return;
          }
          setTransition({ id, frame: { x: x - rootX, y: y - rootY, width, height, screenWidth, screenHeight } });
        });
      });
    };

    scale.value = withTiming(0.97, { duration: 90 }, (completed) => {
      if (completed) runOnJS(measureCard)();
    });
  }, [finish, reducedMotion, router]);

  const navigateToOccasion = useCallback(() => {
    if (!transition) return;
    try {
      router.push({ pathname: '/occasion/[id]', params: { id: transition.id } });
    } catch (error) {
      console.error('Unable to open occasion:', error);
      finish();
      Alert.alert('Unable to open occasion', 'Please try again.');
    }
  }, [finish, router, transition]);

  return (
    <TransitionContext.Provider value={open}>
      <View ref={root} collapsable={false} style={styles.root}>
        <View style={styles.root} aria-hidden={busy} accessibilityElementsHidden={busy} importantForAccessibility={busy ? 'no-hide-descendants' : 'auto'}>
          {children}
        </View>
        {busy && <View style={StyleSheet.absoluteFill} />}
        {transition && <TransitionPanel transition={transition} targetReady={pathname === `/occasion/${transition.id}`} onExpanded={navigateToOccasion} onFinished={finish} />}
      </View>
    </TransitionContext.Provider>
  );
}

export function useOccasionTransition() {
  const open = useContext(TransitionContext);
  if (!open) throw new Error('OccasionTransitionProvider is missing');
  return open;
}

function TransitionPanel({ transition, targetReady, onExpanded, onFinished }: {
  transition: Transition;
  targetReady: boolean;
  onExpanded: () => void;
  onFinished: () => void;
}) {
  const theme = useAppTheme();
  const progress = useSharedValue(0);
  const exit = useSharedValue(0);
  const { frame, id } = transition;
  const onExpandedRef = useRef(onExpanded);
  onExpandedRef.current = onExpanded;
  const notifyExpanded = useCallback(() => onExpandedRef.current(), []);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 420, easing: Easing.inOut(Easing.cubic) }, (completed) => {
      if (completed) runOnJS(notifyExpanded)();
    });
    return () => cancelAnimation(progress);
  }, [notifyExpanded, progress]);

  useEffect(() => {
    if (!targetReady) return;
    exit.value = withDelay(120, withTiming(1, { duration: 380, easing: Easing.inOut(Easing.cubic) }, (completed) => {
      if (completed) runOnJS(onFinished)();
    }));
    return () => cancelAnimation(exit);
  }, [exit, onFinished, targetReady]);

  const panelStyle = useAnimatedStyle(() => ({
    left: interpolate(progress.value, [0, 1], [frame.x, 0]),
    top: interpolate(progress.value, [0, 1], [frame.y, 0]),
    width: interpolate(progress.value, [0, 1], [frame.width, frame.screenWidth]),
    height: interpolate(progress.value, [0, 1], [frame.height, frame.screenHeight]),
    borderRadius: interpolate(progress.value, [0, 1], [4, 0]),
    transform: [{ translateY: -exit.value * frame.screenHeight }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.35, 0.8], [0, 1], 'clamp'),
  }));
  const threadProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(progress.value, [0.5, 1], [160, 0], 'clamp'),
  }));

  return (
    <Animated.View testID="occasion-transition" style={[styles.panel, { backgroundColor: theme.accent }, panelStyle]}>
      <Animated.View style={[styles.panelContent, titleStyle]}>
        <Animated.Text testID="occasion-transition-title" style={[styles.panelTitle, { color: theme.onAccent }]}>{occasions[id].title}</Animated.Text>
        <Svg width={160} height={16} viewBox="0 0 160 16" aria-hidden>
          <AnimatedPath d="M2 8 Q80 2 158 8" fill="none" stroke={theme.onAccent} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="160 160" animatedProps={threadProps} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  panel: { position: 'absolute', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  panelContent: { alignItems: 'center', gap: 12, width: '100%', paddingHorizontal: 16 },
  panelTitle: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 30, textAlign: 'center' },
});
