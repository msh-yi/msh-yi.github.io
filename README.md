# msh-yi.github.io

Personal website of Marcus Sak, built with Next.js and Tailwind CSS and exported as a static site.

## Development

```bash
npm ci
npm run dev    # http://localhost:3000
npm run lint
npm run build  # static export to ./out
```

## Layout

- `content/posts/`: posts as Markdown with front matter (`title`, `date`, `section`, `category`, and optionally `featuredImage`, `excerpt`, `pdfUrl`)
- `public/`: images, PDFs and embedded figures
- `src/app/`: routes
- `src/components/`, `src/lib/`: shared components and helpers

## Deployment

Pushing to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
