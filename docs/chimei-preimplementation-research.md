# Chimei — World Endonym Atlas
*One World, Many Names.*

実装前調査・初期リリース案｜2026年12月2日（日本時間）

[Chimei](https://chimei.world) · [GitHub Organization](https://github.com/chimei-world)

## 要約

**初版は、国・地域の日英名称から、その土地で使われる複数の名前と読み方を引ける地図とデータセットにする。** 原語名の候補にはWikidata、日英の表示名にはUnicode CLDR、地図にはNatural Earthを使う案が、取得と再配布の条件を整理しやすい。国連・各国機関・辞書は、典拠の確認と欠落の調査に使う。出典付きで確認できた発音から順に掲載し、カタカナはどの発音を写したかを明示する。

以下では **確認** を公開資料で確かめた事項、**提案** をChimeiで採用を検討する方針、**未確認** を今回の調査で裏付けられなかった事項として扱う。利用条件は表に挙げた配布元・版について確認した。全件の名称・発音の収録率は未測定。

## 1. 類似プロジェクトと差別化

| 既存プロジェクト | 確認できた内容 | Chimeiへの示唆（提案） | 情報源 |
| --- | --- | --- | --- |
| Endonym Map | 世界地図に国の現地名を掲載。複数の国語・公用語がある場合は、原則として最も広く使われる言語を表示する方針。 | 地図から開いた詳細で、現地の複数の言語・文字・読みを同じ場所に並べる。 | [Endonym Map](https://endonymmap.com/) |
| UNGEGN World Geographical Names Database | 2025年の報告では、国連加盟193か国とオブザーバー2か国の短称・正式名称に加え、首都・都市も対象。多言語・多文字・地理参照付きで、データベース全体に970件超の音声を報告。国名音声だけの件数やIPAの収録率は未確認。 | 最も近い先行例。原語名ごとのIPAと日本語カタカナ音写、日英での慣用名との比較、再利用者が各値の根拠を追える配布データに絞る。 | [公開ダッシュボード](https://ungegn.un.org/) · [2025年報告](https://unstats.un.org/unsd/ungegn/sessions/4th_session_2025/documents/GEGN.2_2025_21_item5b_e.pdf) |
| Wikidata／Wiktionary | Wikidataは地理実体への識別子と名称・発音の候補を提供。Wiktionaryは同じ綴りを言語別に引け、発音節にIPAや音声がある場合がある。 | 地理実体と語の発音を結び付け、短称・正式名、現地での用法、慣用名、音写の関係を読める形にする。 | [Wikidata Q33](https://www.wikidata.org/wiki/Q33) · [WiktionaryのSuomi](https://en.wiktionary.org/wiki/Suomi) |
| GeoNames／mledoze Countries | GeoNamesは汎用地名辞典で言語別の別名を配布。mledoze Countriesは国・地域の英語名と現地語の短称・正式名称などを構造化している。 | 名称リスト単体の重複は大きい。発音がどの形・どの言語に属するかと、値単位での来歴で差を出す。 | [GeoNames配布](https://download.geonames.org/export/dump/) · [mledoze Countries](https://github.com/mledoze/countries) |

**提案する閲覧体験。** たとえばフィンランドを開くと、フィンランド語の「Suomi」とスウェーデン語の「Finland」が並び、読みに進むとそれぞれの発音・カタカナ音写・出典を確認できる。日本語で探すときは「フィンランド」、英語では「Finland」が入口になる。同じ綴りでも言語と用法を持てるので、スウェーデン語の現地名と英語の慣用名を同じ発音として扱う問題も避けられる。[フィンランドの公用語](https://finland.fi/facts-stats-and-info/finland-in-facts/) · [Wikidataの現地名](https://www.wikidata.org/wiki/Q33#P1705)

## 2. データソースの取得・利用条件

| データソース／用途 | 確認した取得方法 | 確認した再配布条件・残る不明点 | 初版での扱い（提案） | 情報源 |
| --- | --- | --- | --- | --- |
| **Wikidata**／実体、現地名、正式名、発音候補 | SPARQLで候補を調べ、対象QIDの `Special:EntityData/Q….json` またはAPIで取得。全体ダンプも提供。 | 構造化データはCC0。参照先の文書、Commons音声ファイル、メイン等の構造化データ用名前空間外の文章にはそれぞれ別条件がある。 | 中核。小規模なのでQIDを確定後に個別取得。文ID・リビジョン・取得日と、元の参照先があればそのURLを残す。 | [ライセンス](https://www.wikidata.org/wiki/Wikidata:Licensing) · [取得方法](https://www.wikidata.org/wiki/Wikidata:Data_access) |
| **Unicode CLDR**／日英の慣用表示名 | リリースタグの `common/main/ja.xml` と `en.xml` の `territories`。既定値と `alt` 付き名称がある。 | 現行リポジトリのデータファイルはUnicode-3.0。コピーまたは関連文書に指定の著作権・許諾表示を残す。採用版のLICENSEを同梱する。 | 日英表示名の既定候補。統計上の地域グループや表示用の代替名を自動で実体に変換しない。 | [CLDR](https://github.com/unicode-org/cldr) · [日本語データ](https://github.com/unicode-org/cldr/blob/main/common/main/ja.xml) · [LICENSE](https://github.com/unicode-org/cldr/blob/main/LICENSE) |
| **Natural Earth**／輪郭 | 1:110mのAdmin 0 Countries、用途に応じてMap UnitsなどのベクターZIP。 | 公式サイト配布のベクター・ラスターはパブリックドメイン。改変・再配布可。既定の境界は実効支配に基づく。 | 世界地図の第一候補。データセット名・版・境界の方針を表示し、小島などは選択用の点や一覧で補う。 | [配布](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/) · [利用条件](https://www.naturalearthdata.com/about/terms-of-use/) |
| **GeoNames.org**／別名補完 | `countryInfo.txt` の国・地域とGeoNames IDを起点に、`alternateNamesV2.zip` を照合。 | ダンプのREADMEはCC BY 4.0。出典・ライセンス表示と、該当する場合は変更の明示を付けて再配布できる。 | 欠落の調査用。言語コードや優先フラグだけでは、現地での用法や発音は確定できない。 | [ダンプ・README](https://download.geonames.org/export/dump/) · [Terms](https://www.geonames.org/export/) |
| **UNGEGN WGND／各国の地名当局**／原語名と発音の典拠 | WGNDは公開ダッシュボード、各国資料は地名当局・政府・法令・統計機関の公開ページ。 | WGNDのデータ・録音のオープンな再配布許諾、および正式な一括取得経路は今回の公開資料では確認できなかった。各国機関の条件はサイト・資料ごとに異なる。 | 参照・照合用。明示的な許諾を確認できた素材を取り込む。 | [WGND](https://ungegn.un.org/) · [各国の地名当局](https://unstats.un.org/unsd/ungegn/nna/) |
| **UN M49／UNTERM**／収録範囲の基準・国連での名称 | UNSDのM49表・FAQ。UNTERMの国名は言語の組み合わせ別にExcelでダウンロード可。 | 閲覧・取得を確認した。今回参照したM49表とUNTERM出力に直接適用できるオープンな一括再配布条件は未確認。 | M49は対象の判定に、UNTERMは国連用語との照合に使う。配布用の名称・コード値は利用条件を確認した別ソースから取得する。 | [M49](https://unstats.un.org/unsd/methodology/m49/) · [UNTERM国名ダウンロード](https://conferences.unite.un.org/unterm/download/country) |
| **外務省（日本）**／日本語の行政上の表記 | 「国・地域」一覧と各地域ページを閲覧。 | 特記がなければ公共データ利用規約1.0。出典表示、編集・加工した場合の明示、第三者の権利がある素材の扱いを確認する。例外指定がある内容にはその条件が適用される。 | CLDRとの表記差を確認。日本政府の呼称を採用する場合はその由来を明示する。 | [国・地域](https://www.mofa.go.jp/mofaj/area/index.html) · [外務省の法的事項](https://www.mofa.go.jp/mofaj/annai/legalmatters/index.html) · [公共データ利用規約](https://www.digital.go.jp/resources/open_data/public_data_license_v1.0) |
| **Wiktionary／Kaikki**／言語別IPAと読み分け | Wiktionaryの個別ページ・公式XMLダンプ。KaikkiはWiktionaryを解析した機械可読データを配布。 | 英語版Wiktionaryのオリジナル本文はCC BY-SA 4.0とGFDLのデュアルライセンス。外部素材や音声は個別条件。Kaikki経由でも元の内容の条件を確認し、辞書の抽出値をまとめて転載する場合は版・帰属・継承条件を保持する。 | 初版は主に照合用。辞書由来データを再配布する場合は、条件を満たせる独立配布として扱う。 | [著作権](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) · [英語版ダンプ](https://dumps.wikimedia.org/enwiktionary/) · [Kaikki](https://kaikki.org/dictionary/index.html) |
| **Wikimedia Commons／Lingua Libre**／発音音声 | CommonsのFileページから個別取得。WikidataのP443やLingua Libreから辿れる場合がある。 | ファイル単位で条件が異なる。話者・録音者などファイルが指定する帰属先、ライセンス、変更の有無を確認する。CC BY 4.0のLingua Libre録音を確認した。 | 初版は確認済みのFileページへのリンクを任意で付ける。実ファイルを配布する場合は個別に許諾と帰属を記録する。 | [Commons再利用案内](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/en) · [Lingua Libre](https://lingualibre.org/) · [個別ファイルの例](https://commons.wikimedia.org/wiki/File:LL-Q7976_(mis)-NicoWiki18-Finland.wav) |
| **Forvo**／聞き比べ | 公開ページとAPI。APIの音声URLには有効期限がある。 | 一般の無料利用は規約上、学術または個人的・非商用の目的に限定。API等は個別契約の記載があり、誰でも商用再利用できるオープンデータとしての配布許諾は確認できない。 | データ取得元・音声ホストとしては見送る。 | [利用規約](https://forvo.com/terms-and-conditions/) · [API案内](https://api.forvo.com/documentation/general-information/) |
| **mledoze Countries／REST Countries**／候補比較 | mledozeはリポジトリのデータファイル。REST Countriesは現行サービスのAPIと旧コードのミラーを案内。 | mledozeはODbL。公開利用時の表示と、派生データベースの公開利用に伴う継承・提供条件がある。REST Countriesの旧コードはMPL-2.0だが、現行APIの全データに一律のオープンな再配布条件は確認できていない。 | 一括取り込みは見送り、由来を追えるWikidataやCLDRを直接参照する。 | [mledozeデータ・仕様](https://github.com/mledoze/countries) · [ODbL表記](https://github.com/mledoze/countries/blob/master/LICENSE) · [REST Countriesミラー](https://github.com/restcountries/restcountries) · [現行APIの由来](https://restcountries.com/docs/countries/data-sources) |

**配布方針の提案。** Chimei独自の検証記録・カタカナ音写は、投稿者の同意を得てCC0とする案。CLDR由来の行とNatural Earthの地図には元の条件を明記し、配布物全体に一律のCC0表記を付けない。将来、帰属や継承が必要なソースを足す場合は、由来と条件の追える単位で公開する。参照先URL・改訂版・ライセンス・採用値の対応を残す。

**Wikidataの具体的な読み方（確認・提案）。** `P1705` は現地名候補、`P1448` は正式名称候補、`P898` はIPA、`P443` は音声。名称ステートメントの修飾子と、実体の直下にある独立ステートメントの両方を調べる。同じQIDに並ぶだけでは結び付けず、綴り・言語・読みを明示できるものを採用する。汎用ラベルや別名は候補の発見に限る。[P1705](https://www.wikidata.org/wiki/Property:P1705) · [P1448](https://www.wikidata.org/wiki/Property:P1448) · [P898](https://www.wikidata.org/wiki/Property:P898) · [P443](https://www.wikidata.org/wiki/Property:P443)

## 3. 関連する国際規格・指針

| 規格・指針 | 確認した役割 | Chimeiでの適用案 | 情報源 |
| --- | --- | --- | --- |
| UNGEGNの用語集・データモデル | エンドニムは、その地物がある地域で公用または定着した言語で用いられる名称。エクソニムは、その地域外で使われる言語の名称で、該当する現地名と形が異なるもの。 | 公用語だけに限定せず、地域で定着した名称も根拠があれば収録する。日英の欄は「慣用名」とし、エクソニムかどうかの一括判定は避ける。 | [UNGEGNの概念モデル](https://unstats.un.org/unsd/ungegn/Data_modelling/Chapter2.2.cshtml) · [エクソニム作業部会](https://ungegn.zrc-sazu.si/) |
| ISO 3166-1／UN M49 | ISO 3166-1は国、属領などの識別コード。ISOはコードの無償利用を明記し、公式の機械可読コレクションも別途提供。M49は統計用の国・地域コードと地域区分。 | 外部照合に使い、内部IDは別に持つ。M49の3桁値は先頭ゼロを含む文字列として扱う。ISO・M49で使う値の出典を区別する。 | [ISO 3166](https://www.iso.org/iso-3166-country-codes.html) · [M49](https://unstats.un.org/unsd/methodology/m49/) |
| BCP 47（RFC 5646）／IANAレジストリ | 言語タグの仕様。言語に必要に応じて文字や地域を付けられる。 | `fi`、`sv-FI`、`sr-Cyrl`、`sr-Latn`、`ja-Kana` など。発音の言語・地域差にも利用し、BCP 47だけでは言い表せない話者・方言の情報は注記に置く。 | [RFC 5646](https://www.rfc-editor.org/info/rfc5646/) · [IANA Language Subtag Registry](https://www.iana.org/assignments/language-subtag-registry/language-subtag-registry) |
| ISO 19112:2019／EU INSPIRE Geographical Names | ISO 19112は地理識別子による空間参照。INSPIREは地理実体に対し複数の地名を扱い、名称に言語・表記・発音等の情報を持てる技術仕様。 | 地理実体と名称を別にする設計の参照。初版の適合宣言や完全実装は見送る。 | [ISO 19112](https://www.iso.org/standard/70742.html) · [INSPIRE技術ガイドライン](https://knowledge-base.inspire.ec.europa.eu/publications/inspire-data-specification-geographical-names-technical-guidelines_en) |
| IPA／UNGEGNローマ字化 | IPAは音声表記。UNGEGNのローマ字化は非ラテン文字の表記をラテン文字へ変換するための仕組み。IPA協会が提供する図表そのものはCC BY-SA 4.0。 | IPA・ローマ字表記・カタカナ音写を区別する。IPA表の転載は初版に不要。 | [IPA協会](https://www.internationalphoneticassociation.org/content/ipa-chart/handbook-ipa) · [UNGEGNローマ字化](https://unstats.un.org/unsd/ungegn/romanization/) |
| 文化庁「外来語の表記」 | 外来語を日本語で書く際のよりどころ。原音に近づける場合に用いる仮名も示し、分野ごとの慣用や個々の語の揺れにも触れる。 | カナの選び方の参照に使う。個別の発音からカナを一意に決める方式はChimeiの編集ルールとして定義する。 | [告示](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/gairai/kunrei.html) · [解説](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/gairai/kaisetu.html) |

## 4. 国・地域の収録範囲（提案）

| 基準 | 適した用途 | 収録判断への適用 |
| --- | --- | --- |
| 国連加盟193＋オブザーバー2 | 管理しやすい国名中心の基準。WGNDの国一覧とも比較しやすい。 | 先に確認する対象のまとまり。属領などの地域は別途選定が必要。 |
| **M49の国・地域の明細行** | 国・属領などを統計単位として扱える。 | **初版の公開対象の基準に採用する案。** 世界・大陸・小地域など集計区分は対象外。基準表の参照日を記録。 |
| ISO 3166-1 | 複数データソースの照合に向く。 | M49と単独掲載の扱いが異なるため、識別子として利用する。 |
| Natural EarthのAdmin 0等 | 地図の表示と境界の典拠。 | 収録実体と地物は対応表で結ぶ。ポリゴンが無ければ地図上の点または一覧で表示。 |

**例外の扱い。** M49の明細で独立行になっていない台湾とコソボは、利用者がその名称を引けるよう初版の明示的な追加候補とする。UNSDのFAQは統計用途にそれぞれ158・412を使えるとしている。コードを保存する場合は通常の明細行と区別し、個々の選定理由を残す。ISO体系で扱うコードも別に記録し、割当を確認できない場合は空欄とする。香港やグリーンランドなど基準表で独立行を持つ地域はその基準で入る。実体の掲載理由と地図の境界方針を公開し、境界や外交上の立場を収録判定の根拠にしない。[M49の一覧とFAQ](https://unstats.un.org/unsd/methodology/m49/) · [国連オブザーバー](https://www.un.org/en/about-us/non-member-states) · [WGNDの対象](https://unstats.un.org/unsd/ungegn/sessions/4th_session_2025/documents/GEGN.2_2025_21_item5b_e.pdf)

**名称の対象。** 現行の短称を優先し、典拠が明確な正式長称は追加できる。国全体を指すことを確認できれば、少数言語・地域で広く使われる名称も対象にする。都市・州・旧国家は初版の収録範囲外。多言語でも短称・長称でも収録できるよう、初版のデータから区別を残す。

## 5. 発音とカタカナ音写の収集・検証（提案）

1. **先に名称を確定する。** 実体、短称・長称、原語表記、言語を組として確認する。Wikidataや辞書は候補発見に使い、当該言語での使用を地名当局・政府資料などで確認できればその典拠を記録する。
2. **IPAの根拠を特定する。** 発音が明示された発音辞典・研究資料・ネイティブ音声などを探し、当該の綴り・言語・読みとの対応、方言差、資料の許諾を確認する。原典のIPAを採用した場合と、音声からChimeiが独自に書き起こした場合を区別する。IPAは資料が区別する `/…/`（音素）と `[…]`（音声）を保持する。判定できない転記に括弧を補わない。
3. **読みに対してカナを付ける。** 文化庁の表記を参考に、確認済みのIPAや録音から読みやすいカナに写す。長音、促音、二重母音、子音連続への母音補いなどは、迷った実例を短い編集ガイドに蓄積する。経由言語の表記から推測した案や自動変換は編集候補に留める。慣用名と音写が一致しても、それぞれの役割と根拠を保持する。
4. **確認を段階化する。** 発音・カナの初出時には少なくとも一人が対応関係と許諾を確認する。独自のIPA書き起こしや資料の食い違いは、独立した典拠か当該言語の話者・発音に詳しい協力者が確認してから掲載する。地域差と分かった場合は複数の読みを残す。共同編集は当初GitHubの指摘・変更提案で受け、文字列・言語・URL・改訂箇所・発音の根拠を求める。
5. **欠損を公開できるようにする。** 根拠のある現地名は、IPAとカナが確認待ちでも公開できる。欠損には「未確認」などの表示を使い、公開データの発音レコードは空にする。各国・地域の掲載数、確認済み現地名のある対象数、IPA・カナが揃った現地名称数を数え、収録率を分けて把握する。

### 少数例で確認できた落とし穴

| 例 | 資料で確認できたこと | データ上の判断（提案） | 情報源 |
| --- | --- | --- | --- |
| フィンランド | Q33にフィンランド語とスウェーデン語の現地名があり、別の録音にはドイツ語のIPAが付いている。 | 実体の下にあるIPAを現地名全体に割り当てず、名称・言語が確認できる読みだけを登録する。 | [Wikidata Q33](https://www.wikidata.org/wiki/Q33) · [Suomiの発音節](https://en.wiktionary.org/wiki/Suomi#Finnish) |
| 日本 | Q17の現地名「日本」に「にほん」「にっぽん」の候補があり、表示される音声の一つは「にほん」。 | 同じ名称に複数の発音を紐付け、音声の対象を個々の読みに限定する。 | [Wikidata Q17](https://www.wikidata.org/wiki/Q17#P1705) |
| ジョージア | Q230にジョージア語とメグレル語の現地名候補がある一方、それらの記述には参照が付いていない。音声には複数言語が混在する。 | 文字種やQIDの一致で確定せず、名称の現地用法と個々の録音を優先的に確認する。 | [Wikidata Q230](https://www.wikidata.org/wiki/Q230#P1705) |

## 6. 初期リリースの最小データモデル（提案）

**4種類のレコードで十分。** 論理モデルを示す。保存形式、データベース、地図ライブラリ、APIはここでは選定しない。

| レコード | 必須 | 任意・補足 |
| --- | --- | --- |
| **Place**（国・地域） | `id`、`inclusion_basis`（例 `m49`、`explicit_addition`）、`source_ids` | `iso_alpha2`、`m49`、`wikidata_qid`、`scope_note`、地図データの版付き `geometry_ref`。例外には選定理由を必須とする。 |
| **Name**（個々の表記） | `id`、`place_id`、`text`、`language_tag`、`roles`、`source_ids` | `roles` は `endonym`、`common` の一方または両方。 `form`（短称・長称、分かる場合）、`usage_note`。日英の表示名を各1件指定する必要があればPlaceから既存のNameを参照する。 |
| **Pronunciation**（名称の個々の読み） | `id`、`name_id`、`source_ids`、`method`（典拠のIPA／独自の音声書き起こし等） | `ipa`、`audio_source_id`、言語・地域変種のタグ／注記、`renderings`（`text`、`language_tag`、`source_ids`、任意の編集注記）。IPAか読みを検証できる音声が最低1つ。初版の音写は `ja-Kana`。 |
| **Source**（典拠・値の入手元） | `id`、`title`、`url`、`accessed_on`、`license_or_terms`、`usage`（配布元／照合のみ） | リリースタグや文IDなどの `locator`、`attribution`、`terms_url`。同じ資料内でも対象の記述位置まで辿れるようにする。 |

- **対応関係**。Placeに複数のName、Nameに複数のPronunciation、Pronunciationに複数の音写を持てる。音写を具体的な発音に従属させることで、同じ綴りの読み分けを保てる。
- **表記の保持**。原語の文字・結合記号・表記差を保持し、検索用に正規化した文字列は派生値にする。同じ場所で同じ綴りでも、言語が違う場合は別のNameにする。表記と言語が同じで現地名と日英慣用名の両方に当たる場合は両方の役割を付けられる。
- **来歴**。名称の根拠、発音の根拠、カナを決めた根拠をそれぞれ記録する。利用条件が未確認の資料を照合に使った場合は `usage` に反映し、その資料から抽出した内容を配布する権限とは区別する。

## 7. 初版の成立条件（提案）

1. **先に少数例で検証。** フィンランド、日本、ジョージアに、複数文字体系を持つ例、地図ポリゴンが粗い小島、基準表からの追加候補を少数加える。独立した名称の保持、同じ名称の読み分け、地図との照合、出典の追跡を確認する。今回確認した少数例から全体のIPA収録率は推定しない。
2. **名簿と発音の完成条件を分ける。** 採用した範囲の全対象について一覧と日英の入口、収録根拠、地図または一覧での到達経路を揃える。現地名・発音・カナは確認済みデータから公開し、欠損を明示する。多言語の例や複数の読みが初版から見られることを、名簿とは別の受け入れ条件にする。
3. **公開物から典拠を辿れる状態にする。** 地図と配布データで共通のPlace IDを使い、採用版・取得日・権利表示を配布時に確認する。音声の実ファイル配布や歴史名の整備は、初版の成立条件に含めない。
