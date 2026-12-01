# SkillUp

**Work. Share. Live Together.**

SkillUp is a student community prototype for finding work, shift replacements, roommates, and skill exchange opportunities. It uses mock data and browser-local state; no backend, account, API key, or paid service is required.

## Start the demo

1. Open the project folder and double-click `Start SkillUp.bat`.
2. Wait until Vite prints `Local: http://localhost:...`.
3. Open that address in your browser. Keep the black server window open while using the site. Press **Ctrl+C** in that window to stop it.

If Windows says Node.js is missing, install Node.js LTS from <https://nodejs.org/> and run the batch file again.

## Project files

- `index.html` — browser entry point and page title.
- `src/main.tsx` — starts the React application.
- `src/App.tsx` — mock listings, student profile, matching, forms, and interactions.
- `src/style.css` — layout, colors, responsive styling, and animations.
- `package.json` and `pnpm-lock.yaml` — project scripts and dependency versions.
- `.github/workflows/build.yml` — checks the production build on each push to `main`.

Listings and profile changes are saved in the current browser only. Chats, events, and profiles use demo data; the project has no shared database.
