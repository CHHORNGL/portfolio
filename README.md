# CHHORNG Portfolio

A React single-page portfolio built with Vite. Reusable UI lives in `src/components/`, page sections in `src/sections/`, portfolio copy in `src/data/`, and imported artwork in `src/assets/`.

## Development

Install locked dependencies with `npm install`, then run:

- `npm run dev` to start Vite.
- `npm run lint` to run Oxlint.
- `npm run build` to make the production build in `dist/`.
- `npm run preview` to preview the production build.

## Browser QA and assets

- `npm run qa:stage-a`, `npm run qa:stage-b`, and `npm run qa:stage-c` run the portfolio Playwright checks. Set `PORTFOLIO_URL` to choose the site URL.
- `npm run qa:browser` runs the broader viewport and interaction review.
- `npm run performance:measure -- http://127.0.0.1:4173/` records local browser load and transfer metrics.
- `npm run performance:social-preview` recreates `public/og-portfolio.png` from the original developer artwork and local fonts.

The portfolio fonts are self-hosted WOFF2 files in `public/fonts/`. Their SIL Open Font Licenses are included beside them. Source artwork remains in `src/assets/`; the site serves the optimized WebP versions.

## Production domain

After the production HTTPS origin is confirmed, set `VITE_SITE_URL` in the Vercel build environment. Production builds then add an absolute canonical URL and social image URL, generate `sitemap.xml`, and add its location to `robots.txt`. Until that value is configured, the build does not publish a guessed canonical domain or sitemap URL.

`vercel.json` configures the production security headers and Content Security Policy. The policy permits the GitHub contribution endpoint used by the activity grid; change both together if that endpoint changes.
