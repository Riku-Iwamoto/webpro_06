# 開発者向け共通仕様

2026年12月18日時点の実装を記述する。各システムの開発者向け仕様書には、固有のデータ項目、画面遷移、HTTPメソッドとURLを記載する。本書には既存の設計を含め、3システムで使うサーバー構成、データ処理と入力エラー、技術の採用理由をまとめる。

- [曲リストの開発者向け仕様書](docs/developer-songs.md)
- [アトラクション一覧の開発者向け仕様書](docs/developer-attractions.md)
- [選手一覧の開発者向け仕様書](docs/developer-players.md)

ソースコードは [Riku-Iwamoto/webpro_06](https://github.com/Riku-Iwamoto/webpro_06)。作業状況は [tasks.md](tasks.md)、構想と初期データの出典は [report-design.md](report-design.md) を参照する。

## 1. 全体の構成

| システム | 一覧画面 | REST APIの一覧 |
| --- | --- | --- |
| Mrs. GREEN APPLEの曲リスト | `/songs` | `/api/songs` |
| ディズニーのアトラクション一覧 | `/attractions` | `/api/attractions` |
| サッカー日本代表の選手一覧 | `/players` | `/api/players` |

3システムとも一覧・詳細表示、追加、更新、削除を提供する。画面上部のリンクでシステムを切り替える。京葉線の `/keiyo2` は授業の練習用アプリとして同じサーバーに残っている。

Node.js上でExpressを使ってHTTPリクエストを受け取り、EJSでHTMLを生成する。画面表示後、ブラウザの `public/catalog.js` がREST APIからJSONを取得して一覧・詳細を表示する。フォームの送信ではPOST・PUT・DELETEを使い分ける。

### 主要ファイル

| ファイル | 役割 |
| --- | --- |
| `app5.js` | Expressの設定、静的ファイル公開、京葉線の処理、3システムの登録、8080番ポートでの待ち受け |
| `catalogs.js` | 3システムの設定・初期データ・検証・採番・画面用ルート・REST API |
| `public/catalog.js` | JSON取得、表の更新、フォーム送信、入力エラー表示、処理後の画面移動 |
| `public/app.css` | 白黒の表とコンパクトなフォームの表示 |
| `views/catalog_list.ejs` | 一覧画面 |
| `views/catalog_detail.ejs` | 詳細画面 |
| `views/catalog_form.ejs` | 追加・編集フォームの共通テンプレート |
| `views/catalog_delete.ejs` | 削除確認画面 |
| `views/catalog_nav.ejs` | 3システムへのナビゲーション |

### 起動と確認

リポジトリのディレクトリ内で実行する。

```bash
npm ci
node app5.js
```

曲の一覧は `http://localhost:8080/songs`、アトラクションは `http://localhost:8080/attractions`、選手は `http://localhost:8080/players` で開く。終了はサーバーを実行しているターミナルで `Ctrl+C` を押す。

依存パッケージは `package.json` と `package-lock.json` に記録する。現在の `npm start` は `app4.js` を起動するため、本書の3システムの確認には `node app5.js` を使う。

## 2. Mrs. GREEN APPLEの曲リスト

### 概要と表示内容

曲名や聴きたい場面を見ながら、気分に合う曲を探す。一覧にはID・曲名・聴きたい場面を表示し、曲名のリンクから詳細を開く。詳細にはおすすめの理由やメモも表示する。

### データ構造

| 項目名 | 保存する型 | 入力条件 | 内容 |
| --- | --- | --- | --- |
| `id` | 整数 | サーバーが自動採番 | 曲の識別番号 |
| `title` | 文字列 | 必須 | 曲名 |
| `scene` | 文字列 | 必須 | 聴きたい場面 |
| `note` | 文字列 | 任意、未入力は空文字 | おすすめの理由・メモ |

初期データは3曲。改行を含むメモを保存できる。

### ページ遷移

四角は画面、角の丸い箱は処理を表す。左から右へ読む。

```mermaid
flowchart LR
  list["曲の一覧"] -->|曲を追加する| add["追加フォーム"]
  add -->|登録する| create(["登録処理"])
  create --> created["追加した曲の詳細"]
  list -->|曲名をクリック| detail["曲の詳細"]
  detail -->|編集| edit["編集フォーム"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新した曲の詳細"]
  detail -->|削除| confirm["削除確認"]
  confirm -->|削除する| remove(["削除処理"])
  remove --> result["曲の一覧に戻る"]
```

このシステムのリソース名は、第5節の `{base}` を `/songs` に置き換えたもの。例えば追加画面は `GET /songs/new`、更新APIは `PUT /api/songs/:id` となる。

## 3. ディズニーのアトラクション一覧

### 概要と表示内容

アトラクションのタイプや利用条件を調べる。一覧にはID・アトラクション名・タイプを表示する。アトラクション名のリンクから詳細を開き、収容人数・開業日・利用条件も確認できる。

### データ構造

| 項目名 | 保存する型 | 入力条件 | 内容 |
| --- | --- | --- | --- |
| `id` | 整数 | サーバーが自動採番 | アトラクションの識別番号 |
| `name` | 文字列 | 必須 | アトラクション名 |
| `capacity` | 整数 | 必須、1以上の安全な整数 | 1台または1回あたりの収容人数（人） |
| `openedOn` | 文字列 | 必須、実在する日付、`YYYY-MM-DD` | 開業日 |
| `type` | 文字列 | 必須 | ライド、シアターなどのタイプ |
| `requirements` | 文字列 | 任意、未入力は「なし」 | 最低身長、同伴者の要否などの利用条件 |

初期データは2件。人数は文字列を受け取った場合も、検証後に数値へ変換して保存する。

### ページ遷移

```mermaid
flowchart LR
  list["アトラクションの一覧"] -->|追加する| add["追加フォーム"]
  add -->|登録する| create(["登録処理"])
  create --> created["追加した施設の詳細"]
  list -->|アトラクション名をクリック| detail["アトラクションの詳細"]
  detail -->|編集| edit["編集フォーム"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新した施設の詳細"]
  detail -->|削除| confirm["削除確認"]
  confirm -->|削除する| remove(["削除処理"])
  remove --> result["一覧に戻る"]
```

このシステムの `{base}` は `/attractions`。追加画面は `GET /attractions/new`、更新APIは `PUT /api/attractions/:id` となる。

## 4. サッカー日本代表の選手一覧

### 概要と表示内容

日本代表選手のプロフィールとプレースタイルを調べる。一覧にはID・選手名・ポジション・所属クラブを表示し、選手名のリンクから詳細を開く。詳細には生年月日と選手の特徴も表示する。

### データ構造

| 項目名 | 保存する型 | 入力条件 | 内容 |
| --- | --- | --- | --- |
| `id` | 整数 | サーバーが自動採番 | 選手の識別番号 |
| `name` | 文字列 | 必須 | 選手名 |
| `birthDate` | 文字列 | 必須、実在する日付、`YYYY-MM-DD` | 生年月日 |
| `position` | 文字列 | 必須 | ポジション。`GK`、`DF`、`MF`、`FW`、`MF/FW` など |
| `club` | 文字列 | 必須 | 所属クラブ |
| `characteristics` | 文字列 | 必須 | 得意なプレーなどの特徴 |

初期データは2人。ポジションは自由入力の文字列で、特定の選択肢だけに制限する検証は行っていない。

### ページ遷移

```mermaid
flowchart LR
  list["選手の一覧"] -->|選手を追加する| add["追加フォーム"]
  add -->|登録する| create(["登録処理"])
  create --> created["追加した選手の詳細"]
  list -->|選手名をクリック| detail["選手の詳細"]
  detail -->|編集| edit["編集フォーム"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["更新した選手の詳細"]
  detail -->|削除| confirm["削除確認"]
  confirm -->|削除する| remove(["削除処理"])
  remove --> result["選手の一覧に戻る"]
```

このシステムの `{base}` は `/players`。追加画面は `GET /players/new`、更新APIは `PUT /api/players/:id` となる。

## 5. HTTPメソッドとリソースごとの処理

以下の `{base}` は `/songs`、`/attractions`、`/players` のいずれかに置き換える。`:id` は各システムで登録時に割り当てたIDで、配列の添字とは区別する。

### 画面用のリソース

| メソッド | リソース名 | 機能と表示内容 |
| --- | --- | --- |
| GET | `{base}` | 配列のデータを一覧画面へ渡す。データが0件なら未登録のメッセージを表示する |
| GET | `{base}/new` | 入力欄が空の追加フォームを表示する |
| GET | `{base}/:id` | IDで1件検索し、全項目を詳細画面に表示する |
| GET | `{base}/:id/edit` | 現在の値を入力欄に入れた編集フォームを表示する。IDは編集対象から除く |
| GET | `{base}/:id/delete` | IDと名前を含む削除確認画面を表示する。この時点では削除しない |
| POST | `{base}` | フォーム入力を検証して追加し、303で追加したデータの詳細へ移動する |
| POST | `{base}/:id/edit` | 全入力項目を検証して更新し、303で更新したデータの詳細へ移動する |
| POST | `{base}/:id/delete` | 指定したデータを1件削除し、303で一覧へ移動する |

固定パスの `/new` は `/:id` より先に定義する。存在しないIDや数字以外のIDの場合は404とエラーメッセージを返す。

JavaScriptを使用する通常の画面では、送信ボタンを押すと `public/catalog.js` が下記のREST APIを呼び出す。上のPOST処理は、JavaScriptが無効な場合も使えるフォーム送信先として用意している。

### REST API

| メソッド | リソース名 | 入力 | 成功時の応答 |
| --- | --- | --- | --- |
| GET | `/api{base}` | なし | 200とデータ全件のJSON配列。0件なら `[]` |
| GET | `/api{base}/:id` | パスのID | 200と1件分のJSONオブジェクト |
| POST | `/api{base}` | 各システムの項目を含むJSON | 201と登録したデータのJSON。`Location` に詳細APIのURLを設定する |
| PUT | `/api{base}/:id` | パスのIDと、全入力項目を含むJSON | 200と更新後のデータのJSON |
| DELETE | `/api{base}/:id` | パスのID | 204。レスポンスボディは返さない |

POSTとPUTのリクエストボディには `Content-Type: application/json` を指定する。IDはサーバーが管理し、ボディに `id` が含まれていても採番や既存IDを書き換えない。PUTは全入力項目を置き換える方式で、必須項目の省略は入力エラーになる。任意項目を省略した場合は、その項目の初期値に置き換える。

APIの成功後、ブラウザは追加・更新なら対象の詳細、削除なら一覧へ移動する。追加画面の「一覧に戻る」は一覧へ、編集画面の「詳細に戻る」と削除確認画面の「キャンセル」は詳細へ戻る。詳細画面と編集画面にも一覧へ戻るリンクがある。

### 曲追加の旧URL

| メソッド | リソース名 | 処理 |
| --- | --- | --- |
| GET | `/public/song_add.html` | 以前の追加画面を表示する。フォームは `POST /songs` へ送信する |
| GET | `/song_add?title=曲名&scene=場面` | クエリの項目を共通の検証処理に渡して曲を追加し、302で `/songs` へ移動する |

旧URLからの登録も、通常の画面やAPIと同じ配列・採番処理を使う。

## 6. 共通のデータ処理と入力エラー

### 保存方法とID

`catalogs.js` の `catalogs` 配列に各システムの設定を置く。設定にはリソース名、表示名、入力項目の定義、一覧に出す項目、初期データの配列 `records` が含まれる。

`registerCatalog` はシステムごとに `records` と `nextId` を保持する。起動時に初期データの最大IDに1を加えた値を次のIDとする。登録時にそのIDを割り当て、`nextId` を1増やす。削除しても他のデータのIDは変更せず、削除したIDも再利用しない。

データはメモリ上の変数に保存する。サーバーの再起動で初期データに戻る。3つのシステムの配列と採番は独立している。

### 検証

`validateRecord` が項目定義を使って検証し、保存用の `values` と入力エラーの `errors` を返す。

| 対象 | 検証と変換 |
| --- | --- |
| 文字列 | 前後の空白を取り除く。必須項目が空ならエラー |
| 型 | 文字列項目に配列・オブジェクト・真偽値などが渡された場合はエラー |
| 人数 | 数値または数値を表す文字列を受け取り、1以上の安全な整数なら数値へ変換 |
| 日付 | `YYYY-MM-DD` として解釈し、実在する日付か確認。2025年2月29日などはエラー |
| メモ | 省略・空入力なら空文字を保存 |
| 利用条件 | 省略・空入力なら「なし」を保存 |
| 更新時のID | 入力項目に含めず、既存のIDを保持 |

入力エラーがある場合は配列の内容を変更しない。フォームからの通常POSTでは、HTTP 400で入力値とエラーメッセージを入れたフォームを返す。REST APIでは400と次の形式のJSONを返す。

```json
{
  "errors": ["曲名を入力してください。"]
}
```

APIでデータが見つからない場合は404と次の形式を返す。

```json
{
  "error": "指定されたデータが見つかりません。"
}
```

ブラウザ側では `showErrors` がメッセージを画面に表示し、入力内容を残して修正できる。通信に失敗した場合もメッセージを表示する。送信中はボタンを無効にする。

### 検索・更新・削除

`findRecord` はURLのIDを数値に変換し、IDが一致するデータを検索する。更新は既存オブジェクトへ検証済みの値を反映する。削除は検索したオブジェクトの配列内の位置を調べ、その1件を取り除く。

EJSの `<%=` は入力値をHTML用にエスケープして表示する。ブラウザでAPIの内容を表示する箇所では `textContent` を使い、入力された値を文字列として扱う。

## 7. 追加した技術と採用理由

| 技術 | 概要 | 採用理由 |
| --- | --- | --- |
| Express Router | URLごとの処理をまとめる機能 | 3システムの画面とAPIを同じ構成で登録するため |
| JSON | 項目名と値でデータを表す形式 | ブラウザとサーバー間でデータ・エラーを共通形式で送受信するため |
| `fetch` | ブラウザからHTTPリクエストを送る機能 | GET・POST・PUT・DELETEを使い分けてAPIを操作するため |
| `async` / `await` | 通信などの完了を待ちながら非同期処理を書く構文 | 応答を待ってから表示・移動を行い、通信エラーも扱うため |
| 共通EJSテンプレート | システムの設定に応じて同じテンプレートを使う構成 | 3システムの表示項目と操作手順をそろえるため |

## 8. 実際のリソース名

第5節の共通表にある `{base}` を、各システムの名前に置き換えたURLを示す。表中の `:id` には登録時のIDを指定する。

### 一覧表示

| メソッド・用途 | 曲 | アトラクション | 選手 |
| --- | --- | --- | --- |
| GET（画面） | `/songs` | `/attractions` | `/players` |
| GET（API） | `/api/songs` | `/api/attractions` | `/api/players` |

### 詳細表示

| メソッド・用途 | 曲 | アトラクション | 選手 |
| --- | --- | --- | --- |
| GET（画面） | `/songs/:id` | `/attractions/:id` | `/players/:id` |
| GET（API） | `/api/songs/:id` | `/api/attractions/:id` | `/api/players/:id` |

### 新規登録

| メソッド・用途 | 曲 | アトラクション | 選手 |
| --- | --- | --- | --- |
| GET（画面） | `/songs/new` | `/attractions/new` | `/players/new` |
| POST（フォーム） | `/songs` | `/attractions` | `/players` |
| POST（API） | `/api/songs` | `/api/attractions` | `/api/players` |

### 編集・更新

| メソッド・用途 | 曲 | アトラクション | 選手 |
| --- | --- | --- | --- |
| GET（画面） | `/songs/:id/edit` | `/attractions/:id/edit` | `/players/:id/edit` |
| POST（フォーム） | `/songs/:id/edit` | `/attractions/:id/edit` | `/players/:id/edit` |
| PUT（API） | `/api/songs/:id` | `/api/attractions/:id` | `/api/players/:id` |

### 削除

| メソッド・用途 | 曲 | アトラクション | 選手 |
| --- | --- | --- | --- |
| GET（確認画面） | `/songs/:id/delete` | `/attractions/:id/delete` | `/players/:id/delete` |
| POST（フォーム） | `/songs/:id/delete` | `/attractions/:id/delete` | `/players/:id/delete` |
| DELETE（API） | `/api/songs/:id` | `/api/attractions/:id` | `/api/players/:id` |
