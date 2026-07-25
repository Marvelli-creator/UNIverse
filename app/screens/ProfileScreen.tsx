import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import { ChatAuthor } from '../types';

function CircleRow({
  author,
  styles,
}: {
  author: ChatAuthor;
  styles: ReturnType<typeof getStyles>;
}) {
  return (
    <View style={styles.circleRow}>
      <View style={styles.circleAvatar}>
        <Text style={styles.circleAvatarInitial}>{author.realName.charAt(0)}</Text>
      </View>
      <View>
        <Text style={styles.circleName}>{author.realName}</Text>
        <Text style={styles.circleMeta}>Was: {author.anonymousLabel}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen({
  circleIds,
  authors,
  goingCount,
}: {
  circleIds: Set<string>;
  authors: Record<string, ChatAuthor>;
  goingCount: number;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const circle = Array.from(circleIds)
    .map((id) => authors[id])
    .filter(Boolean);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>M</Text>
        </View>
        <Text style={styles.name}>Marvelli</Text>
        <Text style={styles.subtitle}>Universe pilot tester</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{goingCount}</Text>
          <Text style={styles.statLabel}>Going to</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{circle.length}</Text>
          <Text style={styles.statLabel}>Circle</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>⭐ Your Circle</Text>
      <Text style={styles.sectionHint}>
        Added from event chats and Campus Talk profile cards. Only your Circle sees your real name.
      </Text>

      {circle.length === 0 ? (
        <Text style={styles.emptyText}>
          No one in your Circle yet — tap a name in an event chat or Campus Talk post to view their profile and add them.
        </Text>
      ) : (
        circle.map((f) => <CircleRow key={f.id} author={f} styles={styles} />)
      )}
    </ScrollView>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    scrollContent: {
      paddingBottom: 32,
    },
    header: {
      alignItems: 'center',
      paddingTop: 24,
      paddingBottom: 16,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: c.buttonPrimaryBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: {
      color: c.buttonPrimaryText,
      fontSize: 28,
      fontWeight: '700',
    },
    name: {
      marginTop: 10,
      fontSize: 20,
      fontWeight: '700',
      color: c.textPrimary,
    },
    subtitle: {
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 2,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 8,
      marginBottom: 20,
    },
    statBox: {
      alignItems: 'center',
      marginHorizontal: 24,
    },
    statNumber: {
      fontSize: 22,
      fontWeight: '700',
      color: c.textPrimary,
    },
    statLabel: {
      fontSize: 12,
      color: c.textSecondary,
      marginTop: 2,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: c.textPrimary,
      paddingHorizontal: 20,
    },
    sectionHint: {
      fontSize: 12,
      color: c.textSecondary,
      paddingHorizontal: 20,
      marginTop: 2,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 13,
      color: c.textMuted,
      paddingHorizontal: 20,
      marginTop: 4,
    },
    circleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.border,
    },
    circleAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: c.circleBg,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    circleAvatarInitial: {
      color: c.circleText,
      fontWeight: '700',
    },
    circleName: {
      fontSize: 14,
      fontWeight: '600',
      color: c.textPrimary,
    },
    circleMeta: {
      fontSize: 12,
      color: c.textMuted,
    },
  });
