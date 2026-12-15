# Repository Guidelines

## Project Structure & Module Organization

This is a React single-page portfolio built with Vite. `src/App.jsx` composes the page; reusable UI belongs in `src/components/`, page sections in `src/sections/`, and portfolio content in `src/data/`. Keep images and imported assets in `src/assets/`; files served directly by URL belong in `public/`. Global styles are in `src/index.css`, with app-level styles in `src/App.css`.

## Build, Test, and Development Commands

Run `npm install` to install dependencies, then use:

- `npm run dev` starts the local Vite server with hot reload.
- `npm run build` creates the production site in `dist/`.
- `npm run preview` serves the production build locally; run it after building.
- `npm run lint` checks the project with Oxlint.

There is no test script or test framework configured. Run the lint and build commands before submitting changes.

## Coding Style & Naming Conventions

Use the existing JavaScript and JSX style: two-space indentation, single quotes for imports, semicolons in components, and double quotes for string values in data modules where already established. Name React components in PascalCase (`ProjectCard.jsx`) and data modules in camelCase (`projects.js`). Keep content edits in `src/data/` rather than embedding portfolio copy in layout components. Use Tailwind utility classes for component styling and follow nearby patterns. Oxlint is configured with React rules; no formatter is configured.

## Testing Guidelines

Automated tests are not currently present. For UI changes, check the affected section in the local development server at desktop and mobile widths, then run `npm run lint` and `npm run build`. If adding tests, use a descriptive filename such as `ProjectCard.test.jsx` and document the chosen runner and command.

## Commit & Pull Request Guidelines

History includes concise imperative summaries and a `feat:` prefixed change. Use a short imperative subject, optionally with a conventional prefix (for example, `feat: add project filter`). Pull requests should explain the change and its purpose, link related issues when applicable, and include screenshots for visible UI changes. Mention lint/build results and any manual checks.

## Configuration & Assets

Do not commit credentials or local `.env` files; `.env.example` is permitted for documenting required variable names. Optimize images added to the portfolio and verify their paths and alt text when rendered.
