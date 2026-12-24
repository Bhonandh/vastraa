import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavigationIcon, type NavigationIconName } from '@/components/navigation-icon';
import { useAppTheme } from '@/profile/profile';

const navigation: Record<string, { label: string; icon: NavigationIconName }> = {
  index: { label: 'Home', icon: 'home' },
  wardrobe: { label: 'My Wardrobe', icon: 'wardrobe' },
  add: { label: 'Add', icon: 'add' },
  laundry: { label: 'Laundry', icon: 'laundry' },
  profile: { label: 'Profile', icon: 'profile' },
};

export default function TabLayout() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state, descriptors, emitter, navigateToTab }) => (
      <View style={[styles.bar, { backgroundColor: theme.card, borderTopColor: theme.bronze, paddingBottom: Math.max(insets.bottom, 8) }]}>
        {state.routes.map((route, index) => {
          const item = navigation[route.name];
          if (!item) return null;
          const selected = state.index === index;
          const color = selected ? theme.accent : theme.mute;
          const isAdd = item.icon === 'add';
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              style={styles.tab}
              testID={descriptors[route.key].options.tabBarButtonTestID}
            >
              <View style={isAdd ? [styles.addIcon, { backgroundColor: theme.accent, borderColor: theme.card }] : styles.icon}>
                <NavigationIcon name={item.icon} color={isAdd ? theme.onAccent : color} />
              </View>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.label, { color, fontFamily: selected ? 'Jost_600SemiBold' : 'Jost_400Regular' }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    )}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="wardrobe" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="laundry" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="size-guide" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1, borderStyle: 'dashed', paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', minWidth: 0, minHeight: 40, gap: 3 },
  icon: { width: 21, height: 21 },
  addIcon: { width: 46, height: 46, borderRadius: 23, borderWidth: 3, alignItems: 'center', justifyContent: 'center', marginTop: -22, marginBottom: -3 },
  label: { fontSize: 11 },
});
