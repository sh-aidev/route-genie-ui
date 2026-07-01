#!/usr/bin/env python3
"""Generate Route Genie extension icons using macOS sips + Apple Color Emoji."""
import os, subprocess, tempfile

os.makedirs('public/icons', exist_ok=True)

for size in [16, 48, 128]:
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}">
  <text y="{int(size * 0.88)}" font-size="{int(size * 0.9)}" font-family="Apple Color Emoji">🧞</text>
</svg>"""

    with tempfile.NamedTemporaryFile(suffix='.svg', mode='w', delete=False) as tmp:
        tmp.write(svg)
        svg_path = tmp.name

    out_path = f'public/icons/icon{size}.png'
    result = subprocess.run(
        ['sips', '-s', 'format', 'png', svg_path, '--out', out_path],
        capture_output=True, text=True
    )
    os.unlink(svg_path)

    if result.returncode == 0:
        print(f'  icon{size}.png ✓')
    else:
        print(f'  icon{size}.png FAILED: {result.stderr.strip()}')

print('Done.')
