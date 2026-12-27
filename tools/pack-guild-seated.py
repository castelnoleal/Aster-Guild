"""Build seated turnarounds and replace Vesper's tail-free standing sprite rows."""
from pathlib import Path
from PIL import Image
import importlib.util
import sys
p=Path(__file__).resolve()
spec=importlib.util.spec_from_file_location('turns',p.with_name('pack-guild-turnarounds.py'))
turns=importlib.util.module_from_spec(spec)
spec.loader.exec_module(turns)
root=p.parents[1]/'src/renderer/src/assets/guild'
src=Path(sys.argv[1])
standing=Image.open(root/'familiar-turnaround.webp').convert('RGBA')
seat=Image.new('RGBA',(480,2592))
def fill(sheet, name, atlas, i):
    rendered=list(turns.frames(Image.open(sheet),name))
    for form in range(3):
        row=[(col,tile) for r,col,tile in rendered if r==form]
        anchors={col:turns.anchor(tile) for col,tile in row}
        factor=min(min(45/max(anchors[col],t.width-anchors[col]),139/t.height) for col,t in row)
        for col,t in row:
            width,height=[max(1,round(v*factor)) for v in t.size]
            left=col*96+round(48-anchors[col]*factor)
            top=(i*3+form+1)*144-height-2
            atlas.paste((0,0,0,0),(col*96,(i*3+form)*144,(col+1)*96,(i*3+form+1)*144))
            atlas.paste(t.resize((width,height),Image.Resampling.LANCZOS),(left,top))
if '--vesper-only' in sys.argv:
    seated_path=root/'familiar-seated.webp'
    seat=Image.open(seated_path).convert('RGBA')
    fill(src/'Vesper-seated.png','Vesper',seat,0)
    seat.save(seated_path,quality=83,method=4)
    print('Replaced only Vesper’s fifteen transparent seated cutouts.')
    sys.exit(0)
for i,n in enumerate(turns.NAMES):
    fill(src/f'{n}-seated.png',n,seat,i)
fill(src/'Vesper-standing.png','Vesper',standing,0)
seat.save(root/'familiar-seated.webp', quality=77, method=4)
standing.save(root/'familiar-gumiho-turnaround.webp',quality=78,method=4)
print('Packed six seated turnarounds and Vesper standing: 90+15 tiles.')
