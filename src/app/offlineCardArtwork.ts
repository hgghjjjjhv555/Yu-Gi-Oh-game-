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
