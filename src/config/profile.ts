export type BootLine =
  | { type: "cmd"; text: string }
  | { type: "muted"; text: string }
  | { type: "ok"; text: string }
  | { type: "welcome"; text: string };

export const profileConfig = {
  terminalTitle: "silo — ~/silo.name.vn",
  bootLines: [
    { type: "cmd", text: "connecting..." },
    { type: "muted", text: "resolving silo.name.vn/silo ..." },
    { type: "ok", text: "handshake ok" },
    { type: "ok", text: "profile found" },
    { type: "ok", text: "assets loaded" },
    { type: "cmd", text: "cat welcome.txt" },
    { type: "welcome", text: "hi, i'm silo." },
  ] satisfies BootLine[],
  displayName: "Silo",
  handle: "@siloneedsleep",
  bio: "Full-Stack Developer • AI & Bot Builder",
  location: "Vietnam",
  timezone: "Asia/Ho_Chi_Minh",
  utcLabel: "UTC+7",
  discordUserId: "914831312295165982",
  avatarUrl: "/avatar.png",
  /**
   * Optional ambient looping background media URL (supports .mp4, .webm, .gif, .webp, .jpg).
   * Leave empty to use the default deep-blue particle/grid + radial glow backdrop.
   */
  backgroundMediaUrl: "",
  audio: {
    src: "/music.mp3",
    title: "Nocturne Drift",
    artist: "Ambient Loop",
    targetVolume: 0.35,
    fadeDurationMs: 1400,
  },
  socials: {
    github: "https://github.com/siloneedsleep",
    discord: "https://discord.com/users/914831312295165982",
    portfolio: "https://www.siloneedsleep.xyz/",
    bio: "https://zyo.lol/siloneedsleep",
    facebook: "https://facebook.com/siloneedsleep",
    email: "contact@siloneedsleep.xyz",
  },
} as const;
