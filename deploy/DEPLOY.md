# Deploying NewSkin

Nothing in this folder publishes anything. No account has been created. This is the
prep: what host, what to run, what to check.

## The host we picked: Cloudflare Pages, free plan, "Direct Upload"

Why this one and not the other free options:

- **GitHub Pages** — out. Their own docs say Pages "is not intended for or allowed to
  be used as a free web-hosting service to run your online business, e-commerce site."
  This is a shop, so it is off the table.
- **Vercel Hobby** — out. Their terms limit Hobby to "personal or non-commercial use".
- **Netlify free** — out. New accounts are on credit pricing: 300 credits a month, hard
  limit, and when the credits run out every site is paused and visitors get a "Site not
  available" page. Bandwidth costs 20 credits per GB, so the free tier is about 15 GB a
  month. This site ships ~100 MB of images; normal traffic could take it offline
  mid-month with no warning.
- **Cloudflare Pages** — in. Their pricing docs: "On both free and paid plans, requests
  to static assets are free and unlimited." Free plan limits are 500 builds a month,
  20,000 files, 25 MiB per file, 100 custom domains per project, unlimited
  collaborators, 30-day deployment history. Our build is 715 files, ~100 MB, largest
  file 1.4 MB. Inside every limit.

## What Amr has to do: one thing

Create a Cloudflare account in his own name.

- Go to the Cloudflare sign-up page, enter an email and a password, click Create
  Account, then click the verification link that arrives by email.
- No card. No GitHub account. No Git knowledge.
- Everything after that (building, uploading, the project name) we can do from here.

## Build

```
npm run build
```

That is the command, not `astro build`. It runs Tailwind, then Astro, then the pagefind
search index. A bare `astro build` leaves the header search broken (404 on its CSS).

Output directory: `dist` — 44 pages.

A ready-made zip of the last good build sits at `deploy/newskin-site.zip` (97 MB,
`index.html` at the root).

## Upload: two ways, both free

**1. Drag and drop in the dashboard (no command line).**
Workers & Pages → Create application → Pages → Get started → "Drag and drop your
files" → project name `newskin` → drop `deploy/newskin-site.zip` → Deploy site.
The site lands at `newskin.pages.dev`.
Ceiling: drag and drop takes a zip or a folder but allows **1,000 files**; we are at 715
now, so it fits with room for a few more designs. If the site grows past that, use
route 2.

**2. Command line.**
`npx wrangler pages deploy dist` — ceiling 20,000 files. Needs Node and a one-time
browser sign-in to Cloudflare.

A Direct Upload project cannot be converted to Git integration later; you would create
a new project instead. Fine: we deploy from this machine.

## Checklist before the first upload

- [ ] `npm run build` finishes and prints `44 page(s) built`
- [ ] `dist/index.html` exists (the zip root, not a subfolder)
- [ ] `dist/_headers` exists — cache headers for `/_astro/*`, `/img/*`, `/fonts/*`
- [ ] no `.DS_Store`, no source files, no `node_modules` inside the zip
- [ ] prices on the store page match his approved list: بنر 150، فينيل 220، فينيل + سلوفان
      280، التركيب منفصل، الشحن حسب المحافظة
- [ ] the WhatsApp button opens `wa.me/201126734920`

## Check on the live URL after the first deploy

- header search opens and returns results (this is the pagefind step; if it 404s, the
  build was wrong)
- one design page: images load, the try-on/lightbox still works
- store page: prices render, WhatsApp link opens a chat
- at 390 px wide: no sideways scroll

## Custom domain, later

Free subdomain now: `newskin.pages.dev`. A real domain (`newskin.com` or similar) is
bought separately and needs an international card — that is a cost and a decision for
Amr, not part of this step. Once he has a domain, adding it to the Pages project is
free and includes SSL; 100 domains are allowed per project.

## If something goes wrong

Every upload is a separate deployment; the Deployments list can restore an earlier one
(30-day retention on the free plan). Keep `deploy/newskin-site.zip` as the last known
good build.
