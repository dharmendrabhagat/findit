/**
 * FindIt theme tokens.
 * Dark by default with light overrides; consumers read via useTheme().
 */

export type ThemeMode = "dark" | "light";

const darkPalette = {
  surface: "#0A0A0A",
  onSurface: "#FFFFFF",
  surfaceSecondary: "#1A1A1A",
  onSurfaceSecondary: "#A3A3A3",
  surfaceTertiary: "#262626",
  onSurfaceTertiary: "#8A8A8A",
  surfaceInverse: "#FFFFFF",
  onSurfaceInverse: "#0A0A0A",
  brand: "#FF6B4A",
  brandPrimary: "#FF6B4A",
  onBrandPrimary: "#1A0B07",
  brandSecondary: "#CC553B",
  brandTertiary: "#3D1F18",
  onBrandTertiary: "#FFB5A3",
  success: "#34C759",
  warning: "#FF9F0A",
  error: "#FF453A",
  info: "#64D2FF",
  border: "#262626",
  borderStrong: "#404040",
  divider: "#1F1F1F",
  // search highlight halo
  highlightBg: "rgba(255,107,74,0.18)",
};

const lightPalette = {
  ...darkPalette,
  surface: "#FFFFFF",
  onSurface: "#0A0A0A",
  surfaceSecondary: "#F5F5F5",
  onSurfaceSecondary: "#666666",
  surfaceTertiary: "#EAEAEA",
  onSurfaceTertiary: "#8A8A8A",
  surfaceInverse: "#0A0A0A",
  onSurfaceInverse: "#FFFFFF",
  brandTertiary: "#FFE6E0",
  onBrandTertiary: "#D94524",
  border: "#E5E5E5",
  borderStrong: "#CCCCCC",
  divider: "#F0F0F0",
  highlightBg: "rgba(255,107,74,0.22)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

/**
 * Brand-safe accent palette used for aurora blobs, collection tints
 * and gradient hero washes. The primary brand stays Ember (#FF6B4A);
 * these are secondary spectrum colors only.
 */
export const brandAccents = {
  ember: "#FF6B4A",
  amber: "#FBBF24",
  gold: "#F59E0B",
  cyan: "#5EEAD4",
  teal: "#2DD4BF",
  violet: "#A78BFA",
  magenta: "#F472B6",
  indigo: "#818CF8",
  rose: "#FB7185",
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
};

export const typography = {
  display: { fontSize: 32, fontWeight: "700" as const, letterSpacing: -0.5 },
  title: { fontSize: 24, fontWeight: "700" as const, letterSpacing: -0.3 },
  heading: { fontSize: 20, fontWeight: "600" as const, letterSpacing: -0.2 },
  body: { fontSize: 16, fontWeight: "500" as const },
  bodyRegular: { fontSize: 16, fontWeight: "400" as const },
  caption: { fontSize: 14, fontWeight: "500" as const },
  small: { fontSize: 12, fontWeight: "500" as const },
};

export const palette = {
  dark: darkPalette,
  light: lightPalette,
};

export type Palette = typeof darkPalette;

export const getPalette = (mode: ThemeMode): Palette =>
  mode === "dark" ? darkPalette : lightPalette;
