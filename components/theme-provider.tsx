"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import { getBrandTheme, getThemeInlineStyles, type BrandTheme } from "@/lib/theme";

interface ThemeContextType {
  theme: BrandTheme;
  setThemeFromSource: (source?: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: getBrandTheme(),
  setThemeFromSource: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [source, setSource] = useState<string | undefined>();
  const theme = useMemo(() => getBrandTheme(source), [source]);

  const value = useMemo(
    () => ({
      theme,
      setThemeFromSource: (s?: string) => setSource(s),
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <div style={getThemeInlineStyles(theme)} className="flex min-h-screen flex-col">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
