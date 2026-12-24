import {ORIGINAL_ARTWORK,ARTWORK_NAMES} from './reference-assets/artwork.js';
import board from './reference-assets/board.json' with {type:'json'};
import {JAIL_WINDOW,OFFICER,GO_LETTERING,PARKING_CAR} from './cornerArtwork.js';
// These PSD extracts have opaque black areas where they should be transparent.
// The source board has its own intact copies; anywhere else, use clean versions.
export const SPACE_ARTWORK={...ORIGINAL_ARTWORK,go:GO_LETTERING,parking:PARKING_CAR,chance:board.art['7'][0].src,jail:JAIL_WINDOW,police:OFFICER,jailRedrawn:JAIL_WINDOW,policeRedrawn:OFFICER};
export const SPACE_ARTWORK_NAMES={...ARTWORK_NAMES,jailRedrawn:'Office window, redrawn',policeRedrawn:'Go to office officer, redrawn'};
// Drawn upright, unlike the PSD extracts, which keep their angle on the board.
export const isUprightArtwork=key=>['go','parking','jail','police','jailRedrawn','policeRedrawn'].includes(key);
