# Cloudflare 開発・PRレビュー環境

| 環境 | URL | 配信するコード |
| --- | --- | --- |
| ローカル開発 | `http://localhost:4321` | 手元の作業ツリー |
| 開発 | `https://dev.chimei.world`（ドメイン設定後） | `main` |
| PRプレビュー | Cloudflare が発行するブランチの `workers.dev` URL | 接続リポジトリにある対象ブランチ |
| 将来の本番 | `https://chimei.world` | 今回の対象外 |

Cloudflare 画面の **Production branch** は、開発用 Worker `chimei-dev` の通常デプロイ先を決める設定。GitHub Flow は維持し、開発環境への反映は `main`、レビューは作業ブランチを使う。Astro は引き続き静的出力とし、Workers Static Assets が `dist/` を配信する。 [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)・[Workers Builds のブランチ設定](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)

## 管理者による初回設定

1. このPRの構成が `main` に入ったら、対象の Cloudflare アカウントで **Workers & Pages → Create application → GitHub** を開く。`workers.dev` サブドメインの登録を求められた場合は、アカウント用のサブドメインを設定する。
2. GitHub 認証が促されたら、Organization の管理者が Cloudflare の GitHub App を承認し、**Only select repositories** で `chimei-world/chimei` だけを選択する。リポジトリを Import する。[Workers Builds の作成手順](https://developers.cloudflare.com/workers/ci-cd/builds/)・[GitHub 連携](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
3. 下表の値を入力して **Save and Deploy** する。作成時に一部の設定が表示されない場合は、作成後に対象 Worker の **Settings → Build（または Builds）** で保存する。Build API token が求められたら、対象アカウントで利用できるトークンを管理画面で選択または作成する。既存の `chimei-dev` を使う場合も同じ画面から **Connect** でリポジトリを接続する。

| 設定 | 値 |
| --- | --- |
| Worker name | `chimei-dev`。[`wrangler.jsonc`](../../wrangler.jsonc) と一致させる |
| Root directory | リポジトリのルート（既定値、または `/`） |
| Production branch | `main` |
| Build command | `pnpm install --frozen-lockfile && pnpm cloudflare:build` |
| Deploy command | `pnpm exec wrangler deploy` |
| Preview command | `pnpm exec wrangler preview` |
| Build variables and secrets | `NODE_VERSION=24.24.0`、`SKIP_DEPENDENCY_INSTALL=1`。両方とも通常の変数として登録し、開発ビルドとプレビュービルドの両方に適用する |
| pnpm | `package.json` の `packageManager` にある `pnpm@11.25.0` を使用。Wrangler は開発依存関係とロックファイルで `4.171.0` に固定 |
| Branch control | **Enable Preview Builds** をオン |

`SKIP_DEPENDENCY_INSTALL=1` により、上表のコマンドでロックファイルを検証してインストールする。`pnpm cloudflare:build` は型チェック、地名データ検証、テスト、レビュー用ビルドを順に実行し、途中で失敗すると Deploy または Preview へ進まない。PR と `main` を検証する既存の GitHub Actions も実行される。 [Build 設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)・[実行環境とバージョン](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)

### Worker Previews と旧バージョンURL

現行の Worker Previews は Wrangler 4.135.0 以降で動く。`wrangler preview` はブランチ単位の Preview を作成・更新する。同じブランチへの追加pushでは **Preview URL** を維持し、最新の成功デプロイを配信する。各配備を特定する **Deployment URL** も発行される。Workers Builds は GitHub のPRに結果とプレビューURLを投稿する。旧方式の `wrangler versions upload` で発行する **Version URL** は通常のWorkerバージョンを指し、ブランチ固有の Preview を作成しない。 [Worker Previews](https://developers.cloudflare.com/workers/previews/)・[従来方式との比較](https://developers.cloudflare.com/workers/previews/compare-workflows/)

新規の Workers Builds 接続は Worker Previews が既定。旧方式で接続済みの Worker を再利用する場合は **Settings → Builds → Set up Worker Previews → Set up** で設定を確認し、管理者が **Switch to Worker Previews** を選ぶ。この切替は元に戻せない。**Domains → Worker URL** で **Preview** がオンになっていることを確認する。`preview_urls: true` はプレビュー用 `workers.dev` ホストを有効にする。 [プレビューの有効化](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)・[プレビュー用ホスト](https://developers.cloudflare.com/workers/previews/custom-domains/#enable-workersdev-preview-urls)

レビュー用URLは認証なしで使い、Cloudflare Access は有効化しない。リポジトリと配備物に機密情報を置かず、通常ビルドや **Previews Base** にアプリ用の秘密、権限のあるデータサービスのバインディング、APIトークンを追加しない。Cloudflare が連携用に管理する認証情報は管理画面に留める。自動プレビューは接続したリポジトリの作業ブランチで使い、未信頼のフォークのコードをプレビュー目的でそのまま接続リポジトリへpushしない。GitHub Actions は `pull_request`・読み取り権限の従来構成を維持する。

## dev.chimei.world の設定

2026年12月11日の公開DNS照会では、`chimei.world` は Porkbun のネームサーバー4台に委任され、`dev.chimei.world` は `pixie.porkbun.com` を指していた。Worker の Custom Domain には対象アカウントの有効な Cloudflare ゾーンが必要で、同じ名前に既存 CNAME があると作成できない。まず `chimei-dev.<アカウント名>.workers.dev` で開発サイトとプレビューを利用できる。 [Custom Domains の前提](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

独自ドメインを使う場合は、管理者が Cloudflare への DNS 移行を判断する。無料プランで進めるなら `chimei.world` を Cloudflare に追加し、Porkbun の既存レコード（ルート、メール、TXT を含む）を照合・移行する。DNSSEC の状態を確認し、管理者が計画したタイミングで Porkbun のネームサーバーを Cloudflare 指定のものに変更する。Cloudflare でゾーンが Active になったら、`dev` の既存 CNAME の用途を確認してから、そのレコードを切り替える。サブドメインだけを別ゾーンとして委任する構成は公式の Enterprise 機能。 [ネームサーバー移行手順](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)・[サブドメイン単独の委任](https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/)

**Workers & Pages → chimei-dev → Settings → Domains & Routes → Add → Custom Domain** で `dev.chimei.world` を追加する。Cloudflare が DNS レコードと証明書を設定する。ルートの `chimei.world` はこの Worker に割り当てない。プレビュー用カスタムドメインは追加せず、Cloudflare が発行する `workers.dev` URL を使う。

## 確認と復旧

1. **Deployments** で `main` の初回ビルド成功と Active Deployment を確認する。開発Workerの `workers.dev` URL と、設定後の `dev.chimei.world` を認証なしで開き、開発・レビュー版の表示とコミットを照合する。
2. 接続リポジトリの作業ブランチでPRを作り、Cloudflare のコメントと **Previews** の URL を開く。追加pushの後に同じ Preview URL が新しいコミットへ切り替わることと、配備ごとの Deployment URL が表示されることを確認する。
3. 開発URLとプレビューURLの両方で、地図の4モード、国・地域の詳細、`/?font-test=1` を確認する。ブラウザーの Network パネルで GeoJSON、CSS、JavaScript、MapLibre Web Worker、`/data/places.json` が取得できることを確認する。下記のホスト名を実際のURLに置き換え、HTML と公開JSONの応答に `X-Robots-Tag: noindex` が含まれることを確認する。

```powershell
curl.exe -I "https://dev.chimei.world/"
curl.exe -I "https://dev.chimei.world/data/places.json"
```

ビルドに失敗した場合は、GitHub のチェックの詳細リンク、または **Deployments → View build history** で失敗した段階のログを見る。プレビューにURLが出ない場合は **Domains → Worker URL → Preview**、Preview command、ロックされた Wrangler のバージョンを確認する。 [Build ログ](https://developers.cloudflare.com/workers/ci-cd/builds/#view-build-and-preview-url)・[No Preview URL の対処](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/)

開発配備を戻す必要がある場合は **Deployments** で保持されている正常なバージョンを探し、その行の三点メニューから **Rollback** を選ぶ。復旧後は GitHub で修正または revert のPRを作り、次の `main` デプロイで同じ変更が再発しないようにする。PRプレビューの修正は同じ作業ブランチへのpushで反映する。 [Workers のロールバック](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

## ローカルで配信設定を確認する

```sh
pnpm install --frozen-lockfile
pnpm cloudflare:build
pnpm exec wrangler deploy --dry-run
pnpm cloudflare:dev
```

`cloudflare:dev` はループバックの `http://127.0.0.1:8787` のみで起動する。Windows PowerShell でスクリプト実行制限がある場合は `pnpm.cmd` を使う。 `curl.exe -I http://127.0.0.1:8787/` と公開JSONのパスでヘッダーを確認できる。

`pnpm build:review` は、開発・レビュー版の表示と `dist/_headers` の `X-Robots-Tag: noindex` を付ける。Workers Builds が公開コミットSHAを渡した場合のみ画面にリンクを表示する。通常の `pnpm build` にはこれらの設定が含まれない。 `noindex` は検索結果への掲載を抑える指定であり、URLへのアクセスを制限する機能ではない。配信対象は `dist/` のみで、地名の正本はコミット済みの公開データ抽出を経由する。 [静的資産のヘッダー](https://developers.cloudflare.com/workers/static-assets/headers/)

Wrangler 4.171.0 の dry-run とローカル静的配信を検証済み。Windows の Edge で世界地図、4種類の名称、詳細、8文字体系の検証画面を確認した。HTML・GeoJSON・JavaScript・CSS・MapLibre のワーカー・公開JSONの取得と `noindex` を確認し、地名の正本のURLは404だった。

Cloudflare へのログイン、Worker の作成、GitHub App の接続と承認、DNS・カスタムドメイン設定、クラウド上の初回配備とPRコメントの確認は管理者による残作業。
