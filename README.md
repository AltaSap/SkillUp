# SkillUp

**Work. Share. Live Together.**

SkillUp is a student community prototype for finding work, shift replacements, roommates, and skill exchange opportunities. It uses mock data and browser-local state, so the demo needs no backend, account, API key, or paid service.

## Live demo

After GitHub Pages is enabled and the first deployment finishes, the site will be available at:

<https://altasap.github.io/SkillUp/>

## Run locally

1. Install Node.js (LTS) from <https://nodejs.org/>.
2. Open a terminal in this folder.
3. Run:

   ```bash
   pnpm install --frozen-lockfile
   pnpm dev
   ```

4. Open the local address printed by Vite, usually <http://localhost:5173/>.

You can also use `npm install` and `npm run dev` if you do not have pnpm.

## Demo flow for judges

1. Start on the home page: “SkillUp brings everyday student opportunities scattered across chats into one welcoming community.”
2. Open **Looking for someone to cover my barista shift**. Point out Friday, 18:00–23:00, basic Italian, and €50.
3. Click **I can cover this shift** and show the confirmation.
4. Open **Part-time front desk assistant** to show the detailed vacancy, skills the student already has, skills to learn, student mentors, and course links.
5. Post a new opportunity and show it appearing immediately in the noticeboard.
6. Show the sample profile and recommended opportunities. Matching is a simple prototype based on location, skills, and availability.
7. Close with the slogan: **Work. Share. Live Together.**

## Project structure

- `index.html` — browser entry point and page title.
- `src/main.tsx` — starts the React application.
- `src/App.tsx` — mock listings, profile, matching, forms, and interactions.
- `src/style.css` — layout, colors, responsive styling, and animations.
- `package.json` and `pnpm-lock.yaml` — project commands and pinned dependencies.
- `.github/workflows/deploy.yml` — builds and publishes the site to GitHub Pages on each push to `main`.

Listings and profile changes are stored in the current browser only. This is a demo: it has no shared database, and chat, event, and profile data are sample data.
