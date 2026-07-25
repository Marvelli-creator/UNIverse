export const lightColors = {
  background: '#F9FAFB',
  surface: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  buttonPrimaryBg: '#111827',
  buttonPrimaryText: '#FFFFFF',
  successBg: '#DCFCE7',
  successText: '#166534',
  circleBg: '#FFFBEB',
  circleText: '#B45309',
  circleBorder: '#F59E0B',
  upvote: '#16A34A',
  downvote: '#DC2626',
  bubbleOtherBg: '#F3F4F6',
  bubbleSelfBg: '#111827',
  bubbleSelfText: '#FFFFFF',
  statusBarStyle: 'dark' as const,
};

export const darkColors = {
  background: '#0B0F19',
  surface: '#161D2B',
  textPrimary: '#F3F4F6',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  border: '#2B3444',
  buttonPrimaryBg: '#F3F4F6',
  buttonPrimaryText: '#111827',
  successBg: '#14321F',
  successText: '#4ADE80',
  circleBg: '#2E2308',
  circleText: '#FBBF24',
  circleBorder: '#B45309',
  upvote: '#4ADE80',
  downvote: '#F87171',
  bubbleOtherBg: '#232B3B',
  bubbleSelfBg: '#F3F4F6',
  bubbleSelfText: '#111827',
  statusBarStyle: 'light' as const,
};

export type ThemeColors = typeof lightColors;

// Category tag colors stay the same across themes — they're vibrant enough
// to hold up on both light and dark surfaces.
export const CATEGORY_COLORS = {
  'Greek Life': '#8B5CF6',
  Club: '#3B82F6',
  Official: '#10B981',
  Party: '#F43F5E',
};
