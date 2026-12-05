# Visual design prototype

Open `index.html` in a browser. No installation or build is required.

On Windows, from the repository root:

```powershell
Start-Process .\design-prototype\index.html
```

For a consistent origin across pages (including saved theme preferences and same-origin font loading), Python can optionally serve these static files:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory design-prototype
```

Then open <http://127.0.0.1:8000/>. Stop the server with Ctrl+C.

## Scope

The homepage, Products and Research use the **Aperture** design system: `home.css` and `home.js`, plus the existing `theme.js`, page-specific CSS/JS, and the shared `editor.js`/`editor.css` editing layer. The remaining two pages use `styles.css` and remain earlier drafts. The prototype works without a build step, a framework or a backend. JavaScript controls the theme, the full-screen menu, product interactions, the Connect composer and the in-browser editor; without JavaScript a plain navigation row appears in place of the menu, all product entries remain readable, the Research collections remain visible, and the Connect form falls back to opening email.

Names, photographs, biography, social-profile URLs, products, experience, résumé, network, open-source entries and publication metadata await real content. Social links open platform homepages with an explicit notice. Product destinations point at the existing detail-layout specimen and are labelled as placeholders on the page. The essay is labelled sample material, not a personal publication.

The theme follows the operating system until explicitly switched, then saves the choice in local storage. Storage restrictions and `file:` URL behaviour vary by browser; use the optional local server if cross-page persistence is unavailable. When storage is blocked, switching still works on the current page. The switch appears both on the page and inside the menu, and both controls stay in sync.

## Pages

- `index.html`: **rebuilt** homepage; full biography, portrait, social links and an expandable product showcase.
- `products.html`: **rebuilt** founder product collection with a featured SaaS spread, Android, AI agent, web application and independent project entries.
- `project.html`: optional product-detail layout (earlier draft).
- `research.html`: **rebuilt** as a short research landing page: a masthead and the three **Ways in** collection rows.
- `reverse-engineering.html`, `case-studies.html`, `essays.html`: **rebuilt** collection landings sharing `collection.css`; each has an oversized title, a short deck, collection metadata and an empty entry index ready for real writing.
- `experience.html`: **rebuilt** as a written founder/builder record: three expandable entries with what was built, what worked, what failed and what was learned, plus a résumé strip. No education.
- `network.html`: **rebuilt** Connect page with a working message composer (X, LinkedIn, Email, Instagram) and a directory for friends and communities.
- `open-source.html`: **rebuilt** Open source page: a GitHub profile block with placeholder stats and an illustrative contribution grid, repository rows and a contributions index.
- `article.html`: long-form reading specimen.

The three-line trigger opens one full-screen index holding Home, Products, Research, Experience, Connect and Open Source (annotated “and GitHub contributions”), plus social links and the placeholder notice. Destinations are not repeated in a second navigation list. The former Blog has become Essays. Public Archive and Daily Building Notes pages were removed.

## Visual decisions — homepage (Aperture)

- **The name is the masthead.** Fraunces at display optical size, with its `WONK` and `SOFT` axes at editorial settings, sets the name as the largest object on the page. Newsreader carries the biography and product prose; Fragment Mono is reserved for indices, captions and apparatus. All three are self-hosted OFL families.
- **An ink rail, not a header bar.** A fixed dark rail holds the menu trigger, section index, progress rule and a 4px cobalt seam. The page content begins beside it. The name and major headings break slightly left of the text grid to keep the composition asymmetric rather than boxed.
- **A cover, not a hero card.** Introduction, name, lede, social links and an edge-bleeding portrait plate share one editorial grid. The portrait is an explicitly labelled placeholder until a real photograph exists. On small screens the social links come before the portrait so identity is readable without scrolling through an image.
- **A product index, not a card wall.** Products are rows that expand in place, one at a time; the first is open on arrival. A floating preview plate follows the pointer over closed rows on fine-pointer devices. The plate is decorative, and the expanded row always carries the real image, so nothing depends on hover.
- **The name responds without performing.** Over the cover, pointer position flexes the Fraunces axes within a deliberately narrow range (weight, softness, wonk). It eases back on leave, starts from the CSS variables so the ranges stay editable, and is disabled for coarse pointers and reduced motion.
- **Restrained palette.** Warm paper, near-black ink, a cobalt interaction accent and a single pale accent tint. No gradients, glass, cards, badges or decorative dividers. Light and dark modes share geometry and differ only in ground, ink, rules and accent.
- **Motion with a job.** The name rises once, sections reveal on entry, menu items stagger, and product rows expand with a grid-row transition. The rail reports the current section and reading progress. Every duration and distance is a CSS custom property; `prefers-reduced-motion` removes the effects.
- **Print and no-JavaScript are first-class.** Print hides navigation and chrome, opens every product panel and removes reveal opacity. Without JavaScript the reveal state is neutral, all products are open and a plain navigation row replaces the menu trigger.

## Verification — homepage

Verified in headless Google Chrome on 5 December 2026, served over local HTTP:

- **Axe runs** at 1440, 768, 390, 320 and short landscape sizes, each in both themes, plus the open menu at 1440, 768, 390, 320, 1440×560 and 844×390 (WCAG 2.0/2.1 A/AA plus best-practice): **0 violations** and no console or page errors. One colour-contrast item per run is reported as incomplete because the fixed grain overlay and the rail's pseudo-element obscure the sampled background; measured pairs are 8.4:1 for rail labels and 16.1:1 for the identity name.
- **20 viewport widths** from 320 to 1920 px, including the 760/761 and 980/981 breakpoints: no horizontal overflow.
- **Keyboard menu**: Enter opens, focus lands on Close, Tab reaches the theme control and then all six destinations, Escape closes and returns focus to the trigger; `aria-expanded` is updated on both triggers and page scrolling is locked while open. On short landscape viewports the index stays complete and the menu body scrolls only for the social/footer block.
- **Product index**: Enter expands a row, collapses the previously open row, removes `inert` from the open panel and exposes its link to Tab order; the pointer preview appears only on fine-pointer hover and is hidden for open rows.
- **Living name**: pointer movement changes the three Fraunces axis variables and they return to their CSS-defined base values on leave.
- **Theme**: switching updates both labels, writes to local storage, survives reload and works from inside the menu.
- **Tap targets**: every visible interactive target is at least 24px wide and 44px high at 390px, including the social links, text links, menu controls and product rows.
- **No JavaScript**: navigation is visible, menu and theme triggers are hidden, all three product panels are open, no panel is inert and nothing is left transparent.
- **Reduced motion**: reveals and the name settle immediately, the preview never appears and menu animation is effectively removed.
- **Print**: rail, top bar and menu are hidden; product rows are open and revealed content is fully opaque.
- Screenshots captured at 1440, 1180, 768, 390 and 320 px in both themes, including the open menu, biography, products and pointer preview.

Testing used emulated viewport sizes in Chrome, not physical devices. Firefox, Safari and manual screen-reader behaviour remain unverified; automated checks are not a full accessibility audit. The page has not yet been reviewed by a human on a physical phone or tablet.

## Products

The product collection uses `products.css` and `products.js`. Five explicitly labelled interface studies in `assets/products/` demonstrate desktop, Android, agent, browser and utility media. The lead spread has two switchable views. Category buttons filter the existing entries in place, and each illustration can be inspected at a larger size in a keyboard-accessible dialog.

To add real work, edit or append an entry in `products.html`, set its `data-type` to an existing filter category, and supply the real name, logo, screenshot or screenshots, and a factual summary. Use descriptive alt text and set the image dimensions. Replace the pending destination with the actual product website, Play Store listing, demo, or repository; add a detail link when a longer explanation is useful. The order and layout of the entries are independent of their category.

Verified in Chrome at 20 widths from 320 to 1920 px, with no horizontal overflow. Ten axe checks across light and dark pages, the filtered collection, navigation, and image inspector found no violations. The shared rail’s decorative pseudo-element still prevents axe from sampling its background automatically. Keyboard navigation, touch zoom, focus return, theme persistence, reduced motion, and the no-JavaScript fallback were also checked.

## Research

The research page is deliberately short: an oversized **Research** masthead with a one-line deck and a placeholder note, followed by the three **Ways in** collection rows (Reverse engineering, Case studies, Essays), then the footer. It uses `research.css` on the shared Aperture shell. There is no index script, filter or density control; the collections are the only content until real writing arrives.

Edit the collection names, descriptions and destinations directly in `research.html`, or duplicate a `.rs-collection` row to add another. The in-browser editor can rewrite all of that text in place. The earlier featured teardown, dispatch index, notebook, method, reading specimen and subscribe block were removed at the owner's request to keep the page simple; `article.html` remains the long-form reading specimen. The three diagram plates in `assets/research/` are retained but currently unused.

Verified in Chrome at 20 widths from 320 to 1920 px with no horizontal overflow. Six axe checks (1440 light and dark, 768, 390 light and dark, 320) found no violations; the one remaining incomplete colour-contrast item is the shared rail’s decorative pseudo-element. The collection destinations resolve, the editor can rewrite the title and a collection description and restore the draft, and without JavaScript the navigation and all three collections remain visible. The page is about 1,705 px tall at 1440 px.

## Collection pages

`reverse-engineering.html`, `case-studies.html` and `essays.html` share `collection.css`. Each is intentionally short: a masthead with an oversized title, a one-sentence deck, collection metadata with a link back to Research, and an index section that states the collection is empty. Essays also links to the `article.html` reading specimen. There is no collection JavaScript.

To add an entry later, replace the `.cl-empty` block with entry rows, keeping the heading and metadata structure consistent. The in-browser editor can rewrite the title, deck, empty-state copy and links in place.

Verified in Chrome at 20 widths from 320 to 1920 px per page with no horizontal overflow. Nine axe checks (three viewports for each collection) found no violations beyond the shared rail’s incomplete colour-contrast sample. The Research link, the Essays specimen link, the editor draft restore and the no-JavaScript state were checked on all three pages.

## Experience

`experience.html` uses `experience.css` on the shared `interior.css` masthead. It is written as a record, not a list of titles: three placeholder entries (now, earlier, before that) each expand into four notes — what was built, what worked, what failed and what was learned. A résumé strip sits at the end and is marked pending. There is no education section.

Replace the placeholder role, organisation, dates and notes with real material. The disclosures are native `details`/`summary`, so the long accounts work without JavaScript.

## Connect

`network.html` uses `connect.css` and `connect.js`. The composer writes a message locally, copies it, and opens the selected platform’s messaging page; email opens the mail app. There is no backend, so nothing is sent from the page itself. The direct links and the friends/communities directory are explicitly placeholders.

Without JavaScript the channel chips are hidden and the form falls back to a `mailto:` submission. The platform links remain available.

## Open source

`open-source.html` uses `open-source.css` and `open-source.js`. The GitHub block shows handle, statistics and graph placeholders (all counts are em dashes); the grid is a clearly labelled illustrative pattern, not real activity. Repository and contribution rows are placeholders for real projects and pull requests.

Replace `your-handle`, the statistic values, the graph (once a data source exists), repository names and links, and contribution records with real information. The site does not call the GitHub API yet.

Verified across the three pages in Chrome at 20 widths each from 320 to 1920 px with no horizontal overflow. Nine axe runs (1440 light and dark, and 390 light, on each page) found no violations; the only incomplete item is the shared rail’s colour-contrast sample. The menu destination, local links, editor draft restore, Connect message composition/copy/channel switch, the 371-cell placeholder graph and the no-JavaScript states were checked.

## Assets

Fonts are local; rendering needs no network connection.

- **Fraunces** variable (weight 100–900, optical size and `SOFT`/`WONK` axes), by Undercase Type. Source: [Google Fonts](https://fonts.google.com/specimen/Fraunces). SIL Open Font License in `assets/fonts/Fraunces-OFL.txt`.
- **Newsreader** variable roman and italic (300–600), by Production Type. Source: [Google Fonts](https://fonts.google.com/specimen/Newsreader). SIL Open Font License in `assets/fonts/Newsreader-OFL.txt`.
- **Fragment Mono**, by Wei Huang. Source: [Google Fonts](https://fonts.google.com/specimen/Fragment+Mono). SIL Open Font License in `assets/fonts/FragmentMono-OFL.txt`.
- Schibsted Grotesk, Spectral and Inter remain in `assets/` for the two pages still using `styles.css`; licences sit beside them. They are not part of the homepage direction.
- `portrait-placeholder.svg`, `product-desktop-placeholder.svg`, `product-mobile-placeholder.svg`: original, explicitly labelled image placeholders used by the earlier pages. The rebuilt homepage reserves image space with labelled, theme-aware HTML placeholders instead.
- Article photograph: [Unsplash image source](https://images.unsplash.com/photo-1455390582262-044cdead277a), downloaded at 1200 × 800. [Unsplash license](https://unsplash.com/license). Used only as a clearly labelled editorial specimen.

## Editing in the browser

Every page loads `editor.js` and `editor.css`, which add a small dock at the bottom-right. Press **Edit page** to make the page's text blocks editable in place: headings, paragraphs, list items, captions, table cells, disclosures, navigation labels, the menu and the footer. Click an outlined block and type. **Duplicate** and **Delete** act on the focused block, and **Undo** reverses those structural changes; the browser's own undo still handles typing.

**Save draft** stores the edited document in this browser's local storage under `aperture-editor-draft:<page path>`; the next visit offers to restore it. **Export** downloads the edited HTML file, which can replace the file in `design-prototype/`. **Reset** discards the draft and reloads the original. Drafts are per browser and per page, and are never uploaded anywhere.

The editor changes text and repeats or removes existing blocks. It does not upload images, change colours or layout, reorder blocks by dragging, or publish to a server. The private admin described below is still future work; this is a local editing layer for the prototype.

## Future editing

The persistent requirements are in root `AGENTS.md`: all personal content, photographs, headings, navigation labels and collection entries must be editable through a future private visual editor, including uploads, drafts, publish/unpublish, delete and reorder. The local in-browser editor above is a prototype aid; no server-backed admin, authentication or publishing workflow is implemented.

Every homepage element that carries identity is content: the name, lede, biography, portrait caption, social labels and URLs, product name, summary, extended description, media label, destination and the note. Section structure and the number of product rows are data, not layout. Editorial controls for the name's weight, optical softness and wonk are exposed as CSS custom properties (`--name-wght`, `--name-soft`, `--name-wonk`), as are reveal, menu and product motion timings.

Wait for visual approval before selecting or implementing production architecture.
