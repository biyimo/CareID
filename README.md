# CareID web app (pilot demo)

CareID lets a hospital pull up a patient's full medical file from every hospital the patient has visited, using one CareID number and the patient's permission. This is the web frontend for the pilot demo, built with React, TypeScript and Vite. It works in any modern browser on phones, tablets and desktops.

All patients, staff, hospitals, phone numbers and emails in the app are fictional sample data. There is no backend yet: data lives in the browser's memory and resets when you press **Restart** or reload the page.

## What's in the app

| Step | What it shows |
| --- | --- |
| 1. Enrol at Hospital A | Search the CareID registry, or enrol a new patient in a frosted-glass pop-up form with photo upload. Issues a CareID card. |
| 2. Request at Hospital B | A doctor at another hospital enters the CareID and presses **Request access** to open the patient's medical file. Includes emergency (break-glass) access with a required reason. |
| 3. Patient medical file | Photo, alerts, connected hospitals, recent updates, medical history, doctors' reports from every hospital (filter by hospital, click to expand), lab results and a discharge letter fetched from source. |
| 4. Patient's app | What the patient controls: which sections are shared, stop sharing, recent updates and who viewed the file. Clinicians can add a new diagnosis, allergy, medication, vital signs or note. |
| 5. Audit log | Every action, with the last person to open the record. Click any row to see that person's role, licence, phone, email and work address, copy their contact details or flag the access for review. |

The green header has one Light / Dark mode button. Light mode is the default, dark mode uses a black background, and the last choice is remembered in the browser.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer (22 LTS recommended).

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). The page reloads as you edit files.

To try it on your phone, run `npm run dev -- --host`, then open the "Network" address it prints on a phone connected to the same Wi-Fi.

## Build for production

```bash
npm run build     # type-checks, then writes the finished site to dist/
npm run preview   # serves dist/ locally so you can check it
```

`dist/` is a plain static website (HTML, CSS and JavaScript) that any web host can serve.

## Put it online

The app uses `#` links (for example `/#file`), so it needs no special server settings.

**Vercel:** push the code to GitHub, then at vercel.com choose *Add New → Project*, pick the repository and press *Deploy*. Vercel detects Vite automatically (build command `npm run build`, output folder `dist`).

**Netlify:** at netlify.com choose *Add new site → Import an existing project*, pick the repository, set the build command to `npm run build` and the publish directory to `dist`, then deploy. You can also drag the `dist` folder onto Netlify's *Deploy manually* page.

**GitHub Pages:** in `vite.config.ts` add `base: '/<your-repo-name>/'`, run `npm run build`, and publish the `dist` folder (for example with the `gh-pages` package or a GitHub Actions workflow).

## Project structure

```
index.html             Page shell, font and saved theme
public/favicon.svg     Browser tab icon
src/
  main.tsx             Starts React
  App.tsx              Header, current screen and providers
  router.ts            Small hash router (#enrol, #request, #file, #patient, #audit)
  styles.css           All styling: light and dark colours, glass effects, responsive layout
  screens/             One file per step: Enrol, Request, File, Patient, Audit
  components/          Header, glass pop-up and dropdown, enrol form, CareID card, photos, icons
  data/                Sample data (sample.ts) and TypeScript types (types.ts)
  state/store.tsx      App state and actions (search, enrol, access, updates, audit log)
  theme/theme.tsx      Light/dark switch, remembered in localStorage
```

To connect a real backend later, replace the functions in `src/state/store.tsx` with API calls. The screens only talk to the store, so they won't need to change.

## Useful commands

```bash
npm run dev       # start the development server
npm run build     # type-check and build to dist/
npm run preview   # preview the production build
npm run lint      # check the code with oxlint
```

## Upload to GitHub

1. Create an empty repository on GitHub (no README or .gitignore).
2. In this folder run:

```bash
git init
git add .
git commit -m "CareID web app pilot demo"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

`node_modules` and `dist` are already excluded by `.gitignore`, so the upload stays small.
