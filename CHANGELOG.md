# Changelog

## Unreleased

- PCのフッターに版と本体ライセンスを表示。ヘルプ末尾から版、ソースコードの入手先、ライセンス原文をオフラインで確認できるようにしました。
- 公開ビルド情報をコピーするボタンを追加。クリップボードが使えない場合は手動でコピーできます。

## 1.1.0 - 2026-12-11

- Flatten the phone form and list, put Paste beside the URL, and show counts on the filters. Move the floating-window action into More on supported browsers.
- スマホの追加フォームと一覧を区切り線で整理し、貼り付けをURL欄の右側、件数をフィルターに配置。フローティング表示は対応時のみ「その他」に表示。

- Adopt the Browser Kitty source, build, verification and PR structure. The readable HTML now builds alongside an offline gzip self-extracting variant. Version increases on main publish the tested downloads with checksums.
- Browser Kitty共通の編集・検証・配布構成を導入。通常版と自己展開版の生成、PRでの動作確認、バージョン更新時の自動リリースに対応。

- Move the version from the header into About and the desktop footer. About includes the UTC build time and license details. Shorten the introduction and hide the local-processing badge on phones.
- 冒頭の見出しを削除し、説明を一文に短縮。ヘッダーのバージョンを「アプリ情報」とPCのフッターに移し、スマホでは「完全ローカル処理」を非表示に。

### Fixed

- Keep drafts and failed changes visible when browser storage is unavailable. Save changes to the owning store and refresh persistent links after changes in another tab.
- Preserve legacy session links when migration cannot write to session storage. Recover from an unsupported saved language.
- Include referenced documentation and the README image in the offline ZIP.

## 1.0.5 - 2026-10-11

- Lock background page scrolling only while Help or Edit is a native modal, preserving the existing inner scroll areas and dismissal behavior.
- Keep the decorative shield, link handling, storage, exports, clipboard, floating window and network policy unchanged.
- Add Japanese/English dialog-scrolling guidance, modal-only CSS guards and repeated Help dismissal regressions to the existing Node.js test suite.
- 使い方・編集のモーダル表示中だけ背景ページのスクロールを固定し、既存の内部スクロールと閉じる操作を維持。日英の説明と回帰テストを追加。

### Previously shipped editing and export changes

- Choose all items or current filtered/search results for Markdown export, with localized count and filename previews. The choice is page-only; empty current results cannot silently export all items.

- Edit existing URL/path and note from the main list, including completed and expired items.
- Keep item identity, retention, completion, order, storage ownership and Add drafts when editing.
- Validate changed destinations, preserve or clear clipboard titles appropriately, and synchronize search/export/floating references.
- Preserve edit drafts on storage failure and protect against floating-window completion/removal races.
- Add Japanese/English edit help and dependency-free Node.js behavior tests in the PR preview workflow.

- Share URL validation between Add and Edit so malformed web/file URLs cannot be added while valid local references stay supported.
- Ignore IME composition Enter (including keyCode 229) in main/floating Add and Edit, preserving drafts until a normal Enter.
- Clean up temporary anchors/object URLs when download initiation throws, report the error, and describe successful initiation without claiming a completed disk save.

## 1.0.4 - 2026-10-10

- Replace the canonical SVG, header icon and embedded favicon with the supplied redesigned artwork, preserving the exact #16624f color and 64×64 rx=16 background.
- Verify artwork preservation and consistent icons across shipped HTML copies.

## 1.0.3 - 2026-10-09

- Normalize the app icon background to `#16624f` with 25% corner radii, and keep the asset, header and favicon consistent without changing the artwork.

## 1.0.2 - 2026-10-09

- Added a genuine English screenshot from the v1.0.2 PR preview using a synthetic example.com reference and sample note.
- Added explicit standalone-output and existing network-blocking metadata for catalog health checks.
- Kept application behavior, entrypoints, and network permissions unchanged.

## 1.0.1 - 2026-10-07

### Changed

- Keep the language target labels as EN / JA and localize their accessible name and tooltip.
- Standardize the local-processing badge as 完全ローカル処理 / Fully local processing. Explicit navigation to saved web links is unchanged.
- Normalize the previous two-part version `1.0` to the `1.0.0` baseline and increment its patch once to `1.0.1`; no new build/configuration layer is introduced.

### Verification

- Add runtime header, Help-control and language-roundtrip regressions using controlled DOM/storage doubles. Native browser focus, dialogs and actual downloads remain separate browser checks.

## 1.0 - 2026-08-14

### Changed

- Reworked the entire UI to match `htmlapps-template`.
- Standardized the light palette, green accent, sticky header, version badge, language switch, help dialog, spacing, buttons, and responsive behavior.
- Added Japanese / English UI switching.
- Added search and a dedicated Expired filter.
- Improved local-path actions and Markdown export formatting.
- Added a GitHub Pages root redirect while keeping `temporary-links.html` as the distributable app.

### Fixed

- Fixed mixed Japanese/English and corrupted UI messages in the previous HTML.
- Fixed rich-link paste detection so the detected link title is actually saved.
- Changed tab-session retention to use `sessionStorage` instead of relying on `beforeunload` cleanup.
- Preserved existing persistent data in `temporary-links-v1` and added automatic migration for legacy session entries.
- Added safe storage fallbacks and a `crypto.randomUUID()` fallback ID generator.

### Security / privacy

- Added an explicit Content Security Policy with runtime connections disabled.
- Kept the app dependency-free and self-contained at runtime.
