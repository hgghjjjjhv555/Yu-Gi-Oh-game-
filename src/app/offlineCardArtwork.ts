import { CARDS } from '../ocgcore/catalog';
import { TOKENS } from '../data/cards';
import { YGO_CATALOG } from '../data/ygoCatalog';
import { cardImagePasscode } from '../data/cardImages';
import { FIELD_MATS } from '../ui/fieldMat';

export type OfflineArtworkKind = 'full' | 'cropped';
export type OfflineArtworkItem = { type: OfflineArtworkKind; passcode: string };
export type OfflineArtworkStatus = { full: number; cropped: number };
export type OfflineArtworkProgress = {
  completed: number;
  total: number;
  saved: number;
  skipped: number;
  failed: number;
  passcode?: string;
};

const normalize = (value: string | number | undefined): string | null => {
  if (value === undefined || value === '') return null;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number <= 0) return null;
  const passcode = String(number);
  return /^\d{1,10}$/.test(passcode) ? passcode : null;
};

export function getOfflineArtworkInventory(): OfflineArtworkItem[] {
  const full = new Set<string>();
  const addCard = (id: string) => {
    const passcode = normalize(cardImagePasscode(id) ?? undefined);
    if (passcode) full.add(passcode);
  };

  for (const card of CARDS) addCard(card.id);
  for (const card of Object.values(TOKENS)) addCard(card.id);
  for (const card of YGO_CATALOG) addCard(`ygo_${card.code}`);

  const cropped = new Set<string>();
  for (const field of Object.values(FIELD_MATS)) {
    const passcode = normalize((field as { passcode?: string }).passcode);
    if (passcode) cropped.add(passcode);
  }

  return [
    ...[...full].sort((a, b) => Number(a) - Number(b)).map(passcode => ({ type: 'full' as const, passcode })),
    ...[...cropped].sort((a, b) => Number(a) - Number(b)).map(passcode => ({ type: 'cropped' as const, passcode })),
  ];
}

function currentController(): ServiceWorker {
  const controller = navigator.serviceWorker?.controller;
  if (!controller) throw new Error('The offline storage worker is not ready. Close and reopen the game, then try again.');
  return controller;
}

function exchange<T>(message: Record<string, unknown>, timeoutMs = 15000): Promise<T> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => {
      channel.port1.close();
      reject(new Error('The local artwork store did not respond. Reopen the game and retry.'));
    }, timeoutMs);
    channel.port1.onmessage = event => {
      window.clearTimeout(timer);
      channel.port1.close();
      const data = event.data as T & { error?: string };
      if (data && typeof data === 'object' && 'error' in data && data.error) {
        reject(new Error(data.error));
      } else {
        resolve(data);
      }
    };
    currentController().postMessage(message, [channel.port2]);
  });
}

export async function getOfflineArtworkStatus(): Promise<OfflineArtworkStatus> {
  return exchange<OfflineArtworkStatus>({ type: 'GET_CARD_ARTWORK_STATUS' });
}

async function cacheBatch(
  items: OfflineArtworkItem[],
  onProgress: (progress: OfflineArtworkProgress) => void,
): Promise<{ completed: number; saved: number; skipped: number; quotaExceeded: boolean; failed: Array<{ type: OfflineArtworkKind; passcode: string; error: string }> }> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => {
      channel.port1.close();
      reject(new Error('The image download batch timed out. Reopen Settings and resume; saved images will be kept.'));
    }, Math.max(30000, items.length * 3000));
    channel.port1.onmessage = event => {
      const data = event.data as {
        type: 'progress' | 'batch-done' | 'batch-error';
        completed?: number;
        saved?: number;
        skipped?: number;
        failed?: Array<{ type: OfflineArtworkKind; passcode: string; error: string }>;
        completed?: number;
        quotaExceeded?: boolean;
        passcode?: string;
        error?: string;
      };
      if (data.type === 'progress') {
        onProgress({
          completed: data.completed ?? 0,
          total: items.length,
          saved: data.saved ?? 0,
          skipped: data.skipped ?? 0,
          failed: data.failed?.length ?? 0,
          passcode: data.passcode,
        });
        return;
      }
      window.clearTimeout(timer);
      channel.port1.close();
      if (data.type === 'batch-error') reject(new Error(data.error || 'The image download batch failed.'));
      else resolve({ completed: data.completed ?? items.length, saved: data.saved ?? 0, skipped: data.skipped ?? 0, quotaExceeded: data.quotaExceeded === true, failed: data.failed ?? [] });
    };
    currentController().postMessage({
      type: 'PROVISION_CARD_ARTWORK_BATCH',
      items,
    }, [channel.port2]);
  });
}

/**
 * Downloads images only after the player explicitly starts this operation.
 * The service worker caches opaque no-CORS image responses under same-origin paths;
 * normal gameplay then reads only those local paths and works without Internet.
 */
export async function provisionOfflineArtwork(
  onProgress: (progress: OfflineArtworkProgress) => void,
): Promise<{ status: OfflineArtworkStatus; failed: Array<{ type: OfflineArtworkKind; passcode: string; error: string }> }> {
  if (!navigator.onLine) throw new Error('Connect to the Internet once to download the card images.');
  const inventory = getOfflineArtworkInventory();
  let completed = 0;
  const failed: Array<{ type: OfflineArtworkKind; passcode: string; error: string }> = [];

  // Keep each worker message short; mobile browsers can suspend long-running workers between batches.
  const batchSize = 20;
  for (let offset = 0; offset < inventory.length; offset += batchSize) {
    const batch = inventory.slice(offset, offset + batchSize);
    const result = await cacheBatch(batch, progress => {
      onProgress({
        ...progress,
        completed: completed + progress.completed,
        total: inventory.length,
      });
    });
    completed += result.completed;
    failed.push(...result.failed);
    const status = await getOfflineArtworkStatus();
    onProgress({
      completed,
      total: inventory.length,
      saved: status.full + status.cropped,
      skipped: 0,
      failed: failed.length,
    });
    if (result.quotaExceeded) break;
  }

  return { status: await getOfflineArtworkStatus(), failed };
}
