/// <reference types="vite/client" />

/** Whether the complete local card-face and Field Mat artwork pack is present at build time. */
declare const __LOCAL_CARD_ARTWORK__: boolean;

/** The game's version, taken from package.json at build time (see vite.config.ts). */
declare const __APP_VERSION__: string;

/** External telemetry and IP-based location detection are disabled unless explicitly enabled by the deployment. */
interface ImportMetaEnv {
  readonly VITE_ENABLE_SENTRY?: string;
  readonly VITE_ENABLE_IP_GEOLOCATION?: string;
  /** Expose the Phaser instance only in dedicated production-browser E2E builds. */
  readonly VITE_BROWSER_E2E?: string;
  /** Build a local-only app: no Multiplayer entry, external community links or streamed music. */
  readonly VITE_OFFLINE_ONLY?: string;
  /** Android APK build: use the plain JSON asset name after AAPT packaging. */
  readonly VITE_ANDROID_APK?: string;
}
