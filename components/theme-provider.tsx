import React from "react";
import { getBrandTheme, getThemeInlineStyles } from "@/lib/theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <div style={getThemeInlineStyles(getBrandTheme())} className="flex min-h-screen flex-col">
      {children}
    </div>
  );
}
