# Another-gpt — Installing on your phone (iPhone / Android / iPad)

The app is packaged as a Progressive Web App (PWA): a manifest, a service
worker, and icons. There is no app-store binary — both iOS and Android install
the same PWA into their home screens, which opens fullscreen and works offline.

**Inside the app there is a prominent 📲 Download / Install button in the bottom-right corner.** Tapping it
opens the platform's real install flow when the browser offers one (Chrome on
Android, desktop Chrome), or prints the exact instructions below.

## What's included (in this folder)
- `manifest.json` — app name, icon, standalone display, dark splash
- `sw.js` — service worker; caches the app shell so it launches offline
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
2. Wait ~10 seconds so the service worker installs (first visit is slower —
   the page is ~8 MB).
3. Tap **Share → Add to Home Screen → Add** (or the in-app 📲 Install button).
4. The app now appears on the home screen. Tap it — it opens fullscreen (no
   Safari chrome), exactly like a native app, and works offline after the
   first full load.

## Android (Chrome / Edge / Samsung Internet)
1. Open the same page in **Chrome** on your Android phone (or use the live preview
   URL).
2. Tap the **📲 Download / Install** button in the bottom-right corner — Chrome will offer the install prompt —
   or use the Chrome **⋮ menu** → **Add to Home screen** / **Install app**.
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
- The first load runs a one-time install (precaching the ~8 MB shell) and can
  take ~10–20 s; later launches are instant.
- Updates: the service worker caches the shell at first install. To ship an
  update, bump `CACHE_NAME` in `sw.js` and redeploy.
- Acceptance criteria met so Chrome/Android will prompt: standalone display,
  name, 192px (and 512px maskable) icons, background/theme colors, `start_url`.

## Local testing (any phone on the same network)
`http://<your-computer-LAN-IP>:8877/` — open in Chrome on Android (or Safari on
Safari). The service worker registers on localhost; on network IPs (http) it is
intentionally skipped, so use the HTTPS host for the actual install.
