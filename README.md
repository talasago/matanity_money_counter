# Maternity Money Counter

妊婦が妊娠期間を前向きに乗り越えるためのモチベーション支援Webアプリケーション

## 概要

リアルタイムで増加する金額表示と将来予測によって、妊娠期間の時間価値を可視化するアプリです。

## 技術スタック

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite v7+
- **Styling**: Tailwind CSS 4.0+
- **State Management**: React Context API
- **Testing**: Vitest + React Testing Library
- **Development**: Docker (Node 24-alpine)

## 開発環境セットアップ

### 必須要件

- Docker & Docker Compose

### セットアップ手順

1. リポジトリをクローン:
```bash
git clone <repository-url>
cd maternity-money-counter
```

2. Docker環境を起動:
```bash
docker-compose up -d
```

3. 依存関係をインストール:
```bash
docker-compose exec frontend pnpm install
```

4. 開発サーバーにアクセス:
```
http://localhost:5173
```

## 開発コマンド

すべてのコマンドはDocker環境内で実行してください。

### 開発サーバー起動
```bash
docker-compose up
```

### テスト実行
```bash
# 全テスト実行
docker-compose exec frontend pnpm test

# Watch モード
docker-compose exec frontend pnpm test -- --watch

# カバレッジ確認
docker-compose exec frontend pnpm test:coverage
```

### 型チェック
```bash
docker-compose exec frontend pnpm type-check
```

### ビルド
```bash
# 開発ビルド
docker-compose exec frontend pnpm build

# 本番ビルド
docker-compose exec frontend pnpm build:prod

# ビルド結果をプレビュー
docker-compose exec frontend pnpm preview
```

### リンター
```bash
docker-compose exec frontend pnpm lint
```

## 環境変数

環境変数は `.env` ファイルで管理します。

```bash
# .env.example をコピー
cp .env.example .env
```

利用可能な環境変数:
- `VITE_APP_NAME`: アプリケーション名
- `VITE_APP_VERSION`: バージョン
- `VITE_ENV`: 環境 (development | production)
- `VITE_DEBUG`: デバッグモード (true | false)

## ビルド最適化

### パフォーマンス目標

- **Initial Load**: < 3秒
- **JS Bundle (gzip)**: 150-200KB
- **CSS (gzip)**: 15-20KB
- **Lighthouse Score**: ≥ 90

### ビルド設定

- **Minification**: Terser
- **Code Splitting**: React/React-DOM を別チャンクに分割
- **CSS Code Split**: 有効
- **Source Maps**: 本番環境では無効化

## ディレクトリ構造

```
maternity-money-counter/
├── src/
│   ├── components/     # Reactコンポーネント
│   ├── hooks/          # カスタムフック
│   ├── utils/          # ユーティリティ関数
│   ├── types/          # TypeScript型定義
│   └── App.tsx         # ルートコンポーネント
├── public/             # 静的ファイル
├── dist/               # ビルド出力
└── docker-compose.yml  # Docker設定
```

## デプロイ

本番環境へのデプロイはGitHub ActionsとVercelで自動化されます。

```bash
# mainブランチにプッシュ
git push origin main
```

## ライセンス

Private

## 作者

Maternity Money Counter Team
