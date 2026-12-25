# Joins pictures: uv run --no-project --with pillow python tools/agent/sheet.py out.png columns width height files...
import sys; from PIL import Image
o,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); f=sys.argv[5:]
s=Image.new('RGB',(c*w,h*((len(f)+c-1)//c)))
for i,x in enumerate(f): s.paste(Image.open(x).convert('RGB').resize((w,h),Image.LANCZOS),(w*(i%c),h*(i//c)))
s.save(o)
