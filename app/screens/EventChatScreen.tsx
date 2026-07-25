import { useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import FloatingStoryBubble from '../components/FloatingStoryBubble';
import StoryViewerModal from '../components/StoryViewerModal';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import {
  ChatAuthor,
  ChatMessage,
  EventItem,
  REACTION_EMOJI,
  ReactionKey,
  StoryPost,
} from '../types';

const FALLBACK_STARTER_PROMPTS = [
  "What time is everyone actually planning to get there?",
  "Anyone want to split a ride to this one?",
  "First one here — what's the vibe looking like?",
];

const MAX_STORY_POSTS_PER_EVENT = 3;
const DOUBLE_TAP_WINDOW_MS = 280;

const REACTION_ORDER: ReactionKey[] = ['upvote', 'downvote', 'laugh', 'thumbsUp', 'thumbsDown'];

export default function EventChatScreen({
  event,
  messages,
  authors,
  circleIds,
  storyPosts,
  myStoryPostCount,
  reactions,
  onReact,
  highlightIds,
  onToggleHighlight,
  onSendMessage,
  onOpenProfile,
  onOpenStory,
  onBack,
}: {
  event: EventItem;
  messages: ChatMessage[];
  authors: Record<string, ChatAuthor>;
  circleIds: Set<string>;
  storyPosts: StoryPost[];
  myStoryPostCount: number;
  reactions: Record<string, ReactionKey | null>;
  onReact: (messageId: string, key: ReactionKey) => void;
  highlightIds: Set<string>;
  onToggleHighlight: (postId: string) => void;
  onSendMessage: (text: string) => void;
  onOpenProfile: (authorId: string) => void;
  onOpenStory: () => void;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [draft, setDraft] = useState('');
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [reactionPickerFor, setReactionPickerFor] = useState<string | null>(null);
  const lastTapRef = useRef<Record<string, number>>({});
  const tapTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  const storySlotsLeft = MAX_STORY_POSTS_PER_EVENT - myStoryPostCount;

  const handleOpenStory = () => {
    if (storySlotsLeft <= 0) {
      Alert.alert(
        "You're out of posts",
        `You've used all ${MAX_STORY_POSTS_PER_EVENT} of your story posts for this event — keeping it from getting repetitive.`
      );
      return;
    }
    onOpenStory();
  };

  // A tap on a message is ambiguous until we know if a second one follows —
  // wait out the double-tap window before committing to "it was a single
  // tap" (open the reaction picker). A second tap within the window cancels
  // that and opens the profile instead.
  const handleBubbleTap = (messageId: string, authorId: string) => {
    const now = Date.now();
    const lastTap = lastTapRef.current[messageId] ?? 0;

    if (now - lastTap < DOUBLE_TAP_WINDOW_MS) {
      if (tapTimeoutRef.current[messageId]) {
        clearTimeout(tapTimeoutRef.current[messageId]);
        delete tapTimeoutRef.current[messageId];
      }
      lastTapRef.current[messageId] = 0;
      setReactionPickerFor(null);
      onOpenProfile(authorId);
      return;
    }

    lastTapRef.current[messageId] = now;
    tapTimeoutRef.current[messageId] = setTimeout(() => {
      setReactionPickerFor((current) => (current === messageId ? null : messageId));
    }, DOUBLE_TAP_WINDOW_MS);
  };

  const starterPrompt =
    event.starterPrompt ??
    FALLBACK_STARTER_PROMPTS[
      event.id.charCodeAt(0) % FALLBACK_STARTER_PROMPTS.length
    ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹ Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.headerSubtitle}>Event chat</Text>
        </View>
        <TouchableOpacity onPress={handleOpenStory} style={styles.cameraButton}>
          <Text style={styles.cameraButtonText}>📸 {storySlotsLeft}/{MAX_STORY_POSTS_PER_EVENT}</Text>
        </TouchableOpacity>
      </View>

      <FloatingStoryBubble
        count={storyPosts.length}
        onPress={() => setStoryViewerOpen(true)}
      />
      <StoryViewerModal
        visible={storyViewerOpen}
        eventTitle={event.title}
        posts={storyPosts}
        highlightedIds={highlightIds}
        onToggleHighlight={onToggleHighlight}
        onClose={() => setStoryViewerOpen(false)}
      />

      <Text style={styles.hint}>
        Tap a message to react — double-tap to view their profile. Circle sees your real name, everyone else sees you anonymously.
      </Text>

      {messages.length === 0 ? (
        <View style={styles.starterBox}>
          <Text style={styles.starterLabel}>💡 Get the conversation going</Text>
          <Text style={styles.starterPrompt}>{starterPrompt}</Text>
        </View>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => {
            if (item.self) {
              return (
                <View style={[styles.bubbleRow, styles.bubbleRowSelf]}>
                  <View style={[styles.bubble, styles.bubbleSelf]}>
                    <Text style={styles.bubbleTextSelf}>{item.text}</Text>
                  </View>
                </View>
              );
            }

            const author = authors[item.authorId];
            const inCircle = circleIds.has(item.authorId);
            const displayName = inCircle ? author.realName : author.anonymousLabel;
            const myReaction = reactions[item.id];
            const pickerOpen = reactionPickerFor === item.id;

            return (
              <View style={styles.bubbleRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleBubbleTap(item.id, item.authorId)}
                >
                  <View style={styles.bubble}>
                    <Text style={styles.authorName}>
                      {displayName}
                      {inCircle ? '  ⭐' : ''}
                    </Text>
                    <Text style={styles.bubbleText}>{item.text}</Text>
                  </View>
                </TouchableOpacity>

                {myReaction && (
                  <View style={styles.reactionBadge}>
                    <Text style={styles.reactionBadgeText}>{REACTION_EMOJI[myReaction]}</Text>
                  </View>
                )}

                {pickerOpen && (
                  <View style={styles.reactionPicker}>
                    {REACTION_ORDER.map((key) => (
                      <TouchableOpacity
                        key={key}
                        style={styles.reactionOption}
                        onPress={() => {
                          onReact(item.id, key);
                          setReactionPickerFor(null);
                        }}
                        hitSlop={6}
                      >
                        <Text style={styles.reactionOptionText}>{REACTION_EMOJI[key]}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
        />
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholder="Message the event chat…"
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const getStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingTop: 8,
      paddingBottom: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.border,
    },
    backButton: {
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    backButtonText: {
      fontSize: 16,
      color: c.textPrimary,
      fontWeight: '600',
    },
    headerTextWrap: {
      marginLeft: 4,
      flexShrink: 1,
    },
    headerTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: c.textPrimary,
    },
    cameraButton: {
      backgroundColor: c.circleBg,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    cameraButtonText: {
      color: c.circleText,
      fontWeight: '700',
      fontSize: 12,
    },
    headerSubtitle: {
      fontSize: 12,
      color: c.textSecondary,
    },
    hint: {
      fontSize: 12,
      color: c.textSecondary,
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: c.bubbleOtherBg,
    },
    starterBox: {
      marginHorizontal: 16,
      marginTop: 16,
      backgroundColor: c.circleBg,
      borderRadius: 14,
      padding: 16,
    },
    starterLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: c.circleText,
    },
    starterPrompt: {
      fontSize: 15,
      color: c.textSecondary,
      marginTop: 6,
      lineHeight: 21,
    },
    messageList: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    bubbleRow: {
      marginBottom: 10,
      alignItems: 'flex-start',
    },
    bubbleRowSelf: {
      alignItems: 'flex-end',
    },
    bubble: {
      maxWidth: '80%',
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    bubbleSelf: {
      backgroundColor: c.bubbleSelfBg,
    },
    authorName: {
      fontSize: 12,
      fontWeight: '700',
      color: c.textSecondary,
      marginBottom: 2,
    },
    bubbleText: {
      fontSize: 14,
      color: c.textPrimary,
    },
    bubbleTextSelf: {
      fontSize: 14,
      color: c.bubbleSelfText,
    },
    reactionBadge: {
      marginTop: 2,
      backgroundColor: c.surface,
      borderRadius: 999,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderWidth: 1,
      borderColor: c.border,
      alignSelf: 'flex-start',
    },
    reactionBadgeText: {
      fontSize: 13,
    },
    reactionPicker: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 6,
      marginTop: 4,
      gap: 12,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
      alignSelf: 'flex-start',
    },
    reactionOption: {
      paddingHorizontal: 2,
    },
    reactionOptionText: {
      fontSize: 20,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.border,
    },
    input: {
      flex: 1,
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 14,
      color: c.textPrimary,
    },
    sendButton: {
      marginLeft: 8,
      backgroundColor: c.buttonPrimaryBg,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    sendButtonText: {
      color: c.buttonPrimaryText,
      fontWeight: '600',
      fontSize: 14,
    },
  });
