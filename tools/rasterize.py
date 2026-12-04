"""Optional build dependency: pip install CairoSVG==2.8.2. Not needed to run Godot."""
from pathlib import Path
import cairosvg
root=Path(__file__).resolve().parents[1]
for folder in ['assets/ui','blueprints']:
    for p in (root/folder).glob('*.svg'):
        cairosvg.svg2png(url=str(p),write_to=str(p.with_suffix('.png')))
print('Rendered editable SVG sources to PNG.')
