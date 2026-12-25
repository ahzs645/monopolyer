import {ORIGINAL_ARTWORK,ARTWORK_NAMES} from './reference-assets/artwork.js';
import board from './reference-assets/board.json' with {type:'json'};
import {JAIL_WINDOW,OFFICER,GO_LETTERING,PARKING_CAR,BOOK,INFORMATION,PARKING_SIGN} from './illustrations.js';
// Some PSD extracts have opaque black areas, or keep the angle they have on the
// board. The source board has its own intact copies; anywhere else, use these
// clean, upright versions.
export const SPACE_ARTWORK={...ORIGINAL_ARTWORK,go:GO_LETTERING,parking:PARKING_CAR,chance:board.art['7'][0].src,jail:JAIL_WINDOW,police:OFFICER,jailRedrawn:JAIL_WINDOW,policeRedrawn:OFFICER,book:BOOK,information:INFORMATION,parkingSign:PARKING_SIGN};
export const SPACE_ARTWORK_NAMES={...ARTWORK_NAMES,jailRedrawn:'Office window, redrawn',policeRedrawn:'Go to office officer, redrawn'};
