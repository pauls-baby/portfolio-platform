# Portfolio website

My online CV: a static Next.js site, live at **https://pauls-baby.pages.dev**.

It is the front end of the [portfolio-platform](../../README.md) project: page views from this site will feed the backend pipeline (API gateway → Kafka → PostgreSQL) once that is deployed.

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router), React, TypeScript |
| Output | Static export (`output: 'export'`), no server needed |
| Styling | Plain CSS (`app/globals.css`), no UI library |
| Fonts | Inter and JetBrains Mono via `next/font/google`, bundled at build time |
| Hosting | Cloudflare Pages, project created with Terraform (`infra/terraform/cloudflare`) |
| Deploy | GitHub Actions on push to `main` (`.github/workflows/portfolio.yml`) |

## Structure

```
apps/portfolio/
├── app/
│   ├── cv.ts            # all CV content: profile, experience, projects, skills, education
│   ├── page.tsx         # page layout and sections
│   ├── layout.tsx       # fonts, metadata, global components
│   ├── globals.css      # theme, layout and animations
│   └── icon.svg         # favicon
├── components/
│   ├── Architecture.tsx # diagram of the platform behind the site
│   ├── ScrollFx.tsx     # scroll reveal, counters, progress bar, navbar, card spotlight
│   ├── LiveStats.tsx    # live statistics panel, fed by the pipeline
│   ├── TechIcon.tsx     # tech logo with graceful fallback
│   ├── Tracker.tsx      # sends anonymous events to the backend
│   └── Typer.tsx        # typing effect in the hero
├── public/
│   ├── profile.jpg
│   └── icons/           # self-hosted tech logos
└── scripts/
    └── fetch-icons.sh   # downloads the tech logos into public/icons/
```

## Run locally

Requires Node.js 18.18 or newer. Run from `apps/portfolio`:

```bash
npm ci
npm run dev        # http://localhost:3000
```

Production build (writes the static site to `out/`):

```bash
npm run build
```

If the build hangs on "Retrying 1/3..." while downloading fonts, the network is likely preferring a broken IPv6 route. Force IPv4:

```bash
NODE_OPTIONS=--dns-result-order=ipv4first npm run build
```

## Editing content

All text lives in `app/cv.ts`. Changing the CV means editing that file only; the page picks everything up from there.

To add a technology logo, add a `get` line to `scripts/fetch-icons.sh`, run it, and reference the file in the `tech` list in `cv.ts`:

```bash
bash scripts/fetch-icons.sh     # works from any folder
```

The logos come from [devicon](https://devicon.dev) (MIT). They are committed to the repo rather than loaded from a CDN, so a renamed upstream file can't break the live site.

## Configuration

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_EVENTS_URL` | URL of the platform's ingest API (`https://<host>/events`). When set, `Tracker` sends events (see below). When unset, nothing is sent. |
| `NEXT_PUBLIC_STATS_URL` | URL of the statistics API (`https://<host>/stats`). When set, the Projects section shows the live statistics panel. When unset, the panel is hidden. |

Both are read at build time. In CI they come from repository variables; locally from `.env.local` (not committed):

```bash
# apps/portfolio/.env.local - against the local k3d cluster
NEXT_PUBLIC_EVENTS_URL=http://localhost:8080/events
NEXT_PUBLIC_STATS_URL=http://localhost:8080/stats
```

## Analytics

`Tracker` sends anonymous events: a path, the referrer, a random per-tab session ID and a timestamp. No IP address, no cookies, no personal data.

| Event | Path |
|---|---|
| Page load | `/` |
| A CV section reaches the middle of the screen (once per page load) | `/#about`, `/#experience`, `/#projects`, ... |
| Click on a link leaving the site | `/out/github.com`, `/out/linkedin.com`, `/out/email` |

`LiveStats` shows what the pipeline made of them: visitors, page loads (30 days), events today, a 30-day activity chart and which sections are read most. It refreshes every minute while the tab is visible. When the backend is switched off (demo-only hosting), it says so after a few seconds; the rest of the page is unaffected.

## Deployment

The `portfolio` workflow runs on pushes to `main` and on pull requests that change `apps/portfolio/` or the workflow file. It builds the static site and uploads `out/` to Cloudflare Pages with Wrangler. The Pages project itself is managed by Terraform in `infra/terraform/cloudflare`.

## Design notes

- Dark night-blue theme with drifting colour glows; one accent colour per card.
- All animations respect the visitor's "reduce motion" setting, and content stays visible without JavaScript.
- No phone number or address on the public site; analytics are anonymous by design.
- The site never depends on the backend: tracking fails silently and the statistics panel degrades to a note when the API is off.
