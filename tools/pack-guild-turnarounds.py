"""Crop and align transparent full-body production sheets, then build Guild's atlas.

Usage: python tools/pack-guild-turnarounds.py /path/to/turnaround-sheets
Input: Vesper.png, Cinder.png, Orison.png, Mirren.png, Lyra.png, Argus.png.
Grid: five authored camera angles, three forms from top to bottom. Requires Pillow.
"""
from pathlib import Path
import json
import sys
from PIL import Image

NAMES = ('Vesper','Cinder','Orison','Mirren','Lyra','Argus')
CELL_W,CELL_H=96,144

def cuts(mask,total,other,n,vertical):
    # Find the cleanest interior gutter near each expected grid boundary.
    boundaries=[0]
    for i in range(1,n):
        target=round(i*total/n)
        range_=range(max(1,target-round(total/n*.12)),min(total-1,target+round(total/n*.12)))
        def score(k):
            band=mask.crop((k-1,0,k+2,other) if vertical else (0,k-1,other,k+2))
            out=sum(band.histogram()[160:])
            return out + .27*abs(k-target)
        boundaries.append(min(range_,key=score))
    return boundaries+[total]

def frames(sheet,name):
    im=sheet.convert('RGBA')
    w,h=im.size
    alpha=im.getchannel('A')
    if alpha.getextrema()[0]>15:
        raise ValueError(f'{name} sheet has no transparent gutters')
    rows=cuts(alpha,h,w,3,False)
    cols=cuts(alpha,w,h,5,True)
    for r in range(3):
        for c in range(5):
            tile=im.crop((cols[c],rows[r],cols[c+1],rows[r+1]))
            # Strip barely visible generation artifacts and align the solid figure,
            # rather than using a stray glow pixel to determine actor size.
            a=tile.getchannel('A')
            strong=a.point(lambda x: 255 if x>=160 else 0)
            box=strong.getbbox()
            if box is None or box[3]-box[1]<.52*(rows[r+1]-rows[r]) or box[2]-box[0]<.15*(cols[c+1]-cols[c]):
                raise ValueError(f'{name} form {r+1} view {c+1} is missing a full silhouette: {box}, {rows}, {cols}')
            x0,y0,x1,y1=box
            bbox=(max(0,x0-2),max(0,y0-2),min(tile.width,x1+2),min(tile.height,y1+2))
            tile.putalpha(a.point(lambda x: 0 if x<44 else x))
            yield r,c,tile.crop(bbox)

def anchor(tile):
    a=tile.getchannel('A')
    hist=[0]*tile.width
    for y in range(max(0,tile.height-round(tile.height*.12)),tile.height):
        for x in range(tile.width):
            if a.getpixel((x,y))>=160:
                hist[x]+=1
    if not sum(hist): return tile.width/2
    cap=sum(hist)*.5
    for x,weight in enumerate(hist):
        cap-=weight
        if cap<=0:return x+.5
    return tile.width/2

def main(src):
    root=Path(__file__).resolve().parents[1]
    output=root/'src/renderer/src/assets/guild/familiar-turnaround.webp'
    atlas=Image.new('RGBA',(CELL_W*5,CELL_H*18))
    meta={}
    for n,name in enumerate(NAMES):
        sheet=Image.open(src/f'{name}.png')
        info=[]
        entries=list(frames(sheet,name))
        for form in range(3):
            row=[(col,tile) for r,col,tile in entries if r==form]
            anchors={col:anchor(tile) for col,tile in row}
            base=min(1.0,min(min((CELL_W/2-3)/max(anchors[col],t.width-anchors[col]),(CELL_H-5)/t.height) for col,t in row))
            for col,tile in row:
                tw=max(1,round(tile.width*base));th=max(1,round(tile.height*base))
                scaled=tile.resize((tw,th),Image.Resampling.LANCZOS)
                atlas.paste(scaled,(col*CELL_W + round(CELL_W/2-anchors[col]*base),(n*3+form+1)*CELL_H-th-2))
                info.append((form,col,tw,th))
        meta[name]=info
    atlas.save(output,'WEBP',quality=80,method=6)
    print(json.dumps(meta))
    print(f'{output.name}: {atlas.size}, {output.stat().st_size} bytes')

if __name__=='__main__': main(Path(sys.argv[1]))
