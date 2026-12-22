export interface BrandTheme {
  name: string;
  primary: string;
  dim: string;
  bright: string;
  gradient?: string;
  borderColor?: string;
  glowShadow?: string;
  badgeLabel?: string;
}

const DEFAULT_THEME: BrandTheme = {
  name: "Reel",
  primary: "#FFA94D",
  dim: "#B87333",
  bright: "#FFC078",
  gradient: "linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(30,27,75,0.25) 100%)",
  borderColor: "#6366f1",
  glowShadow: "0 0 10px rgba(99, 102, 241, 0.2)",
  badgeLabel: "Web Video",
};

const BRAND_CONFIGS: Record<string, Omit<BrandTheme, "dim" | "bright">> = {
  youtube: {
    name: "YouTube",
    primary: "#FF0000",
    gradient: "linear-gradient(135deg, rgba(255,0,0,0.18) 0%, rgba(40,0,0,0.25) 100%)",
    borderColor: "#ff0000",
    glowShadow: "0 0 12px rgba(255, 0, 0, 0.3)",
    badgeLabel: "YouTube Video",
  },
  instagram: {
    name: "Instagram",
    primary: "#fd1d1d",
    gradient: "linear-gradient(135deg, rgba(131,58,180,0.25) 0%, rgba(253,29,29,0.25) 50%, rgba(252,176,69,0.25) 100%)",
    glowShadow: "0 0 15px rgba(225, 48, 108, 0.4)",
    badgeLabel: "Instagram Reel / Post",
  },
  tiktok: {
    name: "TikTok",
    primary: "#fe2c55",
    gradient: "linear-gradient(135deg, rgba(0,242,254,0.2) 0%, rgba(254,44,85,0.2) 100%)",
    glowShadow: "-4px 0 12px rgba(0, 242, 254, 0.35), 4px 0 12px rgba(254, 44, 85, 0.35)",
    badgeLabel: "TikTok Video",
  },
  twitter: {
    name: "X / Twitter",
    primary: "#1DA1F2",
    gradient: "linear-gradient(135deg, rgba(29,161,242,0.2) 0%, rgba(10,30,60,0.25) 100%)",
    glowShadow: "0 0 12px rgba(29, 161, 242, 0.3)",
    badgeLabel: "X / Twitter Post",
  },
  x: {
    name: "X",
    primary: "#FFFFFF",
    gradient: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(20,20,20,0.25) 100%)",
    glowShadow: "0 0 12px rgba(255, 255, 255, 0.2)",
    badgeLabel: "X Post",
  },
  facebook: {
    name: "Facebook",
    primary: "#1877F2",
    gradient: "linear-gradient(135deg, rgba(24,119,242,0.2) 0%, rgba(10,30,70,0.25) 100%)",
    glowShadow: "0 0 12px rgba(24, 119, 242, 0.3)",
    badgeLabel: "Facebook Video / Post",
  },
  vimeo: {
    name: "Vimeo",
    primary: "#1AB7EA",
    gradient: "linear-gradient(135deg, rgba(26,183,234,0.2) 0%, rgba(10,40,60,0.25) 100%)",
    glowShadow: "0 0 12px rgba(26, 183, 234, 0.3)",
    badgeLabel: "Vimeo Video",
  },
  twitch: {
    name: "Twitch",
    primary: "#9146FF",
    gradient: "linear-gradient(135deg, rgba(145,70,255,0.22) 0%, rgba(30,10,60,0.25) 100%)",
    glowShadow: "0 0 12px rgba(145, 70, 255, 0.3)",
    badgeLabel: "Twitch Clip / Stream",
  },
  reddit: {
    name: "Reddit",
    primary: "#FF4500",
    gradient: "linear-gradient(135deg, rgba(255,69,0,0.2) 0%, rgba(50,15,0,0.25) 100%)",
    glowShadow: "0 0 12px rgba(255, 69, 0, 0.3)",
    badgeLabel: "Reddit Media",
  },
  pinterest: {
    name: "Pinterest",
    primary: "#E60023",
    gradient: "linear-gradient(135deg, rgba(230,0,35,0.2) 0%, rgba(50,0,10,0.25) 100%)",
    glowShadow: "0 0 12px rgba(230, 0, 35, 0.3)",
    badgeLabel: "Pinterest Pin",
  },
  pornhub: {
    name: "Pornhub",
    primary: "#FFA31A",
    gradient: "linear-gradient(135deg, rgba(255,153,0,0.25) 0%, rgba(20,15,0,0.3) 100%)",
    borderColor: "#ff9900",
    glowShadow: "0 0 12px rgba(255, 153, 0, 0.3)",
    badgeLabel: "Adult Video (18+)",
  },
};

export function getBrandTheme(source?: string): BrandTheme {
  if (!source) return DEFAULT_THEME;

  const key = source.toLowerCase();

  const config = Object.entries(BRAND_CONFIGS)
    .sort(([a], [b]) => b.length - a.length)
    .find(([brand]) => {
      const regex = new RegExp(`(^|\\.)${brand}(\\.|$)`, "i");
      return regex.test(key) || key === brand;
    })?.[1];

  if (!config) return { ...DEFAULT_THEME, name: source, badgeLabel: source };

  return {
    ...config,
    dim: config.primary,
    bright: config.primary,
  };
}

export function getThemeInlineStyles(theme: BrandTheme): React.CSSProperties {
  return {
    "--brand-primary": theme.primary,
    "--brand-dim": theme.dim,
    "--brand-bright": theme.bright,
  } as React.CSSProperties;
}
