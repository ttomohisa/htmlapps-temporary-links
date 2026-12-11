# オフライン動作の確認 / Offline verification

1. Run `./scripts/check-repository.ps1` from PowerShell with Node.js 24 installed. This rebuilds both variants, compares the checked-in download, decompresses the wrapper, and runs the app tests.
2. Open `dist/index.html` from disk in a fresh tab. With the network disconnected, add a synthetic URL and a local path, edit the note, search, mark one item done, then save Markdown for the current results.
3. Refresh the same tab and check the selected retention. Use a non-session retention to check persistence after reopening the same file in the same browser profile.
4. Repeat with `dist/index.self-extract.html`. Switch Japanese/English, open and close Help, and check the last paragraph on a short phone viewport. The console should show no application errors and no HTTP requests should originate from the app.
5. Check explicit navigation and Document Picture-in-Picture separately on a supported HTTPS origin. Offline link management can be tested with the network disconnected.

For the automated Chromium check, from the repository root run:

```powershell
./scripts/check-repository.ps1
./scripts/stage-site.ps1
npm install --no-save --no-package-lock --ignore-scripts playwright@1.58.2
npx playwright install chromium
node scripts/mobile-layout.browser.cjs
```

Playwright and Chromium are development tools. The HTML downloads contain the app and run independently of these tools. Screenshots from the test are written under `test-results/mobile-layout/`.
