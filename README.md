# silo — ~/silo.name.vn

Minimal borderless editorial profile with a procedural deep-blue ASCII blossom entry gate, live Discord presence via Lanyard, `simple-icons` tech stack, and a 15-track Mr. Siro audio player with Web Audio equalizer. Built as a pure static Vite app for **Vercel**.

## Local Development

```bash
npm install
npm run dev
```

## Deploy on Vercel

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Dynamic OG Banner (Vercel Edge Routing):** `vercel.json` rewrites requests from `Discordbot` to `/discord.html` (animated GIF banner), while Messenger, Facebook, Zalo, X, and Telegram receive `/index.html` (static JPEG banner) with zero serverless invocations.

## Customization

- **Profile, links, playlist & optional background media:** edit [`src/config/profile.ts`](src/config/profile.ts).
- **Audio tracks:** add or replace `.mp3` files in `public/music/` and update `audio.tracks` in `src/config/profile.ts`.
- **Avatar:** replace `public/avatar.png`.

## Shortcuts

- Entry screen: click anywhere or press any key to enter.
- Inside profile: `Space` play/pause, `←` / `→` previous/next track, `M` mute/unmute.
