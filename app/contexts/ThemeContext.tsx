import { createContext, ReactNode, useContext } from 'react';
import { useDayNightTheme } from '../hooks/useDayNightTheme';
import { darkColors, lightColors, ThemeColors } from '../theme';

interface ThemeContextValue {
  mode: 'light' | 'dark';
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  colors: lightColors,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useDayNightTheme();
  const colors = mode === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ mode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
