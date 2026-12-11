# 世界地図プロトタイプ

## ローカルで確認する

リポジトリ直下で `pnpm install --frozen-lockfile` と `pnpm dev` を実行し、表示された URL を開く。Windows PowerShell でスクリプト実行が制限されている場合は `pnpm.cmd` を使える。

1. 地図をドラッグし、地図右上のボタンでズームする。「世界全体」で初期範囲に戻る。
2. 現地語・カタカナ・日本語・English を切り替える。ニュージーランドのカタカナは未収録のため、このモードではラベルが消える。地図の位置とズームは維持される。
3. ポリゴン、地図上のラベル、または国・地域の一覧から選ぶ。フィンランドでは複数の現地名、日本では二つの読み、ジョージアでは「出典とライセンス」を展開して IPA の帰属を確認できる。未収録の国・地域にはその旨を表示する。
4. `/?font-test=1` では8文字体系のテスト文字列を、地図上のラベルと下部の見本に表示する。見本は地名の公開JSONとは独立している。

## 地理データ

[Natural Earth Admin 0 – Countries（1:110m、v5.1.1）](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) の[公式配布リポジトリの GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.1/geojson/ne_110m_admin_0_countries.geojson)を採用した。Natural Earth の配布データはパブリックドメイン。境界は同データの既定の実効支配（de facto）を引き継ぐ。細部は 1:110m に一般化されているため、小島や属領の一部は別ポリゴンとして扱えない。 [利用条件](https://www.naturalearthdata.com/about/terms-of-use/)

原本の SHA-256 は `6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f`。原本を取得し、リポジトリ直下から `node scripts/prepare-geography.mjs <入力ファイル>` で再生成できる。座標はそのまま使い、属性を地物ID `NE_ID`、地物名 `ADMIN`、照合用の `UN_A3` と `ISO_A2`、ラベル位置 `LABEL_X/Y` に絞った。配信する `public/geography/world.geojson` は177地物、265,490バイト。

地図を構成する177地物は地名の収録状態にかかわらず描画する。公開地名JSON（schemaVersion 2）とは読み込み時に突き合わせ、対象の M49 と Natural Earth の3桁の `UN_A3`、両者で取得できる場合は ISO alpha-2 も照合する。競合するコード、複数地物への一致、明示的な追加対象は自動結合しない。今回の4か国は M49 の一致で対応し、例外表は不要だった。

| 国・地域 | M49 | Natural Earth の地物ID |
| --- | --- | --- |
| フィンランド | 246 | 1159320623 |
| 日本 | 392 | 1159320937 |
| ジョージア | 268 | 1159320779 |
| ニュージーランド | 554 | 1159321135 |

## 描画とフォント

MapLibre GL JS が WebGL でポリゴンと選択状態を描画する。地図、地名、スクリプト、Web Worker は同じサイトから静的配信し、利用時に地図サービスや API キーは不要。メルカトル表示では高緯度が拡大され、極そのものは表示範囲外となる。横長の画面で世界全体を表示するときは、地図の両側に海の余白を取る。

同じ文字列を地図と詳細で比較しやすくするため、ラベルは MapLibre の HTML マーカーを使用し、言語タグ付きの `bdi` で書字方向を分離した。文字の字形選択・結合・整形はブラウザーのテキストエンジンに任せる。MapLibre のシンボルレイヤーに必要なフォント設定や PBF グリフ配信はこの実装では導入していない。 [MapLibre の Marker API](https://maplibre.org/maplibre-gl-js/docs/API/classes/Marker/)・[グリフの仕様](https://maplibre.org/maplibre-style-spec/glyphs/)

画面は端末のシステムフォントとブラウザーのフォールバックを使う。Windows の日本語・インド系・エチオピア系・タイ語フォントをフォールバック候補に含め、フォントファイル自体は同梱・再配布しない。フォントの転送容量は0バイトで、字形・使用フォントは端末に依存する。ラベル同士の矩形が重なる場合は選択中のラベルを優先し、残りの重複ラベルを隠す。 [Windows のフォント一覧](https://learn.microsoft.com/en-us/typography/fonts/windows_11_font_list)・[Microsoft のフォント再配布条件](https://learn.microsoft.com/en-us/typography/fonts/font-faq)

## 検証結果と残る課題

Windows の Edge 158（Chromium、ヘッドレス）で、開発サーバーと静的ビルドを確認した。デスクトップでは4モード、切替時のカメラ位置、移動・拡大縮小・世界全体への復帰、ポリゴン選択、未収録の詳細、複数の読み、IPA のライセンスリンクを確認した。ズームアウトでラベルを重ね、選択中のラベルが残ることも確認した。幅390pxのタッチ画面のエミュレーションでは表記切替と一覧からの選択を確認した。 [地図の表示例](../prototype-preview.png)・[文字表示テストのスクリーンショット](../prototype-fonts.png)

8つの見本はページと地図の両方で描画され、目視で欠落を示す四角いグリフは見つからなかった。Edge の開発者プロトコルで各要素の使用フォントを確認した。アラビア語の表示方向は右から左で、対象文字列の接続字形も確認した。デーヴァナーガリー文字とタイ文字も整形された状態を目視した。

| 見本 | ページで使用したフォント | 地図で使用したフォント |
| --- | --- | --- |
| Suomi | Yu Gothic UI | Arial |
| 日本 | Yu Gothic UI | Meiryo |
| サカルトヴェロ | Yu Gothic UI | Meiryo |
| საქართველო | Sylfaen | Sylfaen |
| भारत | Nirmala UI | Nirmala UI |
| مصر | Segoe UI | Arial |
| ኢትዮጵያ | Ebrima | Ebrima |
| ประเทศไทย | Leelawadee UI | Tahoma |

観察したのはこの端末の8文字列。複雑な結合文字や長文、言語別の字形の網羅的な確認、他のOS・実機、収録拡大時のラベル密度は未検証。安定した表示を保証する段階で、再配布可能なフォントの選定とサブセット配信の容量を比較する。Vite は MapLibre を含む JavaScript の大きさについて警告を出すため、地図が多機能になる前に転送量と初期表示時間も測定する。
