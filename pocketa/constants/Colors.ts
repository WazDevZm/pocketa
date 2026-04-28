export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  // Primary
  primary: string;
  primaryDark: string;
  primaryLight: string;

  // Background
  background: string;
  cardBackground: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;

  // Border
  border: string;
  borderFocus: string;

  // Social
  googleBorder: string;
  appleBg: string;

  // Utility
  white: string;
  black: string;
  error: string;
  divider: string;

  // Shadows
  shadowColor: string;
};

export const LightColors: ThemeColors = {
  // Primary
  primary: '#A8FF60',
  primaryDark: '#7FD430',
  primaryLight: '#C8FF90',

  // Background
  background: '#F7F8FA',
  cardBackground: '#FFFFFF',

  // Text
  textPrimary: '#0D0D0D',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnPrimary: '#1A1A1A',

  // Border
  border: '#E5E7EB',
  borderFocus: '#A8FF60',

  // Social
  googleBorder: '#E5E7EB',
  appleBg: '#000000',

  // Utility
  white: '#FFFFFF',
  black: '#000000',
  error: '#EF4444',
  divider: '#E5E7EB',

  // Shadows
  shadowColor: '#000000',
};

export const DarkColors: ThemeColors = {
  // Primary
  primary: '#8DEB4A',
  primaryDark: '#6CB62E',
  primaryLight: '#A8FF60',

  // Background
  background: '#0E1116',
  cardBackground: '#171B22',

  // Text
  textPrimary: '#F3F4F6',
  textSecondary: '#C1C7D0',
  textMuted: '#8B95A7',
  textOnPrimary: '#0B0F15',

  // Border
  border: '#2A3240',
  borderFocus: '#8DEB4A',

  // Social
  googleBorder: '#2A3240',
  appleBg: '#F3F4F6',

  // Utility
  white: '#FFFFFF',
  black: '#000000',
  error: '#F87171',
  divider: '#2A3240',

  // Shadows
  shadowColor: '#000000',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return mode === 'dark' ? DarkColors : LightColors;
};

export const Colors: ThemeColors = {
  ...LightColors,
};

export const applyThemeColors = (mode: ThemeMode): void => {
  const palette = getThemeColors(mode);
  Object.assign(Colors, palette);
};
