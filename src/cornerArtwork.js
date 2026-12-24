// Vector redraws of the jail window and the "go to" officer. Both are drawn
// upright in a 400-unit square; the board rotates them onto the corner diagonal.
const svg=body=>`data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${body}</svg>`)}`;
const bars=[110,200,290];
export const JAIL_WINDOW=svg(`<g stroke="#000000" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="56" width="348" height="288" rx="8" fill="#ffffff" stroke-width="16"/>${bars.map(x=>`<path d="M${x} 48V352" fill="none" stroke-width="18"/>`).join('')}</g>`);
export const OFFICER=svg(`<g stroke="#000000" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="#ffffff">
<path d="M306 184C296 160 303 138 320 122L350 48C356 34 378 41 374 56L352 120L366 124C381 128 379 148 364 148C381 151 378 170 362 170C376 174 372 191 356 190C355 206 347 218 336 228Z"/>
<path d="M352 120L340 118M364 148L343 145M362 170L341 167" fill="none"/>
<path d="M54 394C48 322 78 274 134 260H212L292 198L332 248L268 318V394Z" fill="#274ea1"/>
<path d="M280 190L298 176Q303 172 307 177L347 229Q351 234 346 238L329 252Q324 256 320 251L279 199Q276 194 280 190Z"/>
<path d="M134 240V262L172 314L212 262V240Z"/>
<path d="M172 314L160 288L172 274L185 288Z" fill="#000000"/>
<path d="M134 254L112 270L142 318L172 314ZM212 254L236 268L204 318L172 314Z" fill="#274ea1"/>
<path d="M172 318V394" fill="none"/>
<circle cx="112" cy="172" r="17"/><circle cx="234" cy="172" r="17"/>
<path d="M114 118V188C114 230 142 256 173 256C204 256 232 230 232 188V118Z"/>
<path d="M136 146L160 152M210 146L187 152" fill="none"/>
<path d="M172 160C186 166 195 180 185 189C180 193 170 192 166 187" fill="none" stroke-width="7"/>
<path d="M173 203C162 192 141 197 133 214C148 220 164 218 173 211C182 218 198 220 213 214C205 197 184 192 173 203Z" fill="#000000" stroke-width="4"/>
<path d="M160 232Q173 239 187 232" fill="none" stroke-width="7"/>
<path d="M106 98C78 82 80 54 112 46C144 28 202 28 234 46C266 54 268 82 240 98C204 86 142 86 106 98Z" fill="#274ea1"/>
<path d="M106 98C142 86 204 86 240 98V122C204 110 142 110 106 122Z" fill="#274ea1"/>
<path d="M104 122C142 109 204 109 242 122C236 145 110 145 104 122Z" fill="#000000"/>
<path d="M173 52L190 59C190 78 184 88 173 94C162 88 156 78 156 59Z" fill="#fde703" stroke-width="6"/></g>
<circle cx="150" cy="166" r="7"/><circle cx="198" cy="166" r="7"/><circle cx="192" cy="342" r="6" fill="#fde703"/><circle cx="192" cy="372" r="6" fill="#fde703"/>`);
