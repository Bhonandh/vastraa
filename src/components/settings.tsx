import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { useAppTheme } from '@/profile/profile';

export function SettingsTitle({ children }: { children: string }) {
  const theme = useAppTheme();
  return <Text style={[styles.title, { color: theme.ink }]}>{children}</Text>;
}

export function SettingsHeading({ children }: { children: string }) {
  const theme = useAppTheme();
  return <Text style={[styles.heading, { color: theme.ink }]}>{children}</Text>;
}

export function SettingsInput({ label, value, onChangeText, placeholder, maxLength, keyboardType }: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  keyboardType?: KeyboardTypeOptions;
}) {
  const theme = useAppTheme();
  return (
    <View>
      <Text style={[styles.label, { color: theme.mute }]}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={theme.mute}
        maxLength={maxLength} keyboardType={keyboardType} style={[styles.input, { color: theme.ink, backgroundColor: theme.card, borderColor: theme.line }]} />
    </View>
  );
}

export function SettingsChips<T extends string>({ options, selected, onSelect, single = false }: { options: readonly T[]; selected: readonly T[]; onSelect: (option: T) => void; single?: boolean }) {
  const theme = useAppTheme();
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <Pressable key={option} accessibilityRole={single ? 'radio' : 'checkbox'} accessibilityState={{ checked: active }} aria-checked={active} onPress={() => onSelect(option)}
            style={[styles.chip, { backgroundColor: active ? theme.accent : theme.card, borderColor: active ? theme.accent : theme.line }]}>
            <Text style={[styles.chipText, { color: active ? theme.onAccent : theme.ink }]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SettingsButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useAppTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, { backgroundColor: theme.card, borderColor: theme.line }]}>
      <Text style={[styles.buttonText, { color: theme.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 28, lineHeight: 36 },
  heading: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 21, lineHeight: 27, marginTop: 22, marginBottom: 10 },
  label: { fontFamily: 'Jost_400Regular', fontSize: 12, marginBottom: 3 },
  input: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Jost_400Regular', fontSize: 15 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 5 },
  chipText: { fontFamily: 'Jost_400Regular', fontSize: 13, textTransform: 'capitalize' },
  button: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 14, paddingVertical: 8 },
  buttonText: { fontFamily: 'Jost_400Regular', fontSize: 15 },
});
