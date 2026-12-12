import { bindings, defineConfig } from "cf/config";

/**
 * The Worker of the CMS. Bindings and settings of the deployment; the build
 * settings of Vite live in `vite.config.ts`.
 */
export default defineConfig({
  worker: {
    name: "celld-cms",
    entrypoint: "src/index.ts",
    compatibilityDate: "2026-11-08",
    env: {
      DB: bindings.d1({ name: "celld-cms-db", id: "3244e057-dd69-42ce-a74a-5dc470120cdd" }),
      // Enable R2 in the Cloudflare dashboard, create a bucket, then set its name here.
      // Keep the name until the local R2 data is moved: the local dev store is keyed by it.
      MEDIA_R2: bindings.r2({ name: "celld-homo-media" }),
      SETTINGS: bindings.kv({ id: "ba6e8274b189409baca1e9d24af36a44" }),
      IMAGE_TRANSFORMATIONS: bindings.text("0"),
    },
  },
});
