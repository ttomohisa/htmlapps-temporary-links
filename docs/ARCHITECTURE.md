# Temporary Links の構成

| パス | 役割 |
| --- | --- |
| `src/index.template.html` | HTML、CSS、日英表示、入力検証、表示、保存処理を含む編集元。 |
| `assets/favicon.svg` | ヘッダーと埋め込みfaviconの元画像。スクリーンショットと紹介動画も `assets/` に置く。 |
| `app.config.json` | カタログ情報、バージョン、配布ファイル名。JSON Schemaは `schemas/` に置く。 |
| `build-standalone.ps1` | バージョンとSVGを埋め込み、通常版を生成する。自己展開スクリプトがgzip圧縮と復元検証を行う。 |
| `temporary-links.html` | リポジトリから直接取得できる通常版。生成済みファイルをコミットする。 |
| `dist/index.html`、`dist/index.self-extract.html` | ローカルビルドの通常版・自己展開版。どちらも1ファイルで開ける。 |
| `index.html` | 公開サイトのルートから `temporary-links.html` に移動する入口。 |
| `tests/`、`scripts/mobile-layout.browser.cjs` | Node.jsの動作テストとChromiumでの操作・表示・通信の確認。 |

## 公開経路

同一リポジトリ内のPRでは、読み取り権限でビルド、テスト、公開用ファイルの準備を行う。Cloudflareのプレビュー公開・削除には既存のワークフローを使う。[PRプレビューの構成](PR_PREVIEW_SECURITY.md)

Pagesの公開元がブランチの場合、ルートのHTMLを従来の方法で配信する。公開元がGitHub Actionsの場合は、mainの更新で検証済みのHTML、公開用の入口、画像・動画を `dist/site/` に準備してデプロイする。

mainへのマージで `app.config.json` のバージョンが上がると、同じコミットを再検証し、タグ `vX.Y.Z` とGitHub Releaseを作る。Releaseには通常版HTML、自己展開版HTML、ドキュメント付きZIP、SHA256SUMS.txtが含まれる。中断した公開は同じコミットのワークフローを再実行できる。
