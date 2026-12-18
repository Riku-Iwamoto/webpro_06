# 管理者向け仕様書

3つのアプリをローカルで起動し、画面を開ける状態にするまでの手順を説明する。3つのアプリは1つのNode.jsプロセスで動作する。ソースコードは [webpro_06](https://github.com/Riku-Iwamoto/webpro_06) にある。

## 動作環境

| 用途 | 必要なもの |
| --- | --- |
| ソースコードの取得 | Git |
| サーバーの実行 | Node.jsとnpm。今回の確認ではNode.js v26.12.1とnpm 11.20.0を使用 |
| 画面の操作 | Webブラウザ。今回の確認ではmacOSのGoogle Chromeを使用 |
| サーバーの依存パッケージ | ExpressとEJS。実際に入れるバージョンは `package-lock.json` に記録 |
| 待ち受けポート | TCP 8080 |

## 取得とインストール

リポジトリをまだ取得していない場合は、ターミナルで次を実行する。すでに手元にある場合は、その `webpro_06` ディレクトリで作業する。

```bash
git clone https://github.com/Riku-Iwamoto/webpro_06.git
cd webpro_06
npm ci
```

`npm ci` は `package-lock.json` に記録した依存パッケージを `node_modules` にインストールする。新規環境でnpmキャッシュがない場合は、インストール時にパッケージの取得先へ接続できる必要がある。

## 起動と動作確認

`webpro_06` ディレクトリで次を実行する。

```bash
node app5.js
```

`Example app listening on port 8080!` が表示されたら、ブラウザで以下のURLを開く。`npm start` は既存の授業用設定で `app4.js` を起動する。レポート用の3アプリを動かすときは `node app5.js` を使う。

| アプリ | 一覧画面 | JSONの一覧 |
| --- | --- | --- |
| Mrs. GREEN APPLEの曲リスト | [曲の一覧](http://localhost:8080/songs) | `/api/songs` |
| ディズニーのアトラクション一覧 | [アトラクションの一覧](http://localhost:8080/attractions) | `/api/attractions` |
| サッカー日本代表の選手一覧 | [選手の一覧](http://localhost:8080/players) | `/api/players` |

初回起動時は、曲3件、アトラクション2件、選手2件の表示を確認する。例えば曲のJSONは `curl -i http://localhost:8080/api/songs` で確認できる。HTTP 200とJSONの配列が返れば一覧のAPIは動いている。追加・編集・削除の確認には、動作確認用に登録したデータを使う。

## 終了と再起動

起動したターミナルで `Ctrl+C` を押すと3つのアプリが終了する。再起動する場合は、同じディレクトリで `node app5.js` を実行する。起動中の追加・編集・削除はサーバーの変数に保存されるため、終了すると失われ、次回起動時は `catalogs.js` の初期データに戻る。

## 起動や表示で困ったとき

| 症状 | 確認すること |
| --- | --- |
| `node: command not found` | Node.jsを用意し、ターミナルで `node --version` と `npm --version` が表示されるか確認する |
| `Cannot find module 'express'` など | `package.json` があるディレクトリで `npm ci` を実行する |
| `EADDRINUSE` | ポート8080を使用している既存の授業用サーバーを、起動したターミナルから終了する |
| 接続できない | サーバーが動作中か確認し、`http://localhost:8080/songs` を開く |
| 一覧のURLで `Cannot GET` が表示される | 起動したファイルが `app5.js` か確認し、URLを表のとおりに入力する |
| 詳細画面でデータが見つからない | 一覧から開き直す。削除済みのIDや、再起動前に追加されたIDは見つからないことがある |

## 運用上の制限

ログイン、利用者ごとの権限、永続保存は備えていない。起動中のデータは同じサーバーに接続する利用者で共有される。データは外部サービスと自動同期しない。アトラクションの利用条件や選手の所属を見直す場合は、確認した情報をもとに更新する。初期データの参照元は [設計資料](../report-design.md#初期データの参照元) に記載する。
