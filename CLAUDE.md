# 山村書店サイト — プロジェクト情報

## ホスティング・デプロイ
- **Cloudflare Pages**（GitHubリポジトリ `sakasaew/yamamurabooks` と自動連携）
- `git push origin main` → Cloudflare Pagesが自動デプロイ
- Cloudflare Pages の設定: ビルドコマンド `npm run build`、出力ディレクトリ `dist`
  - `scripts/build-dist.mjs` が、公開するファイルだけを `dist/` にコピーする。`CLAUDE.md`・`README.md`・`.claude/`・`package.json`・Tailwind の設定と入力ファイルなどは配信しない
  - 配信したくないファイルを足したときは、このスクリプトの `EXCLUDE` に追加する（ドットで始まる名前と `.md` は自動で除外される）
- GitHub Pagesも設定されているが、本番はCloudflare Pages
- `netlify.toml` はCloudflare Pagesでは**無効**（Netlify専用ファイルなので触れないこと）

## 本番URL
https://www.yamamurabook.shop/

## 技術スタック
- 静的HTML + Tailwind CSS（ローカルビルド）
- Tailwind CLI（v3.4.17）: `npm install && npm run build:css`（`package-lock.json` で版を固定。クラウドのセッションでもこちらを使う）
  - Windows のスタンドアロン版 `./tailwindcss.exe -i ./assets/tailwind-input.css -o ./assets/tailwind.css --minify` でも同じ結果になる
- カスタムスタイルは `assets/tailwind-input.css` に記載（`tailwind.css` は自動生成なので直接編集しない）
- Google Fonts: Lexend（数字・英字）と Noto Sans JP（日本語）（同期読み込み・display=swap）。指定は `tailwind.config.js` の `font-playwrite`

## ページ一覧
| ファイル | URL |
|---|---|
| index.html | / |
| news.html | /news |
| access.html | /access |
| company.html | /company |
| community.html | /community |
| recruit.html | /recruit |
| faq.html | /faq |
| contact.html | /contact |
| sakasaew.html | /sakasaew |
| privacypolicy.html | /privacypolicy |
| tokushoho.html | /tokushoho |

## URL設計ルール（重要）
- canonical・sitemap・`_redirects` はすべて**スラッシュなし**で統一
- `.html` 拡張子付きURLは `_redirects` で301リダイレクト済み
- スラッシュあり（`/foo/`）→ スラッシュなし（`/foo`）も `_redirects` で明示済み
- **新しいページを追加するときは `_redirects` と `sitemap.xml` も必ず更新する**

## 作業ルール
- Claude への指示は、どの入口（VS Code・デスクトップアプリ・クラウド）から出してもよい
- **同じリポジトリを、複数のセッションで同時に触らない**
- 作業を始める前に `git log` と `git status` で最新の状態を確認する（別セッションで変更されている場合があるため）
- Claude は PC のドライブ（C ドライブなど）を見られない前提で作業する。指示や素材は、Google ドライブに置いたファイルの URL で共有する
- 作業ログと指示ファイルは、PC の C ドライブと Google ドライブ（PC では I ドライブ）に残している
- 外付けの F ドライブは使わない（以前の作業場所。現在は C ドライブとクラウドで作業する）
- `tailwind.css` は自動生成ファイルなので直接編集しない。スタイル変更は `assets/tailwind-input.css` に書いてTailwind CLIでビルドする
