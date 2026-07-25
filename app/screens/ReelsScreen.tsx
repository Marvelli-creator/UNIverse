/**
 * ReelsScreen — a scrollable feed of event highlight clips. For now,
 * "highlighting" a clip just means someone starred it from the story
 * viewer (☆ Add to Highlights) — there's no real organizer role or AI
 * editing yet, this is the simple version of that idea: a curated feed of
 * the best moments across events, browsable outside of any one event chat.
 */
import { useVideoPlayer, VideoView } from 'expo-video';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import { EventItem, StoryPost } from '../types';

function ReelVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });
  return (
    <VideoView
      style={StyleSheet.absoluteFill}
      player={player}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

export default function ReelsScreen({
  events,
  highlightPosts,
}: {
  events: EventItem[];
  highlightPosts: StoryPost[];
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const eventsById = events.reduce<Record<string, EventItem>>((acc, e) => {
    acc[e.id] = e;
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reels</Text>
        <Text style={styles.headerSubtitle}>Highlight moments from across campus</Text>
      </View>

      {highlightPosts.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            No highlights yet — star a clip from any event's story to feature it here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={highlightPosts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const event = eventsById[item.eventId];
            return (
              <View style={styles.card}>
                {item.mediaType === 'photo' ? (
                  <Image
                    source={{ uri: item.uri }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                ) : (
                  <ReelVideo uri={item.uri} />
                )}
                <View style={styles.cardOverlay} pointerEvents="none">
                  <Text style={styles.cardEventTitle} numberOfLines={1}>
                    {event?.title ?? 'Event'}
                  </Text>
                  {event && (
                    <Text style={styles.cardEventOrg} numberOfLines={1}>
                      {event.org}
                    </Text>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    header: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: c.textPrimary,
    },
    headerSubtitle: {
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 2,
    },
    emptyBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 40,
    },
    emptyText: {
      color: c.textSecondary,
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20,
    },
    list: {
      paddingHorizontal: 16,
      paddingBottom: 24,
    },
    card: {
      height: 420,
      borderRadius: 18,
      overflow: 'hidden',
      backgroundColor: '#000',
      marginBottom: 16,
    },
    cardOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: 14,
      backgroundColor: 'rgba(0,0,0,0.35)',
    },
    cardEventTitle: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '700',
    },
    cardEventOrg: {
      color: '#fff',
      fontSize: 12,
      opacity: 0.85,
      marginTop: 2,
    },
  });
