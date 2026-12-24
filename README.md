# Webプログラミング レポート

曲、アトラクション、選手の情報を一覧で探し、詳細を確認できる3つのWebアプリ。いずれも同じ手順でデータを登録・編集・削除できる。ソースコードは [webpro_06](https://github.com/Riku-Iwamoto/webpro_06) にある。

このレポートは第1〜11回の講義内容に基づき、第11回の提出条件に沿ってまとめた。起動は `node app5.js`。画面はExpress・EJS・HTMLフォームで操作でき、3アプリで共通の構成のREST APIを提供する。

## 利用者向け

- [Mrs. GREEN APPLEの曲リストの使い方](docs/user.md)

## 管理者向け

- [3アプリのインストール・起動・終了とトラブル対応](docs/admin.md)

## 開発者向け

- [Mrs. GREEN APPLEの曲リスト](docs/developer-songs.md)
- [ディズニーのアトラクション一覧](docs/developer-attractions.md)
- [サッカー日本代表の選手一覧](docs/developer-players.md)

[共通仕様](spec.md) にサーバーの構成、データ処理、採用技術を記載する。[設計資料](report-design.md) には初期データの出典、[タスクリスト](tasks.md) には作業状況を記載する。
