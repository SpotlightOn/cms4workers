/**
 * The stylesheet and the script of a page are loaded as text with `?raw`, so
 * the Worker can serve them itself.
 */
declare module "*?raw" {
  const content: string;
  export default content;
}

/** Stylesheets of the client bundle; they are imported for their side effect. */
declare module "*.css";

/** Injected from package.json by scripts/build-client.ts. */
declare const __APP_VERSION__: string;
