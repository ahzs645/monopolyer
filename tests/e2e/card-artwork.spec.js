import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
import {createBoard} from '../../src/model.js';
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0Z" fill="#12ab56"/></svg>';
async function ready(page,board=createBoard('over-the-edge')){await page.addInitScript(b=>{if(localStorage.getItem('monopolyer.design.v1'))return;localStorage.setItem('monopolyer.design.v1',JSON.stringify(b));sessionStorage.setItem('monopolyer.advanced','1');sessionStorage.setItem('monopolyer.editor','1');},board);await page.goto('./');await expect(page.getByText('Saved on this device',{exact:true})).toBeVisible();}
const pick=async(page,id)=>{await page.getByRole('navigation',{name:'Editor sections'}).getByRole('button',{name:'Spaces',exact:true}).click();await page.getByLabel('Choose a space',{exact:true}).selectOption(String(id));};
const deed=(page,name)=>page.getByLabel(`${name} Photoshop deed layout`,{exact:true});
async function save(page,label){const pending=page.waitForEvent('download');await page.getByRole('button',{name:label}).click();return readFile(await (await pending).path());}
test('a card can have its own icon or upload while its board space stays the same',async({page,context})=>{
 await ready(page);await pick(page,5);await page.getByRole('button',{name:'Property deeds',exact:true}).click();
 const card=deed(page,'Parking Lot A');await expect(card.locator('[data-deed-source-artwork="parkingSign"]')).toHaveCount(1);
 const source=page.getByRole('group',{name:'Card artwork source',exact:true});await expect(source).toHaveCount(0);await page.getByRole('button',{name:'Choose for the card',exact:true}).click();
 await expect(card.locator('[data-deed-source-artwork="parkingSign"]')).toHaveCount(1);
 await page.getByLabel('Original illustration for the card',{exact:true}).selectOption('parking');await expect(card.locator('[data-deed-source-artwork="parking"]')).toHaveCount(1);
 await source.getByRole('button',{name:/^Icon/}).click();await page.getByRole('button',{name:'Use heart icon on the card',exact:true}).click();await expect(card.locator('[data-deed-icon="FaHeart"]')).toHaveCount(1);
 await page.getByLabel('Card icon color',{exact:true}).fill('#be2255');await expect(card.locator('[data-deed-icon="FaHeart"]')).toHaveAttribute('fill','#be2255');
 await source.getByRole('button',{name:/^Your artwork/}).click();await page.getByLabel('Upload card artwork',{exact:true}).setInputFiles({name:'lot.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg)});
 const uploaded=async p=>decodeURIComponent(await deed(p,'Parking Lot A').locator('image[href^="data:image/svg"]').first().getAttribute('href'));expect(await uploaded(page)).toContain('#12ab56');
 await page.getByRole('button',{name:'The board',exact:true}).click();await expect(page.locator('.board-wrap [data-space-icon="5"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Share design',exact:true}).click();const url=await page.getByLabel('Your share link',{exact:true}).inputValue(),copy=await context.newPage();await copy.goto(url);await pick(copy,5);await copy.getByRole('button',{name:'Property deeds',exact:true}).click();expect(await uploaded(copy)).toContain('#12ab56');
 await copy.getByRole('button',{name:'Get print files',exact:true}).click();for(const label of [/^Property deeds 28/,/^Vector property deeds/])expect((await save(copy,label)).subarray(0,4).toString()).toBe('%PDF');
 const project=JSON.parse(await save(copy,/^Editable project/));expect(project.tiles[5].artwork).toBe('parkingSign');expect(project.tiles[5].cardArt.customArtwork.name).toBe('lot.svg');
 await pick(copy,5);await copy.getByRole('button',{name:'Same as the space',exact:true}).click();await copy.getByRole('button',{name:'Property deeds',exact:true}).click();await expect(deed(copy,'Parking Lot A').locator('[data-deed-source-artwork="parkingSign"]')).toHaveCount(1);
});
test('uploaded card images print, and imported card SVGs are cleaned',async({page})=>{
 await ready(page);await pick(page,28);await page.getByRole('button',{name:'Choose for the card',exact:true}).click();await page.getByRole('group',{name:'Card artwork source',exact:true}).getByRole('button',{name:/^Your artwork/}).click();
 const png=new PNG({width:40,height:20});for(let i=0;i<png.data.length;i+=4)png.data.set([15,210,130,255],i);await page.getByLabel('Upload card artwork',{exact:true}).setInputFiles({name:'shop.png',mimeType:'image/png',buffer:PNG.sync.write(png)});await page.getByRole('button',{name:'Property deeds',exact:true}).click();await expect(deed(page,'Bookstore').locator('image[href^="data:image/png"]').first()).toBeVisible();
 await page.getByRole('button',{name:'Get print files',exact:true}).click();expect((await save(page,/^Property deeds 28/)).subarray(0,4).toString()).toBe('%PDF');
 const unsafe=createBoard('over-the-edge');unsafe.tiles[12].cardArt={artwork:'none',icon:'star',color:'#000000',customArtwork:{kind:'svg',name:'x.svg',data:svg.replace('<path','<script>alert(1)</script><path onclick="alert(1)"')}};
 await page.getByLabel('Import project file',{exact:true}).setInputFiles({name:'p.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(unsafe))});await pick(page,12);await page.getByRole('button',{name:'Property deeds',exact:true}).click();
 const href=decodeURIComponent(await deed(page,'Student Services').locator('image[href^="data:image/svg"]').first().getAttribute('href'));expect(href).toContain('#12ab56');expect(href).not.toMatch(/script|onclick/);
});
