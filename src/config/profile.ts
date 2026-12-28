export type BootLine =
  | { type: "cmd"; text: string }
  | { type: "muted"; text: string }
  | { type: "ok"; text: string }
  | { type: "welcome"; text: string };

export interface AudioTrack {
  title: string;
  artist: string;
  src: string;
}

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
    targetVolume: 0.35,
    fadeDurationMs: 1400,
    shuffleOnLoad: true,
    tracks: [
      {
        title: "Lắng Nghe Nước Mắt",
        artist: "Mr. Siro",
        src: "/music/lang-nghe-nuoc-mat.mp3",
      },
      {
        title: "Một Bước Yêu, Vạn Dặm Đau",
        artist: "Mr. Siro",
        src: "/music/mot-buoc-yeu-van-dam-dau.mp3",
      },
      {
        title: "Dưới Những Cơn Mưa",
        artist: "Mr. Siro",
        src: "/music/duoi-nhung-con-mua.mp3",
      },
      {
        title: "Tự Lau Nước Mắt",
        artist: "Mr. Siro",
        src: "/music/tu-lau-nuoc-mat.mp3",
      },
      {
        title: "Gương Mặt Lạ Lẫm",
        artist: "Mr. Siro",
        src: "/music/guong-mat-la-lam.mp3",
      },
      {
        title: "Bức Tranh Từ Nước Mắt",
        artist: "Mr. Siro",
        src: "/music/buc-tranh-tu-nuoc-mat.mp3",
      },
      {
        title: "Day Dứt Nỗi Đau",
        artist: "Mr. Siro",
        src: "/music/day-dut-noi-dau.mp3",
      },
      {
        title: "Tìm Được Nhau Khó Thế Nào",
        artist: "Mr. Siro",
        src: "/music/tim-duoc-nhau-kho-the-nao.mp3",
      },
      {
        title: "Tình Yêu Chắp Vá",
        artist: "Mr. Siro",
        src: "/music/tinh-yeu-chap-va.mp3",
      },
      {
        title: "Vô Hình Trong Tim Em",
        artist: "Mr. Siro",
        src: "/music/vo-hinh-trong-tim-em.mp3",
      },
      {
        title: "Đã Từng Vô Giá",
        artist: "Mr. Siro",
        src: "/music/da-tung-vo-gia.mp3",
      },
      {
        title: "Cô Đơn Không Muốn Về Nhà",
        artist: "Mr. Siro",
        src: "/music/co-don-khong-muon-ve-nha.mp3",
      },
      {
        title: "Yêu Mấy Cũng Đừng Quay Lại",
        artist: "Mr. Siro",
        src: "/music/yeu-may-cung-dung-quay-lai.mp3",
      },
      {
        title: "Khóc Cùng Em",
        artist: "Mr. Siro x Gray x Wind",
        src: "/music/khoc-cung-em.mp3",
      },
      {
        title: "Chạm Đáy Nỗi Đau (Piano)",
        artist: "Mr. Siro",
        src: "/music/cham-day-noi-dau.mp3",
      },
    ] satisfies AudioTrack[],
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
