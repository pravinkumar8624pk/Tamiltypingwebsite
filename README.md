# Tamil Typing Tutor — React (separate index / css / js files)

## Folder structure
```
tamil-typing-tutor-react/
├── index.html              ← open this in a browser
├── css/
│   └── style.css           ← all styling (gold-and-black theme, keyboard, games, etc.)
├── js/
│   ├── app.js               ← the actual React app that runs in the browser (plain JS,
│   │                           pre-compiled from app.jsx — no build step needed)
│   └── app.jsx               ← the original React/JSX source, for reading & editing
└── vendor/
    ├── react.production.min.js       ← React 18
    └── react-dom.production.min.js   ← ReactDOM 18
```

## How to run
1. Unzip everything into one folder — **keep `index.html`, `css/`, `js/`, and `vendor/` together**, don't separate them.
2. Double-click `index.html` to open it in a browser (Chrome/Edge/Firefox).
3. No internet connection is required — React and ReactDOM are bundled locally in `vendor/`.

## How editing works
- `js/app.jsx` is the real, readable React source (JSX, components, hooks — `useState`, `useEffect`, etc.). Edit this file if you're comfortable with a JSX build step.
- `js/app.js` is what `index.html` actually loads — it's `app.jsx` already compiled down to plain `React.createElement(...)` calls, so the browser can run it directly with **no Babel step at page-load time**. This is what makes double-clicking `index.html` work instantly and offline (loading a `.jsx` file with a runtime compiler often fails when opened directly as a local file due to browser security rules).
- If you edit `app.jsx`, you need to recompile it into `app.js` before the change shows up. Easiest ways:
  - Paste `app.jsx` into the Babel REPL (babeljs.io/repl) with the "react" preset, "classic" runtime, and paste the output into `app.js`.
  - Or, if you have Node.js installed: `npx @babel/cli --presets @babel/preset-react js/app.jsx -o js/app.js` (add `--plugins @babel/plugin-transform-modules-commonjs` isn't needed here since there are no imports).
- If you'd rather skip the compile step entirely while editing, you can temporarily add Babel Standalone back (`<script src="https://unpkg.com/@babel/standalone/babel.min.js">` + load `app.jsx` with `type="text/babel"`) — but that needs an internet connection and a local web server (not `file://`) to fetch the `.jsx` file.

## What's inside the app
- **Login / Create Account** — simple local accounts (username + password) stored in the browser's `localStorage`. No server, no data leaves the device. Each account has its own level progress and reports.
- **Dashboard** — the hub after login: quick stats (sessions, best WPM, level progress) plus cards for every mode below.
- **Speed Typing — Letter Levels (20 levels)** — structured letter-drill levels that start with a handful of vowels and progressively introduce more of the Tamil99 keyboard. 75% accuracy unlocks the next level.
- **Speed Typing — Paragraph Levels (20 levels)** — progressively longer real Tamil paragraphs, same 75% accuracy unlock rule.
- **Free Speed Test** — the original open mode: pick 1 / 3 / 5 minutes, timer starts on the first keystroke, shows WPM/accuracy/characters/errors at the end.
- **Game 1 — Falling Letters (எழுத்து மழை)** — Tamil letters fall from the top; press the matching physical key before they hit the floor.
- **Game 2 — Word Bubble Pop (சொல் குமிழி)** — a whole Tamil word floats down; type it completely before it reaches the bottom to pop it. Builds a combo streak.
- **Game 3 — Rocket Race (வேக பந்தயம்)** — type words correctly to launch your rocket down the track and beat an AI opponent to the finish line within 45 seconds.
- **Reports** — graphical WPM/accuracy trend charts (plain SVG, no external chart library) plus a full written session log covering every level, speed test, and game played.
- **Help** — an Instructions tab covering every mode, and a Letter Guide tab showing every Tamil letter with its physical key and which finger to use.
- **Finger guide keyboard** — every key is tinted by which finger should press it, and a text hint always shows the next key + finger to use.
- Typing is layout-independent (reads the physical key position via `e.code`), so it behaves the same on an English or Tamil99-driver keyboard.

## Data & accounts
Everything (accounts, passwords, level progress, session history) is stored only in the browser's `localStorage` on the device where it's opened — there is no backend server. Clearing browser data/site data for this page will reset progress. This makes it perfect for a single shared computer with a few named profiles, but it is **not** meant for handling sensitive real-world passwords — treat account passwords here as simple local PINs.
