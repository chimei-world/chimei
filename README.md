# chimei
Chimei — World Endonym Atlas. An open, collaborative atlas of geographical endonyms.

## 開発環境

Node.js 24 と pnpm 11.25.0 を使います。pnpm が未導入なら `npm install --global pnpm@11.25.0` で導入できます。

リポジトリ直下で実行してください。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーは既定で `http://localhost:4321` に起動します。地図の表記切替、国・地域の選択、出典の確認を試せます。操作手順と文字表示の確認方法は[世界地図プロトタイプ](docs/development/world-map-prototype.md)を参照してください。

| コマンド | 用途 |
| --- | --- |
| `pnpm check` | Astro と TypeScript の型チェック |
| `pnpm validate:data` | 地名 JSON のスキーマと参照整合性の検証 |
| `pnpm test` | 検証ルールと公開データの抽出テスト |
| `pnpm build` | 静的サイトと公開 JSON を `dist/` に生成 |
| `pnpm preview` | ビルド結果をローカルで確認 |
| `pnpm cloudflare:dev` | 開発・レビュー用にビルドし、Wrangler の静的配信を `127.0.0.1:8787` で確認 |

## 地名データ

正本は `data/places/` の1国・地域1ファイルです。変更後は `pnpm validate:data` を実行してください。サイトから配布する `/data/places.json` は、検証済みの正本から公開根拠のある値を抽出して生成します。現在は4か国の名称・コードと、根拠が確認できた読み・音写を収録しています。

データ形式、公開条件と技術選定の詳細は[実装基盤](docs/development/implementation-foundation.md)、採録の判断は[編集方針](docs/editorial-policy.md)、変更の取り込みは[Git 運用方針](docs/development/git-workflow.md)を参照してください。

Cloudflare の開発環境とPRごとのプレビューを設定する場合は、[管理者向けセットアップ手順](docs/development/cloudflare-review-environments.md)を参照してください。
