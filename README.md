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

- [ ] 実計測の導入（アクセス数・ミニデモ完了数・先行アクセスクリック数）
- [ ] 先行アクセスフォームのバックエンド接続（Formspree / Googleフォーム / Firebase など）
- [ ] モバイル実機での表示・読み上げ音声の微調整
- [ ] アプリ本体（MVP）の設計・開発
