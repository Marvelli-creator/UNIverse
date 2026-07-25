import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { CATEGORY_COLORS, ThemeColors } from '../theme';
import { ChatAuthor, EventItem } from '../types';

function EventCard({
  item,
  going,
  circleAttendees,
  storyCount,
  styles,
  onToggleGoing,
  onOpenChat,
}: {
  item: EventItem;
  going: boolean;
  circleAttendees: ChatAuthor[];
  storyCount: number;
  styles: ReturnType<typeof getStyles>;
  onToggleGoing: () => void;
  onOpenChat: () => void;
}) {
  const handleRsvpPress = () => {
    if (going) {
      Alert.alert(
        'Cancel your RSVP?',
        `You'll lose access to ${item.title}'s event chat and live story until you RSVP again.`,
        [
          { text: 'Stay RSVP\'d', style: 'cancel' },
          { text: 'Cancel RSVP', style: 'destructive', onPress: onToggleGoing },
        ]
      );
    } else {
      onToggleGoing();
    }
  };

  return (
    <View style={styles.card}>
      <Image source={{ uri: item.flyerUrl }} style={styles.flyer} />

      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.categoryPill,
              { backgroundColor: CATEGORY_COLORS[item.category] },
            ]}
          >
            <Text style={styles.categoryPillText}>{item.category}</Text>
          </View>
          <Text style={styles.attendees}>{item.attendees} going</Text>
        </View>

        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardOrg}>{item.org}</Text>

        <View style={styles.cardMetaRow}>
          <Text style={styles.cardMeta}>{item.time}</Text>
          <Text style={styles.cardMetaDot}>·</Text>
          <Text style={styles.cardMeta}>{item.location}</Text>
        </View>

        {circleAttendees.length > 0 && (
          <View style={styles.circleBadge}>
            <Text style={styles.circleBadgeText}>
              ⭐ {circleAttendees.length === 1
                ? `${circleAttendees[0].realName} is going`
                : `${circleAttendees.length} from your Circle going: ${circleAttendees
                    .map((a) => a.realName)
                    .join(', ')}`}
            </Text>
          </View>
        )}

        {storyCount > 0 && (
          <View style={styles.storyBadge}>
            <Text style={styles.storyBadgeText}>
              📸 {storyCount} {storyCount === 1 ? 'post' : 'posts'} to the live story
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.rsvpButton, going && styles.rsvpButtonGoing]}
          onPress={handleRsvpPress}
        >
          <Text
            style={[
              styles.rsvpButtonText,
              going && styles.rsvpButtonTextGoing,
            ]}
          >
            {going ? "I'm going ✓" : 'RSVP'}
          </Text>
        </TouchableOpacity>

        {going && (
          <TouchableOpacity style={styles.chatButton} onPress={onOpenChat}>
            <Text style={styles.chatButtonText}>💬 Open event chat</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function EventFeedScreen({
  events,
  goingIds,
  authors,
  circleIds,
  storyCounts,
  onToggleGoing,
  onOpenChat,
}: {
  events: EventItem[];
  goingIds: Set<string>;
  authors: Record<string, ChatAuthor>;
  circleIds: Set<string>;
  storyCounts: Record<string, number>;
  onToggleGoing: (id: string) => void;
  onOpenChat: (id: string) => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Universe</Text>
        <Text style={styles.headerSubtitle}>What's happening on campus</Text>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const circleAttendees = (item.attendeeAuthorIds ?? [])
            .filter((id) => circleIds.has(id))
            .map((id) => authors[id])
            .filter(Boolean);

          return (
            <EventCard
              item={item}
              going={goingIds.has(item.id)}
              circleAttendees={circleAttendees}
              storyCount={storyCounts[item.id] ?? 0}
              styles={styles}
              onToggleGoing={() => onToggleGoing(item.id)}
              onOpenChat={() => onOpenChat(item.id)}
            />
          );
        }}
      />
    </>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 8,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: c.textPrimary,
    },
    headerSubtitle: {
      fontSize: 14,
      color: c.textSecondary,
      marginTop: 2,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 24,
    },
    card: {
      backgroundColor: c.surface,
      borderRadius: 16,
      marginTop: 12,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    flyer: {
      width: '100%',
      height: 160,
      backgroundColor: c.border,
    },
    cardBody: {
      padding: 16,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    categoryPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    categoryPillText: {
      color: '#fff',
      fontSize: 12,
      fontWeight: '600',
    },
    attendees: {
      fontSize: 12,
      color: c.textSecondary,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: c.textPrimary,
      marginTop: 10,
    },
    cardOrg: {
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 2,
    },
    cardMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
    },
    cardMeta: {
      fontSize: 13,
      color: c.textSecondary,
    },
    cardMetaDot: {
      marginHorizontal: 6,
      color: c.textMuted,
    },
    circleBadge: {
      marginTop: 10,
      backgroundColor: c.circleBg,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    circleBadgeText: {
      fontSize: 12,
      color: c.circleText,
      fontWeight: '600',
    },
    storyBadge: {
      marginTop: 8,
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    storyBadgeText: {
      fontSize: 12,
      color: c.textSecondary,
      fontWeight: '600',
    },
    rsvpButton: {
      marginTop: 14,
      backgroundColor: c.buttonPrimaryBg,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    rsvpButtonGoing: {
      backgroundColor: c.successBg,
    },
    rsvpButtonText: {
      color: c.buttonPrimaryText,
      fontWeight: '600',
      fontSize: 14,
    },
    rsvpButtonTextGoing: {
      color: c.successText,
    },
    chatButton: {
      marginTop: 10,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.textPrimary,
    },
    chatButtonText: {
      color: c.textPrimary,
      fontWeight: '600',
      fontSize: 14,
    },
  });
