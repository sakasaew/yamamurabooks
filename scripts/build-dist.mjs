// Cloudflare Pages で配信するファイルだけを dist/ にコピーする（npm run build）。
// 除外リストに当たらないものは、すべて配信する。新しいページや画像は、追加の作業なしで載る。
// 配信したくないファイルやフォルダを足したときは、EXCLUDE に追加する。
import { cpSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const OUT = 'dist';

// 配信しないもの（リポジトリ直下からの相対パス。/ 区切り）
const EXCLUDE = [
  /^dist$/,
  /^node_modules$/,
  /^scripts$/,
  /^docs$/,                    // 引き継ぎ資料など
  /^CLAUDE-SECURITY-/,         // セキュリティスキャンの結果
  /^package(-lock)?\.json$/,
  /^tailwind\.config\.js$/,
  /^assets\/tailwind-input\.css$/,  // tailwind.css の元。配信するのは assets/tailwind.css
  /^assets\/current-.*\.html$/,    // 参照用の WordPress ソース（.gitignore 済み）
  /^assets\/sakasaew\.html$/,      // 同上（ルートの sakasaew.html はページなので配信する）
];

// どの階層でも配信しないもの: ドットで始まる名前（.claude/ .git/ など）と Markdown（CLAUDE.md・README.md など）
const isExcluded = (rel) => {
  const parts = rel.split('/');
  if (parts.some((p) => p.startsWith('.'))) return true;
  if (/\.md$/i.test(rel)) return true;
  if (/\.exe$/i.test(rel)) return true;
  return EXCLUDE.some((re) => re.test(rel));
};

const toRel = (p) => relative('.', p).split(sep).join('/');

rmSync(OUT, { recursive: true, force: true });
let files = 0;
for (const name of readdirSync('.')) {
  if (isExcluded(name)) continue;
  cpSync(name, join(OUT, name), {
    recursive: true,
    filter: (src) => {
      const rel = toRel(src);
      if (isExcluded(rel)) return false;
      if (statSync(src).isFile()) files++;
      return true;
    },
  });
}
console.log(`${OUT}/ に ${files} ファイルをコピーしました`);
