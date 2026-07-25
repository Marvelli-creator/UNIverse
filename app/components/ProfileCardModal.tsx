import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import { ChatAuthor, EventItem } from '../types';

export default function ProfileCardModal({
  author,
  inCircle,
  events,
  onClose,
  onToggleCircle,
}: {
  author: ChatAuthor | null;
  inCircle: boolean;
  events: EventItem[];
  onClose: () => void;
  onToggleCircle: () => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const visible = author !== null;
  if (!author) return null;

  const displayName = inCircle ? author.realName : author.anonymousLabel;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>
              {inCircle ? author.realName.charAt(0) : '?'}
            </Text>
          </View>

          <Text style={styles.name}>{displayName}</Text>
          {inCircle && (
            <Text style={styles.wasLabel}>Anonymous as: {author.anonymousLabel}</Text>
          )}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Class</Text>
              <Text style={styles.statValue}>{author.classYear}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Gender</Text>
              <Text style={styles.statValue}>{author.gender}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Events</Text>
              <Text style={styles.statValue}>{author.eventsAttended}</Text>
            </View>
          </View>

          <View style={styles.funFactBox}>
            <Text style={styles.funFactLabel}>Fun fact</Text>
            <Text style={styles.funFactText}>{author.funFact}</Text>
          </View>

          {events.length > 0 && (
            <View style={styles.eventsBox}>
              <Text style={styles.funFactLabel}>Events</Text>
              <ScrollView style={styles.eventsList}>
                {events.map((e) => (
                  <Text key={e.id} style={styles.eventRow} numberOfLines={1}>
                    {e.title}
                  </Text>
                ))}
              </ScrollView>
            </View>
          )}

          <TouchableOpacity
            style={[styles.primaryButton, inCircle && styles.primaryButtonActive]}
            onPress={onToggleCircle}
          >
            <Text
              style={[
                styles.primaryButtonText,
                inCircle && styles.primaryButtonTextActive,
              ]}
            >
              {inCircle ? '⭐ Circle' : 'Circle'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.closeLink}>
            <Text style={styles.closeLinkText}>Close</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: c.surface,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: c.buttonPrimaryBg,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    avatarInitial: {
      color: c.buttonPrimaryText,
      fontSize: 24,
      fontWeight: '700',
    },
    name: {
      fontSize: 18,
      fontWeight: '700',
      color: c.textPrimary,
    },
    wasLabel: {
      fontSize: 11,
      color: c.textMuted,
      marginTop: 2,
    },
    statsRow: {
      flexDirection: 'row',
      marginTop: 16,
      width: '100%',
      justifyContent: 'space-between',
    },
    statBox: {
      alignItems: 'center',
      flex: 1,
    },
    statLabel: {
      fontSize: 11,
      color: c.textMuted,
    },
    statValue: {
      fontSize: 14,
      fontWeight: '700',
      color: c.textPrimary,
      marginTop: 2,
    },
    funFactBox: {
      width: '100%',
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 12,
      padding: 12,
      marginTop: 16,
    },
    funFactLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: c.textMuted,
      textTransform: 'uppercase',
    },
    funFactText: {
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 4,
      lineHeight: 18,
    },
    eventsBox: {
      width: '100%',
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 12,
      padding: 12,
      marginTop: 10,
    },
    eventsList: {
      maxHeight: 90,
      marginTop: 4,
    },
    eventRow: {
      fontSize: 13,
      color: c.textPrimary,
      paddingVertical: 3,
    },
    primaryButton: {
      marginTop: 20,
      width: '100%',
      backgroundColor: c.buttonPrimaryBg,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: 'center',
    },
    primaryButtonActive: {
      backgroundColor: c.circleBg,
    },
    primaryButtonText: {
      color: c.buttonPrimaryText,
      fontWeight: '700',
      fontSize: 14,
    },
    primaryButtonTextActive: {
      color: c.circleText,
    },
    closeLink: {
      marginTop: 14,
    },
    closeLinkText: {
      color: c.textMuted,
      fontSize: 13,
    },
  });
