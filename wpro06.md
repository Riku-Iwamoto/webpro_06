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

`number` は駅の配列の添字（0から始まる番号）。駅のIDとは別の値を使う。削除後は一覧に戻り、現在の番号を使ったリンクから操作する。

```mermaid
flowchart TD
  list["一覧 GET /keiyo2"] -->|駅名を選択| detail["詳細 GET /keiyo2/:number"]
  detail -->|一覧に戻る| list
  list -->|追加| create["GET /keiyo2/create"]
  create -->|リダイレクト| form["追加フォーム GET /public/keiyo2_new.html"]
  form -->|登録 POST /keiyo2| list
  form -->|キャンセル| list
  detail -->|編集| edit["編集フォーム GET /keiyo2/edit/:number"]
  edit -->|更新 POST /keiyo2/update/:number| list
  edit -->|キャンセル| detail
  detail -->|削除| confirm["削除確認 GET /keiyo2/delete/:number"]
  confirm -->|削除 POST /keiyo2/delete/:number| list
  confirm -->|キャンセル| detail
```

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

追加・更新時は、乗車人員を0以上の整数、距離を0以上の数値として検証する。駅コードと駅名は必須。存在しない番号には404を返す。削除後も登録時のIDを再利用しない。

## Mrs. GREEN APPLEの曲リスト（現在の実装）

```mermaid
flowchart LR
  list["曲一覧 GET /songs"] -->|曲を追加する| form["追加フォーム GET /public/song_add.html"]
  form -->|登録 GET /song_add| add["曲名と聴きたい場面を検証して配列に追加"]
  add -->|リダイレクト| list
```

レポート用3システムの詳細・編集・削除を含む設計は、`report-design.md` のページ遷移図に記載する。
