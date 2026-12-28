# silo — ~/silo.name.vn

Minimal dark terminal-gate personal profile card with deep-blue nocturnal glass aesthetics, live Discord presence via Lanyard, ambient audio player, and real-time equalizer. Pure static site ready for Cloudflare Pages.

## Local Development

```bash
npm install
npm run dev
```

## Build for Cloudflare Pages

- **Framework preset:** Vite (or None)
- **Build command:** `npm run build`
- **Build output directory:** `dist`

## Customization

- **Profile, links, terminal lines & background media:** edit [`src/config/profile.ts`](src/config/profile.ts).
  - Set `backgroundMediaUrl` to a looping `.mp4`, `.webm`, or `.gif` path/URL if you want an ambient video backdrop.
- **Audio track:** replace `public/music.mp3` with your own MP3 file, then update `audio.title` and `audio.artist` in `src/config/profile.ts`.
- **Avatar:** replace `public/avatar.png`.
- **Live Discord Presence (Lanyard):** join [discord.gg/lanyard](https://discord.gg/lanyard) with account ID `914831312295165982` so `api.lanyard.rest` can track live online status, Spotify playback, and VS Code / game activities. Until then, the widget displays a clean offline fallback.

## Shortcuts

- On entry screen: click anywhere or press any key to enter.
- Inside profile: `Space` plays/pauses audio, `M` toggles mute.
