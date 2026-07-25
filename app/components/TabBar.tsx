import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import { TabKey } from '../types';

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'feed', label: 'Events', icon: 'calendar-outline' },
  { key: 'talk', label: 'Talk', icon: 'chatbubbles-outline' },
  { key: 'reels', label: 'Reels', icon: 'film-outline' },
  { key: 'profile', label: 'Profile', icon: 'person-outline' },
];

export default function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onChange(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={22}
              color={isActive ? colors.textPrimary : colors.textMuted}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.border,
      backgroundColor: c.surface,
      paddingTop: 8,
      paddingBottom: 6,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
    },
    label: {
      fontSize: 11,
      color: c.textMuted,
      marginTop: 2,
    },
    labelActive: {
      color: c.textPrimary,
      fontWeight: '600',
    },
  });
