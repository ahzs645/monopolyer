"""Trace the standalone officer, GO, Free Parking and book illustrations to SVG paths.

  python scripts/trace-standalone-artwork.py /path/to/officer.jpg

The officer is traced from the supplied reference image. GO, the car and
the book come from the source board's own artwork, without the caption fragments beside them.
Requires Pillow, NumPy, SciPy and potracer.
"""
import base64,io,json,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np,potrace
from PIL import Image
from scipy import ndimage as nd
ROOT=Path(__file__).resolve().parents[1]
board=json.loads((ROOT/'src/reference-assets/board.json').read_text())
SCALE=3

def trace(mask,smooth):
 """Outline a full-size boolean mask, returning path data in source pixels."""
 h,w=mask.shape;big=Image.fromarray((mask*255).astype('uint8')).resize((w*SCALE,h*SCALE),Image.BICUBIC)
 solid=nd.gaussian_filter(np.asarray(big,float),smooth*SCALE)>127
 n=lambda p:f'{p.x/SCALE:.1f} {p.y/SCALE:.1f}';out=[]
 for curve in potrace.Bitmap(~solid).trace(turdsize=20*SCALE,alphamax=1.0,opttolerance=.4):
  out.append('M'+n(curve.start_point))
  for s in curve.segments:out.append(f'L{n(s.c)}L{n(s.end_point)}' if s.is_corner else f'C{n(s.c1)} {n(s.c2)} {n(s.end_point)}')
  out.append('Z')
 return ''.join(out)
def layers(rgb,shape,smooth):
 """Black silhouette, then the coloured and white areas on top of it."""
 top,low=rgb.max(2),rgb.min(2);ink=top<100;white=low>150
 colour=~ink&~white&shape;core=nd.binary_erosion(colour,iterations=2)
 hue='#%02x%02x%02x'%tuple(int(v) for v in np.median(rgb[core],axis=0))
 # Antialiased edges between white and black are neither; keep only solid areas.
 grey=(top.astype(int)-low)<60;colour&=~grey;white=(white|(grey&(low>110)))&shape
 return ''.join(f'<path fill="{f}" fill-rule="evenodd" d="{trace(m,smooth)}"/>' for f,m in (('#000000',shape),(hue,colour),('#ffffff',white)))
def officer(path):
 rgb=np.asarray(Image.open(path).convert('RGB'));light=rgb.min(2)>150
 labels,_=nd.label(np.pad(light,1,constant_values=True));outside=(labels==labels[0,0])[1:-1,1:-1]
 return layers(rgb,~outside,.7),rgb.shape
def board_art(space,index):
 image=Image.open(io.BytesIO(base64.b64decode(board['art'][str(space)][index]['src'].split(',')[1]))).convert('RGBA')
 a=np.asarray(image);alpha=a[...,3]>127;labels,count=nd.label(alpha,np.ones((3,3)));rgb=a[...,:3]
 saturated=(rgb.max(2).astype(int)-rgb.min(2)>100)&alpha
 keep=[i for i in range(1,count+1) if saturated[labels==i].sum()>500]  # captions are plain black
 return layers(rgb,np.isin(labels,keep),.5),a.shape
def ink_art(space):
 image=Image.open(io.BytesIO(base64.b64decode(board['art'][str(space)][0]['src'].split(',')[1]))).convert('RGBA')
 alpha=np.pad(np.asarray(image)[...,3]>127,4);return f'<path fill="#000000" fill-rule="evenodd" d="{trace(alpha,.5)}"/>',alpha.shape
def svg(body,box):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str,box))}" width="{box[2]}" height="{box[3]}">{body}</svg>'
def build(name,path):
 if name=='officer':return svg(officer(path)[0],(55,18,426,418))
 if name=='go':return svg(f'<g transform="rotate(45) translate(-231.5 -232)">{board_art(0,0)[0]}</g><g transform="translate(-206 170) scale(.56)">{board_art(0,1)[0]}</g>',(-210,-140,420,364))
 if name=='book':
  book,(h,w)=ink_art(28);return svg(f'<g transform="rotate(180 {w/2} {h/2})">{book}</g>',(0,0,w,h))
 return svg(f'<g transform="rotate(-137) translate(-227 -198)">{board_art(20,0)[0]}</g>',(-190,-215,400,400))
if __name__=='__main__':
 names=['officer','go','parking','book']
 with ProcessPoolExecutor(4) as pool:result=dict(zip(names,pool.map(build,names,[sys.argv[1]]*4)))
 target=ROOT/'src/reference-assets/traced-artwork.json';target.write_text(json.dumps(result,indent=1)+'\n');print({k:len(v) for k,v in result.items()})
