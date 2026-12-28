import { rewrite } from "@vercel/functions";

export const config = {
  matcher: "/",
};

export default function middleware(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (/discordbot/i.test(ua)) {
    return rewrite(new URL("/discord.html", request.url));
  }
}
