/** Kinds of testimony, in the order of the Figma 2×2 grid (reading order, start first). */
export const SHARE_KINDS = [
  { key: "video", icon: "/home/icons/video.svg", tile: "bg-warning-subtle", image: "/home/share/video.png" },
  { key: "image", icon: "/home/icons/image.svg", tile: "bg-info-subtle", image: "/home/share/image.jpg" },
  { key: "voice", icon: "/home/icons/mic.svg", tile: "bg-destructive-subtle", image: "/home/share/voice.jpg" },
  { key: "text", icon: "/home/icons/file-text.svg", tile: "bg-secondary", image: "/home/share/text.jpg" },
] as const;
export type ShareKind = (typeof SHARE_KINDS)[number]["key"];
