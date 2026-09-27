/** Swatch data for the showcase — mirrors src/styles/tokens.css. */
export const COLOR_SCALES = [
  { name: "primary", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: "gray", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: "neutral", steps: [100, 200, 500, 600, 900] },
  { name: "success", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: "warning", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: "error", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: "info", steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] },
] as const;

export const SEMANTIC_COLORS = [
  "primary",
  "primary-hover",
  "primary-active",
  "primary-disabled",
  "secondary",
  "muted",
  "muted-foreground",
  "accent",
  "destructive",
  "success",
  "warning",
  "info",
  "border",
  "ring",
  "placeholder",
  "disabled",
  "control-foreground",
] as const;

export const TYPE_SCALE = [
  { token: "display-5xl", className: "text-display-5xl", px: 61, lh: 92 },
  { token: "display-4xl", className: "text-display-4xl", px: 49, lh: 74 },
  { token: "display-3xl", className: "text-display-3xl", px: 39, lh: 59 },
  { token: "display-2xl", className: "text-display-2xl", px: 31, lh: 47 },
  { token: "display-xl", className: "text-display-xl", px: 25, lh: 38 },
  { token: "display-lg", className: "text-display-lg", px: 20, lh: 30 },
  { token: "base", className: "text-base", px: 16, lh: 24 },
  { token: "xs-1", className: "text-xs-1", px: 13, lh: 20 },
  { token: "xs-2", className: "text-xs-2", px: 10, lh: 15 },
] as const;

export const FONT_WEIGHTS = [
  { label: "Regular", className: "font-normal" },
  { label: "Medium", className: "font-medium" },
  { label: "SemiBold", className: "font-semibold" },
  { label: "Bold", className: "font-bold" },
] as const;

/** Figma "spacing" frame: the 8px grid. */
export const SPACING = [8, 16, 24, 32, 40, 48, 56, 64, 72, 84, 88, 96, 104, 112] as const;
