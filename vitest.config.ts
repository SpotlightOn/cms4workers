import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig(async () => {
  // The migrations live next to the schema, in the folder the Worker reads.
  const migrations = await readD1Migrations({ projectPath: ".", migrationsDir: "drizzle" });

  return {
    plugins: [
      cloudflareTest({
        config: "./cloudflare.config.ts",
        miniflare: {
          r2Buckets: ["MEDIA_R2"],
          bindings: {
            /** The sign-up secret; the tests never talk to a real deployment. */
            BETTER_AUTH_SECRET: "test-secret-for-the-vitest-run",
            /** The address that gets the admin role in the tests. */
            ADMIN_EMAILS: "root@example.com",
            /** The test keys of Turnstile: the check always passes. */
            TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
            TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
            /** No mail server: the tests write the mails to the log. */
            SMTP_HOST: "",
            SMTP_USER: "",
            SMTP_PASSWORD: "",
            /** The migrations, applied by the setup file. */
            TEST_MIGRATIONS: migrations,
          },
        },
      }),
    ],
    test: {
      /** The Worker imports its stylesheet as text (`?raw`); Vitest stubs CSS unless it is on. */
      css: true,
      setupFiles: ["./test/apply-migrations.ts"],
      /** The browser tests of the editor live in `e2e/` and run with Playwright. */
      include: ["test/**/*.test.{ts,tsx}"],
    },
  };
});
