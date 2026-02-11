# 要件仕様書 (Requirements)

## プロジェクト概要

**プロジェクト名**: Maternity Money Counter (妊婦向けモチベーション支援アプリ)

**目的**: 妊婦が妊娠期間を前向きに乗り越えるためのモチベーションを、リアルタイムで増加する金額表示と将来予測によって提供する。

**ユーザー**: 妊婦が日常的にアクセスし、1秒ごとに更新される累積金額と、「あとn週間でこれだけの金額」という将来予測を確認する。

**技術スタック**:
- Frontend: React 19 + TypeScript
- Build Tool: Vite v5+
- Styling: Tailwind CSS 4.0+
- State Management: React Context API
- Data Persistence: localStorage (Web Storage API)
- Date Processing: date-fns
- Testing: Vitest, React Testing Library, Playwright
- Package Manager: pnpm
- Deployment: Vercel (GitHub Actions)
- Development: Docker (Node 24-alpine)

---

## 機能要件 (Functional Requirements)

### 1. リアルタイム金額表示 (Req 1: Real-time Money Display)

**Req 1.1: 起動時に累積金額表示**
- アプリ起動時に、最終月経日から現在までの経過時間に基づいて累積金額を計算・表示する
- 金額は日本円形式（¥1,234）で表示される

**Req 1.2: 1秒ごとに金額が自動増加**
- アプリ起動後、1秒ごとに金額が増加レート分だけ増加する
- タイマーはアプリがフォーカスを失っても継続（バックグラウンド実行）

**Req 1.3: 増加レート適用**
- 設定で指定された増加レート（円/秒）に従い、毎秒その額だけ金額を増加させる
- 増加レートは小数点以下第2位まで対応（例: 0.5円/秒）

**Req 1.4: 読みやすい形式で表示**
- 日本円通貨形式（Intl.NumberFormat "ja-JP"）で表示
- 例: ¥1,234,567

---

### 2. 増加レート設定 (Req 2: Rate Configuration)

**Req 2.1: 増加レート入力フォーム**
- ユーザーが「円/秒」単位で増加レートを入力できるフォーム
- number 型入力、小数点対応、ステップ 0.01

**Req 2.2: 入力検証（正の数値）**
- 0以下の値は拒否
- 数値以外の入力は拒否
- エラー時: 「有効な正の数値を入力してください」と表示

**Req 2.3: 設定の即座反映**
- 増加レート変更後、即座に金額の増加速度が変わる
- タイマーの自動リセット（古いインターバルをクリア、新しいインターバルを開始）

**Req 2.4: localStorage への自動保存**
- 増加レート変更時、自動的に localStorage に保存
- キー: `maternity_counter_rate`

**Req 2.5: エラーハンドリング**
- localStorage へのアクセス失敗時、「設定を保存できませんでした」とユーザーに通知
- 前回の有効な値を保持

---

### 3. 妊娠経過時間管理 (Req 3: Pregnancy Duration Management)

**Req 3.1: 最終月経日（LMP）の入力・保存**
- ユーザーが最終月経日を「YYYY-MM-DD」形式で入力できるフォーム
- HTML5 date 入力型を使用

**Req 3.2: 入力検証（過去の日付のみ）**
- 未来の日付は拒否
- エラー時: 「最終月経日は現在より過去の日付を入力してください」と表示
- 前回の有効な値を保持

**Req 3.3: 経過秒数の正確な計算**
- 最終月経日から現在までの秒数を精密に計算
- 例: 2025-06-01 から 2026-02-08 までの秒数 = XXX秒

**Req 3.4: localStorage への自動保存**
- 最終月経日変更時、自動的に localStorage に保存
- キー: `maternity_counter_start_date`
- 値: ISO 8601 形式（例: "2025-06-01T00:00:00.000Z"）

**Req 3.5: アプリ再起動時の復元**
- ブラウザを閉じて再起動しても、localStorage から最終月経日を復元
- 正確な金額を再計算

---

### 4. 将来予測表示 (Req 4: Future Prediction)

**Req 4.1: 1週間後の予測金額表示**
- 「あと1週間で¥XXX,XXX」と表示

**Req 4.2: 2週間後の予測金額表示**
- 「あと2週間で¥XXX,XXX」と表示

**Req 4.3: 出産予定日（40週）での予測金額表示**
- 「出産予定日（40週）で¥XXX,XXX」と表示
- 最終月経日から40週目の予測金額を計算

**Req 4.4: 妊娠週数の計算**
- 現在の妊娠週数をリアルタイム計算
- 1週間 = 7日で計算

**Req 4.5: 過期妊娠への対応**
- 妊娠週数が40週を超えた場合、「出産予定日を過ぎています」というメッセージを表示
- 警告トーン（医学的背景あり）

---

### 5. データ永続化 (Req 5: Data Persistence)

**Req 5.1: localStorage による設定保存**
- 増加レートと最終月経日を localStorage に保存
- キー: `maternity_counter_rate`, `maternity_counter_start_date`

**Req 5.2: 自動ロード**
- アプリ起動時に localStorage から設定を自動読み込み
- 存在しない場合は初期値を使用（rate: 0.5, startDate: null）

**Req 5.3: JSON シリアライズ**
- 数値は JSON.stringify/JSON.parse で処理
- 日付は ISO 8601 形式で保存・復元

**Req 5.4: エラーリカバリー**
- localStorage が無効（プライベートブラウジング）な場合、アプリは動作継続
- エラーログをコンソールに出力

**Req 5.5: データの永続性**
- ブラウザを閉じてもデータが消えない
- 同じブラウザからアクセスすれば復元

---

### 6. UI/UX (Req 6: User Interface & Experience)

**Req 6.1: 妊婦向けのかわいいデザイン**
- パステルカラーパレット（ピンク、ラベンダー、ミント）
- 丸みのあるボタン・枠（rounded-lg, rounded-full）

**Req 6.2: レスポンシブレイアウト**
- モバイル、タブレット、デスクトップに対応
- Tailwind CSS の sm, md, lg ブレークポイント使用

**Req 6.3: 親しみやすいフォント**
- Noto Sans JP などの日本語フォント使用
- readable な font-size

**Req 6.4: グラデーション背景**
- from-pastel-pink via-white to-pastel-lavender のグラデーション

**Req 6.5: インタラクティブなフィードバック**
- フォーカス時のリング（ring-2 ring-pastel-pink）
- ホバー効果
- エラー表示は赤色

**Req 6.6: アクセシビリティ**
- フォームラベルに aria-label またはテキストラベルを設定
- キーボード操作対応

---

## 非機能要件 (Non-Functional Requirements)

### パフォーマンス
- 初期ロード時間: 3秒以下
- メモリ使用量: 50MB以下
- CPU 使用率: idle 時 <1%

### セキュリティ
- localStorage は同一オリジンポリシーで保護
- XSS 対策: React 自動エスケープ、ユーザー入力のサニタイズ
- Content Security Policy (CSP) 設定済み

### スケーラビリティ
- シングルユーザー アプリケーション（マルチユーザー不要）
- 将来的な機能拡張を想定したモジュール設計

### 保守性
- TypeScript による型安全性
- テストカバレッジ 80% 以上
- コンポーネント単位でのテスト可能性

### デプロイメント
- Vercel での自動デプロイメント
- GitHub Actions による CI/CD パイプライン
- Docker による開発環境の一貫性

---

## ユースケース (Use Cases)

### Use Case 1: 初回設定
1. ユーザーがアプリにアクセス
2. 最終月経日を入力
3. 増加レート（例: 0.5円/秒）を入力
4. メイン画面で累積金額と将来予測を表示

### Use Case 2: 日常的な確認
1. ユーザーがアプリにアクセス
2. リアルタイム金額カウントアップを確認
3. 将来予測で「あと何週間でいくら」を確認
4. モチベーション維持

### Use Case 3: 設定変更
1. ユーザーが増加レート設定を変更
2. 即座に金額増加速度が変わる
3. 設定が localStorage に自動保存

### Use Case 4: ブラウザ再起動
1. ユーザーがブラウザを閉じる
2. 再度開く
3. 最終月経日から計算した最新金額が表示される
4. 進捗がリセットされない（継続性）

---

## 承認基準 (Acceptance Criteria)

- [ ] すべての要件 (Req 1.1～6.6) が実装されている
- [ ] ユニットテスト: 計算関数全てテスト済み、成功率 100%
- [ ] 統合テスト: ユーザーフロー全体テスト済み
- [ ] ブラウザ互換性: Chrome, Safari, Firefox, Edge で動作確認
- [ ] lighthouse パフォーマンススコア: 90以上
- [ ] UI/UX: デザインレビュー合格
- [ ] Vercel デプロイメント: 本番環境で動作確認

---

## 参考資料

- [React 19 Official Documentation](https://react.dev/)
- [TypeScript Official](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [date-fns](https://date-fns.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Web Storage API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
