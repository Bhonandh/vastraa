import { StyleSheet, Text } from 'react-native';
import { Screen } from '@/components/screen';
import { SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';

export default function LaundryScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <SettingsTitle>Laundry</SettingsTitle>
      <Text style={[styles.body, { color: theme.ink }]}>Nothing waiting to be washed.</Text>
      <Text style={[styles.caption, { color: theme.mute }]}>From Phase 4, pieces you send here stay out of outfit suggestions until you return them to the closet.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 6 },
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 },
});
