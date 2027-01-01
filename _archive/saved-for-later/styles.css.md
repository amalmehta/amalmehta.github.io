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

## Cut 2026-12-31: styles no page or script uses

In page order. Selectors that shared a rule with live ones were only dropped from the list.

```css
.mbti { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 0.95rem); line-height: 1; font-size: var(--t-xs);
  letter-spacing: 0.22em; color: var(--faint); opacity: 0; transition: opacity 0.5s var(--settle); pointer-events: none; }
.portrait-box:hover .mbti, .portrait-box.tapped .mbti { opacity: 1; }
.mbti { transform: translate(-50%, 0.8rem); }
.hello { margin: 0 0 0.6rem; font-weight: 500; }
.hello a { white-space: nowrap; }
.card-results { font-size: var(--t-m); color: var(--muted); }
.app .app-meta { margin-top: 0.35rem; font-size: var(--t-s); color: var(--faint); }
.buy { display: inline-block; padding: 0.4rem 0.95rem; border-radius: 8px; font-weight: 600; font-size: var(--t-m); background: var(--accent-soft); transition: background-color 0.2s var(--settle); }
.buy:hover { text-decoration: none; background: color-mix(in srgb, var(--accent) 16%, var(--accent-soft)); }
.buy { white-space: nowrap; }
.buy { padding-block: 0.65rem; }
.fun-count { font-weight: 500; letter-spacing: 0.02em; text-transform: none; color: var(--faint); }
.shot.contain img, .shot.contain video { object-fit: contain; object-position: center; background: #fcfcfa; }
.shot.crop-right img, .shot.crop-right video { object-position: top right; }
.musings { display: grid; gap: 1.25rem; }
.musings { grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }
.musing-group { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 1.25rem 1.25rem 0.4rem; }
.musing-group h3 { font-size: var(--t-xl); margin: 0 0 0.15rem; }
.musing-blurb { margin: 0 0 0.9rem; font-size: var(--t-m); color: var(--muted); }
.musing { border-top: 1px solid var(--line); padding: 0.9rem 0; }
.musing .when { margin: 0; font-size: var(--t-s); }
.musing h4 { font-family: var(--serif); font-weight: 600; font-size: var(--t-l); line-height: 1.3; margin: 0.2rem 0 0.35rem; }
.musing p:last-child { margin: 0; font-size: var(--t-m); }
.musing-empty { border-top: 1px dashed var(--line); padding: 0.9rem 0; margin: 0; font-size: var(--t-m); font-style: italic; color: var(--muted); }
.photos-empty { grid-column: 1 / -1; margin: 0; padding: 1rem 0; border-top: 1px dashed var(--line); border-bottom: 1px dashed var(--line); color: var(--muted); font-style: italic; }
.section-intro { max-width: 68ch; margin: 0 0 2rem; font-family: var(--sans); font-size: var(--t-l); line-height: 1.75; color: var(--text); }  /* the body sans reads easier than the serif at this length */
#research .section-intro { margin-left: 11rem; max-width: calc(860px - 11rem); }
.writings-empty { margin: 0; padding: 0 0 1rem; border-bottom: 1px dashed var(--line); color: var(--muted); font-style: italic; }
.inspo-pair { position: relative; grid-column: 1 / -1; display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.handshake { display: flex; justify-content: center; }
.handshake svg { box-sizing: border-box; width: 2rem; height: 2rem; padding: 0.38rem; border-radius: 50%; background: var(--warm-soft); color: var(--warm); box-shadow: 0 0 0 3px var(--bg); }
.handshake { position: absolute; z-index: 1; top: 0; left: 0; width: calc((100% - 1.5rem) / 2); aspect-ratio: 3 / 2; align-items: center; justify-content: flex-end; pointer-events: none; }  /* as tall as the first drawing */
.handshake svg { transform: translateX(calc(50% + 0.75rem)); }
.work-motto { margin: 1.6rem 0 0; text-align: center; font-family: var(--serif); font-style: italic; font-size: var(--t-xl); color: var(--text); }
.work-motto .sep { margin: 0 0.7rem; color: var(--warm); font-style: normal; }
.inspo-empty { padding: 1rem 0; border-top: 1px dashed var(--line); border-bottom: 1px dashed var(--line); color: var(--muted); font-style: italic; }
.math-grid { list-style: none; padding: 0; margin: 0 0 3rem; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
.math-card canvas { display: block; width: 100%; aspect-ratio: 4 / 3; border-radius: 10px; background: #15171c; cursor: pointer; box-shadow: 0 10px 26px -16px rgb(0 0 0 / 0.5); }
.math-card h3 { margin: 0.65rem 0 0.2rem; font-family: var(--serif); font-size: var(--t-l); font-weight: 600; }
.math-card p { margin: 0; font-size: var(--t-m); color: var(--muted); line-height: 1.5; }
.tile-icon .twinkle { transform-origin: 19.5px 4px; }
.page-link { margin: 0; }
.hello-more { max-width: 60ch; margin: 0 0 0.9rem; color: var(--muted); font-size: var(--t-m); }
.minis-note a { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
.footer .footer-note { margin-top: 0.5rem; font-size: var(--t-s); color: var(--faint); }
.footer .footer-note + .footer-note { margin-top: 0.15rem; }
.other-thoughts { margin: 0 0 3rem; }
.roll-window { height: var(--win, auto); overflow: hidden; margin: 0.6rem 0 0; -webkit-mask: linear-gradient(transparent, #000 30%, #000 70%, transparent); mask: linear-gradient(transparent, #000 30%, #000 70%, transparent); }
.roll-window .credits { margin: 0; }
.roll-track { translate: 0 var(--win, 0); }
.roll-window.rolled .roll-track { translate: 0 calc(-1 * var(--travel, 0px)); transition: translate var(--roll, 4s) cubic-bezier(0.35, 0.1, 0.25, 1); }
.roll-line { margin: 0; padding: 0.3rem 0; text-align: center; font-size: var(--t-xs); letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
.roll-window.done .roll-line { opacity: 0; transition: opacity 0.8s var(--settle); }
.roll-line.roll-head { font-family: var(--serif); font-style: italic; text-transform: none; letter-spacing: 0; font-size: var(--t-m); color: var(--faint); }
.roll-window { height: auto; -webkit-mask: none; mask: none; }
.roll-track { translate: none; }
.roll-line { display: none; }
.sim-badge { border: 0; cursor: pointer; z-index: 3; }
.iphone-apps { margin-top: 1.6rem; padding-top: 1.1rem; border-top: 1px solid var(--line); }
.iphone-apps h3 { margin: 0 0 0.6rem; font: 600 var(--t-s)/1.3 var(--sans); letter-spacing: 0.04em; text-transform: uppercase; color: var(--warm); }
.iphone-apps ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.55rem; }
.iphone-apps li { line-height: 1.55; }
.iphone-apps strong { margin-right: 0.35rem; }
.iphone-apps .soon { margin-left: 0.35rem; padding: 0.1rem 0.6rem; font-size: var(--t-xs); vertical-align: 0.08em; }
.footer .credits.roll-wait > div { opacity: 0; translate: 0 22px; }
.footer .credits.roll-play > div > * { animation: credit-rise 1.6s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.footer .credits.roll-play > div > dd { animation-delay: 0.45s; }
.footer .little-things { margin: 0.5rem 0 0; text-align: center; font-family: var(--serif); font-style: italic; font-size: var(--t-xl); color: var(--warm); transform: rotate(-2deg); }
.col-sub { margin: 2rem 0 0.2rem; font: 600 var(--t-xs)/1.4 var(--sans); letter-spacing: 0.08em; text-transform: uppercase; color: var(--faint); }
.col-btn { margin-left: 0.3rem; padding: 0.15rem 0.6rem; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--accent); font: 500 var(--t-s)/1.4 var(--sans); cursor: pointer; }
.col-btn:hover { border-color: var(--accent); }
.col-btn[aria-pressed="true"] { border-color: var(--redline); color: var(--redline); }
```

Dropped from shared rules:

```css
.card-miss, .bet {}
.apps-intro, .joys-intro, .math-intro {}
.contact a, .hello a, .links a, .links .link-btn, .footer a, .page-link a, .more a, .outside a {}
.page-link + .section-title, .art + .section-title {}
.site-header, .skip, .hero::before, .shot, .portrait, picture, dialog, .pong, .hello, .copy-email, .anchor {}
.links a[href^="http"]::after, .contact a[href^="http"]::after, .page-link a[href^="http"]::after {}
.minis-note, .thanks, .inspo-note {}
.links a, .page-link a, .nav-links a {}
.links a:hover, .page-link a:hover, .nav-links a:hover {}
.links a.buy, .links a.download {}
.links a, .page-link a, .nav-links a {}
```

## Cut 2026-12-31: styles for the email invitations, the hidden sections and Fiction meets my work

```css
@keyframes plane-fly {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; }
  15% { opacity: 1; translate: 0 0; rotate: 0deg; }
  40% { opacity: 1; translate: 0 0; rotate: 0deg; }
  100% { opacity: 0; translate: 3.2rem -1.6rem; rotate: -8deg; }
}
@keyframes plane-fold { to { stroke-dashoffset: 0; } }
.north-star { padding-top: 2.5rem; padding-bottom: 0; }
.ns-lines { display: grid; gap: 1rem; }
.ns-lines { grid-template-columns: 1fr 1fr; gap: 1.5rem; }
.ns-line:nth-child(3) { grid-column: 1 / -1; }
.ns-text.rotating { transition: opacity 0.4s var(--settle); }
.ns-text.rotating.fading { opacity: 0; }
.ns-text.rotating:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 2px; }
.ns-line { padding: 1.2rem 1.4rem 1.3rem; border: 1px solid var(--line); border-left: 3px solid var(--warm); border-radius: 10px; background: var(--surface); }
.ns-line + .ns-line { border-left-color: var(--accent); }
.ns-kind { margin: 0 0 0.35rem; font-size: var(--t-s); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.ns-text { margin: 0; font-family: var(--serif); font-size: var(--t-xl); line-height: 1.4; color: var(--text); }
.writing.piece .reply a { color: var(--accent); }
.watching {}  /* dropped from a shared rule */
.work-stages { display: grid; gap: 0.9rem; }
.work-stages { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.work-stage { padding: 1.1rem 1.2rem 1.2rem; background: var(--surface); border: 1px solid var(--line); border-top: 3px solid color-mix(in srgb, var(--warm) 55%, var(--surface)); border-radius: 12px; }
.work-stage h3 { margin: 0 0 0.7rem; font-family: var(--sans); font-size: var(--t-xs); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--warm); }
.work-stage ol { list-style: none; margin: 0; padding: 0; }
.work-stage li { padding: 0.55rem 0; border-top: 1px solid var(--line); font-weight: 500; line-height: 1.4; color: var(--text); }
.work-stage li:first-child { border-top: 0; padding-top: 0; }
.tile-drawing { display: block; width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 10px; border: 1px solid var(--line); margin-bottom: 0.8rem; }
.tile .tile-moment { margin-top: 0.4rem; font-size: var(--t-s); color: var(--faint); }
.art + .section-title { margin-top: 3rem; }
.inspo + .art { margin-top: 3rem; }
.nova-egg { width: 0.95rem; height: 0.95rem; padding: 0; border: 0; cursor: pointer; background: var(--warm);
  -webkit-mask: url("images/icons/north-star.svg") center / contain no-repeat; mask: url("images/icons/north-star.svg") center / contain no-repeat; transition: transform 0.4s var(--settle); }
.nova { width: min(800px, calc(100vw - 32px)); }
.pong.nova canvas { cursor: default; aspect-ratio: 760 / 500; background: #04050c; }
.nova-egg { transition: none; }
.reply.has-plane { position: relative; }
.reply-plane { position: absolute; width: 1.15rem; height: 1.15rem; margin: 0.15rem 0 0 0.4rem; overflow: visible; opacity: 0; pointer-events: none; }
.reply-plane path { fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.reply-plane.fly { animation: plane-fly 1.9s ease-in-out both; }
.reply-plane.fly path { animation: plane-fold 0.6s ease-out both; }
.reply .thanks.ink-ready { clip-path: inset(0 100% 0 0); }
.reply .thanks.inked { animation: brush 1.1s cubic-bezier(0.55, 0.1, 0.35, 1) forwards; }
main.case .reply a { color: var(--accent); }
.thought-reply { margin: 0.5rem 0 0; font-size: var(--t-s); }
.thought-reply a { color: var(--muted); }
.thought-reply { display: none; }
.fiction-list { list-style: none; margin: 0; padding: 0; }
.fiction-list li { display: grid; gap: 0.35rem 2rem; padding: 1rem 0; border-top: 1px solid var(--line); }
.fiction-list li:first-child { border-top: 0; padding-top: 0.25rem; }
.fiction-list p { margin: 0; color: var(--text); font-size: var(--t-m); line-height: 1.55; }
.fiction-list strong { display: block; color: var(--text); font: 600 var(--t-l)/1.4 var(--serif); }
.fiction-list p:first-child strong { font-style: italic; }
.fiction-list li { grid-template-columns: 1fr 1fr; }
.books + .fiction, .fiction + .papers { margin-top: 3rem; }
```

## Cut 2026-12-31: Rewind, and Agree and Disagree on My predictions

The buttons also shared the `.try-buttons` rules.

```css
/* What changed, Rewind (rewind.js): a slider over the days the beliefs, predictions and projects changed */
.rewind { margin: 0 0 3rem; padding-bottom: 2.4rem; border-bottom: 1px solid var(--line); }
.rewind h2 { margin: 0 0 0.3rem; font-family: var(--serif); font-size: var(--t-xxl); }
.rewind > p { margin: 0; color: var(--muted); }
.rewind label { display: block; margin-top: 1.2rem; }
.rewind output { display: block; font-family: var(--serif); font-size: var(--t-xl); font-weight: 600; }
.rewind input { display: block; width: 100%; height: 2.2rem; margin: 0.2rem 0 0; accent-color: var(--warm); cursor: ew-resize; touch-action: pan-y; }
.rewind .rewind-ends { display: flex; justify-content: space-between; font-size: var(--t-s); }
.rewind-lists { display: grid; grid-template-columns: 1fr 1fr; gap: 1.4rem 2.4rem; align-items: start; margin-top: 1.2rem; }
.rewind-lists h3 { margin: 0 0 0.4rem; font-size: var(--t-m); }
.rewind-lists ul { margin: 0; padding: 0; list-style: none; }
.rewind-lists li { position: relative; padding: 0.28rem 0 0.28rem 1rem; font-size: var(--t-m); line-height: 1.5; }
.rewind-lists li::before { content: ""; position: absolute; left: 0; top: 0.85em; width: 6px; height: 6px; border-radius: 50%; background: var(--line); }
.rewind-lists li.is-fresh::before { background: var(--warm); }
.rewind-lists .is-gone, .rewind-tag, .rewind-none { color: var(--muted); }
.rewind-tag { font-size: var(--t-xs); font-style: italic; white-space: nowrap; }
.rewind-none { margin: 0; font-size: var(--t-m); }
@media (max-width: 640px) { .rewind-lists { grid-template-columns: 1fr; } }
.side-bet { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.6rem; font-size: var(--t-m); color: var(--muted); }
.side-foot { min-height: 1.7em; margin: 1rem 0 0; font-size: var(--t-m); color: var(--muted); }
```

## Cut 2026-12-31: styles only the eleven arrival scripts used

```css
@media (max-width: 600px) { .thoughts.threaded::before, .thoughts.threaded::after { left: -0.7rem; } }
/* thread.js: a line down the left that draws as you read, lighting each question's number as you reach it */
.thoughts.threaded { position: relative; }
.thoughts.threaded::before, .thoughts.threaded::after { content: ""; position: absolute; left: -1.1rem;  /* beside the numbers, not through them */ top: var(--thread-top, 0); width: 2px; border-radius: 1px; }
.thoughts.threaded::before { height: var(--thread-full, 0); background: var(--line); }
.thoughts.threaded::after { height: var(--thread-len, 0); background: var(--warm); }
.thoughts.threaded > .thought::before { color: var(--faint); transition: color 0.4s var(--settle), transform 0.4s var(--settle); transform-origin: left center; }
.thoughts.threaded > .thought.reached::before { color: var(--warm); transform: scale(1.12); }
.trip-timeline.animated::before { transform: scaleY(0); }
.trip-timeline.animated li { opacity: 0; transform: translateX(-6px); }
.trip-timeline.animated li::before { transform: scale(0); }
.trip-timeline.play::before { transform: scaleY(1); transition: transform 1.6s cubic-bezier(0.4, 0, 0.2, 1); }
.trip-timeline.play li { opacity: 1; transform: none; transition: opacity 0.5s var(--settle), transform 0.5s var(--settle); transition-delay: calc(var(--i) * 0.32s + 0.1s); }
.trip-timeline.play li::before { transform: scale(1); transition: transform 0.4s cubic-bezier(0.3, 1.6, 0.5, 1); transition-delay: calc(var(--i) * 0.32s); }
@media print { .trip-timeline.animated::before, .trip-timeline.animated li, .trip-timeline.animated li::before { opacity: 1; transform: none; } }
/* develop.js: Travel's drawings start as a pale grey sketch and develop into colour as they come into view */
.photo.developing img, .writing-photo.developing img { filter: grayscale(1) sepia(0.3) contrast(0.55) brightness(1.12); opacity: 0.55; }
.photo.develop img, .writing-photo.develop img { transition: filter 1.8s ease-out, opacity 1.2s ease-out; }
/* rail.js: the rails of Research & work and Publications fill in warm ink as you scroll, and each entry's dot and
   years light up when reached */
@media (min-width: 720px) {
  .railed .role::before { background: linear-gradient(var(--warm) calc(var(--fill, 0) * 100%), var(--line) 0); }
  .railed .role::after { transition: background 0.4s var(--settle), border-color 0.4s var(--settle), transform 0.4s var(--settle); }
  .railed .role.reached::after { background: var(--warm); border-color: var(--warm); transform: scale(1.15); }
}
.railed .role .when { transition: color 0.4s var(--settle); }
.railed .role.reached .when { color: var(--warm); }
/* sketch.js: the topic icons on Things I'm thinking about trace their own lines in, one after another */
.skill-icon.sketching :is(path, circle, ellipse, line, polyline, rect) { stroke-dasharray: 1; stroke-dashoffset: 1; }
.skill-icon.sketching.sketched :is(path, circle, ellipse, line, polyline, rect) { stroke-dashoffset: 0; transition: stroke-dashoffset 0.9s ease-in-out var(--d, 0s); }
/* spine.js: The story on case studies is told one line at a time */
.spine.telling::before { transform-origin: top; transform: scaleY(0); }
.spine.telling > li { opacity: 0; transform: translateY(0.4rem); }
.spine.telling.told::before { transform: none; transition: transform 2.8s ease-in-out 0.1s; }
.spine.telling.told > li { opacity: 1; transform: none; transition: opacity 0.6s ease-out var(--d, 0s), transform 0.6s ease-out var(--d, 0s); }
/* Case studies, How it works (steps.js): the numbered steps light up in turn, each joined to the next by a short line */
.flow.steps-ready li { transition: border-color 0.4s var(--settle), box-shadow 0.4s var(--settle); }
.flow.steps-ready li::before { transition: background-color 0.4s var(--settle), color 0.4s var(--settle); }
.flow li.step-on { border-color: color-mix(in srgb, var(--accent) 55%, var(--line)); box-shadow: 0 6px 18px -14px var(--accent); }
.flow li.step-on::before { background: var(--accent); color: var(--surface); }
.flow.steps-ready li:not(.row-end)::after { content: ""; position: absolute; top: 50%; right: calc(-0.6rem - 1px); width: calc(0.6rem + 2px); height: 2px; background: var(--accent); transform: scaleX(0); transform-origin: left center; transition: transform 0.3s var(--settle); }
.flow li.link-on:not(.row-end)::after { transform: scaleX(1); }
.trip-route.will-draw .trip-route-stop { opacity: 0; }
.trip-route.will-draw.drawn .trip-route-line { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--dur) ease-in-out; }
.trip-route.will-draw.drawn .trip-route-stop { opacity: 1; transition: opacity 0.5s var(--settle) var(--delay, 0s); }
.laps.will-draw .laps-dot, .laps.will-draw .laps-best, .laps.will-draw .laps-label { opacity: 0; }
.laps.will-draw.drawn .laps-run { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--dur) linear; }
.laps.will-draw.drawn .laps-dot, .laps.will-draw.drawn .laps-best, .laps.will-draw.drawn .laps-label { opacity: 1; transition: opacity 0.5s var(--settle) var(--delay, 0s); }  /* over 0.4 s, so nav.js slows it with the line */
/* Interests, Little joys (joys.js): each drawing sweeps in as a pale sketch, corner to corner, then colours in */
.joy-sketch img { -webkit-mask: linear-gradient(120deg, #000 42%, transparent 58%) 100% 0 / 300% 100% no-repeat; mask: linear-gradient(120deg, #000 42%, transparent 58%) 100% 0 / 300% 100% no-repeat; filter: grayscale(1) sepia(0.25) contrast(0.6) brightness(1.12); opacity: 0.7; }
.joy-sketch.joy-drawn img { -webkit-mask-position: 0 0; mask-position: 0 0; transition: -webkit-mask-position 1.3s ease-in-out, mask-position 1.3s ease-in-out; }
.joy-sketch.joy-coloured img { filter: none; opacity: 1; transition: -webkit-mask-position 1.3s ease-in-out, mask-position 1.3s ease-in-out, filter 1.6s ease-out, opacity 1.2s ease-out; }
.photos-page figure.photo[id^="place-"].develop img { transition: transform 0.25s ease-out, filter 1.8s ease-out, opacity 1.2s ease-out; }  /* develop.js keeps its slow colour */
```

## Cut 2027-01-01: Read later and Read in your language

```css
/* Read later (readlater.js): a quiet mark beside the date under the title, and the footer list of what's saved */
.read-later { padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); text-underline-offset: 0.2em; }
.read-later:hover { text-decoration-color: currentColor; }
.read-later[aria-pressed="true"] { color: var(--warm); }
.footer-later { margin: 0.7rem auto 0; max-width: 32rem; font-size: var(--t-s); color: var(--muted); text-align: center; }
.footer-later summary { cursor: pointer; display: inline-block; }
.footer-later ul { list-style: none; margin: 0.5rem 0 0; padding: 0; }
.footer-later li { margin: 0.25rem 0; }
.later-remove { margin-left: 0.4rem; padding: 0.1rem 0.5rem; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--muted); font: 500 var(--t-xs)/1.2 var(--sans); cursor: pointer; }
.later-remove:hover { color: var(--text); border-color: var(--muted); }
@media print { .read-later, .footer-later { display: none; } }
/* Saved to read (readlater.js): "ready offline" once a saved page's copy is kept */
.later-ready { font-style: italic; color: var(--warm); }
/* Read in your language (tongue.js) */
.tongue { position: fixed; left: 50%; bottom: 1.2rem; z-index: 9; translate: -50% 0; display: flex; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); box-shadow: var(--lift); font: 600 var(--t-m)/1 var(--sans); animation: tongue-in 0.5s var(--settle) both; }
.tongue button { min-height: 44px; padding: 0 0.4rem 0 1.2rem; border: 0; background: none; color: var(--accent); font: inherit; cursor: pointer; }
.tongue .tongue-shut { padding: 0 1rem 0 0.6rem; color: var(--muted); }
.tongue button:hover { color: var(--text); }
@keyframes tongue-in { from { opacity: 0; translate: -50% 12px; } }
@media (prefers-reduced-motion: reduce) { .tongue { animation: none; } }
```

## Cut 2027-01-01: What each project cost, and Somewhere new

```css
/* Uses: What each project cost */
.cost-scroll { overflow-x: auto; margin: 0 0 0.6rem; }
.cost-table { width: 100%; min-width: 34rem; border-collapse: collapse; font: var(--t-m)/1.45 var(--sans); }
.cost-table th, .cost-table td { padding: 0.55rem 0.8rem 0.55rem 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; color: var(--muted); }
.cost-table thead th { font-size: var(--t-xs); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--faint); }
.cost-table tbody th { font-weight: 600; }
.cost-table tbody th a { color: var(--text); }
.cost-table td.none { color: var(--faint); }
/* Footer, "Somewhere new →": pointing at it shows where it'll take you, in a small card above it (somewhere.js) */
.somewhere-wrap { position: relative; display: inline-block; }
.somewhere-card { position: absolute; left: 50%; bottom: calc(100% + 0.45rem); z-index: 5; width: max-content; max-width: min(16rem, 70vw); padding: 0.4rem 0.65rem; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); box-shadow: 0 10px 24px -16px rgb(0 0 0 / 0.4); text-align: left; font-size: var(--t-s); line-height: 1.35; color: var(--text); opacity: 0; translate: -50% 4px; pointer-events: none; transition: opacity 0.25s var(--settle), translate 0.25s var(--settle); }
.somewhere-card strong { display: block; font-family: var(--serif); font-size: var(--t-m); font-weight: 600; }
.somewhere-kind { display: block; color: var(--muted); font-size: var(--t-xs); }
.somewhere-wrap.open .somewhere-card { opacity: 1; translate: -50% 0; }
@media (prefers-reduced-motion: reduce) { .somewhere-card { transition: none; translate: -50% 0; } }
.paid-ink { display: inline-block; }
.paid-wait .paid-ink { clip-path: inset(0 100% 0 0); }
.paid-wait.paid-write .paid-ink { clip-path: inset(0 0 0 0); transition: clip-path 0.7s cubic-bezier(0.4, 0, 0.3, 1) var(--d, 0s); }
  .cost-table { min-width: 0; }
  .cost-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .cost-table tr { display: block; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
  .cost-table th, .cost-table td { display: block; padding: 0.1rem 0; border: 0; }
  .cost-table tbody th { margin-bottom: 0.2rem; }
  .cost-table td::before { content: attr(data-label) ": "; color: var(--faint); }
```

## Cut 2027-01-01: Redline, and the drawings beside the Colophon clock

```css
.lt-icon { display: inline-block; width: 1em; height: 1em; margin-right: 0.35em; vertical-align: -0.15em; fill: var(--warm); opacity: 0.8; }
.lt-icon .lt-cloud { fill: var(--bg); stroke: var(--muted); stroke-width: 1.3; stroke-linejoin: round; }
.lt-icon:has(.lt-drop) { overflow: visible; }
.lt-icon .lt-drop { fill: none; stroke: var(--muted); stroke-width: 1.1; stroke-linecap: round; opacity: 0; }
.lt-icon .lt-moon-dark { fill: var(--warm); fill-opacity: 0.12; stroke: var(--warm); stroke-width: 0.8; stroke-opacity: 0.45; }
.lt-icon .lt-rays { fill: none; stroke: var(--warm); stroke-width: 1.5; stroke-linecap: round; }
/* Redline (redline.js): the page's own spec, drawn over it in red */
.rl { position: fixed; inset: 0; z-index: 2147482000; pointer-events: none; display: none; font: 500 11px/1.35 var(--sans); color: var(--redline); }
html.redline .rl { display: block; }
.rl-rhythm { position: absolute; inset: 0; background: repeating-linear-gradient(to bottom, transparent 0 calc(var(--rl-line) - 1px), color-mix(in srgb, var(--redline) 16%, transparent) calc(var(--rl-line) - 1px) var(--rl-line)); background-position: 0 var(--rl-shift); }
.rl-cols { position: absolute; top: 0; bottom: 0; border-inline: 1px dashed color-mix(in srgb, var(--redline) 60%, transparent); background: color-mix(in srgb, var(--redline) 3%, transparent); }
.rl-cols::before { content: "← " attr(data-w) " →"; position: absolute; left: 0; right: 0; top: 3.9rem; text-align: center; letter-spacing: 0.04em; }
.rl-box, .rl-pad, .rl-tag, .rl-gap { position: absolute; display: none; }
.rl.hit .rl-box, .rl.hit .rl-pad, .rl.hit .rl-tag, .rl.hit .rl-gap:not([hidden]) { display: block; }
.rl-box { outline: 1px solid var(--redline); background: color-mix(in srgb, var(--redline) 6%, transparent); }
.rl-pad { box-sizing: border-box; border-style: solid; border-color: color-mix(in srgb, var(--redline) 14%, transparent); }
.rl-gap { width: 0; border-left: 1px solid var(--redline); }
.rl-gap::before, .rl-gap::after { content: ""; position: absolute; left: -4px; width: 7px; border-top: 1px solid var(--redline); }
.rl-gap::before { top: 0; } .rl-gap::after { bottom: 0; }
.rl-gap-n { position: absolute; top: 50%; left: 6px; transform: translateY(-50%); padding: 0 4px; border-radius: 3px; background: var(--redline); color: var(--bg); font-variant-numeric: tabular-nums; }
.rl-tag { display: none; padding: 5px 8px 6px; border-radius: 6px; background: var(--redline); color: var(--bg); white-space: nowrap; box-shadow: 0 8px 20px -12px rgb(0 0 0 / 0.5); font-variant-numeric: tabular-nums; }
.rl-tag strong { display: block; font-weight: 600; }
.rl-tag span { display: block; opacity: 0.92; }
.rl-badge { position: fixed; right: 1rem; bottom: 1rem; z-index: 2147482001; display: none; align-items: center; gap: 0.5rem; padding: 0.35rem 0.35rem 0.35rem 0.75rem; border-radius: 999px; background: var(--redline); color: var(--bg); font: 500 var(--t-xs)/1.2 var(--sans); font-variant-numeric: tabular-nums; }
html.redline .rl-badge { display: flex; }
.rl-close { border: 0; border-radius: 50%; width: 1.5rem; height: 1.5rem; background: color-mix(in srgb, var(--bg) 22%, transparent); color: inherit; font: var(--t-l)/1 var(--sans); cursor: pointer; }
@media print { .rl, .rl-badge { display: none !important; } }
.sw[data-t="redline"] .sw-chip { background: var(--redline); }
/* Footer clock: the digits that change roll up into place when the minute turns (localtime.js) */
.lt-clock > span { display: inline-block; white-space: pre; }
.lt-clock > .lt-roll { animation: lt-roll 0.45s cubic-bezier(0.2, 0.7, 0.3, 1) both; }
@keyframes lt-roll { from { opacity: 0; translate: 0 0.55em; } to { opacity: 1; translate: 0 0; } }
/* Footer, January 1: a small ink firework bursts once beside the clock (localtime.js) */
.lt-fw-box { position: relative; display: inline-block; width: 0; height: 1em; vertical-align: -0.15em; }
.lt-firework { position: absolute; left: -0.25em; top: -1.05em; width: 1.5em; height: 1.5em; overflow: visible; pointer-events: none; animation: lt-fw-out 0.6s ease 1.7s both; }  /* above the sun or moon, taking no room */
.lt-firework path { fill: none; stroke: var(--warm); stroke-width: 1.4; stroke-linecap: round; stroke-dasharray: 6 6; animation: lt-fw-ray 0.7s cubic-bezier(0.2, 0.8, 0.3, 1) 0.3s both; }
.lt-firework path:nth-child(even) { stroke: var(--accent); animation-delay: 0.42s; }
.lt-firework circle { fill: var(--warm); animation: lt-fw-spark 0.5s ease-out both; }
@keyframes lt-fw-ray { from { stroke-dashoffset: 6; } to { stroke-dashoffset: -1; } }
@keyframes lt-fw-spark { 0% { opacity: 0; translate: 0 6px; } 60% { opacity: 1; translate: 0 0; } 100% { opacity: 0; } }
@keyframes lt-fw-out { to { opacity: 0; } }
/* Footer clock: a clear sky turns the sun's rays once; the hour rocks a small bell (localtime.js) */
.lt-rays.lt-turn { transform-box: view-box; transform-origin: 10px 10px; animation: lt-turn 1.6s cubic-bezier(0.4, 0, 0.2, 1) both; }
@keyframes lt-turn { to { rotate: 45deg; } }
.lt-bell-box { position: relative; display: inline-block; width: 0; height: 1em; }
.lt-bell { position: absolute; left: -2.2em; top: -1.05em; width: 0.95em; height: 0.95em; overflow: visible; fill: none; stroke: var(--warm); stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; transform-origin: 50% 15%; animation: lt-bell-rock 1.4s ease-in-out both, lt-bell-out 0.5s ease 1.6s forwards; }
.lt-bell circle { fill: var(--warm); stroke: none; }
@keyframes lt-bell-rock { 0% { rotate: 0deg; opacity: 0; } 10% { opacity: 1; } 22% { rotate: 18deg; } 42% { rotate: -14deg; } 62% { rotate: 8deg; } 80% { rotate: -4deg; } 100% { rotate: 0deg; opacity: 1; } }
@keyframes lt-bell-out { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce), print { .lt-bell-box { display: none; } .lt-rays.lt-turn { animation: none; } }
```
