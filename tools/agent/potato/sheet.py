# Joins labelled pictures: python sheet.py out.png columns file label file label ...
import sys; from PIL import Image, ImageDraw
o, c, rest = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
cells = list(zip(rest[0::2], rest[1::2]))
first = Image.open(cells[0][0]); w, h = first.size
sheet = Image.new('RGB', (c * w, (h + 14) * ((len(cells) + c - 1) // c)), 'white')
draw = ImageDraw.Draw(sheet)
for i, (file, label) in enumerate(cells):
    x, y = w * (i % c), (h + 14) * (i // c)
    sheet.paste(Image.open(file).convert('RGB').resize((w, h)), (x, y + 14))
    draw.text((x + 3, y + 2), label, fill='black')
sheet.save(o)
