# 初期実装の技術とデータ形式

## 技術選定

| 技術 | この段階での判断 |
| --- | --- |
| Astro、TypeScript、pnpm | ページと配布 JSON をビルド時に生成する。TypeScript で参照処理を検査し、Node.js 24 と pnpm のロックファイルでローカルと CI の環境を揃える。 |
| JSON、JSON Schema、Ajv | 1国・地域単位で差分をレビューでき、ブラウザーや他の利用者でも扱える。型や必須項目はスキーマ、複数レコードにまたがるルールは TypeScript で検証する。 |
| GitHub Actions | PR と `main` の更新時に、固定した依存関係で型チェック、データ検証、テスト、静的ビルドを実行する。 |
| MapLibre GL JS、Natural Earth、GeoJSON | [世界地図プロトタイプ](world-map-prototype.md)で採用。Natural Earth の国・地域ポリゴンを GeoJSON で保持し、MapLibre GL JS で描画する。 |
| Cloudflare Workers Static Assets | [開発・PRレビュー環境](cloudflare-review-environments.md)で採用。生成した `dist/` を静的資産として配信する。 |

## データ正本

`data/places/<place.id>.json` に `place`、`names`、`pronunciations`、`sources` と `defaults` をまとめる。[JSON Schema](../../data/place.schema.json) は正本のバージョン2に対応する。ID はファイルをまたいでも一意とし、採番に使った文字列と M49・ISO コードは別の項目として扱う。M49 は3桁の文字列で保存する。名称は原語表記を保存し、言語タグには実行環境の `Intl.Locale` で解釈できる BCP 47 タグを使う。

- 名称は `endonym` と `common` の役割を持てる。字義・語義、語源、命名経緯は名称の任意の `explanations` に日英の短文として記録する。
- 発音は名称IDを参照し、文献の読み、IPA、録音のいずれかを記録する。音声の独自転記には IPA と参照音声の両方を記録する。カタカナ音写はその発音の `renderings` に紐付ける。
- 日本語・英語の表示名は同じファイルの該当言語の慣用名を参照する。デフォルト現地名は現地名を参照し、カタカナを指定する場合はその現地名の発音と音写を参照する。選定理由は正本に記録する。未確認の値は該当項目や行を省く。
- 全ての採録値は同じファイル内の出典を参照する。名称、発音、音写、説明ごとに `draft`、`provisional`、`reviewed` を記録する。例は[4か国の再評価](../initial-release-sample-reassessment.md)に対応する。フィンランドのスウェーデン語名とニュージーランドのマオリ語名の読みは未確認のため、発音レコードを置いていない。

## 静的配布

編集上の検証状態と公開根拠は別に扱う。各値の `publication.basis` を記録する。

| 根拠 | 記録する内容 | 配布 |
| --- | --- | --- |
| `factual` | 個別の事実として照合した出典と判断理由 `reason` | 可 |
| `original` | Chimei で作成した値の根拠資料と作成方法 `reason` | 可 |
| `licensed` | その値の出典一覧にある `rightsSourceId` | 可 |
| `pending` | 確認が残っている理由 `reason` | 対象外 |
| `restricted` | 配布対象外とする理由 `reason` | 対象外 |

権利の根拠となる出典には `usage: redistribution`、ライセンス、利用条件の URL、帰属表示を1回記録し、複数の値から参照できる。照合だけに使った出典には `usage: reference` を指定する。

静的ビルドでは正本を検証したうえで `dist/data/places.json` を生成する。配布可能な国・地域本体は、デフォルト名称に欠損があっても保持する。名称・発音・音写・説明は Draft、`pending`、`restricted` の値を除き、親が省かれた値、到達不能なデフォルト参照、未使用の出典、内部の選定理由も除く。公開 JSON の `defaults` では日英の名称参照も省略される場合がある。音声ファイルは出力に含めない。

GitHub の公開リポジトリに置く正本は閲覧可能なので、非公開資料や公開リポジトリに置く権限のない内容はコミットしない。

### 4か国の公開根拠

フィンランド・日本・ジョージア・ニュージーランドの個別の国名・言語・M49 コードと、日本の仮名の読みは、出典を照合した事実として扱った。カタカナ音写は採録済みの読みに基づく Chimei の表記判断として記録した。フィンランド語とジョージア語の IPA は英語版 Wiktionary の該当版から抜粋し、CC BY-SA 4.0 と帰属を出典に保持した。ライセンス表示は採録した IPA に対応し、公開 JSON 全体に一律のライセンスを付与するものではない。 [Wikimedia 利用規約の帰属・再利用条項](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content)

フィンランドのスウェーデン語名とニュージーランドのマオリ語名の読みは未確認のため引き続き空欄とする。
