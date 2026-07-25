import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';

export default function FloatingStoryBubble({
  count,
  onPress,
}: {
  count: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  if (count === 0) return null;

  return (
    <TouchableOpacity style={styles.bubble} onPress={onPress} activeOpacity={0.85}>
      <Text style={styles.icon}>🎥</Text>
      <View style={styles.countBadge}>
        <Text style={styles.countBadgeText}>{count}</Text>
      </View>
    </TouchableOpacity>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    bubble: {
      position: 'absolute',
      top: 12,
      right: 16,
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: c.surface,
      borderWidth: 3,
      borderColor: c.circleBorder,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.15,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 4,
      zIndex: 20,
    },
    icon: {
      fontSize: 22,
    },
    countBadge: {
      position: 'absolute',
      bottom: -4,
      right: -4,
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: c.circleText,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    countBadgeText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '700',
    },
  });
