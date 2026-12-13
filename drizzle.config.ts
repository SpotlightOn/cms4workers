import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit configuration.
 *
 * The schema is the one the Better Auth CLI writes plus the tables of the app,
 * `generate` turns it into the SQL files that `cf d1 migrations apply`
 * runs.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: ["./src/db/schema.ts", "./src/db/app-schema.ts"],
  out: "./drizzle",
});
