import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import ProfileCardModal from './components/ProfileCardModal';
import TabBar from './components/TabBar';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import {
  CHAT_AUTHORS,
  INITIAL_MESSAGES,
  INITIAL_TALK_POSTS,
  MOCK_EVENTS,
} from './data/mockData';
import CameraStoryScreen from './screens/CameraStoryScreen';
import CampusTalkScreen from './screens/CampusTalkScreen';
import EventChatScreen from './screens/EventChatScreen';
import EventFeedScreen from './screens/EventFeedScreen';
import ProfileScreen from './screens/ProfileScreen';
import ReelsScreen from './screens/ReelsScreen';
import { ChatMessage, MediaType, ReactionKey, StoryPost, TabKey, TalkPost } from './types';

const ME_AUTHOR = {
  id: 'me',
  anonymousLabel: 'You',
  realName: 'You',
  gender: '—',
  classYear: '—',
  funFact: '—',
  eventsAttended: 0,
};

function AppContent() {
  const { colors } = useTheme();
  const styles = getStyles();

  const [activeTab, setActiveTab] = useState<TabKey>('feed');
  const [goingIds, setGoingIds] = useState<Set<string>>(new Set());
  const [circleIds, setCircleIds] = useState<Set<string>>(new Set());
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [storyEventId, setStoryEventId] = useState<string | null>(null);
  const [storyPosts, setStoryPosts] = useState<StoryPost[]>([]);
  const [talkPosts, setTalkPosts] = useState<TalkPost[]>(INITIAL_TALK_POSTS);
  const [talkVotes, setTalkVotes] = useState<Record<string, 1 | -1 | 0>>({});
  const [profileAuthorId, setProfileAuthorId] = useState<string | null>(null);
  const [chatReactions, setChatReactions] = useState<Record<string, ReactionKey | null>>({});
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());

  const toggleGoing = (id: string) => {
    setGoingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleCircle = (authorId: string) => {
    setCircleIds((prev) => {
      const next = new Set(prev);
      if (next.has(authorId)) {
        next.delete(authorId);
      } else {
        next.add(authorId);
      }
      return next;
    });
  };

  const sendMessage = (eventId: string, text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, eventId, authorId: 'me', text, self: true },
    ]);
  };

  const applyVote = (postId: string, direction: 1 | -1) => {
    setTalkVotes((prevVotes) => {
      const current = prevVotes[postId] ?? 0;
      const nextVote = current === direction ? 0 : direction;

      setTalkPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, score: post.score - current + nextVote }
            : post
        )
      );

      return { ...prevVotes, [postId]: nextVote };
    });
  };

  const submitTalkPost = (text: string) => {
    setTalkPosts((prev) => [
      {
        id: `t-${Date.now()}`,
        authorId: 'me',
        text,
        score: 1,
        timeAgo: 'now',
        commentCount: 0,
      },
      ...prev,
    ]);
  };

  const setReaction = (messageId: string, key: ReactionKey) => {
    setChatReactions((prev) => ({
      ...prev,
      [messageId]: prev[messageId] === key ? null : key,
    }));
  };

  const addStoryPost = (
    eventId: string,
    uri: string,
    durationSec: number,
    mediaType: MediaType
  ) => {
    setStoryPosts((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        eventId,
        authorId: 'me',
        uri,
        mediaType,
        durationSec,
        postedAt: Date.now(),
      },
    ]);
    setStoryEventId(null);
  };

  const toggleHighlight = (postId: string) => {
    setHighlightIds((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  };

  const activeEvent = MOCK_EVENTS.find((e) => e.id === activeEventId) ?? null;
  const storyEvent = MOCK_EVENTS.find((e) => e.id === storyEventId) ?? null;
  const authorsWithMe = { ...CHAT_AUTHORS, me: ME_AUTHOR };
  const profileAuthor = profileAuthorId ? authorsWithMe[profileAuthorId] ?? null : null;
  const profileAuthorEvents = profileAuthorId
    ? MOCK_EVENTS.filter((e) => e.attendeeAuthorIds?.includes(profileAuthorId))
    : [];

  const storyCounts = MOCK_EVENTS.reduce<Record<string, number>>((acc, event) => {
    acc[event.id] = storyPosts.filter((p) => p.eventId === event.id).length;
    return acc;
  }, {});

  const highlightPosts = storyPosts.filter((p) => highlightIds.has(p.id));

  if (storyEvent) {
    return (
      <CameraStoryScreen
        eventTitle={storyEvent.title}
        onBack={() => setStoryEventId(null)}
        onPosted={(uri, durationSec, mediaType) =>
          addStoryPost(storyEvent.id, uri, durationSec, mediaType)
        }
      />
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {activeEvent ? (
        <EventChatScreen
          event={activeEvent}
          messages={messages.filter((m) => m.eventId === activeEvent.id)}
          authors={CHAT_AUTHORS}
          circleIds={circleIds}
          storyPosts={storyPosts.filter((p) => p.eventId === activeEvent.id)}
          myStoryPostCount={
            storyPosts.filter((p) => p.eventId === activeEvent.id && p.authorId === 'me')
              .length
          }
          reactions={chatReactions}
          onReact={setReaction}
          highlightIds={highlightIds}
          onToggleHighlight={toggleHighlight}
          onSendMessage={(text) => sendMessage(activeEvent.id, text)}
          onOpenProfile={setProfileAuthorId}
          onOpenStory={() => setStoryEventId(activeEvent.id)}
          onBack={() => setActiveEventId(null)}
        />
      ) : (
        <>
          {activeTab === 'feed' && (
            <EventFeedScreen
              events={MOCK_EVENTS}
              goingIds={goingIds}
              authors={CHAT_AUTHORS}
              circleIds={circleIds}
              storyCounts={storyCounts}
              onToggleGoing={toggleGoing}
              onOpenChat={(id) => setActiveEventId(id)}
            />
          )}
          {activeTab === 'talk' && (
            <CampusTalkScreen
              posts={talkPosts}
              authors={authorsWithMe}
              circleIds={circleIds}
              votes={talkVotes}
              onUpvote={(id) => applyVote(id, 1)}
              onDownvote={(id) => applyVote(id, -1)}
              onOpenProfile={setProfileAuthorId}
              onSubmitPost={submitTalkPost}
            />
          )}
          {activeTab === 'reels' && (
            <ReelsScreen events={MOCK_EVENTS} highlightPosts={highlightPosts} />
          )}
          {activeTab === 'profile' && (
            <ProfileScreen
              circleIds={circleIds}
              authors={CHAT_AUTHORS}
              goingCount={goingIds.size}
            />
          )}
          <TabBar active={activeTab} onChange={setActiveTab} />
        </>
      )}

      <ProfileCardModal
        author={profileAuthor}
        inCircle={profileAuthorId ? circleIds.has(profileAuthorId) : false}
        events={profileAuthorEvents}
        onClose={() => setProfileAuthorId(null)}
        onToggleCircle={() => profileAuthorId && toggleCircle(profileAuthorId)}
      />

      <StatusBar style={colors.statusBarStyle} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const getStyles = () =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
    },
  });
