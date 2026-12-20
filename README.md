# Offscript LP

「意味は通じる。でも、なんか硬い。」をほどき、英語でも自分らしい言い方を増やせる英会話アプリ **Offscript** の先行公開ランディングページです。

- 公開URL（GitHub Pages）: https://shunsuke-max.github.io/offscript-lp/
- 公式X: https://x.com/Offscript_jp
- お問い合わせ: offscript.team.contact@gmail.com

## 主な内容

1. **ヒーロー**：定番の英語と別の言い方のビフォー／アフター体験（音声付き）
2. **トーン比較（5段階）**：「今日疲れた」の5通りの言い方と声のトーンを聴き比べ
3. **インタラクティブ・ミニデモ**：3つの場面（電池切れの夜・わかる、それ・今日はパス）で、送信 → トーン切り替え（カジュアル／やわらかめ）→ 音声再生 → 言い直し完了を体験
4. **マイ・こなれログ（サンプル連動）**：ミニデモで試した回数を `localStorage` に保存し、進捗バーと `✓ こなれた！` バッジを更新
5. **FAQ・先行登録フォーム**：Googleで1タップ登録（Firebase Auth）とメールフォーム（Firestore）。登録後は `localStorage` に伏せ字のみ保存して「登録済みです」表示を維持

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
├── assets/          # ロゴ・OGP・ステッカー・SNS用画像
├── audio/           # 事前生成した音声クリップ（en-US-AvaNeural）
├── scripts/         # SNS用画像生成スクリプト
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
└── README.md
```

## 計測・セキュリティ構成

- **Firebase（`offscript-jp` / `asia-northeast1`）**：先行登録データを Cloud Firestore の `waitlist` コレクションに保存
- **Firebase Analytics（GA4：`G-D3T270Y2Z9`）**：匿名イベントのみ送信（メールアドレス・UID は送信しません）
  - `demo_send`（`scenario_id`）
  - `demo_tone_switch`（`scenario_id`, `tone`）
  - `demo_complete`（`scenario_id`, `tone`, `completed_total`）
  - `audio_play`（`scenario_id`, `target`）
  - `nuance_select`（`level`）
  - `waitlist_submit`（`method`: `google` / `email`, `demo_completed_count`）
- **Firebase App Check（reCAPTCHA Enterprise）**：ボット対策のサイトキーを組み込み済み
- **`firestore.rules`**：
  - `list` / `delete` は全拒否
  - メールフォームは厳格なスキーマ検証つきの `create` のみ許可
  - Google 登録（`doc ID == request.auth.uid`）は本人のみ `get` / `update`（`demoCompletedCount` のみ）を許可
