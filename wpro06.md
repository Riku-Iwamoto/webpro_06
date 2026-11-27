# webpro_06のページ遷移図

### じゃんけん関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken.html
/public/janken.html --> /janken:手を選択(1)
/janken --> /janken:手を選択(2)
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数

## 京葉線データベース（第10回）

四角は画面、角の丸い灰色の箱は登録・更新・削除の処理を表す。左から右へ矢印に沿って読む。

```mermaid
flowchart LR
  list["駅の一覧"] -->|追加| new["新規登録画面"]
  new -->|登録する| create(["登録処理"])
  create --> created["一覧に戻る"]

  list -->|名前をクリック| detail["駅の詳細"]
  detail -->|編集| edit["編集画面"]
  edit -->|更新する| update(["更新処理"])
  update --> updated["一覧に戻る"]

  detail -->|削除| confirm["削除確認画面"]
  confirm -->|削除する| delete(["削除処理"])
  delete --> deleted["一覧に戻る"]

  classDef screen fill:#ffffff,stroke:#555555,color:#111111;
  classDef action fill:#eeeeee,stroke:#555555,color:#111111;
  class list,new,detail,edit,confirm,created,updated,deleted screen;
  class create,update,delete action;
```

「駅一覧に戻る」で一覧へ移動する。編集画面の「詳細に戻る」と、削除確認画面の「キャンセル」で詳細へ戻る。

| 操作 | メソッド | リソース名 |
| --- | --- | --- |
| 一覧 | GET | `/keiyo2` |
| 新規登録画面へ移動 | GET | `/keiyo2/create` |
| 新規登録 | POST | `/keiyo2` |
| 詳細 | GET | `/keiyo2/:number` |
| 編集画面 | GET | `/keiyo2/edit/:number` |
| 更新 | POST | `/keiyo2/update/:number` |
| 削除確認 | GET | `/keiyo2/delete/:number` |
| 削除 | POST | `/keiyo2/delete/:number` |

`number` は駅の配列内の番号（0から始まる）。駅のIDとは別に扱い、削除後は一覧のリンクから操作する。

追加・更新時は、乗車人員を0以上の整数、距離を0以上の数値として検証する。駅コードと駅名は必須。存在しない番号には404を返す。削除後も登録時のIDを再利用しない。

## Mrs. GREEN APPLEの曲リスト（現在の実装）

```mermaid
flowchart LR
  list["曲の一覧"] -->|曲を追加する| form["新規登録画面"]
  form -->|登録する| add(["登録処理"])
  add --> result["一覧に戻る"]
```

曲一覧は `/songs`、登録画面は `/public/song_add.html`、登録処理は `GET /song_add`。

レポート用3システムの詳細・編集・削除を含む設計は、`report-design.md` のページ遷移図に記載する。
