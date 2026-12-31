# Saved for later: easier reading, 2026-12-31

Cut from the site. The full earlier files are in git at e590302.

## styles.css

Skills as a map: a card per group, each with its own icon and blue pills. Replaced by plain rows.

````
/* Skills as a map: a card per group, each with its own icon */
@media screen {
  .skills { display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); max-width: none; }
  @media (min-width: 960px) {  /* two even rows: Methods, the longest, gets half of the first */
    .skills { grid-template-columns: repeat(12, 1fr); }
    .skill-row { grid-column: span 4; } .skill-row:nth-child(-n+3) { grid-column: span 3; } .skill-row.skill-methods { grid-column: span 6; }
  }
  .skill-row, .skill-row:first-child { display: block; padding: 1rem 1.1rem 1.1rem; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); max-width: none; transition: border-color 0.2s var(--settle), box-shadow 0.2s var(--settle), transform 0.2s var(--settle); }
  .skill-row:hover { border-color: color-mix(in srgb, var(--accent) 40%, var(--line)); box-shadow: 0 10px 24px -14px rgb(0 0 0 / 0.28); }
  .skill-row h3 { display: flex; align-items: center; gap: 0.6rem; margin: 0 0 0.75rem; font-size: var(--t-m); }
  /* Each group's icon: a hand-drawn sketch (tools/draw-skill-icons.py), inline so it draws in every browser */
  .skill-icon { flex: none; width: 1.9rem; height: 1.9rem; padding: 0.38rem; border-radius: 10px; background: var(--accent-soft); color: var(--accent);
    fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; transition: transform 0.25s var(--settle); }
  .skill-icon .again { stroke-width: 0.9; opacity: 0.55; }  /* the second pass of the pen */
  .skill-row:nth-child(even) .skill-icon { background: var(--warm-soft); color: var(--warm); }
  @media (prefers-reduced-motion: reduce) { .skill-row, .skill-icon { transition: none; } }
}
````

The hover on a skill that has projects, which filled its pill:

````
#skills .chip.has-work:hover, #skills .chip.open { background: var(--warm-soft); color: var(--warm); }
````

Tags and the dates above project titles, before they went to 14px in `--muted`:

````
.card-when { ... font-size: var(--t-s); ... color: var(--faint); }
.tags { ... font-size: var(--t-s); color: var(--faint); }
````

## nav.js

The back-to-top button showed on a phone whenever you were well down the page:

````
    btn.classList.toggle("shown", long && scrollY > innerHeight * 1.2);
````
