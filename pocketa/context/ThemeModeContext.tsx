import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as Updates from 'expo-updates';
import { applyThemeColors, type ThemeMode } from '../constants';
import { saveThemeMode } from '../utils/storage';

type ThemeModeContextValue = {
  themeMode: ThemeMode;
  isDarkMode: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleThemeMode: () => Promise<void>;
};

const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);

type ThemeModeProviderProps = {
  initialThemeMode: ThemeMode;
  children: React.ReactNode;
};

export const ThemeModeProvider = ({
  initialThemeMode,
  children,
}: ThemeModeProviderProps): React.ReactElement => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialThemeMode);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    applyThemeColors(mode);
    setThemeModeState(mode);
    await saveThemeMode(mode);

    // Many screens create styles at module scope, so a JS reload keeps the palette consistent.
    // Reload failures should never surface to the user during a theme toggle.
    try {
      if (Updates.isEnabled) {
        await Updates.reloadAsync();
      }
    } catch (error) {
      console.warn('Theme reload skipped:', error);
    }
  }, []);

  const toggleThemeMode = useCallback(async () => {
    const nextMode: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    await setThemeMode(nextMode);
  }, [themeMode, setThemeMode]);

  const value = useMemo(
    () => ({
      themeMode,
      isDarkMode: themeMode === 'dark',
      setThemeMode,
      toggleThemeMode,
    }),
    [themeMode, setThemeMode, toggleThemeMode]
  );

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
};

export const useThemeMode = (): ThemeModeContextValue => {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within ThemeModeProvider');
  }

  return context;
};
