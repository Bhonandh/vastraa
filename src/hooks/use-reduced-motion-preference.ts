import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReducedMotion(value);
    }).catch((error: unknown) => {
      console.error('Unable to read reduced motion setting:', error);
      if (active) setReducedMotion(true);
    });
    return () => { active = false; subscription.remove(); };
  }, []);

  return reducedMotion;
}
