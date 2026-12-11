# 編集方針変更後のサンプル再評価

[PR #5 の検証記録](https://github.com/chimei-world/chimei/blob/1dd30a62dd88d52b09c3a3fc74366ba0217d7470/docs/initial-release-sample-validation.md)を基準に、同じ4か国・5現地名を[新しい編集方針](editorial-policy.md)で再判定した。既存の候補の判定差を比較するため、空欄だった読みには今回新しい候補を追加していない。判定は品質上の表示可否を示す。公開データに含める資料の版、利用条件、帰属は採録時に確認する。

## デフォルトと読みの判定

| 国・地域 | 現地語表示のデフォルト | カタカナ表示のデフォルト | 詳細に残す値と選定理由 |
| --- | --- | --- | --- |
| フィンランド | Suomi（Provisional） | スオミ（Provisional） | フィンランド語の現行短称として選ぶ。スウェーデン語の Finland も詳細に掲載する。IPA の二重母音を「ウオ」で写せるため暫定採用。非母語話者の録音は追加確認の根拠に数えない。 [Kotus の国名解説](https://kotus.fi/kolumni/suomi-finland/)・[フィンランド語節の IPA](https://en.wiktionary.org/wiki/Suomi#Finnish) |
| 日本 | 日本（Reviewed） | ニホン（Reviewed） | 一般的な用法に基づき「ニホン」を先に表示し、「ニッポン」も詳細に掲載する。両方の読みを政府答弁と国際交流基金の教材で照合し、仮名をカタカナに移した。 [政府答弁](https://www.shugiin.go.jp/internet/itdb_shitsumon.nsf/html/shitsumon/b171570.htm)・[国際交流基金の教材](https://www.irodori.jpf.go.jp/assets/data/pre-intermediate/pdf/ZZ_L01.pdf#page=21)・[英国 PCGN の地名資料](https://assets.publishing.service.gov.uk/media/698dca9e7149b335a315b342/Japan_factfile.pdf#page=1) |
| ジョージア | საქართველო（Reviewed） | サカルトヴェロ（Provisional） | 国名を憲法と研究者の解説で照合。音写はジョージア語節の IPA と原語を明示した既存のカナ表記を根拠とし、子音連続の処理や表記の揺れは追加確認に残す。 [議会の憲法本文](https://info.parliament.ge/file/1/OpenFile/7837#page=1)・[ジョージア語節の IPA](https://en.wiktionary.org/wiki/საქართველო#Georgian)・[立命館大学掲載の研究者解説](https://www.ritsumei.ac.jp/research/aji/asia_map_vol01/georgia/country/) |
| ニュージーランド | Aotearoa（Reviewed） | — | 国全体を指すマオリ語名として例外採用する。北島を指す用法も注記する。読み・カナは未確認のままとし、カタカナモードでは地図ラベルを省いて詳細に表示する。 [ニュージーランド社会開発省の用語表](https://www.msd.govt.nz/documents/about-msd-and-our-work/work-programmes/research/children-families-research/appendix-a-msd-style-guide.pdf#page=26)・[Te Aka の語義](https://maoridictionary.co.nz/search?histLoanWords=&idiom=&keywords=Aotearoa&loan=0&phrase=&proverb=0) |

今回の判定では、スウェーデン語 Finland の表記を Provisional とし、地域に合う読み・カナは空欄のままとした。読みと音写を個別に照合した結果、フィンランド語・ジョージア語ではどちらも Provisional、日本語の二つの読みとカナはそれぞれ Reviewed とした。字義・語源等の任意項目はこの集計に含めない。

| 地図上の収録指標 | PR #5 の基準 | 新基準で表示可能 | うち Reviewed |
| --- | ---: | ---: | ---: |
| デフォルトの現地語表記 | 4/4 | 4/4 | 3/4 |
| デフォルト現地名に対応するカタカナ音写 | 1/4 | 3/4 | 1/4 |

旧基準で保留していた2件の音写が暫定採用になった。見直したのは公開に必要な音写の根拠の水準で、追加レビュー済みのカナは日本の1か国。名称・発音・音写を分けて集計することで、暫定採用だけで表示範囲が広がった場合も追跡できる。

## 最低収録目標案

| 指標 | PR #5 の暫定案 | 見直し後の暫定案 |
| --- | ---: | ---: |
| 公開対象のデフォルト現地語表記のある国・地域 | 90% | 90% |
| その現地名に対応する公開対象のカタカナ音写のある国・地域 | 50% | 60% |

分母は採用した初版の全対象名簿。各指標で1対象を最大1件とし、最低件数は割合と分母の積を切り上げる。分子には Provisional と Reviewed を含め、Reviewed は内数として別に公表する。今回の4例から Reviewed の最低率は設定しない。

現地語表記は今回の判定変更で表示可能件数が同じため90%を維持する。カタカナは根拠のある暫定値を含めることで旧案より広く表示できる見通しが立ったため、60%を次回試行の比較値とする。3/4は既知の候補を再判定した結果で、全対象の収録率や工数を推定する値には使わない。

仮に全250対象なら、カタカナの目標件数は125件から150件に増える。PR #5 と同じ一次調査の計画値（1対象15分）で全件が初回に採用できたとしても、25件増は約6時間15分に相当する。これは予算を比較するための仮定。今回、新基準で初見の対象を調査する工数と追加レビュー工数は測定していない。

初版公開前に地域・文字体系・資料の入手難度が異なる対象を追加抽出し、初見から暫定採用までの時間、保留を含む全試行数、追加レビュー時間、利用条件で除外された件数を記録する。その結果と使える工数で最低目標を決定し、達成を確認する。
