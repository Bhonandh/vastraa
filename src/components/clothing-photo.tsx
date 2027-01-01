import { Image, Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/profile/profile';

export function ClothingPhoto({ uri, label, style }: { uri: string; label: string; style?: StyleProp<ViewStyle> }) {
  const theme = useAppTheme();
  return (
    <View style={[styles.backdrop, { backgroundColor: theme.photoBackdrop }, style]}>
      {uri ? <Image source={{ uri }} resizeMode="contain" accessibilityLabel={label}
        style={[styles.image, { shadowColor: theme.ink }, Platform.OS === 'android' && Number(Platform.Version) >= 31 && styles.androidShadow]} />
        : <Text style={[styles.empty, { color: theme.mute }]}>No photo</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { width: '100%', aspectRatio: 1, padding: 18, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  empty: { fontFamily: 'Jost_400Regular', fontSize: 13 },
  image: { width: '100%', height: '100%', shadowOpacity: 0.18, shadowRadius: 9, shadowOffset: { width: 0, height: 5 } },
  androidShadow: { filter: [{ dropShadow: { offsetX: 0, offsetY: 5, standardDeviation: 5, color: 'rgba(0, 0, 0, 0.18)' } }] },
});
