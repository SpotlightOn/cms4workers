import { Hono } from "hono";
import { sessionMiddleware } from "./lib/auth/context";
import { cspMiddleware } from "./lib/middleware/csp";
import { csrfMiddleware } from "./lib/middleware/csrf";
import { checkRateLimit, rateLimitKey } from "./lib/rate-limit";
import { authHandler } from "./web/api/auth";
import { registerPages } from "./web";
import { errorHandler } from "./web/error";
import type { AppEnv } from "./types";

/**
 * Composition root. Add middleware here, then mount the pages; the pages stay
 * unaware of each other.
 */
const app = new Hono<AppEnv>();

/**
 * The auth API: sign-up, sign-in, sign-out and the session endpoints.
 *
 * It stands before the session middleware: the handler resolves the session
 * itself, and the pages are the ones that need it in the header.
 */
app.use("/api/auth/*", async (c, next) => {
  if (c.req.method !== "POST") return next();
  const rate = await checkRateLimit(c.env, rateLimitKey("auth", c.req.header("cf-connecting-ip")), {
    limit: 20,
    windowSeconds: 600,
  });
  if (!rate.allowed) {
    return c.json({ error: "Too many requests. Please try again later." }, 429, {
      "Retry-After": String(rate.retryAfter),
    });
  }
  await next();
});
app.all("/api/auth/*", authHandler);

/** Resolves the session of the request; the header shows the user menu from it. */
app.use("*", sessionMiddleware);

/**
 * Default cache and security headers. They are applied after the handler so
 * that a raw `Response` return gets them too; a route that set its own header
 * keeps it.
 */
app.use("*", async (c, next) => {
  try {
    await next();
  } finally {
    const headers = c.res.headers;
    if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", c.get("session") ? "private, no-cache" : "public, max-age=0, must-revalidate");
    }
    if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
    if (!headers.has("Referrer-Policy")) headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
});

/** Sets the content security policy of the pages. */
app.use("*", cspMiddleware);
/** Blocks cross-site state-changing requests. */
app.use("*", csrfMiddleware);

registerPages(app);

app.onError(errorHandler);

export default app;
