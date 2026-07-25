import { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColors } from '../theme';
import { ChatAuthor, TalkPost } from '../types';

function PostCard({
  post,
  author,
  inCircle,
  vote,
  styles,
  onUpvote,
  onDownvote,
  onOpenProfile,
}: {
  post: TalkPost;
  author: ChatAuthor;
  inCircle: boolean;
  vote: 1 | -1 | 0;
  styles: ReturnType<typeof getStyles>;
  onUpvote: () => void;
  onDownvote: () => void;
  onOpenProfile: () => void;
}) {
  const displayName = inCircle ? author.realName : author.anonymousLabel;

  return (
    <View style={styles.card}>
      <View style={styles.voteColumn}>
        <TouchableOpacity onPress={onUpvote} hitSlop={8}>
          <Text style={[styles.voteArrow, vote === 1 && styles.voteArrowActiveUp]}>
            ▲
          </Text>
        </TouchableOpacity>
        <Text style={styles.score}>{post.score}</Text>
        <TouchableOpacity onPress={onDownvote} hitSlop={8}>
          <Text
            style={[styles.voteArrow, vote === -1 && styles.voteArrowActiveDown]}
          >
            ▼
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.postBody}>
        <TouchableOpacity onPress={onOpenProfile}>
          <Text style={styles.authorName}>
            {displayName}
            {inCircle ? '  ⭐' : ''}
            <Text style={styles.timeAgo}>  · {post.timeAgo}</Text>
          </Text>
        </TouchableOpacity>
        <Text style={styles.postText}>{post.text}</Text>
        <Text style={styles.commentCount}>💬 {post.commentCount} comments</Text>
      </View>
    </View>
  );
}

export default function CampusTalkScreen({
  posts,
  authors,
  circleIds,
  votes,
  onUpvote,
  onDownvote,
  onOpenProfile,
  onSubmitPost,
}: {
  posts: TalkPost[];
  authors: Record<string, ChatAuthor>;
  circleIds: Set<string>;
  votes: Record<string, 1 | -1 | 0>;
  onUpvote: (postId: string) => void;
  onDownvote: (postId: string) => void;
  onOpenProfile: (authorId: string) => void;
  onSubmitPost: (text: string) => void;
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [draft, setDraft] = useState('');

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmitPost(trimmed);
    setDraft('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Campus Talk</Text>
        <Text style={styles.headerSubtitle}>
          Anonymous by default · tap a name to view their profile
        </Text>
      </View>

      <View style={styles.composer}>
        <TextInput
          style={styles.composerInput}
          value={draft}
          onChangeText={setDraft}
          placeholder="Say something to campus…"
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <TouchableOpacity style={styles.postButton} onPress={handleSubmit}>
          <Text style={styles.postButtonText}>Post</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            author={authors[item.authorId]}
            inCircle={circleIds.has(item.authorId)}
            vote={votes[item.id] ?? 0}
            styles={styles}
            onUpvote={() => onUpvote(item.id)}
            onDownvote={() => onDownvote(item.id)}
            onOpenProfile={() => onOpenProfile(item.authorId)}
          />
        )}
      />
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
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 2,
    },
    composer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    composerInput: {
      flex: 1,
      backgroundColor: c.bubbleOtherBg,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 14,
      color: c.textPrimary,
      maxHeight: 90,
    },
    postButton: {
      marginLeft: 8,
      backgroundColor: c.buttonPrimaryBg,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    postButtonText: {
      color: c.buttonPrimaryText,
      fontWeight: '600',
      fontSize: 14,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 24,
    },
    card: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: 14,
      marginTop: 10,
      padding: 12,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      elevation: 1,
    },
    voteColumn: {
      alignItems: 'center',
      width: 36,
      marginRight: 10,
    },
    voteArrow: {
      fontSize: 16,
      color: c.textMuted,
    },
    voteArrowActiveUp: {
      color: c.upvote,
    },
    voteArrowActiveDown: {
      color: c.downvote,
    },
    score: {
      fontSize: 13,
      fontWeight: '700',
      color: c.textPrimary,
      marginVertical: 2,
    },
    postBody: {
      flex: 1,
    },
    authorName: {
      fontSize: 12,
      fontWeight: '700',
      color: c.textSecondary,
    },
    timeAgo: {
      fontWeight: '400',
      color: c.textMuted,
    },
    postText: {
      fontSize: 14,
      color: c.textPrimary,
      marginTop: 4,
      lineHeight: 19,
    },
    commentCount: {
      fontSize: 12,
      color: c.textSecondary,
      marginTop: 6,
    },
  });
