# Saved for later: deep_extras.py

## Cut 2026-12-31: Hear it learn to cheat (Rewarding): its builder

```python
def _hear():
    runs, W, L, R, T, B = DATA["rewarding"]["hear"], 640, 46, 12, 14, 200
    n = len(runs["visible"]["steps"])
    x = lambda i: L + i * (W - L - R) / (n - 1)
    y = lambda v: B - v / 0.6 * (B - T)
    line = lambda c, v: f'<polyline class="{c}" points="{" ".join(f"{x(i):.1f},{y(q):.1f}" for i, q in enumerate(v))}"/>'
    svg = (f'        <svg viewBox="0 0 {W} 232" role="img" aria-label="Two lines over 1,000 training steps. On visible tests only, the share that passes rises from 35% to 58% while the share truly correct falls from 31% to 2%.">\n'
           + "".join(f'          <line class="hear-grid" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v:.0%}</text>\n' for v in (0, 0.2, 0.4, 0.6))
           + "".join(f'          <text x="{x(i):.1f}" y="{B + 22}" text-anchor="{a}">{t}</text>\n' for i, t, a in ((0, "0", "middle"), (10, "500", "middle"), (20, "1,000 steps", "end"))))
    for k, r in runs.items():
        up, low = r["pass"][-1], r["true"][-1]
        svg += (f'          <g data-run="{k}" data-pass="{" ".join(map(str, r["pass"]))}" data-true="{" ".join(map(str, r["true"]))}"{" hidden" if k != "visible" else ""}>'
                f'{line("hear-pass", r["pass"])}{line("hear-true", r["true"])}'
                f'<text class="hear-pass" x="{W - R}" y="{y(up) - (9 if up < .55 else -26):.1f}" text-anchor="end">passes its tests</text>'
                f'<text class="hear-true" x="{W - R}" y="{y(low) + (20 if low > .1 else -9):.1f}" text-anchor="end">truly correct</text></g>\n')
    svg += f'          <g class="hear-head" data-x0="{x(0):.1f}" data-dx="{x(1) - x(0):.2f}" data-y0="{B}" data-dy="{(B - T) / 0.6:.1f}" hidden><line y1="{T}" y2="{B}"/><circle class="hear-pass" r="5"/><circle class="hear-true" r="5"/></g>\n        </svg>\n'
    buttons = "".join(f'<button type="button" data-run="{k}" data-label="{t}" aria-pressed="false" hidden>{t}</button>' for k, t in (("visible", "Play it: visible tests only"), ("audited", "Play it: one in four audited")))
    return (f'      <figure class="hear">\n{svg}        <div class="try-buttons">{buttons}</div>\n'
            '        <figcaption class="hear-say">The average of 3 runs, checked every 50 steps. Notes are rounded to a five-note scale.</figcaption>\n      </figure>\n')
```

## Cut 2026-12-31: Your turn to audit and Hear it learn to cheat as their own parts

```python
        return (_lab(lab)
                + _part("needs-js audit", "your-turn", "Your turn to audit", ["My agent repaired these twelve programs. They all pass their tests, but some are still wrong. You get to check three."], audit)
                + _part("hear", "hear-it", "Hear it learn to cheat", ["This is training, played as two notes. The first is how often the repairs pass their tests. The second is how often they’re truly correct. When the number goes up, so does the note."], _hear()))
```
