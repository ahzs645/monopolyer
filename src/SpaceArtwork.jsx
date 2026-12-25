import React,{useState} from 'react';
import {Check} from 'lucide-react';
import {ICONS,cardTile,pickCardArt} from './model';
import {SvgIcon} from './Board';
import {IconPicker} from './original/IconPicker';
import {ICON_COMPONENTS,originalArtwork} from './spaceIcons';
import {SPACE_ARTWORK_NAMES} from './spaceArtworks';
import {ArtworkInput} from './ArtworkInput';

// A space shows exactly one artwork source: uploaded artwork wins, then an
// original illustration, then a vector icon.
export const artworkMode=tile=>tile.customArtwork?'upload':tile.artwork&&tile.artwork!=='none'?'original':'icon';
const MODES=[['original','Original art'],['icon','Icon'],['upload','Your artwork']];
const iconName=name=>name.replace(/^Fa/,'').replace(/([a-z])([A-Z])/g,'$1 $2');

// Switching tabs only browses; the space changes when a choice is made.
export function SpaceArtwork({board,tile,onChange,onNotice,card=false}){
 const active=artworkMode(tile),[mode,setMode]=useState(active);
 const update=patch=>onChange(t=>({...t,...patch}));
 const iconOnly={artwork:'none',customArtwork:undefined};
 const current=active==='upload'?tile.customArtwork.name:active==='original'?SPACE_ARTWORK_NAMES[tile.artwork]||tile.artwork:tile.faIcon?iconName(tile.faIcon):tile.icon;
 const fallbackArt=originalArtwork(board,tile.id);
 return <section className="field space-artwork" aria-label={card?'Card artwork':'Space artwork'}>
  <span>{card?'Card artwork':'Space artwork'}</span>
  <div className="segmented artwork-source" role="group" aria-label={card?'Card artwork source':'Artwork source'}>{MODES.map(([id,label])=><button key={id} type="button" className={mode===id?'active':''} aria-pressed={mode===id} onClick={()=>setMode(id)}>{label}{active===id&&<Check size={14} aria-label="in use"/>}</button>)}</div>
  <p className="artwork-status">On the {card?'card':'board'}: <strong>{MODES.find(([id])=>id===active)[1]} · {current}</strong></p>
  {mode==='original'&&<label className="artwork-control"><span>Original PSD illustration</span><select aria-label={card?'Original illustration for the card':'Original PSD illustration'} value={active==='original'?tile.artwork:''} onChange={e=>update({artwork:e.target.value,customArtwork:undefined})}>{active!=='original'&&<option value="" disabled>Choose an illustration…</option>}{Object.entries(SPACE_ARTWORK_NAMES).map(([key,name])=><option key={key} value={key}>{name}{!card&&key===fallbackArt?' · this space’s original':''}</option>)}</select></label>}
  {mode==='icon'&&<>
   <div className="icon-picker" role="group" aria-label={card?'Card icon':'Space icon'}>{ICONS.map(icon=>{const on=active==='icon'&&!tile.faIcon&&tile.icon===icon;return <button type="button" title={icon} aria-label={`Use ${icon} icon${card?' on the card':''}`} aria-pressed={on} className={on?'selected':''} key={icon} onClick={()=>update({icon,faIcon:undefined,...iconOnly})}><SvgIcon name={icon} size={21}/></button>;})}</div>
   <div className="icon-search-row"><IconPicker ariaLabel={card?'Choose another card icon':'Choose another space icon'} value={tile.faIcon||ICON_COMPONENTS[tile.icon]} containerStyles={{left:0,top:48,width:'min(340px, 74vw)',maxHeight:320,gap:4}} onChange={faIcon=>update({faIcon,...iconOnly})}/><p><strong>Search all icons</strong><small>{active==='icon'&&tile.faIcon?`Using ${iconName(tile.faIcon)}`:'Font Awesome · type to filter'}</small></p></div>
   {tile.kind!=='event'&&<label className="color-field"><input aria-label={card?'Card icon color':'Icon color'} type="color" value={tile.color} onChange={e=>update({color:e.target.value,...(active==='icon'?{}:iconOnly)})}/><span><strong>Icon color</strong><small>{tile.color.toUpperCase()}</small></span></label>}
  </>}
  {mode==='upload'&&<ArtworkInput value={tile.customArtwork} onChange={art=>update({customArtwork:art})} onNotice={onNotice} noun={card?'card':'space'}/>}
 </section>;
}

// Transport and utility cards follow their space unless given their own picture.
export function CardArtworkChoice({tile,onChange,...props}){
 const own=!!tile.cardArt;
 return <><section className="field space-artwork" aria-label="Card picture"><span>Card picture</span>
  <div className="segmented artwork-source" role="group" aria-label="Card picture source">
   <button type="button" className={own?'':'active'} aria-pressed={!own} onClick={()=>onChange(({cardArt,...t})=>t)}>Same as the space</button>
   <button type="button" className={own?'active':''} aria-pressed={own} onClick={()=>!own&&onChange(t=>({...t,cardArt:pickCardArt(t)}))}>Choose for the card</button>
  </div>{!own&&<p className="artwork-status">The card shows the same picture as its board space.</p>}</section>
  {own&&<SpaceArtwork {...props} card tile={cardTile(tile)} onChange={fn=>onChange(t=>({...t,cardArt:pickCardArt(fn(cardTile(t)))}))}/>}
 </>;
}
