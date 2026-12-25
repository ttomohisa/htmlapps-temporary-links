# Temporary Links

[日本語](README.ja.md)

![Temporary Links preview](assets/social-preview.png)

A small, self-contained browser tool for keeping **short-lived web links and local file paths** close at hand while you work.

Temporary Links is intentionally not a permanent bookmark manager. It is a temporary work queue: add the references you need now, mark them done, and clear them when the task is over.

## Demo

- [htmlapps-temporary-links](https://ttomohisa.github.io/htmlapps-temporary-links/)
- Available at [temporary-links.html](https://ttomohisa.github.io/htmlapps-temporary-links/temporary-links.html).

Open **How to use & notes** → **About this app** for the version, build time (UTC) and license details. The desktop footer shows the version, license and GitHub link.

## Highlights

- Single self-contained `temporary-links.html`
- No external runtime dependencies
- Content Security Policy blocks runtime network connections from the app
- Links, notes, and paths stay in browser storage
- Japanese / English UI switch with stable **EN / JA** target labels and localized accessible labels/tooltips
- `http://` and `https://` web links
- `file:///...`, Windows paths, UNC paths, and absolute local paths
- Optional note and retention period
- Edit existing URLs, paths, and notes without resetting retention or completion
- True tab-session items stored in `sessionStorage`
- Persistent items stored in the existing `temporary-links-v1` key for compatibility
- Active / All / Done / Expired filters
- Search by title, URL, path, or note
- Copy path / parent folder / file name for local references
- Markdown export for all items or the current filtered/search results, with a count and filename preview
- Optional always-on-top floating window using Document Picture-in-Picture
- Keyboard-friendly and responsive layout

## Quick start

1. Download the readable HTML from [GitHub Releases](https://github.com/ttomohisa/htmlapps-temporary-links/releases/latest) or use the checked-in `temporary-links.html`.
2. Open it in a modern browser, or use the GitHub Pages version.
3. Paste a web URL or local file path.
4. Optionally add a note and choose how long to keep it.
5. Select **Add**. The **Active** and **All** filters show their item counts.

For the ZIP download, extract it and open `index.html`. Core list features work offline. The floating window requires a supported browser and a secure context, such as the GitHub Pages site.

If adding fails because browser storage is full or blocked, the URL and note stay in the form. After a bulk deletion, items that could not be removed stay in the list so you can retry.

## Editing a reference

Select **Edit** on any item, including one in **Done** or **Expired**, to change its URL/path or note. **Save** updates the existing item; **Cancel** or **Escape** discards the draft. Editing leaves its retention, completion status, creation time, list order, and session/persistent storage unchanged. The separate Add form is also preserved.

A changed destination cannot duplicate another active item. Note-only and unchanged saves are allowed. A clipboard-derived link title is kept for the same destination and cleared when the destination changes. Search, Markdown export, and an open floating window use the updated reference.

If saving fails, the dialog keeps your draft and the existing item stays unchanged. Retry or copy your changes before cancelling. An item removed from the floating window while you edit it will not be recreated.

## Exporting Markdown

Open **More**, choose **All items** or **Current results**, check the count and filename, then select **Save Markdown**.

- **All items** is the default on every page load. It includes both storage areas, completed and expired references, and keeps the existing export order and `temporary-links-YYYY-MM-DD.md` filename.
- **Current results** includes exactly the current filter and search results in their displayed order. Its filename is `temporary-links-visible-YYYY-MM-DD.md`.
- An empty current result disables Save with an explanation; it never exports the full list instead. All-items export still allows an empty Markdown list.
- The choice lasts only while this page is open. Preview counts update when the list, search, filter or language changes. Save reads the current list at the click.

The success message means the browser download was started, not that the file reached disk. A detected download-start error offers a retry and releases the temporary download resources.

## Supported input

| Type | Example | Main action |
|---|---|---|
| Web URL | `https://example.com` | Open in a new tab |
| File URL | `file:///C:/Users/name/report.xlsx` | Copy local path |
| Windows path | `C:\work\report.xlsx` | Copy path / folder / name |
| UNC path | `\\server\share\report.xlsx` | Copy path / folder / name |
| Absolute path | `/Users/name/report.pdf` | Copy path / folder / name |

Normal web pages cannot reliably launch arbitrary local files or desktop applications, so Temporary Links deliberately treats local paths as references and provides copy actions instead of a misleading Open button.

## Retention

| Setting | Storage / behavior |
|---|---|
| Until this tab closes | `sessionStorage`; disappears when the tab session ends |
| Until today | Expires at the end of the current day |
| Until 3 days from now | Expires at the end of that day |
| Until 7 days from now | Expires at the end of that day |
| Until removed | Remains until manually removed |

Expired items stay available in **All** and **Expired** until you remove them.

## Compatibility with the previous version

Persistent data continues to use:

```text
temporary-links-v1
```

Legacy entries whose `expiresAt` value is `session` are automatically moved to the new tab-session storage on first load. Existing saved persistent links therefore continue to work without a manual migration.

## Floating window

When `window.documentPictureInPicture` is available in a secure context, **More → Floating window** opens a compact always-on-top view containing active items.

The floating view can:

- show active references
- open web links
- copy local paths
- mark items done
- remove items
- add a URL or path as a tab-session item

The menu shows the floating-window action only when the browser supports it.

## Privacy and offline behavior

Temporary Links does not include analytics, telemetry, uploads, remote logging, CDN assets, or third-party runtime requests.

The HTML includes a restrictive Content Security Policy with `connect-src 'none'`. Opening a web link is an explicit user navigation; the app itself does not fetch that destination.

Be aware that browser-local storage can be read by other people using the same browser profile. Do not use Temporary Links as an encrypted secret store.

## Development and distribution

Edit `src/index.template.html` for the app, `app.config.json` for the version, and `assets/favicon.svg` for its icon. On Windows, run `build-standalone.bat`, or use PowerShell as shown below. The behavior tests use Node.js 24.

```powershell
./build-standalone.ps1
./scripts/check-repository.ps1
```

The build writes the readable `dist/index.html`, the gzip self-extracting `dist/index.self-extract.html`, and the directly downloadable `temporary-links.html`. The compact version needs a browser with gzip DecompressionStream support. Published downloads are available from [GitHub Releases](https://github.com/ttomohisa/htmlapps-temporary-links/releases).

Same-repository PRs run app tests and the Cloudflare preview workflow. Merging a version increase into main builds and verifies the files before creating a version tag and GitHub Release. [App specification](APP_SPEC.md) · [Build and deployment](docs/ARCHITECTURE.md) · [Offline checks](VERIFY_OFFLINE.md)

## Development checks

1. Run `node --test` (Node.js 24, no dependencies). This checks the inline script, editing, export scope, validation and composition-Enter guards with controlled DOM/storage/PiP/download doubles, plus modal-scroll CSS and decorative-shield source contracts; it does not replace native browser testing.
2. Verify there are no runtime CDN or network dependencies.
3. Test web URLs, `file:///` URLs, Windows paths, UNC paths, and absolute paths.
4. Test each retention mode and the four list filters.
5. Test Japanese and English UI.
6. Test local-file core behavior and HTTPS floating-window behavior separately.
7. Test both Markdown export scopes, zero matches, native IME input, actual downloads and destructive-action confirmations.
8. At a short viewport such as 393×252, verify Help and Edit scroll internally while outside wheel/touch input leaves the page in place. Check Help's final paragraph and Close, Edit's Save/Cancel, and restored page scrolling after Save, Cancel, Close, Escape and Help backdrop dismissal. Repeat in Japanese and English and reopen each dialog.

## License

MIT License. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).

## Catalog metadata

`app.config.json` describes the existing standalone artifact and its network-blocking CSP. Metadata does not add runtime network permissions.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.
