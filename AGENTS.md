# AGENTS.md

Persistent instructions for AI coding agents working in this repository.

## Current state

- **Stage**: Production personal publishing site and private studio implemented; awaiting owner deployment to Cloudflare.
- **Architecture**: Astro 7 server rendering on Cloudflare Workers, Cloudflare D1 for content/settings/revisions, R2 for media, GitHub OAuth with an owner-only signed session, and a Tiptap rich-text admin. The approved design source remains in `design-prototype/`; the root is now the production app. The original root starter was preserved as `design-prototype/root-starter.html`.
- **Private admin**: `/admin` is implemented and restricted to `lokeshvangur` (GitHub ID 309329838 when configured). It supports rich-text editing, uploads, drafts, owner previews, publishing, unpublishing, deletion, reordering and revision restore. Visitors cannot edit or see drafts.
- **Not used**: Supabase is not required; Cloudflare D1/R2 cover database and media on free tiers.
- **Production baseline**: `v1.0.0`, deployed and verified at <https://lokesh-personal-site.vangur-lokesh.workers.dev> (Worker `lokesh-personal-site`, version `9469709e-bf96-48d9-9f31-d317671181ef`). D1 `lokesh-site`, R2 `lokesh-site-media`, owner-only GitHub OAuth, and the development login returns 404 in production. Preserve the production database, media, authentication and published content; do not redesign or redeploy without approval. Deployment runs with `--keep-vars`.
- **Preview**: `npm run dev` at `http://127.0.0.1:4321/`. Production build: `npx astro build`. Deployment: `npm run deploy` after account setup.
- **Do not invent** architecture decisions, frameworks, services, paid dependencies, or build commands that do not exist. Payments, subscriptions and a website message inbox are intentionally deferred.

## Project objective

Build a sophisticated, minimal personal publishing website, not a generic portfolio or SaaS landing page. Prioritize authenticity, craftsmanship, readability, and simplicity.

## Product requirements

Preserve agreed public and private publishing requirements:

- **Home is primary**: Full personal biography, biography portrait, social links (LinkedIn/GitHub/X/Instagram), and an image-led, growing product collection. A tiny profile photograph belongs beside the header name; use explicit image placeholders until real photographs are supplied.
- **Navigation**: One full-screen index contains Home, Products, Research, Experience, Connect (the network page) and Open Source with GitHub contributions. It adapts naturally on mobile and destinations are not repeated in a second navigation list.
- **Products**: Software products, SaaS, apps, web applications and AI agents. Support logos, screenshots, descriptions, real external destinations and optional product-detail pages.
- **Research**: Essays, Case Studies, Product Reverse Engineering, and a shared long-form reading layout supporting photographs/captions, headings, links, quotes, lists, tables and code.
- **Experience**: Software-building work history and résumé, without education.
- **Network / Open Source**: Friends, professional connections and communities; repositories, projects and contributions, respectively.
- **Removed destinations**: Do not restore Recent Publications, Public Archive, Daily Building Notes, a separate Blog, or separate side-project sections.
- **Private admin** (implemented at `/admin`, owner-only): All personal content, photographs, headings, navigation labels, products, research, experience, résumé, network and open-source entries must remain editable without code changes. Preserve visual rich-text editing, image/file uploads, drafts, publishing, unpublishing, deletion and reordering.

## Design standards

- Personal, handcrafted editorial minimalism with equally refined warm light/dark modes; preserve the persistent theme switch and accessible sun/moon controls.
- Fraunces Variable provides substantial, soft, sculptural headings; Newsreader supports readable body text; Fragment Mono is reserved for indices, captions and controls. Evaluate variable-font settings in the browser, not just in source.
- Home needs room for a long biography; products need deliberate image composition, not text-only lists or repetitive cards.
- Exceptional typography, spacing, alignment, and visual hierarchy.
- No gradients, glassmorphism, bento grids, excessive cards, repetitive horizontal dividers, decorative badges, or generic AI aesthetics.
- No fabricated personal information, achievements, or marketing copy.
- Responsive and accessible by default.
- Use clearly identified temporary placeholders where real information is unavailable.

## Engineering standards

- Prefer the simplest reliable solution.
- Avoid overengineering, unnecessary abstractions, and dependencies.
- Use free and open-source technologies wherever practical.
- Minimize recurring infrastructure costs.
- Never expose secrets or credentials.
- Maintain readable, maintainable code.

## Development workflow

- Inspect existing files before making changes.
- Respect approved architecture and design decisions.
- Implement only the currently approved stage.
- Do not silently introduce frameworks, services, or paid dependencies.
- Inspect the actual rendered site before visual changes. Review desktop/mobile screenshots in both themes and iterate; verify links, keyboard access, contrast, responsive layout and theme persistence before claiming completion.
- Report changes, tests/verification, limitations, and unresolved issues honestly.
- Update `AGENTS.md` when significant architectural decisions are approved.
