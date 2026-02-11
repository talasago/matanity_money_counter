# 実装計画

- [x] 1. Docker開発環境をセットアップ
  - Node 24-alpine ベースの Dockerfile を作成
  - docker-compose.yml でボリュームマウント付き開発環境を設定
  - pnpm install と pnpm dev コマンド構成
  - ホットリロード（HMR）動作確認
  - _要件: 開発環境一貫性_

- [x] 2. localhost接続テストと開発サーバー検証
  - docker-compose up で開発環境起動
  - localhost:5173 でブラウザアクセス確認
  - Vite開発サーバー動作確認（VITE v7.3.1 ready）
  - ホットリロード機能確認
  - _要件: 開発環境動作確認_

- [x] 3. React 19 + TypeScript プロジェクト基盤を構築
  - Vite で React 19 + TypeScript テンプレートを初期化
  - Tailwind CSS 4.1.18 をカスタムカラー付きで設定
  - date-fns 4.1.0、vitest 3.2.4、@testing-library/react 16.3.2 をインストール
  - プロジェクト構造（src/、public/、index.html）を作成
  - _要件: プロジェクト初期化_

- [x] 4. React Context API でグローバル状態管理を実装
  - AppContext（money、rate、startDate）を作成
  - useAppContext カスタムフックを実装
  - MoneyCounterApp で Context.Provider を設置
  - useState フックで状態初期化
  - _要件: 1.1、1.3、2.1、3.1、5.1_

- [x] 5. useStorage フックで localStorage 永続化を実装
  - loadConfig、saveRate、saveStartDate を実装
  - JSON シリアライズ/デシリアライズ処理
  - ISO 8601 日付形式対応
  - エラーハンドリング（try-catch）
  - _要件: 5.1～5.5_

- [x] 6. 金額と時間計算用ユーティリティを作成
  - calculateInitialMoney(startDate, rate)
  - calculatePregnancyWeeks(startDate)
  - predictFutureMoney(startDate, rate, weeksAhead)
  - formatCurrency(amount) で日本円表示
  - _要件: 1.1、1.3、3.1～3.3、4.1～4.3_

- [x] 7. MainDisplay コンポーネントを構築
  - 累積金額表示コンポーネント作成
  - useEffect で初期金額を計算
  - setInterval で 1 秒ごと更新
  - インターバルクリーンアップ実装
  - _要件: 1.1、1.2、1.4、6.1、6.2_

- [x] 8. SettingsPanel コンポーネントを構築
  - rate と startDate 入力フォーム
  - 入力検証（正の数値、過去の日付のみ）
  - エラーメッセージ表示
  - localStorage 保存処理
  - _要件: 2.1～2.5、5.1、5.2_

- [x] 9. FuturePrediction コンポーネントを構築
  - 1週間後、2週間後、40週の予測表示
  - useMemo で計算最適化
  - 40週超過時メッセージ表示
  - 予測金額計算と表示
  - _要件: 4.1～4.5、6.3_

- [x] 10. MoneyCounterApp ルートコンポーネント作成
  - Context Provider 設置
  - localStorage 読み込み初期化
  - 3 つのサブコンポーネント統合
  - グラデーション背景＋レスポンシブレイアウト
  - _要件: 1.1～1.4、2.1、3.1、4.1、5.1、5.2、6.1～6.6_

- [x] 11. Tailwind CSS でスタイリングを実装
  - tailwind.config.ts でカスタムカラー定義（ピンク、ラベンダー、ミント）
  - モバイルファースト対応（sm、md、lg）
  - Noto Sans JP フォント設定
  - 丸角、シャドウ実装
  - _要件: 6.1～6.6_

- [x] 12. 入力検証とエラーハンドリング実装
  - rate バリデーション（正の数値）
  - startDate バリデーション（過去の日付）
  - 日本語エラーメッセージ表示
  - エラーリカバリー（前回値保持）
  - _要件: 2.2～2.5、5.2_

- [ ] 13. テストスイートを設定
  - Vitest ユニットテスト設定
  - React Testing Library コンポーネントテスト
  - 計算関数、コンポーネント、統合テスト作成
  - _要件: すべての要件_

- [x] 14. Vite ビルド最適化を設定
  - vite.config.ts（React、Tailwind PostCSS）
  - ビルド出力・最小化設定
  - .env、.env.production 環境変数
  - 本番ビルド実行テスト
  - _要件: ビルド最適化_

- [ ] 15. GitHub Actions CI/CD パイプラインをセットアップ
  - .github/workflows/deploy.yml 作成
  - pnpm install、test、build ステップ設定
  - Vercel デプロイメント統合
  - プレビュー＋本番デプロイ設定
  - _要件: CI/CD 自動化_

- [ ] 16. Vercel デプロイメント設定
  - vercel.json（SPA ルーティング、キャッシュヘッダー）
  - セキュリティヘッダー設定
  - 本番環境デプロイテスト
  - パフォーマンス確認
  - _要件: デプロイメント、セキュリティ_

---

## 実装上のメモ

### 技術スタック
- React 19 + TypeScript / Vite v5+ / Tailwind CSS 4.0+
- Context API + useState / date-fns / localStorage
- Vitest + React Testing Library + Playwright
- Vercel（GitHub Actions）/ Docker Node 24-alpine

### 進め方
1. **Docker起動** → localhost接続確認
2. **プロジェクト初期化** → 基本構造構築
3. **状態管理＆永続化** → コア機能実装
4. **コンポーネント開発** → UI実装
5. **テスト＆デプロイ** → 本番化

### テスト戦略
- ユニット: 計算関数、バリデーション
- コンポーネント: React Testing Library
- 統合: ユーザーフロー全体
