/** Lightweight field-art manifest; kept separate so Settings does not import the duel's GLSL shaders. */
const FIELD_ARTWORK_BASE = `${import.meta.env?.BASE_URL ?? '/'}card-artwork/field/`;
const baseUrl = () => typeof location === 'undefined' ? 'https://localhost/' : location.href;

export const FIELD_ARTWORK_PASSCODES = ["10080320","11102908","1801154","18161786","19384334","2084239","22702055","23424603","28120197","295517","34487429","35956022","36099620","42015635","47355498","47596607","48179391","50913601","52518793","53527835","54306223","56433456","56594520","59197169","60946968","63035430","69296555","73206827","75041269","75782277","80921533","81777047","82999629","86318356","87430998","94585852"] as const;
export const fieldArtworkUrl = (passcode: string) => new URL(`${FIELD_ARTWORK_BASE}${passcode}.jpg`, baseUrl()).href;
export const fieldArtworkSources = () => FIELD_ARTWORK_PASSCODES.map(fieldArtworkUrl);
