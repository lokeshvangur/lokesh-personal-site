# Lokesh Vangur — personal site and private studio

A production personal publishing website with a private, owner-only CMS. Visitors see the published site; only the owner can sign in, edit, preview, publish or unpublish content.

The Aperture visual design lives on. The editable prototype is retained in `design-prototype/`.

## Stack

| Part | Choice |
|---|---|
| Public site and server | Astro 7 (server rendering) |
| Hosting | Cloudflare Workers, free plan |
| Content database | Cloudflare D1 (SQLite), free plan |
| Media storage | Cloudflare R2, free plan |
| Private admin | Astro pages + React islands |
| Rich-text editor | Tiptap / ProseMirror (MIT-licensed core) |
| Owner login | GitHub OAuth, restricted to the owner account |
| Session | Signed, HttpOnly, SameSite cookie |
| Source control | GitHub repository owned by `lokeshvangur` |

Supabase is **not required** by this implementation. Cloudflare D1 and R2 cover the database and media on free tiers, keeping everything in one account. If you prefer Supabase later, it can replace D1/R2, but nothing here depends on it.

## What works now

- Public pages: Home, Products, Research and its three collections, long-form articles, Experience, Connect and Open source.
- Private admin at `/admin` with owner-only GitHub login.
- Rich-text editing with headings, bold/italic, lists, quotes, code, links, tables and image uploads.
- Upload, replace and delete media (10 MB per file on the free tier).
- Drafts, owner-only previews, publishing, unpublishing, deletion and reordering.
- Revision history with restore.
- Editable identity, social destinations, GitHub handle, résumé link and every interface label.
- Real GitHub profile and repository data, cached for 30 minutes.
- Content export for backups.
- Responsive light/dark public design, accessible menu and keyboard controls.

Products, Experience entries, writing and community entries start empty because no real material has been supplied. The admin is ready for them.

## Local development

Requirements: Node.js 24+, npm, and a Cloudflare account only for deployment.

```powershell
npm install

# Local Cloudflare bindings
npx wrangler d1 migrations apply DB --local
npx wrangler d1 execute DB --local --file=./db/seed.sql

npm run dev
```

Open <http://127.0.0.1:4321>. The admin is at <http://127.0.0.1:4321/admin>.

`.dev.vars` holds local-only values and is gitignored. `DEV_LOGIN=1` enables the local development sign-in at `/auth/dev`, so you do not need a GitHub OAuth app to work locally. The development route returns 404 outside development.

Useful checks:

```powershell
npm run check     # Astro + TypeScript diagnostics
npx astro build   # production build
```

## The private admin

Sign in with GitHub. Access is restricted to the configured owner login and, when set, the owner’s numeric GitHub ID. Being merely logged in to GitHub is not enough.

- **Pages** — the six fixed pages. Edit the masthead fields, supporting note, metadata labels, portrait and main prose.
- **Products** — name, summary, category, website, repository, store link, logo, screenshots, featured-on-home flag and long description.
- **Writing** — collection, excerpt, cover, date and the full rich-text body. Published entries appear in their collection automatically.
- **Experience** — role, organisation, period, summary, what worked, what failed, what was learned and the longer account.
- **People / Communities** — friends, connections and groups with links and notes.
- **Repositories / Contributions** — selected GitHub work and specific contributions.
- **Media** — upload and delete images and files.
- **Settings** — name, tagline, description, email visibility, social links, GitHub handle, résumé URL, interface labels, GitHub refresh and content export.

The workflow is: edit → **Save draft** → **Preview** → **Publish**. A draft is never visible to visitors. Unpublishing withdraws it. Deleting is permanent after confirmation. Earlier saves can be restored from the entry’s History section.

## Architecture

```
Browser
├── Public pages ── Astro SSR ── D1 (published content) + R2 (media)
└── /admin ── GitHub OAuth ── signed owner session
                  └── D1 (drafts, settings, revisions) + R2 (uploads)
```

- `src/pages/` public routes and admin/API routes
- `src/lib/` content, auth, rendering, GitHub and schema helpers
- `src/components/` the rich-text editor and shared entry form
- `src/styles/` Aperture design and admin styles
- `migrations/` D1 schema
- `db/seed.sql` initial identity and six pages
- `design-prototype/` the retained static design prototype

Rich text is stored as Tiptap JSON and rendered through a strict allowlist renderer, not raw HTML. Media is served from R2 through `/media/...`. GitHub data is cached in D1, so a GitHub outage shows the last good data rather than a broken page.

## Production baseline

The working deployment was frozen as **v1.0.0** on 5 December 2026.

| Item | Value |
|---|---|
| Public URL | <https://lokesh-personal-site.vangur-lokesh.workers.dev> |
| Worker | `lokesh-personal-site` |
| Baseline Git tag | `v1.0.0` |
| Deployed version ID | `9469709e-bf96-48d9-9f31-d317671181ef` |
| Owner | GitHub `lokeshvangur` (ID `309329838`) |
| OAuth callback | `https://lokesh-personal-site.vangur-lokesh.workers.dev/auth/callback` |

### Resource bindings

| Binding | Resource | Purpose |
|---|---|---|
| `DB` | D1 `lokesh-site` (`0cc4d9bf-3b76-4b22-bccc-841cff4f294e`) | Pages, entries, settings, media records and revisions |
| `MEDIA` | R2 `lokesh-site-media` | Uploaded images and files |
| `ASSETS` | Workers static assets | The Astro client build |
| `SESSION` | Workers KV, auto-provisioned by the Astro Cloudflare adapter | Adapter session support |
| `ENVIRONMENT` | Worker variable: `production` | Disables the development login |
| `OWNER_GITHUB_LOGIN` | Worker variable: `lokeshvangur` | Owner allowlist |
| `OWNER_GITHUB_ID` | Worker variable: `309329838` | Owner identity check |
| `SESSION_SECRET` | Worker secret | Signs owner session cookies |
| `GITHUB_CLIENT_ID` | Worker secret | GitHub OAuth application |
| `GITHUB_CLIENT_SECRET` | Worker secret | GitHub OAuth application |
| `GITHUB_TOKEN` | Optional Worker secret | Enables the GitHub contribution calendar |

Only binding **names** are documented. Secret values never belong in this repository, the README, logs or chat. `.dev.vars` and all `.env` files except `.env.example` are gitignored.

The database, media, authentication configuration and published content are external production resources. A Git checkout or code rollback does not contain them and must not reset them.

### Deployment commands

```powershell
npm install
npm run check
npm run build
npm run deploy          # build, then wrangler deploy --keep-vars
npx wrangler deployments list
```

`--keep-vars` is deliberate: it prevents Wrangler from deleting dashboard-managed variables and secrets during a deployment. Secrets should still be managed with `wrangler secret put` and re-verified after deployment.

### Recovery procedure

1. **Record the current state.** Do not delete or recreate D1, R2 or the Worker.
2. **Roll back code if needed:**
   ```powershell
   npx wrangler deployments list
   npx wrangler rollback <version-id>
   ```
   Alternatively, check out tag `v1.0.0` and run `npm run deploy` after approval. A code rollback does not roll back secrets, bindings, database content or media.
3. **Back up data before any restore:**
   ```powershell
   npx wrangler d1 export DB --remote --output backup-YYYY-MM-DD.sql
   ```
   Also sign in to `/admin`, open Settings and use **Export content JSON**. Save media files from the media library or download R2 objects:
   ```powershell
   npx wrangler r2 object get lokesh-site-media/uploads/... --file=local-copy
   ```
4. **Restore the database** into a fresh D1 database, verify it, update the `database_id` in `wrangler.jsonc`, and deploy only after approval. Never import over production without a verified backup and explicit approval.
5. **Restore media** with `wrangler r2 object put` using the original object keys, or re-upload through the admin.
6. **Recover authentication:** if sessions are suspect, rotate `SESSION_SECRET` (this signs everyone out). If the GitHub OAuth app credentials are lost, create replacement credentials in GitHub, set the Worker secrets again, and deploy after approval.
7. **Verify:** Home returns 200, `/admin` redirects to login, `/auth/github` redirects to GitHub, `/auth/dev` returns 404, owner sign-in succeeds, and a draft can be previewed and published.

## Deploying to your Cloudflare account

These steps need your Cloudflare and GitHub authorization. Nothing has been deployed to a remote account yet.

1. **Sign in Wrangler**

   ```powershell
   npx wrangler login
   ```

2. **Create the database**

   ```powershell
   npx wrangler d1 create lokesh-site
   ```

   Copy the returned `database_id` into `wrangler.jsonc`, replacing the zero UUID.

3. **Apply the schema and seed remotely**

   ```powershell
   npx wrangler d1 migrations apply DB --remote
   npx wrangler d1 execute DB --remote --file=./db/seed.sql
   ```

4. **Create the media bucket**

   ```powershell
   npx wrangler r2 bucket create lokesh-site-media
   ```

5. **Create a GitHub OAuth app**
   - GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
   - Homepage URL: your final site URL (or the `*.workers.dev` URL for now).
   - Authorization callback URL: `https://YOUR-SITE/auth/callback`.
   - Copy the Client ID and generate a Client secret.

6. **Set secrets**

   ```powershell
   npx wrangler secret put SESSION_SECRET
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   # Optional: enables the GitHub contribution calendar
   npx wrangler secret put GITHUB_TOKEN
   ```

   Generate a session secret with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   If Wrangler says the Worker does not exist yet, run `npx wrangler deploy` once, add the secrets, then deploy again.

7. **Deploy**

   ```powershell
   npm run deploy
   ```

8. **Visit `/admin`**, sign in with GitHub as `lokeshvangur`, and publish a test change.

`wrangler.jsonc` already sets `OWNER_GITHUB_LOGIN` and `OWNER_GITHUB_ID`. `GITHUB_TOKEN` is optional: without it the profile and repositories are live, while the contribution calendar shows an honest “data pending” note.

### Custom domain

No domain has been purchased. The site works on the free `*.workers.dev` address first. When you buy one, add it in Cloudflare Workers → your Worker → Settings → Domains & Routes. If the registrar is elsewhere, point the domain’s nameservers at Cloudflare.

### Free-tier notes

- Workers Free: request and CPU limits; static assets are free and unlimited.
- D1 Free: limited daily rows read/written and 5 GB storage.
- R2 Free: 10 GB storage and free egress.
- Keep uploaded images compressed. The admin enforces a 10 MB per-file limit.
- GitHub API calls are cached for 30 minutes.

Check current provider limits before relying on them for heavy traffic.

## Security and backups

- Never commit `.dev.vars`, OAuth secrets, API tokens or session secrets.
- Enable two-factor authentication on GitHub and Cloudflare.
- Rotate `SESSION_SECRET` to invalidate every session.
- Signed-in visitors can only see drafts through an owner session.
- Back up content with **Settings → Export content JSON** and save media files from the media library.
- D1 can also be exported with `npx wrangler d1 export DB --remote --output backup.sql`.

This is a small self-hosted publishing system, not a security-audited product. Keep dependencies updated and review access before making high-stakes claims.

## Verified

- `npm run check`: 0 errors, 0 warnings.
- `npx astro build`: succeeds.
- Chrome end-to-end test: owner login; page edit; draft privacy; owner preview; publish; article render; delete; media upload/serve/delete; product create/feature/publish/home/detail/delete; interface-label change and restore; sign-out; no-JavaScript public page.
- 10 axe runs (admin and public pages): 0 violations. One colour-contrast item remains “incomplete” because the decorative grain/rail overlay obscures axe’s background sample.
- Seven public routes at 390 px and 1440 px: no horizontal overflow.

Firefox, Safari, physical devices and screen readers have not been manually tested.

## Not included yet

- Payments, checkout, subscriptions or customer accounts (deferred until products exist).
- A website message inbox (social links only, as requested).
- Real personal content, photographs or a purchased domain.
- A live remote deployment (requires your account authorization).
