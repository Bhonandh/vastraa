import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SettingsHeading, SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';

const tips = [
  ['Coordinate colours', 'Start with neutral pieces, then add one accent colour. Repeat a colour in a small accessory to tie the look together.'],
  ['Mix patterns', 'Pair one patterned piece with solid pieces. When combining patterns, vary their scale so they do not compete.'],
  ['Match shoes and trousers', 'Choose shoes that suit the formality of the trousers. A dark shoe is a versatile choice with formal trousers.'],
  ['Tuck a shirt', 'Button the shirt, tuck it evenly all around, then raise your arms and smooth the fabric before fastening your belt.'],
  ['Care for clothes', 'Check the care label, sort by colour and fabric, and let shoes dry away from direct heat.'],
];

export default function TipsScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <Link href="/profile" dismissTo style={[styles.back, { color: theme.accent }]}>Back to Profile</Link>
      <SettingsTitle>Fashion tips</SettingsTitle>
      {tips.map(([title, body]) => (
        <View key={title}>
          <SettingsHeading>{title}</SettingsHeading>
          <Text style={[styles.body, { color: theme.ink }]}>{body}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: 'Jost_500Medium', fontSize: 15, marginBottom: 14 },
  body: { fontFamily: 'Jost_400Regular', fontSize: 15 },
});
