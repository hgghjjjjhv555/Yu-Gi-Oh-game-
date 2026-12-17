import { CARDS } from '../ocgcore/catalog';
import { cardImagePasscode } from '../data/cardImages';
import { cardArtworkUrl } from './animeCard';
import { fieldArtworkSources } from './fieldArtworkCatalog';

/** Every unique official full-card image currently addressable by the playable catalog. */
export function cardArtworkSources(): string[] {
  return [...new Set(CARDS
    .map(card => cardImagePasscode(card.id))
    .filter((passcode): passcode is string => !!passcode)
    .map(passcode => cardArtworkUrl(passcode)))];
}

/** Full offline pack: all playable card faces plus the cropped field-card artwork used by the duel mat. */
export function cardArtworkPackSources(): string[] {
  return [...new Set([...cardArtworkSources(), ...fieldArtworkSources()])];
}
