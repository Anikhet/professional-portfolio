# anikhetmulky.com

My personal site: a short intro, projects, writing, telescope photos and the games I'm playing.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Platform logos come from [Simple Icons](https://simpleicons.org).

## Run it

```bash
npm install
npm run dev
```

## Where things live

- `src/app/` — the pages: home, `/work`, `/writing`, `/frames`, `/off-duty`
- `src/components/home/` — the shared layout, project row, photo grid, theme toggle and platform logos
- `src/data/portfolio.ts` — profile, jobs, projects, writing and games
- `src/data/site.ts` — navigation, writing samples and the list of telescope photos
- `src/app/globals.css` — the light and dark colour palette

## The pencil landscape in the footer

The footer draws Mission Peak at night (the ridge, Mt Allison's towers, foothills with oaks, and a
telescope aimed at Saturn) as about 1,000 pencil strokes that sketch themselves in when a page
loads. It is inline SVG animated with pure CSS: no canvas, no animation library, no client JavaScript.

- `scripts/generate-landscape.mjs` builds the scene and writes `src/components/landscape/landscape.generated.ts`.
  Run it with `npm run landscape`, or `node scripts/generate-landscape.mjs --seed 7 --a 120 --b 250 --c 680`
  to change the arrangement or the strokes per tier (contours, secondary lines, hatching).
  About 1,050 strokes keeps the SVG near 300 KB (about 45 KB compressed).
- `src/components/landscape/pencil-landscape.tsx` renders it. Props: `pace` (default 1.5; lower is faster),
  `opacity` (default 0.42), `still` (no animation) and `idPrefix` (for more than one on a page).
- `src/components/landscape/pencil-landscape.css` holds the stroke animation and the tier and pressure weights.
- `/lab/pencil-landscape` is a demo page (not indexed) with three variants and the knobs.

Visitors who prefer reduced motion see the finished drawing straight away.
