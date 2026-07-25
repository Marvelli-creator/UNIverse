export type EventCategory = 'Greek Life' | 'Club' | 'Official' | 'Party';

export interface EventItem {
  id: string;
  title: string;
  org: string;
  category: EventCategory;
  time: string;
  location: string;
  attendees: number;
  flyerUrl: string;
  attendeeAuthorIds?: string[];
  starterPrompt?: string;
}

export interface ChatAuthor {
  id: string;
  anonymousLabel: string;
  realName: string;
  gender: string;
  classYear: string;
  funFact: string;
  eventsAttended: number;
}

export interface ChatMessage {
  id: string;
  eventId: string;
  authorId: string;
  text: string;
  self?: boolean;
}

export interface TalkPost {
  id: string;
  authorId: string;
  text: string;
  score: number;
  timeAgo: string;
  commentCount: number;
}

export type TabKey = 'feed' | 'talk' | 'reels' | 'profile';

export type MediaType = 'photo' | 'video';

export interface StoryPost {
  id: string;
  eventId: string;
  authorId: string;
  uri: string;
  mediaType: MediaType;
  durationSec: number;
  postedAt: number;
}

export type ReactionKey = 'upvote' | 'downvote' | 'laugh' | 'thumbsUp' | 'thumbsDown';

export const REACTION_EMOJI: Record<ReactionKey, string> = {
  upvote: '▲',
  downvote: '▼',
  laugh: '😂',
  thumbsUp: '👍',
  thumbsDown: '👎',
};
