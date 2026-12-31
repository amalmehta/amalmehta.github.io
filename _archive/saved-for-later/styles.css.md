# Saved for later: styles.css

## Cut 2026-12-31: the section links on Interests as outlined pills

```css
.page-jump { display: flex; flex-wrap: wrap; gap: 0.3rem 0.4rem; margin: -0.6rem 0 2.2rem; }
.page-jump a { font: 500 var(--t-s)/1 var(--sans); padding: 0.45rem 0.75rem; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); text-decoration: none; transition: color 0.2s var(--settle), border-color 0.2s var(--settle); }
.page-jump a:hover { color: var(--text); border-color: color-mix(in srgb, var(--text) 30%, var(--line)); }
```

## Cut 2026-12-31: Interests’ boxed books, pill math topics and small links

```css
.book-borrow { margin: 0.4rem 0 0; font-size: var(--t-s); color: var(--muted); }
@media print { .book-borrow { display: none; } }
/* Where to watch (kindly.js): under each film and show on Interests */
.tile-watch { display: inline-block; margin-top: 0.45rem; font-size: var(--t-s); color: var(--muted); }
@media print { .tile-watch { display: none; } }
.math3d-tabs button { font: 500 var(--t-s)/1 var(--sans); padding: 0.5rem 0.85rem; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); cursor: pointer; transition: background 0.2s var(--settle), color 0.2s var(--settle), border-color 0.2s var(--settle); }
.math3d-tabs button:hover { color: var(--text); border-color: color-mix(in srgb, var(--text) 30%, var(--line)); }
.math3d-tabs button[aria-selected="true"] { background: #15171c; color: #ffd23f; border-color: #15171c; }
.math3d-tabs { flex-direction: column; flex-wrap: nowrap; gap: 0.45rem; }
.math3d-group { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; padding-left: 8.5rem; }
.book { display: grid; grid-template-columns: 84px 1fr; gap: 1rem; padding: 1rem; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; transition: border-color 0.2s var(--settle), transform 0.2s var(--settle), box-shadow 0.2s var(--settle); }
.book:hover { border-color: color-mix(in srgb, var(--accent) 40%, var(--line)); box-shadow: 0 10px 24px -14px rgb(0 0 0 / 0.28); }
.book-grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
.book-grid > .book:last-child:nth-child(odd) { grid-column: 1 / -1; }  /* a lone last book takes the whole row */
.books + .fiction, .fiction + .path { margin-top: 3rem; }
.books + .path, .path + .papers { margin-top: 3rem; }
```

## Cut 2026-12-31: Describe buttons, Hear it learn to cheat, Let go, Photos and New to RL?

```css
.photo-log { margin-top: 3.5rem; }
#beliefs-outdated .inspo-item strong { display: block; color: var(--muted); text-decoration: line-through; text-decoration-thickness: 1px; text-decoration-color: color-mix(in srgb, var(--muted) 60%, transparent); }
#beliefs-outdated .changed { display: block; margin-top: 0.35rem; font-size: var(--t-m); }
.case .case-start { margin: 0 0 0.9rem; font-size: var(--t-m); color: var(--muted); }
/* Describe (describe.js): a picture's written description, under it on request */
.describe { display: inline-block; margin: 0.35rem 0.6rem 0 0; padding: 0.15rem 0.55rem; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--muted); font: 500 var(--t-xs)/1.4 var(--sans); cursor: pointer; }
.describe:hover { color: var(--text); border-color: var(--muted); }
.describe[aria-expanded="true"] { border-color: var(--warm); color: var(--text); }
.describe-text { display: block; margin-top: 0.4rem; font-size: var(--t-m); line-height: 1.5; color: var(--text); }
.describe-text[hidden] { display: none; }
@media print { .describe { display: none; } }
.hear { margin: 0.4rem 0 0; }
.hear .hear-head line { stroke: var(--line); stroke-width: 1.5; }
.hear g[hidden] { display: none; }
.case-figure .describe { display: block; width: fit-content; margin-top: 0.5rem; }
html:not([data-describe], [data-contrast="more"]) .describe[aria-expanded="false"] { opacity: 0; transition: opacity 0.25s var(--settle); }
html:not([data-describe], [data-contrast="more"]) figure:is(:hover, :focus-within, .touched) .describe[aria-expanded="false"] { opacity: 1; }
@media (prefers-contrast: more), (forced-colors: active) { html:not([data-describe], [data-contrast="more"]) .describe[aria-expanded="false"] { opacity: 1; } }
```
