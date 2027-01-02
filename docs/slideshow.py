# Setzt die Bilder aus slideshow.mjs zu docs/slideshow.webp zusammen, mit weichen Übergängen
import sys
from pathlib import Path
from PIL import Image

HOLD, FADE, STEP = 3000, 4, 70   # Standzeit, Zwischenbilder, Dauer je Zwischenbild (ms)
pics = [(lambda i: i.resize((1200, round(i.height*1200/i.width)), Image.LANCZOS))(Image.open(p).convert('RGB')) for p in sorted(Path(sys.argv[1]).glob('[0-9][0-9]-*.png'))]
frames, times = [], []
for i, a in enumerate(pics):
    b = pics[(i+1) % len(pics)]
    frames.append(a); times.append(HOLD)
    for k in range(1, FADE+1):
        frames.append(Image.blend(a, b, k/(FADE+1))); times.append(STEP)
target = Path(__file__).with_name('slideshow.webp')
frames[0].save(target, save_all=True, append_images=frames[1:], duration=times, loop=0, quality=80, method=4)
print(target, round(target.stat().st_size/1e6, 2), 'MB', len(pics), 'Bilder')
