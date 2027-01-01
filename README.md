# ToolBox Suite

A clean, responsive directory of **552 free online tools** organized into **12 categories** — available as both a **Web App** and an **Android App (APK)** with live remote updates.

## Live Links
- **Web App:** [khushal-jangid.github.io/toolbox-suite](https://khushal-jangid.github.io/toolbox-suite/)
- **Android APK:** [Latest Release](https://github.com/khushal-jangid/toolbox-suite/releases/latest)

## Categories (701 total listings across 552 unique tools)

| Category | Tools | Category | Tools |
|---|---:|---|---:|
| Developer | 134 | Media | 41 |
| Images | 101 | Data | 38 |
| Utilities | 91 | Security | 36 |
| Text | 69 | Social | 33 |
| PDF | 64 | Business | 32 |
| Design | 45 | Files | 17 |

## How Updates Work (Zero Play Store Needed)

1. **Instant Catalog & Notice Updates (No APK Reinstall):**
   - Push changes to `src/data/*` or `public/remote-config.json` on `main`.
   - GitHub Actions rebuilds and publishes `catalog.json` & `remote-config.json` to GitHub Pages.
   - Installed Android apps automatically sync new tools, announcements, or maintenance notices on launch (or via the sidebar `v1.1.0` refresh button).

2. **New Android APK Release (In-App Update Banner):**
   - Bump `versionCode` / `versionName` in `android/app/build.gradle`, `src/config/appInfo.js`, and `public/remote-config.json`.
   - Push a tag like `git tag v1.2.0 && git push origin v1.2.0`.
   - GitHub Actions (`build-apk.yml`) builds `ToolBox-Suite.apk` and attaches it to the latest GitHub Release.
   - Existing apps show an in-app **Update available** banner pointing directly to the new APK.

_(Optional: Add `ANDROID_KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` in GitHub Repo Secrets for consistent Release APK signing so Android upgrades install in-place without uninstalling first.)_

## Development

```bash
npm install
npm run dev
npm run build
```

> Note: Curated directory of external tool links — each link opens in a new tab.
