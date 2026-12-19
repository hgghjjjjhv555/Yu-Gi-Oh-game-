/// <reference types="vite/client" />

/** The game's version, taken from package.json at build time (see vite.config.ts). */
declare const __APP_VERSION__: string;

/** External telemetry and IP-based location detection are disabled unless explicitly enabled by the deployment. */
interface ImportMetaEnv {
  readonly VITE_ENABLE_SENTRY?: string;
  readonly VITE_ENABLE_IP_GEOLOCATION?: string;
}
