/**
 * StoryViewerModal — full-screen sequential story player, IG/Snapchat-style:
 * progress bar per clip, auto-advances, tap right/left to skip, press-and-hold
 * to pause. Plays the actual recorded video via expo-video.
 */
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { StoryPost } from '../types';

const MIN_SEGMENT_MS = 3000;
const PROGRESS_TICK_MS = 50;

function StoryClip({ uri, paused }: { uri: string; paused: boolean }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });

  useEffect(() => {
    if (paused) {
      player.pause();
    } else {
      player.play();
    }
  }, [paused, player]);

  return (
    <VideoView
      style={StyleSheet.absoluteFill}
      player={player}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

export default function StoryViewerModal({
  visible,
  eventTitle,
  posts,
  highlightedIds,
  onToggleHighlight,
  onClose,
}: {
  visible: boolean;
  eventTitle: string;
  posts: StoryPost[];
  highlightedIds: Set<string>;
  onToggleHighlight: (postId: string) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0..1 for current clip
  const [paused, setPaused] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const current = posts[index];
  const durationMs = current ? Math.max(current.durationSec * 1000, MIN_SEGMENT_MS) : MIN_SEGMENT_MS;

  // Reset to the first clip whenever the viewer opens.
  useEffect(() => {
    if (visible) {
      setIndex(0);
      setProgress(0);
      setPaused(false);
    }
  }, [visible]);

  // Auto-advance timer for the current clip.
  useEffect(() => {
    if (!visible || !current) return;

    if (tickRef.current) clearInterval(tickRef.current);

    tickRef.current = setInterval(() => {
      if (paused) return;
      setProgress((p) => {
        const next = p + PROGRESS_TICK_MS / durationMs;
        if (next >= 1) {
          goToIndex(index + 1);
          return 0;
        }
        return next;
      });
    }, PROGRESS_TICK_MS);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, index, paused, durationMs]);

  if (!current) return null;

  function goToIndex(next: number) {
    if (next < 0) {
      setIndex(0);
      setProgress(0);
      return;
    }
    if (next >= posts.length) {
      onClose();
      return;
    }
    setIndex(next);
    setProgress(0);
  }

  // RN's Pressable already distinguishes a quick tap from a hold — onPress
  // fires for a tap (and is suppressed if onLongPress already fired), while
  // onLongPress fires once the hold threshold passes. Using these directly
  // is simpler and more reliable than hand-timing press-in/press-out.
  const handleTap = (side: 'left' | 'right') => () => {
    goToIndex(side === 'right' ? index + 1 : index - 1);
  };

  const handleLongPress = () => setPaused(true);
  const handlePressOut = () => setPaused(false);

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.progressRow}>
          {posts.map((p, i) => (
            <View key={p.id} style={styles.segmentTrack}>
              <View
                style={[
                  styles.segmentFill,
                  {
                    width:
                      i < index ? '100%' : i === index ? `${progress * 100}%` : '0%',
                  },
                ]}
              />
            </View>
          ))}
        </View>

        <View style={styles.header}>
          <Text style={styles.headerText} numberOfLines={1}>
            {eventTitle} · live story
          </Text>
          <View style={styles.headerActions}>
            <Pressable onPress={() => onToggleHighlight(current.id)} hitSlop={12}>
              <Text style={styles.highlightText}>
                {highlightedIds.has(current.id) ? '★ Highlighted' : '☆ Add to Highlights'}
              </Text>
            </Pressable>
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>
        </View>

        {/* Content area, below the header — tap zones live inside here so
            they can never cover the header/close button above. */}
        <View style={styles.clip}>
          {current.mediaType === 'photo' ? (
            <Image source={{ uri: current.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <StoryClip uri={current.uri} paused={paused} />
          )}
          {paused && (
            <View style={styles.pausedBadge} pointerEvents="none">
              <Text style={styles.pausedLabel}>Paused</Text>
            </View>
          )}

          <View style={styles.tapZones} pointerEvents="box-none">
            <Pressable
              style={styles.tapZoneLeft}
              onPress={handleTap('left')}
              onLongPress={handleLongPress}
              onPressOut={handlePressOut}
              delayLongPress={220}
            />
            <Pressable
              style={styles.tapZoneRight}
              onPress={handleTap('right')}
              onLongPress={handleLongPress}
              onPressOut={handlePressOut}
              delayLongPress={220}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  progressRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 54,
    gap: 4,
  },
  segmentTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  segmentFill: {
    height: '100%',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  headerText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    flexShrink: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  highlightText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '700',
  },
  closeText: {
    color: '#fff',
    fontSize: 20,
    paddingHorizontal: 8,
  },
  clip: {
    flex: 1,
    backgroundColor: '#000',
  },
  pausedBadge: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pausedLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  tapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  tapZoneLeft: {
    flex: 3,
  },
  tapZoneRight: {
    flex: 7,
  },
});
