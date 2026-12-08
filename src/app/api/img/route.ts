import type { NextRequest } from "next/server";
import sharp from "sharp";
import { ART_SIZES } from "@/lib/images";

// BGG images don't send CORS headers, which WebGL textures and canvas color sampling need.
const ALLOWED_HOSTS = new Set(["cf.geekdo-images.com"]);

// The art behind a URL never changes: keep it in the browser and (s-maxage) on the CDN, so it's only resized once.
const CACHE_CONTROL = "public, max-age=31536000, s-maxage=31536000, immutable";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url");
  let url: URL;
  try {
    url = new URL(raw ?? "");
  } catch {
    return new Response("Bad url", { status: 400 });
  }
  if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname)) {
    return new Response("Host not allowed", { status: 403 });
  }
  const rawSize = req.nextUrl.searchParams.get("size");
  const size = ART_SIZES.find((s) => String(s) === rawSize);
  if (rawSize !== null && !size) return new Response("Bad size", { status: 400 });

  const upstream = await fetch(url, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return new Response("Upstream error", { status: upstream.status || 502 });
  }
  if (size) {
    let art: Buffer;
    try {
      art = await sharp(await upstream.arrayBuffer())
        .autoOrient()
        .resize(size, size, { fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#fff" })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      return new Response("Couldn't resize image", { status: 502 });
    }
    return new Response(new Uint8Array(art), {
      headers: { "Content-Type": "image/webp", "Cache-Control": CACHE_CONTROL },
    });
  }
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": CACHE_CONTROL,
    },
  });
}
