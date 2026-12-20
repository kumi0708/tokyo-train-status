# 東京 電車運行情報 / Tokyo Train Status

[ブラウザで開く](https://kumi0708.github.io/tokyo-train-status/) · [English](README.en.md)

**都営6路線の遅延・運行情報を1画面で確認。** 浅草線、三田線、新宿線、大江戸線、東京さくらトラム（都電荒川線）、日暮里・舎人ライナーに対応。都営地下鉄4路線と都電荒川線では、公開列車データに載っている個別列車の遅れも分・秒表示します。JR、東京メトロ、京王、東急など15の公式運行案内へ移動できます。都内の全路線を自動取得するアプリではありません。

![PCの実画面：都営6路線の公式運行情報](art/desktop-delay.webp)

- 「列車ごとの遅れ」は、配信された正の遅れを大きい順に表示。路線で絞れます。0や未配信・期限切れは遅れ一覧に含めません。
- 発表がある路線を上に表示。「運行情報あり」で絞り込み、☆でよく使う路線を保存。
- 画面を開いている間は約1分ごとに更新。配信時刻（JST）と取得時刻を区別。
- 有効期限を過ぎた情報は「期限切れ」として、前回の発表を区別。欠測や通信エラーは「遅延なし」にしない。

![公式発表、15分以上の遅延なし、未確認または期限切れの3グループ](art/legend.ja.svg)

![ODPTの公開データを取得し、有効期限を検証して表示する流れ](art/feed.ja.svg)

![路線の発表と列車の遅れは別データ](art/two-feeds.ja.svg)

<img src="art/mobile-delay.webp" width="320" alt="スマホ版：1列で路線別の公式情報を読む">

## データと制約

[東京都交通局 運行情報（ODPT）](https://ckan.odpt.org/dataset/r_train_status-toei)を利用。提供：東京都交通局・公共交通オープンデータ協議会。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)。原文を取得し、路線別に分類・整形して表示。一般に都営交通の運行情報は[15分以上の遅れが発生・見込まれるとき](https://www.kotsu.metro.tokyo.jp/subway/schedule/)に発表されるため、数分の遅れや個別列車の遅れは路線発表だけでは分かりません。別の[列車ロケーションデータ](https://ckan.odpt.org/dataset/r_train_location-toei)に `odpt:delay` がある場合は、遅れの秒数を表示します。日暮里・舎人ライナーと他社線は列車別表示の対象外です。実際の運行状況は公式案内もご確認ください。

[ODPTの運行情報カタログ](https://ckan.odpt.org/ja/dataset/?tags=%E9%81%8B%E8%A1%8C%E6%83%85%E5%A0%B1-train_status_information)では、東京メトロ・多摩モノレール・りんかい線・つくばエクスプレスは基本ライセンス（登録が必要）、JR東日本や一部私鉄はチャレンジ2026限定のデータセット。これらを取得済みとは扱わず、公式案内へのリンクとして表示します。

公開APIへブラウザから直接アクセスする静的サイト。キー・ログイン・位置情報は不要。お気に入りだけブラウザ内に保存。 `dct:valid` がない場合は配信時刻から5分で期限切れ扱い。

## 開発

`python3 -m http.server 8000 --directory docs` → <http://localhost:8000>。テストは `node --test`。GitHub Pagesは `main:/docs`。
