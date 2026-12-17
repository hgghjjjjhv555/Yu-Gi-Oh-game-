import { CARDS } from '../ocgcore/catalog';
import { cardImagePasscode } from '../data/cardImages';
import { cardArtworkUrl } from './animeCard';

/** Every unique official full-card image currently addressable by the playable catalog. */
export function cardArtworkSources(): string[] {
  return [...new Set(CARDS
    .map(card => cardImagePasscode(card.id))
    .filter((passcode): passcode is string => !!passcode)
    .map(passcode => cardArtworkUrl(passcode)))];
}
