import traced from './reference-assets/traced-artwork.json' with {type:'json'};
// Corner illustrations, all upright: the board rotates them onto each corner's
// diagonal. The officer, GO and car are traced by
// scripts/trace-standalone-artwork.py; the jail window is drawn here.
const uri=svg=>`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const OFFICER=uri(traced.officer),GO_LETTERING=uri(traced.go),PARKING_CAR=uri(traced.parking);
export const JAIL_WINDOW=uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><g stroke="#000000" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="56" width="348" height="288" rx="8" fill="#ffffff" stroke-width="16"/>${[110,200,290].map(x=>`<path d="M${x} 48V352" fill="none" stroke-width="18"/>`).join('')}</g></svg>`);
