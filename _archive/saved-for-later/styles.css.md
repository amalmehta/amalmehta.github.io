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
