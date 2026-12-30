/** User-facing explanation for a missing OCGCore runtime bundle. */
export function duelEngineUnavailableMessage(offlineOnly: boolean): string {
  return offlineOnly
    ? 'The local duel engine package is incomplete. Restore the local OCGCore WASM and card-data files, then rebuild the offline app.'
    : "Couldn't download the duel engine. Check your internet connection and try again.";
}
