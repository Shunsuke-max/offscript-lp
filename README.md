# Offscript LP

「意味は通じる。でも、なんか硬い。」をほどき、友達のノリで話せるようになるカジュアル英会話アプリ **Offscript** のコンセプト検証用ランディングページ（プロトタイプ）です。

- 公開URL（GitHub Pages）: https://shunsuke-max.github.io/offscript-lp/
- 設計ドキュメント: [docs/lp_blueprint.md](docs/lp_blueprint.md)

## 主な内容

1. **ヒーロー**：教科書英語 → 自然な言い換えのビフォー／アフター体験（3例切り替え）
2. **インタラクティブ・ミニデモ**：3つの雑談シーンで、送信 → トーン切り替え（超フランク／ちょっと柔らかめ）→ 音声再生（Web Speech API）→ 言い直し完了を体験
3. **ライブ連動「マイ・こなれログ」**：ミニデモで言い直した回数を `localStorage` に保存し、進捗バーと `✓ こなれた！` バッジをリアルタイム更新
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

- [x] Firebase（Firestore）先行アクセス連携用のSDK組み込みと `firestore.rules` 設計
- [x] Firebase プロジェクト作成（`offscript-jp`）・Firestore DB作成（`asia-northeast1`）・ルールデプロイ
- [x] `app.js` の `FIREBASE_CONFIG` を設定して本番接続
- [x] 「Googleで1タップ登録」（Firebase Auth Google Sign-In）を実装・有効化
- [x] Firebase Analytics（GA4：`G-D3T270Y2Z9`）を有効化・本番接続
- [x] Firebase App Check（reCAPTCHA Enterprise / Fraud Defense）の組み込み
- [ ] Firebase Console（App Check）で reCAPTCHA Enterprise（Google Cloud Fraud Defense）のサイトキーを取得し、`APP_CHECK_SITE_KEY` を設定 → 動作確認後に強制（Enforce）をON
- [x] Firebase Console（Authentication → Settings → Authorized domains）に `shunsuke-max.github.io` を追加
- [ ] 公開ページからテスト登録して Firestore コンソール（`waitlist`）で保存確認
- [ ] アプリ本体（Auth・こなれログ同期・AI会話MVP）の開発

## Analytics（計測イベント一覧）

`measurementId` 設定時に自動で送信される匿名イベント（メールアドレスやUIDは送信しません）：

- `demo_send`（`scenario_id`）
- `demo_tone_switch`（`scenario_id`, `tone`）
- `demo_complete`（`scenario_id`, `tone`, `completed_total`）
- `audio_play`（`scenario_id`, `target`, `speed`）
- `nuance_select`（`level`）
- `story_day_select`（`day`）
- `waitlist_submit`（`method`: `google` / `email`, `demo_completed_count`）

## Firebase（Firestore）連携手順

1. Firebase CLI に再ログインする（トークン切れの場合）：
   ```bash
   npx -y firebase-tools@latest login --reauth
   ```
2. プロジェクトを作成（または既存を選択）し、Webアプリを登録して設定値を取得する：
   ```bash
   npx -y firebase-tools@latest projects:create <PROJECT_ID> --display-name "Offscript"
   npx -y firebase-tools@latest use <PROJECT_ID>
   npx -y firebase-tools@latest apps:create web offscript-lp
   npx -y firebase-tools@latest apps:sdkconfig web <APP_ID>
   ```
3. Firestore データベースを作成し、セキュリティルールをデプロイする：
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```
4. 取得した `firebaseConfig` の値を [app.js](app.js) 冒頭の `FIREBASE_CONFIG` に設定して `main` に push する

> 補足：`firestore.rules` では `/waitlist` に対して未ログインからの **作成（`create`）のみ許可** し、`read` / `update` / `delete` はすべて拒否してメールアドレスを保護します。
