import { ChatAuthor, ChatMessage, EventItem, TalkPost } from '../types';

// Mock data for now — this will come from a real backend later.
// Flyer images are placeholders (picsum) standing in for uploaded organizer flyers.
export const MOCK_EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Friday Night Mixer',
    org: 'Sigma Alpha',
    category: 'Greek Life',
    time: 'Fri, 10:00 PM',
    location: '412 Greek Row',
    attendees: 86,
    flyerUrl: 'https://picsum.photos/seed/universe-event-1/600/360',
    attendeeAuthorIds: ['a1', 'a3'],
  },
  {
    id: '2',
    title: 'Rooftop Sunset Social',
    org: 'DJ Promotions Co.',
    category: 'Party',
    time: 'Sat, 8:00 PM',
    location: 'The Loft Downtown',
    attendees: 214,
    flyerUrl: 'https://picsum.photos/seed/universe-event-2/600/360',
    attendeeAuthorIds: ['a2', 'a4'],
  },
  {
    id: '3',
    title: 'Club Fair Kickoff',
    org: 'Student Activities Board',
    category: 'Official',
    time: 'Mon, 12:00 PM',
    location: 'Quad Lawn',
    attendees: 340,
    flyerUrl: 'https://picsum.photos/seed/universe-event-3/600/360',
    attendeeAuthorIds: ['a1', 'a2', 'a4'],
    starterPrompt: 'Which clubs are you most excited to check out this year?',
  },
  {
    id: '4',
    title: 'Marketing Club Mixer',
    org: 'Marketing Society',
    category: 'Club',
    time: 'Wed, 6:00 PM',
    location: 'Business Bldg, Rm 210',
    attendees: 42,
    flyerUrl: 'https://picsum.photos/seed/universe-event-4/600/360',
    attendeeAuthorIds: ['a3'],
    starterPrompt: "What's one thing from a marketing class that actually surprised you?",
  },
];

// Every author is anonymous by default. Tapping their name opens a profile
// preview (gender, class year, fun fact, events attended) — real name only
// shows once you explicitly add them as a friend from that preview.
export const CHAT_AUTHORS: Record<string, ChatAuthor> = {
  a1: {
    id: 'a1',
    anonymousLabel: 'Anonymous Panther',
    realName: 'Jayden R.',
    gender: 'Male',
    classYear: 'Junior',
    funFact: 'Has been to every home football game since freshman year',
    eventsAttended: 23,
  },
  a2: {
    id: 'a2',
    anonymousLabel: 'Anonymous Falcon',
    realName: 'Maya T.',
    gender: 'Female',
    classYear: 'Sophomore',
    funFact: 'Runs the campus meme page (allegedly)',
    eventsAttended: 41,
  },
  a3: {
    id: 'a3',
    anonymousLabel: 'Anonymous Wolf',
    realName: 'Chris D.',
    gender: 'Male',
    classYear: 'Senior',
    funFact: 'Can name every song in the first 3 seconds',
    eventsAttended: 67,
  },
  a4: {
    id: 'a4',
    anonymousLabel: 'Anonymous Hawk',
    realName: 'Sam O.',
    gender: 'Non-binary',
    classYear: 'Freshman',
    funFact: 'Transferred in this year, still finding their people',
    eventsAttended: 9,
  },
};

export const INITIAL_MESSAGES: ChatMessage[] = [
  { id: 'm1', eventId: '1', authorId: 'a1', text: "who's already here? just parked" },
  { id: 'm2', eventId: '1', authorId: 'a2', text: 'line is kinda long rn, give it 15' },
  { id: 'm3', eventId: '1', authorId: 'a3', text: 'is there a cover charge tonight?' },
  { id: 'm4', eventId: '2', authorId: 'a4', text: 'best rooftop view is by the bar side' },
  { id: 'm5', eventId: '2', authorId: 'a2', text: 'anyone want to split an uber back after?' },
];

// Campus Talk — general anonymous board, not tied to a specific event.
export const INITIAL_TALK_POSTS: TalkPost[] = [
  {
    id: 't1',
    authorId: 'a3',
    text: 'unpopular opinion: the dining hall pizza is actually elite',
    score: 58,
    timeAgo: '2h',
    commentCount: 24,
  },
  {
    id: 't2',
    authorId: 'a2',
    text: 'library 3rd floor is a ghost town rn if anyone needs quiet to study',
    score: 31,
    timeAgo: '3h',
    commentCount: 6,
  },
  {
    id: 't3',
    authorId: 'a1',
    text: 'anyone else get an email about parking permits doubling next semester??',
    score: 142,
    timeAgo: '5h',
    commentCount: 47,
  },
  {
    id: 't4',
    authorId: 'a4',
    text: 'shoutout to whoever returned my wallet at the rec center, you saved my week',
    score: 96,
    timeAgo: '8h',
    commentCount: 11,
  },
];
