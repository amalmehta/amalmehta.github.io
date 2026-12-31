# Saved for later: Things I care about, 2026-12-31

Cut from What I try to live by, between Someday and Grateful for. The full earlier files are in git at 0476a78.

## values.html

````
    <!-- Hidden 2026-11-25 to 2026-12-07, back with Brain–computer interfaces for paralysis and Revamping the education system. -->
    <section class="inspo-group" id="things-i-care-about">
      <h2 class="section-title">Things I care about</h2>
      <ul class="inspo">
        <!-- New entries go here, one per line:
        <li class="inspo-item"><strong>The thing</strong> One line on why it matters to you.</li>
        -->
        <li class="inspo-item" data-at="project-bci.html" data-at-title="BCI Projects" data-at-where="Deep dive"><strong>Brain–computer interfaces for paralysis</strong></li>
        <li class="inspo-item" data-at="thinking.html#revamping-education" data-at-title="How do we revamp the education system?" data-at-where="Things I’m thinking about"><strong>Revamping the education system</strong></li><!-- Cut 2026-11-25, back 2026-12-07 -->
        <!-- Moved to Grateful for: <li class="inspo-item"><strong>Family and friends</strong> Cherish them.</li> -->
      </ul>
    </section>
````

## care.js, the first part

````
//  1. Things I care about: pointing at (or tabbing to) a line shows a small card under it linking to where that
//     care lives on the site (its data-at), a deep dive or a question. On phones the card simply sits under it.
  for (const li of document.querySelectorAll("#things-i-care-about .inspo-item[data-at]")) {
    const card = document.createElement("a");
    card.className = "care-card";
    card.href = li.dataset.at;
    const where = document.createElement("span");
    where.className = "care-where";
    where.textContent = li.dataset.atWhere || "";
    const title = document.createElement("span");
    title.className = "care-title";
    title.textContent = (li.dataset.atTitle || "") + " →";
    card.append(where, title);
    li.classList.add("has-card");
    li.append(card);
  }
````

## styles.css

````
/* What I try to live by (care.js): Things I care about lines link to where they live on the site */
#things-i-care-about .inspo-item.has-card { position: relative; }
.care-card { position: absolute; left: 0; top: calc(100% - 0.35rem); z-index: 3; display: flex; flex-direction: column; gap: 0.1rem; min-width: 14rem; max-width: 22rem; padding: 0.55rem 0.8rem; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); box-shadow: 0 12px 28px -16px rgb(0 0 0 / 0.4); text-decoration: none; opacity: 0; visibility: hidden; translate: 0 -4px; transition: opacity calc(0.2s * var(--pace)) var(--settle), translate calc(0.2s * var(--pace)) var(--settle), visibility 0s var(--settle) 0.2s; }
#things-i-care-about .inspo-item.has-card:hover .care-card, .care-card:focus-visible, #things-i-care-about .inspo-item.has-card:focus-within .care-card { opacity: 1; visibility: visible; translate: 0 0; transition: opacity calc(0.2s * var(--pace)) var(--settle), translate calc(0.2s * var(--pace)) var(--settle); }
.care-card:hover { text-decoration: none; border-color: color-mix(in srgb, var(--accent) 40%, var(--line)); }
.care-where { font: 600 var(--t-xs) var(--sans); letter-spacing: 0.06em; text-transform: uppercase; color: var(--faint); }
.care-title { font-family: var(--serif); font-size: var(--t-l); color: var(--accent); }
@media (hover: none) { .care-card { position: static; margin-top: 0.4rem; min-width: 0; padding: 0; border: 0; background: none; box-shadow: none; opacity: 1; visibility: visible; translate: none; } }
@media print { .care-card { display: none; } }
````
