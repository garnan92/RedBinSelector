# RedBin Selector

**RedBin Selector** is a Chrome extension that lets you clean your YouTube Watch Later playlist — delete everything at once or cherry-pick videos with checkboxes, all without leaving YouTube.

![Chrome](https://img.shields.io/badge/Chrome-MV3-brightgreen?logo=googlechrome&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-174%20passing-success)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Features

| Feature | Description |
|---|---|
| **Delete All** | Removes every video from Watch Later automatically — scrolls through virtual DOM as needed |
| **Selector Mode** | Injects checkboxes on each video; delete only what you choose |
| **Pause / Resume** | Pause a running deletion at any point and resume later |
| **Cancel** | Stop mid-operation; already-removed videos stay gone |
| **Progress bar** | Real-time percentage + step description |
| **Speed control** | Slow / Normal / Fast — adjusts delay between removals |
| **Confirm dialog** | Optional confirmation before bulk delete |
| **i18n removal** | Detects YouTube's remove button in 10+ languages (EN, ES, PT, FR, DE, IT, JA, KO, ZH, and more) |
| **No data collection** | Zero analytics, zero cookies, zero external requests |

---

## Privacy

RedBin Selector runs entirely inside your browser. It:

- Never sends any data to external servers
- Never reads video titles, IDs, or metadata
- Only requests the minimum Chrome permissions: `activeTab`, `scripting`, `tabs`, `storage`
- Only activates on `https://www.youtube.com/*`

---

## Install from source

```bash
git clone https://github.com/garnanpacheco/redbin-selector.git
cd redbin-selector
npm install
npm run build
```

Then load the extension in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/` folder

Works in any Chromium-based browser: Chrome, Edge, Brave, Opera, Vivaldi.

---

## Usage

### Delete All

1. Navigate to your [Watch Later playlist](https://www.youtube.com/playlist?list=WL)
2. Click the **RedBin Selector** extension icon in the toolbar
3. Click **Delete All**
4. Confirm the dialog
5. Watch the progress bar — use **Pause** or **Cancel** any time

A **Delete All** button also appears directly in the Watch Later page header for quick access.

### Selector Mode

1. Navigate to Watch Later
2. Open the extension popup → click **Selector Mode**  
   *(or click the **Selector Mode** button in the page header)*
3. Check the videos you want to remove
4. Click **Delete Selected** in the floating panel
5. Use **Pause** / **Resume** during deletion; the panel closes automatically when done

---

## Development

```bash
npm run dev          # Watch mode — rebuilds content + popup on every save
npm run build        # Production build → dist/
npm run typecheck    # TypeScript check (no emit)
npm run test         # Unit tests (Vitest)
npm run test:watch   # Unit tests in watch mode
npm run test:e2e     # E2E tests (Playwright) — requires dist/ to be built first
npm run lint         # ESLint
npm run check        # typecheck + test + build (full CI gate)
```

### Run E2E tests

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

---

## Project structure

```
src/
  background/     # Service worker (MV3)
  content/        # Content script injected into YouTube (IIFE build)
  options/        # Extension options page
  popup/          # Browser action popup
  shared/         # Constants, messages, storage, types, utilities
public/
  manifest.json   # MV3 manifest
  icons/          # Extension icons (16/32/48/128 px)
tests/
  unit/           # Vitest unit tests
  e2e/            # Playwright E2E tests
```

### Architecture notes

- **Two Vite configs** — `vite.config.ts` builds popup/options/service-worker as ES modules; `vite.content.config.ts` builds `content.js` as an IIFE (Chrome `content_scripts` cannot load ES modules).
- **Virtual scroll** — YouTube destroys off-screen DOM nodes. Deletion loops always query the live DOM per iteration instead of holding element references.
- **i18n detection** — `isWatchLaterRemoveAction()` normalizes Unicode and matches against known strings in 10+ languages; `looksLikeRemoveAction()` covers unknown variants via keyword heuristics.

---

## Stack

- **TypeScript** (strict mode)
- **Vite** — dual-config build system
- **Tailwind CSS v3** — popup & options UI
- **Manifest V3**
- **Vitest** — unit tests
- **Playwright** — E2E tests

---

## Publishing to Chrome Web Store

1. Build: `npm run build`
2. Zip: `zip -r redbin-selector.zip dist/`
3. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
4. Click **New Item** → upload the zip
5. Fill in store listing → submit for review

---

## Support the project

If RedBin Selector saved you time, consider buying me a coffee:

[![Donate with PayPal](https://img.shields.io/badge/Donate-PayPal-blue?logo=paypal)](https://www.paypal.com/donate/?business=P727UGRZ8FXBC&no_recurring=0&currency_code=MXN)

---

