import Svg, { Circle, Path } from 'react-native-svg';

export type NavigationIconName = 'home' | 'wardrobe' | 'add' | 'laundry' | 'profile';

export function NavigationIcon({ name, color }: { name: NavigationIconName; color: string }) {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {name === 'home' && <Path d="M3 11 12 4l9 7M6 10v10h12V10" />}
      {name === 'wardrobe' && <Path d="M5 3h14v17H5zM12 3v17M9 11v2M15 11v2M7 20v2M17 20v2" />}
      {name === 'add' && <Path d="M12 5v14M5 12h14" />}
      {name === 'laundry' && <><Path d="M5 3h14v18H5zM8 6h2" /><Circle cx={12} cy={14} r={4} /></>}
      {name === 'profile' && <><Circle cx={12} cy={8} r={4} /><Path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></>}
    </Svg>
  );
}
