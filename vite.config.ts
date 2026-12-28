import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const STATIC_BANNER_URL =
  "https://png.pngtree.com/thumb_back/fh260/background/20250205/pngtree-a-bright-meteor-streaks-across-starry-night-sky-with-illuminated-clouds-image_16899232.jpg";
const GIF_BANNER_URL =
  "https://i.pinimg.com/originals/31/95/45/3195457a276a15840e5f6e53ab823a36.gif";

function emitDiscordOgHtml(): Plugin {
  return {
    name: "emit-discord-og-html",
    generateBundle(_options, bundle) {
      const indexAsset = bundle["index.html"];
      if (!indexAsset || indexAsset.type !== "asset" || typeof indexAsset.source !== "string") {
        return;
      }
      const discordHtml = indexAsset.source
        .replaceAll(STATIC_BANNER_URL, GIF_BANNER_URL)
        .replaceAll('content="image/jpeg"', 'content="image/gif"');

      this.emitFile({
        type: "asset",
        fileName: "discord.html",
        source: discordHtml,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), emitDiscordOgHtml()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
