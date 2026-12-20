'use client';

import type * as React from 'react';
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps as NextThemeProviderProps,
} from 'next-themes';

interface AppThemeProviderProps {
  children: React.ReactNode;
}

const Provider = NextThemesProvider as React.ComponentType<
  NextThemeProviderProps & { children?: React.ReactNode }
>;

export function ThemeProvider({ children }: AppThemeProviderProps) {
  return (
    <Provider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="zeylanro-theme"
      disableTransitionOnChange
    >
      {children}
    </Provider>
  );
}
