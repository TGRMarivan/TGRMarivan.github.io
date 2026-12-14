from PIL import Image, ImageDraw, ImageFilter, ImageChops
from pathlib import Path
import re, json, hashlib
root=Path("assets/home")
official=Image.open("assets/tgr-logo.png").convert("RGB")
# The original official circular mark is contained in this square.
official=official.crop((2,0,518,516))
specs=[
 ("marivan", (120,243,103), (1000,472)),
 ("baneh", (180,210,70), (1000,420)),
 ("cross-border-trade", (502,178,106), (1000,444)),
 ("global-trade", (515,114,100), (1000,474)),
]
report=[]
html=Path("index.html")
before=html.read_text()
after=before
for name,(cx,cy,r),size in specs:
    source=root/(name+".jpg")
    original=Image.open(source).convert("RGB")
    assert original.size==size,(name,original.size,size)
    # Copy the original raster, replace only the pre-existing emblem's circle.
    diameter=2*r
    box=(cx-r,cy-r,cx+r,cy+r)
    emblem=official.resize((diameter,diameter),Image.Resampling.LANCZOS)
    mask=Image.new("L",(diameter,diameter),0)
    ImageDraw.Draw(mask).ellipse((0,0,diameter-1,diameter-1),fill=255)
    result=original.copy()
    result.paste(emblem,box[:2],mask)
    output=root/(name+"-official-logo.webp")
    result.save(output,"WEBP",lossless=True,method=6)
    saved=Image.open(output).convert("RGB")
    assert ImageChops.difference(saved,result).getbbox() is None
    diff=ImageChops.difference(original,saved)
    bounds=diff.getbbox()
    assert bounds and bounds[0]>=box[0] and bounds[1]>=box[1] and bounds[2]<=box[2] and bounds[3]<=box[3]
    assert saved.crop(box).getpixel((r,r))==emblem.getpixel((r,r))
    src='src="assets/home/'+name+'.jpg"'
    assert after.count(src)==1
    after=after.replace(src,'src="assets/home/'+output.name+'"',1)
    report.append(dict(name=name,dimensions=size,changed_bounds=bounds,bytes=output.stat().st_size,sha256=hashlib.sha256(output.read_bytes()).hexdigest()))
assert len(re.findall(r'<div class="slide(?: is-active)?"><img[^>]*>',before))==7
old=re.findall(r'<div class="slide(?: is-active)?"><img[^>]*>',before)
new=re.findall(r'<div class="slide(?: is-active)?"><img[^>]*>',after)
assert old[:3]==new[:3] and len(new)==7
html.write_text(after)
# Preserve aspect ratio of only the four corrected images. The first three
# slides and all existing headers and controls stay untouched.
css=Path("assets/brand.css")
original_css=css.read_text()
css.write_text(original_css+'\n/* Preserve exact proportions of official emblems in slides 4–7. */\n#home .slider .slides > .slide:nth-child(n+4) > img{object-fit:contain;object-position:left center}\n')
out=Path("qa-output");out.mkdir(exist_ok=True)
(out/"logo-compositing.json").write_text(json.dumps(report,indent=2))
for name,_,_ in specs:
    Image.open(root/(name+"-official-logo.webp")).save(out/(name+".png"))
print(json.dumps(report,indent=2))
