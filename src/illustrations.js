import traced from './reference-assets/traced-artwork.json' with {type:'json'};
// Illustrations drawn upright; the board rotates them to suit each space. The
// officer, GO, car and book are traced by scripts/trace-standalone-artwork.py,
// the information sign is its source vector, and the jail window is drawn here.
const uri=svg=>`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const OFFICER=uri(traced.officer),GO_LETTERING=uri(traced.go),PARKING_CAR=uri(traced.parking),BOOK=uri(traced.book);
export const INFORMATION=uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66" width="264" height="264"><path d="M33,1C15.3,1,1,15.3,1,33s14.3,32,32,32s32-14.3,32-32S50.7,1,33,1z M33,9c2.2,0,4,1.8,4,4s-1.8,4-4,4s-4-1.8-4-4S30.8,9,33,9z M43,53H23v-8h6V28h-4v-8h7.9H37v25h6V53z"/></svg>');
export const JAIL_WINDOW=uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><g stroke="#000000" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="56" width="348" height="288" rx="8" fill="#ffffff" stroke-width="16"/>${[110,200,290].map(x=>`<path d="M${x} 48V352" fill="none" stroke-width="18"/>`).join('')}</g></svg>`);
