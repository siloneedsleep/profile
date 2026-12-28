const GIF_BANNER_URL =
  "https://i.pinimg.com/originals/31/95/45/3195457a276a15840e5f6e53ab823a36.gif";

// Crawlers that natively render animated GIFs in link preview embeds
const GIF_FRIENDLY_UA = /discordbot/i;

/**
 * Cloudflare Pages Functions Middleware:
 * - Serves animated GIF og:image / twitter:image for Discord embeds.
 * - Keeps the lightweight static JPEG banner for Messenger, Facebook, Zalo, X, Telegram, etc.
 */
export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }

  const ua = context.request.headers.get("user-agent") || "";
  const headers = new Headers(response.headers);
  const existingVary = headers.get("vary");
  headers.set(
    "vary",
    existingVary ? `${existingVary}, User-Agent` : "User-Agent",
  );

  if (!GIF_FRIENDLY_UA.test(ua)) {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  const rewritten = new HTMLRewriter()
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute("content", GIF_BANNER_URL);
      },
    })
    .on('meta[property="og:image:secure_url"]', {
      element(el) {
        el.setAttribute("content", GIF_BANNER_URL);
      },
    })
    .on('meta[property="og:image:type"]', {
      element(el) {
        el.setAttribute("content", "image/gif");
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute("content", GIF_BANNER_URL);
      },
    })
    .transform(
      new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      }),
    );

  return rewritten;
}
