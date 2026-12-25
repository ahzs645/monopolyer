import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createBoard} from '../../src/model.js';
import {SPACE_ARTWORK as ART} from '../../src/spaceArtworks.js';
async function ready(page,board){await page.addInitScript(b=>{localStorage.setItem('monopolyer.design.v1',JSON.stringify(b));sessionStorage.setItem('monopolyer.advanced','1');sessionStorage.setItem('monopolyer.editor','1');},board);await page.goto('./');await expect(page.getByText('Saved on this device',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Spaces',exact:true}).click();}
const corner=(page,id)=>page.locator(`.board-wrap .game-board [data-redrawn-corner="${id}"]`);
// Interior of each corner's artwork square, inside its border lines.
const SQUARES={10:[237,5205,803,5768],30:[5197,11,5989,793]};
async function expectInside(page,id){
 // Text boxes include empty space above and below capitals; measure the capitals.
 const boxes=await corner(page,id).evaluate(g=>{const inverse=g.ownerSVGElement.getScreenCTM().inverse();return [...g.querySelectorAll('[data-rotation="45"] text,[data-rotation="225"] text,[data-space-icon]')].flatMap(el=>{const b=el.getBBox(),m=inverse.multiply(el.getScreenCTM()),text=el.localName==='text',size=text?Number(el.getAttribute('font-size')):0,y=text?Number(el.getAttribute('y')):b.y+b.height,top=text?y-size*.75:b.y;return [[b.x,top],[b.x+b.width,top],[b.x,y],[b.x+b.width,y]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x,p.y];});});});
 const [l,t,r,b]=SQUARES[id];expect(boxes.length).toBeGreaterThanOrEqual(12);for(const [x,y] of boxes){expect(x).toBeGreaterThan(l);expect(x).toBeLessThan(r);expect(y).toBeGreaterThan(t);expect(y).toBeLessThan(b);}
}
test('the jail and go-to-jail corners are redrawn, linked and stay inside their squares',async({page})=>{
 await ready(page,createBoard('over-the-edge'));const pick=id=>page.getByLabel('Choose a space',{exact:true}).selectOption(String(id)),name=page.getByLabel('Space name',{exact:true});
 await expect(corner(page,10).getByLabel('PRESIDENT’S OFFICE',{exact:true})).toHaveCount(1);await expect(corner(page,30).getByLabel('PRESIDENT’S OFFICE',{exact:true})).toHaveCount(1);
 await page.evaluate(()=>document.fonts.ready);for(const id of [10,30])await expectInside(page,id);
 await pick(10);await expect(page.getByText('Linked: “Go to President’s Office” follows the name of space 10.')).toBeVisible();
 for(const value of ['Jail','Office of the Vice Provost Student Affairs']){await name.fill(value);await expect(corner(page,30).getByLabel(value.toUpperCase(),{exact:true})).toHaveCount(1);for(const id of [10,30])await expectInside(page,id);}
 await pick(30);await expect(name).toHaveValue('Go to Office of the Vice Provost Student Affairs');await name.fill('Go to Detention');await pick(10);await name.fill('Library');await expect(corner(page,30).getByLabel('DETENTION',{exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:'Get print files',exact:true}).click();
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:/^Vector SVG board/}).click();const svg=await readFile(await (await pending).path(),'utf8');expect(svg).not.toMatch(/<image\b/);expect(svg.match(/data-redrawn-corner=/g)).toHaveLength(2);
});
test('redrawn corner art and uploaded SVGs export on transport deeds',async({page})=>{
 const board=createBoard('over-the-edge');board.tiles[5].artwork='policeRedrawn';board.tiles[15].artwork='jail';for(const [id,art] of [[12,'go'],[28,'parking'],[35,'chance']])board.tiles[id].artwork=art;board.tiles[25].customArtwork={kind:'svg',name:'logo.svg',data:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0Z" fill="#123456"/></svg>'};await ready(page,board);
 await page.getByRole('button',{name:'Property deeds',exact:true}).click();await page.getByRole('button',{name:'Show all deeds',exact:true}).click();await expect(page.locator('.template-card [data-deed-source-artwork="policeRedrawn"]')).toHaveCount(1);
 await page.getByRole('button',{name:'Get print files',exact:true}).click();
 for(const label of [/^Property deeds 28/,/^Vector property deeds/,/^Vector print-shop board/]){const pending=page.waitForEvent('download');await page.getByRole('button',{name:label}).click();expect((await readFile(await (await pending).path())).subarray(0,4).toString()).toBe('%PDF');}
});
test('illustrations reused on other spaces have transparent backgrounds',async({page})=>{
 await page.goto('./');const corners=await page.evaluate(async art=>Object.fromEntries(await Promise.all(Object.entries(art).map(async([key,src])=>{const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas');c.width=c.height=200;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,200,200);return [key,[[0,0],[199,0],[0,199],[199,199]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3])];}))),ART);
 for(const key of ['go','parking','chance','jail','police','information','book'])expect(corners[key],key).toEqual([0,0,0,0]);
});
test('parking, Student Services and Bookstore cards show their own spaces’ illustrations upright',async({page})=>{
 await ready(page,createBoard('over-the-edge'));await page.getByRole('button',{name:'Property deeds',exact:true}).click();await page.getByRole('button',{name:'Show all deeds',exact:true}).click();
 for(const [name,art] of [['Parking Lot A','parkingSign'],['Parking Lot B','parkingSign'],['Parking Lot C','parkingSign'],['Residence Parking Lot','parkingSign'],['Student Services','information'],['Bookstore','book']])await expect(page.getByLabel(`${name} Photoshop deed layout`,{exact:true}).locator('[data-deed-source-artwork]')).toHaveAttribute('data-deed-source-artwork',art);
 const ink=await page.evaluate(async art=>{const read=async(src,w,h)=>{const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);const d=ctx.getImageData(0,0,w,h).data;return (x0,y0,x1,y1)=>{let n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)n+=d[(y*w+x)*4+3]>127;return n/((x1-x0)*(y1-y0));};};const sign=await read(art.information,66,66),book=await read(art.book,100,56);return {dot:sign(31,11,35,15),gap:sign(31,18,35,19),stem:sign(33,30,36,44),spineTop:book(49,10,51,30),bottomLeft:book(0,46,8,56),topLeft:book(0,0,8,10)};},ART);
 expect(ink.dot).toBe(0);expect(ink.gap).toBe(1);expect(ink.stem).toBe(0);expect(ink.spineTop).toBeGreaterThan(.5);expect(ink.bottomLeft).toBeGreaterThan(ink.topLeft);
 await page.getByRole('button',{name:'Get print files',exact:true}).click();const pending=page.waitForEvent('download');await page.getByRole('button',{name:/^Property deeds 28/}).click();const pdf=(await readFile(await (await pending).path())).toString('latin1');expect(pdf.startsWith('%PDF')).toBe(true);expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(4);
});
