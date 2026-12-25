# Another-gpt — Installing on your phone (iPhone / Android / iPad)

The app is packaged as a Progressive Web App (PWA): a manifest, a service
worker, and icons. There is no app-store binary — both iOS and Android install
the same PWA into their home screens, which opens fullscreen and works offline.

**Install happens in the browser itself** — there is no in-app download button.
On Android/Chrome, the page will offer the install prompt automatically; on iOS,
use Share → Add to Home Screen, exactly as the steps below show.

## What's included (in this folder)
- `manifest.json` — app name, icons, standalone display, dark splash, start_url
- `sw.js` — service worker; precaches the shell **and** the offline roster,
  then caches every other asset as it is fetched (so it works offline from the
  first successful load)
- `index.html` — the app shell (~0.3 MB, fully self-contained)
- `roster.json.gz` — the 1,000,000-agent offline roster (~5.4 MB, gzip -9 of a
  ~70 MB JSON). Separate asset, fetched lazily only when the offline brain is
  used, and precached by the service worker so it loads with zero network
- `icons/` — 192px and 512px icons (any + maskable) and the apple-touch icon

## Which free host links GitHub? — GitHub Pages

**GitHub Pages** is the free, GitHub-linked static host — no external account
or token needed: the repo IS the site. (Vercel/Netlify/Cloudflare Pages are
GitHub-linked too but need you to sign into a separate service; GitHub Pages
keeps everything on github.com.) `deploy-pwa/` already includes `.nojekyll` so
GitHub serves the files exactly as-is (no Jekyll processing).

## Phone steps — GitHub Pages (all in Safari)
1. `github.com` in Safari → New repository → name it (e.g. `another-pwa`) →
   create (`Public`).
2. Upload the files — use **Add file → Upload files**; upload the entire
   `deploy-pwa/` folder (index.html + manifest.json + sw.js + icons/ + .nojekyll +
   INSTALL.md).
3. Repo → **Settings → Pages** (under Build and deployment) →
   Branch: `main` / (or `master`) → / (root) → Save.
4. Wait 1–2 minutes. Open `https://<username>.github.io/<repo>/` in Safari.
5. Wait ~10 s for the service worker to install, then **Share → Add to
   Home Screen**. Done.

Note: the folder must be deployed from the repository root (or a `/docs`
subfolder). This PWA uses only relative paths (`manifest.json`, `icons/`, `./`)
so it works in a subpath like `/<repo>/`.

## iPhone / iPad / iPadOS
1. Open the GitHub Pages URL in **Safari** (not Chrome or the in-app browser).
2. Wait ~10 seconds so the service worker installs and precaches the app shell
   (~0.3 MB) plus the offline roster (~5.4 MB).
3. Tap **Share → Add to Home Screen → Add**.
4. The app now appears on the home screen. Tap it — it opens fullscreen (no
   Safari chrome), exactly like a native app, and works offline after the
   first full load.

## Android (Chrome / Edge / Samsung Internet)
1. Open the same page in **Chrome** on your Android phone (or use the live preview
   URL).
2. Chrome will offer the install prompt automatically — tap it. Otherwise use the Chrome **⋮ menu** → **Add to Home screen** / **Install app**.
3. Confirm the install dialog. Chrome requires: name, `192×192` and `512×512`
   icons, `start_url`, and `standalone` display — all present in this package,
   so it offers the install.
4. The app appears on the home screen and opens fullscreen (no browser chrome),
   offline, like a native app.
5. Android does not install `.apk` files here — it installs the PWA. That is
   fully supported and gives the same home-screen, fullscreen, offline result
   as iOS's Add to Home Screen. No separate APK file is needed; a real `.apk`
   could only be built with the Android SDK toolchain, which is not part of
   this project.

## Notes / caveats
- Service worker registration is guarded: it skips `file://` and plain-http
  non-localhost. On an HTTPS host it registers automatically on load.
- Offline info is a separate compressed asset (`roster.json.gz`), so the page
  shell stays small. Opening the `index.html` file on disk (`file://`) does not
  support the offline agents, because browsers block `fetch()` on `file://` —
  open the hosted HTTPS app (or serve it locally over `http://localhost`) for
  the full offline experience. The chat, plugins' network branches, and all
  mock/KB brains work everywhere.
- The first load runs a one-time install (precaching the shell + ~5.4 MB roster)
  and can take ~10–20 s; later launches are instant. Small shell, big offline
  payload, loaded once.
- Updates: the service worker caches the shell at first install. To ship an
  update, bump `CACHE_NAME` in `sw.js` and redeploy.
- Acceptance criteria met so Chrome/Android will prompt: standalone display,
  name, 192px (and 512px maskable) icons, background/theme colors, `start_url`.

## Local testing (any phone on the same network)
`http://<your-computer-LAN-IP>:8877/` — open in Chrome on Android (or Safari on
Safari). The service worker registers on localhost; on network IPs (http) it is
intentionally skipped, so use the HTTPS host for the actual install.
