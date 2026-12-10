# The Collection — artworks catalog

A catalog of artworks from the [Art Institute of Chicago API](https://api.artic.edu/docs/).

**Live demo:** https://sofiiadorosh.github.io/agentic-development-hw01-catalog/

## Features

- Catalog of 12 artworks with three card layouts: Classic, Gallery and Editorial.
- Keyword search with debounce, a loader while searching and a "No artworks found" state.
- Light and dark themes; the chosen theme is kept after a reload.
- Artwork details modal with extra fields (medium, dimensions, provenance and more); empty fields are never shown. It closes with the × button, the Esc key or a click on the backdrop.
- Loading and error states with a retry button.

## Tech stack

React 19, TypeScript, Vite, SCSS Modules, axios, TanStack Query.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the dev server                |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Preview the production build        |
| `npm run lint`         | Lint with oxlint                    |
| `npm run format`       | Format files with Prettier          |
| `npm run format:check` | Check formatting with Prettier      |

## Deployment

Every push to `main` runs the [GitHub Actions workflow](.github/workflows/deploy.yml): it lints, checks formatting, builds the app and deploys it to GitHub Pages.

## Notes

Development notes for each feature (prompts, plans, code reviews and browser checks) are in [NOTES.md](NOTES.md), with a Ukrainian translation in [НОТАТКИ.md](НОТАТКИ.md).
