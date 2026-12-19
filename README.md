# Offscript LP

「意味は通じる。でも、なんか硬い。」をほどき、友達のノリで話せるようになるカジュアル英会話アプリ **Offscript** のコンセプト検証用ランディングページ（プロトタイプ）です。

- 公開URL（GitHub Pages）: https://shunsuke-max.github.io/offscript-lp/
- 設計ドキュメント: [docs/lp_blueprint.md](docs/lp_blueprint.md)

## 主な内容

1. **ヒーロー**：教科書英語 → 自然な言い換えのビフォー／アフター体験（3例切り替え）
2. **インタラクティブ・ミニデモ**：3つの雑談シーンで、送信 → トーン切り替え（超フランク／ちょっと柔らかめ）→ 音声再生（Web Speech API）→ 言い直し完了を体験
3. **ライブ連動「マイ・卒業ログ」**：ミニデモで言い直した回数を `localStorage` に保存し、進捗バーと `✓ 卒業！` バッジをリアルタイム更新
4. **FAQ・先行アクセスフォーム**：`<details>` アコーディオンと操作後バリデーション付きの登録フォーム（現在はローカルのモック動作）

## ローカルで確認する

```bash
python3 -m http.server 4173
```

ブラウザで `http://localhost:4173/` を開くと確認できます。

## 構成

```text
offscript-lp/
├── index.html
├── styles.css
├── app.js
├── docs/
│   └── lp_blueprint.md
├── .gitignore
└── README.md
```

## 次のステップ（ロードマップ）

- [x] Googleフォーム → スプレッドシート連携用の設定枠を実装（`WAITLIST_CONFIG`）
- [ ] Googleフォームを作成し、`app.js` の `WAITLIST_CONFIG` に送信URL・`entry` IDを設定して本番化
- [ ] 実計測の導入（アクセス数・ミニデモ完了数）
- [ ] モバイル実機での表示・読み上げ音声の微調整
- [ ] アプリ本体（MVP）の設計・開発

## Googleフォーム → スプレッドシート連携手順

1. Googleフォームを作成し、次の質問を追加する
   - `メールアドレス`（記述式・必須）
   - `ミニデモ体験数`（記述式・任意 ※何シナリオ試したか記録したい場合）
2. フォーム右上の **「⋮」→「事前入力したリンクを取得」** で仮の値を入力してリンクを作成し、URLから次を取得する
   - 送信URL：`https://docs.google.com/forms/d/e/<FORM_ID>/formResponse`
   - 質問ID：`entry.xxxxxxxxx`
3. フォームの **「回答」タブ →「スプレッドシートにリンク」** で集計シートを作成する
4. [app.js](app.js) 冒頭の `WAITLIST_CONFIG` にURLと `entry` IDを設定して `main` に push する
