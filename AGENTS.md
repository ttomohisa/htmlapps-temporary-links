# Browser Kitty · Temporary Links

- Read APP_SPEC.md and CONTRIBUTING.md before changing behavior.
- Edit `src/index.template.html` for application changes, `assets/favicon.svg` for the icon, and `app.config.json` for the version. Run `./build-standalone.ps1` and commit the updated root `temporary-links.html`.
- Keep both local HTML distributions self-contained, with Japanese and English help, the existing storage keys and explicit user navigation to saved URLs.
- Keep the root Pages redirect and the direct download filename working. Treat source links, notes and local paths as private when preparing test data.
- Run `./scripts/check-repository.ps1`. For layout or distribution changes also run the staged Chromium checks described in VERIFY_OFFLINE.md.
- Update the specification, both READMEs, in-app help and changelog when the corresponding behavior changes.
