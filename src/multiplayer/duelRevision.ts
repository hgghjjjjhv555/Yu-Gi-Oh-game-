import { fetchAndReadWithTimeout } from '../fetchWithTimeout';

const REVISION_FILE = 'ocgcore/duel.revision';
const REVISION_FORMAT = /^3-[a-f0-9]{64}$/i;

/** Fetch the fingerprint of the exact trimmed duel bundle, including catalog, overrides and text inputs. */
export async function fetchDuelRevision(baseUrl: string, timeoutMs = 15_000): Promise<string> {
  const { response, value } = await fetchAndReadWithTimeout(
    `${baseUrl}${REVISION_FILE}`,
    { cache: 'no-store' },
    timeoutMs,
    async response => {
      if (!response.ok) {
        try { await response.body?.cancel(); } catch { /* best-effort release for non-success responses */ }
        return '';
      }
      return (await response.text()).trim();
    },
  );
  if (!response.ok || !REVISION_FORMAT.test(value)) {
    throw new Error('The duel data revision is missing or invalid. Reload the same deployment before playing online.');
  }
  return value;
}
