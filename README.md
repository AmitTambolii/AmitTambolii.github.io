# AmitTambolii.github.io

Personal portfolio site for Mr. Amit Tamboli — a single-page React + Vite site with a dark luxury design.

## Stack

- **React 19 + TypeScript**, bundled by **Vite 7**
- **Tailwind CSS v4** (via `@tailwindcss/vite`) plus hand-written CSS in `client/src/index.css`
- **Framer Motion** for scroll reveals, counters and the preloader
- **shadcn/ui** component kit in `client/src/components/ui`

No backend, database or server runtime is required: the site is fully static.

## Project structure

```
client/
  index.html              # HTML shell, SEO + Open Graph/Twitter meta
  public/                 # static files copied to the build root (favicon, opengraph.jpg)
  src/
    content/site.ts       # ALL page content (jobs, numbers, education, contact links)
    pages/home.tsx        # the eight sections, rendering the data from site.ts
    pages/not-found.tsx   # 404 route
    components/layout/    # header (navigation) and footer
    components/ui/        # shadcn/ui components + magnetic button and preloader
    hooks/, lib/          # utilities (cn helper, query client)
    index.css             # design system: colours, typography, animations, responsive rules
attached_assets/          # image assets imported through the @assets alias
sitemap.xml, sitemap.txt, google91a91b9c28b72bf2.html   # SEO / Search Console verification
.github/workflows/        # build-from-source.yml (verification only); deploy.yml (production, main)
```

## Editing the site content

Everything visitors read lives in **`client/src/content/site.ts`**: profile and contact links,
the marquee line, work experience (including promotion history), the five-step process,
impact statistics, education, certifications, areas of expertise and contact links.

Change the text in that file and the page updates — no JSX editing needed. Only the
large display headings (for example "TURNING CONVERSATIONS INTO CONVERSIONS.") stay inline
in `home.tsx` because they contain styled fragments.

## Commands

```bash
npm ci          # install exact dependencies from package-lock.json
npm run dev     # local dev server with hot reload
npm run build   # production build -> dist/public
npm run preview # preview the production build locally
npm run check   # TypeScript type check (tsc --noEmit)
```

## Deployment

Production publishing is unchanged: `.github/workflows/deploy.yml` on the `main` branch
extracts `Mr-Amit-Tamboli-Snellenberg.zip` and publishes it to GitHub Pages.
`.github/workflows/build-from-source.yml` builds this source on the `appjet` branch only,
on manual dispatch, and uploads the result as a verification artifact — it never publishes.
