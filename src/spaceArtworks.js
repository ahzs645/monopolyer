import {ORIGINAL_ARTWORK,ARTWORK_NAMES} from './reference-assets/artwork';
import {JAIL_WINDOW,OFFICER} from './cornerArtwork';
// The PSD extracts of the jail window and officer have opaque black areas, so
// they are only usable inside the source board. Anywhere else they are redrawn.
export const SPACE_ARTWORK={...ORIGINAL_ARTWORK,jail:JAIL_WINDOW,police:OFFICER,jailRedrawn:JAIL_WINDOW,policeRedrawn:OFFICER};
export const SPACE_ARTWORK_NAMES={...ARTWORK_NAMES,jailRedrawn:'Office window, redrawn',policeRedrawn:'Go to office officer, redrawn'};
