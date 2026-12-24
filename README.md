# msh-yi.github.io

Personal website of Marcus Sak, built with Next.js and exported as a static site.

## Development

```bash
npm ci
npm run dev    # http://localhost:3000
npm run lint
npm run build  # static export to ./out
```

## Layout

- `content/posts/`: one Markdown file per item, with front matter: `title`, `date`, `category` (`publications`, `blog` or `literature`), and optionally `oneLiner`, `pdfUrl`, and for papers `authors`, `journal`, `year`, `volume`, `pages`, `doi`, `figure`, `figureAlt`, `abstract`
- `src/app/page.tsx`: home page; `src/app/about/page.tsx`: About text; `src/lib/cv.tsx`: CV entries, which also make `/cv.md` and agent mode; `src/app/fun/`: fun page and its styles
- `src/app/site.css`: all styles
- `src/components/fun/`: the fun page's drawings, jar, falling ingredients and oven (new bakes go in the list in `Oven.tsx`)
- `src/components/home/`: the snapping track (`Track.tsx`; `STIFFNESS` sets how quickly cells settle), corner links, tetrahedra (which become cyclic voltammograms behind the CV; their shapes are saved in `cvShapes.json`, made by `scripts/cv-shapes.mjs`) and item views
- `scripts/render-slides.mjs`: turns the literature PDFs into slide images at build time (needs poppler)
- `public/`: images, PDFs and embedded figures

`DRAFT=1 npm run build` marks items that still need a one-liner.

## Deployment

Pushing to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
