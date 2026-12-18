# レポート用Webアプリの設計

一覧から1件を選んで詳細を確認できるWebアプリを3つ作る。各アプリでデータの追加・変更・削除ができるようにする。

## 対象とデータ項目

### 1. Mrs. GREEN APPLEの曲リスト

曲名や聴きたい場面を見ながら、そのときの気分に合う曲を探す。既存の `/songs` の曲リストを使う。

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 整数 | 曲のID。登録時に自動採番する |
| `title` | 文字列 | 曲名。必須 |
| `scene` | 文字列 | 聴きたい場面。必須 |
| `releaseDate` | 文字列 | 楽曲のリリース日（YYYY-MM-DD）。任意 |
| `album` | 文字列 | 収録アルバム名。任意 |
| `note` | 文字列 | おすすめの理由や好きなところ。任意 |

一覧にはID・曲名・聴きたい場面・リリース日・収録アルバムを表示し、詳細にはメモも表示する。

### 2. ディズニーのアトラクション一覧

アトラクションのタイプや利用条件を調べ、乗りたいアトラクションを探す。

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 整数 | アトラクションのID。登録時に自動採番する |
| `name` | 文字列 | アトラクション名。必須 |
| `capacity` | 整数 | 1台または1回あたりに乗車・入場できる人数（人、1以上）。必須 |
| `openedOn` | 文字列 | アトラクションの開業日（YYYY-MM-DD）。必須 |
| `type` | 文字列 | アトラクションのタイプ（ライド、シアターなど）。必須 |
| `requirements` | 文字列 | 利用条件（最低身長、同伴者の要否など）。条件がない場合は「なし」と記録する |

一覧にはID・アトラクション名・タイプを表示し、詳細には収容人数・開業日・利用条件も表示する。

### 3. サッカー日本代表の選手一覧

日本代表選手のプロフィールを調べ、ポジションやプレースタイルを確認する。

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| `id` | 整数 | 選手のID。登録時に自動採番する |
| `name` | 文字列 | 選手名。必須 |
| `birthDate` | 文字列 | 生年月日（YYYY-MM-DD）。必須 |
| `position` | 文字列 | 主なポジション（GK・DF・MF・FW）。必須 |
| `club` | 文字列 | 所属クラブ名。必須 |
| `characteristics` | 文字列 | 選手の特徴（得意なプレーやプレースタイルなど）。必須 |

一覧にはID・選手名・ポジション・所属クラブを表示し、詳細には生年月日・選手の特徴も表示する。

## ページ遷移

3つのアプリに同じ操作の流れを使う。一覧のURLは曲が `/songs`、アトラクションが `/attractions`、日本代表選手が `/players`。

以下は実装した3システムのページ遷移。起動方法と一覧URLは `wpro06.md` に記載する。

四角は画面、角の丸い灰色の箱は登録・更新・削除の処理を表す。左から右へ矢印に沿って読む。

各画面の「一覧に戻る」で一覧へ戻る。追加のキャンセルは一覧へ、編集・削除確認のキャンセルは詳細へ戻る。

### Mrs. GREEN APPLEの曲リスト

```mermaid
flowchart LR
  list["曲の一覧"] -->|追加| new["新規登録画面"]
  new -->|登録する| create(["登録処理"])
  create --> created["追加したデータの詳細"]

  list -->|名前をクリック| detail["曲の詳細"]
  detail -->|編集| edit["編集画面"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新したデータの詳細"]

  detail -->|削除| confirm["削除確認画面"]
  confirm -->|削除する| delete(["削除処理"])
  delete --> deleted["一覧に戻る"]

  classDef screen fill:#ffffff,stroke:#555555,color:#111111;
  classDef action fill:#eeeeee,stroke:#555555,color:#111111;
  class list,new,detail,edit,confirm,created,updated,deleted screen;
  class create,update,delete action;
```

### ディズニーのアトラクション一覧

```mermaid
flowchart LR
  list["アトラクションの一覧"] -->|追加| new["新規登録画面"]
  new -->|登録する| create(["登録処理"])
  create --> created["追加したデータの詳細"]

  list -->|名前をクリック| detail["アトラクションの詳細"]
  detail -->|編集| edit["編集画面"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新したデータの詳細"]

  detail -->|削除| confirm["削除確認画面"]
  confirm -->|削除する| delete(["削除処理"])
  delete --> deleted["一覧に戻る"]

  classDef screen fill:#ffffff,stroke:#555555,color:#111111;
  classDef action fill:#eeeeee,stroke:#555555,color:#111111;
  class list,new,detail,edit,confirm,created,updated,deleted screen;
  class create,update,delete action;
```

### サッカー日本代表の選手一覧

```mermaid
flowchart LR
  list["選手の一覧"] -->|追加| new["新規登録画面"]
  new -->|登録する| create(["登録処理"])
  create --> created["追加したデータの詳細"]

  list -->|名前をクリック| detail["選手の詳細"]
  detail -->|編集| edit["編集画面"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新したデータの詳細"]

  detail -->|削除| confirm["削除確認画面"]
  confirm -->|削除する| delete(["削除処理"])
  delete --> deleted["一覧に戻る"]

  classDef screen fill:#ffffff,stroke:#555555,color:#111111;
  classDef action fill:#eeeeee,stroke:#555555,color:#111111;
  class list,new,detail,edit,confirm,created,updated,deleted screen;
  class create,update,delete action;
```

## URLと処理

`{base}` は各アプリの一覧URL、`:id` はデータのIDを表す。

| メソッド | URL | 処理 |
| --- | --- | --- |
| GET | `{base}` | 一覧を表示する |
| GET | `{base}/:id` | 指定されたデータの詳細を表示する |
| GET | `{base}/new` | 追加フォームを表示する |
| POST | `{base}` | データを追加し、追加したデータの詳細へ移動する |
| GET | `{base}/:id/edit` | 現在の値を入れた編集フォームを表示する |
| POST | `{base}/:id/edit` | データを変更し、詳細へ戻る |
| GET | `{base}/:id/delete` | 削除するデータを表示し、確認を求める |
| POST | `{base}/:id/delete` | データを削除し、一覧へ戻る |

## REST API

画面の一覧・詳細は `fetch` でGETリクエストを送り、取得したJSONを表示する。フォームからの登録・更新・削除も、同じAPIへ送信する。

`{base}` は `/songs`、`/attractions`、`/players` のいずれか。IDは配列の位置ではなく、登録時に割り当てた番号を使う。

| メソッド | URL | 処理 | 成功時のステータス |
| --- | --- | --- | --- |
| GET | `/api{base}` | 一覧取得 | 200 |
| GET | `/api{base}/:id` | 詳細取得 | 200 |
| POST | `/api{base}` | 新規登録 | 201 |
| PUT | `/api{base}/:id` | 全項目の更新 | 200 |
| DELETE | `/api{base}/:id` | 削除 | 204 |

POSTとPUTでは、スキーマに定義した項目をJSONで送る。IDはサーバーが管理する。入力が不正な場合は400とエラーメッセージ、存在しないIDには404を返す。入力エラー時はフォームの値を残して修正できる。

JavaScriptが無効な場合も、前述のHTMLフォームのPOST処理で登録・更新・削除できる。旧 `/song_add` のGET処理と `/public/song_add.html` からの登録も同じ曲データに反映する。

### 実装で用いた技術

- ExpressのRouterで3システムのURLをまとめ、共通の検証・採番処理を使う。同じ操作で3システムを扱うために採用した。
- `fetch` はブラウザからHTTPリクエストを送る機能。GET・POST・PUT・DELETEを使い分けてREST APIを操作するために採用した。
- JSONは項目名と値を表現するデータ形式。ブラウザとサーバー間で、データと入力エラーをやり取りするために採用した。

## 共通仕様

- ExpressでURLごとの処理を定義し、EJSで画面を表示する。
- データはアプリごとにJavaScriptの配列で管理する。サーバーを再起動すると初期データに戻る。
- IDは各アプリで1から順に採番する。削除後も同じIDを再利用しない。
- フォームの入力に誤りがある場合は、入力値とエラーメッセージを表示する。存在しないIDへのアクセスには404を返す。

## レポートの提出方針（第11回の資料に基づく）

提出用仕様書への案内は [README.md](README.md)、作業状況は [tasks.md](tasks.md) に記載する。

- 最終的な仕様書はMarkdownで作成する。
- 利用者向けは3システムの代表1つについて作成する。
- 管理者向けは全体で1つ、開発者向けはシステムごとに1つずつ作成する。
- 3システムでREST APIのリソース名とページ遷移をできるだけ統一する。異なる場合は仕様書に理由を記載する。
- JavaScriptファイルの先頭に `"use strict";` を記載する。
- ソースコードをGitHubに登録し、レポートにリポジトリのURLを記載する。
- 授業で説明していない技術は、概要と採用理由を仕様書に記載する。

## 初期データの参照元

アトラクションと選手の初期データは2026年11月27日に確認した情報を使用する。選手の特徴は参照記事をもとに短くまとめた紹介文。アトラクションの利用条件は主な条件を記録している。

- 「共犯」と「ア・ポステリオリ」は『POPS』に収録。配信開始は2026年9月29日、CD発売は9月30日。 [公式ディスコグラフィー](https://mrsgreenapple.com/discography/detail/1043/)・[公式の配信案内](https://mrsgreenapple.com/news/detail/23074)
- 「うブ」は2017年1月11日発売の『Mrs. GREEN APPLE』に収録。 [公式ディスコグラフィー](https://mrsgreenapple.com/discography/detail/111/)
- ビッグサンダー・マウンテンの定員と利用条件。 [東京ディズニーリゾート](https://www.tokyodisneyresort.jp/tdl/attraction/detail/160/)
- ビッグサンダー・マウンテンの開業日。 [東京ディズニーリゾート公式ブログ](https://www.tokyodisneyresort.jp/tdrblog/detail/170704/)
- プーさんのハニーハントの定員と利用条件。 [東京ディズニーリゾート](https://www.tokyodisneyresort.jp/tdl/attraction/detail/174/)
- プーさんのハニーハントの開業日。 [オリエンタルランド Annual Report 2013](https://www.olc.co.jp/ja/ir/library/annual/main/01/teaserItems1/00/linkList/01/link/annual2013.pdf)
- 久保建英の生年月日とプロフィール。 [JFA公式プログラム](https://web01.jfa.jp/samuraiblue20261005/)
- 堂安律の生年月日とプロフィール。 [JFA選手情報](https://jfa.jp/samuraiblue/member/doan_ritsu.html)
- 選手の所属クラブと登録ポジション。 [JFA招集メンバー（2026年11月）](https://www.jfa.jp/samuraiblue/20261117/member.html)
- 久保建英のドリブルについて。 [テレビ朝日の試合報道](https://news.tv-asahi.co.jp/news_sports/articles/900204669.html)
- 堂安律の突破と左足のシュートについて。 [テレビ朝日の試合報道](https://news.tv-asahi.co.jp/news_sports/articles/900204257.html)
