import type { Route } from "./route";
import { findMediaFile } from "./admin/media/backend";

/**
 * Types a browser may render inline. An uploaded document is never one of
 * them: the bytes come from a visitor, so they may not run as a document of
 * this origin.
 */
const inlineMediaTypes = new Set([
  "image/avif",
  "image/bmp",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
]);

/** `/media/file/:key` - streams a file from R2; pages embed it publicly. */
export const mediaFileRoute: Route = {
  path: "/media/file/:key",
  handler: async (c) => {
    let key: string;
    try {
      key = decodeURIComponent(c.req.param("key") ?? "");
    } catch {
      return c.notFound();
    }
    const found = await findMediaFile(c.env, key);
    if (!found) {
      return c.notFound();
    }
    const stored = (found.file.httpMetadata?.contentType ?? found.row.mime ?? "").toLowerCase();
    const inline = inlineMediaTypes.has(stored);
    const headers = new Headers();
    headers.set("Content-Type", inline ? stored : "application/octet-stream");
    headers.set("Content-Disposition", inline ? "inline" : "attachment");
    headers.set("X-Content-Type-Options", "nosniff");
    // An SVG or another document opened directly must not run script.
    headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    return new Response(found.file.body, { headers });
  },
};
