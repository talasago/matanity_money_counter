# Technical Design Document

## Overview

**Maternity Money Counter** は、妊娠期間中の時間経過を金銭的価値として可視化する妊婦向けモチベーション支援Webアプリケーションです。React 19 + TypeScript + Node.js (v24) を採用し、型安全性と高パフォーマンスなリアルタイム更新を実現します。

**Purpose**: 妊婦が妊娠期間を前向きに乗り越えるためのモチベーションを、リアルタイムで増加する金額表示と将来予測によって提供する。

**Users**: 妊婦が日常的にアクセスし、1秒ごとに更新される累積金額と、「あとn週間でこれだけの金額」という将来予測を確認する。

### Goals

- 1秒ごとのリアルタイム金額更新による時間価値の可視化
- ユーザー設定可能な増加レート（円/秒）によるパーソナライゼーション
- 妊娠経過時間に基づく正確な金額計算
- 将来マイルストーンでの予測金額表示によるモチベーション維持
- データの永続化による継続的な利用体験
- 妊婦向けのかわいく親しみやすいUI/UX

### Non-Goals

- マルチユーザー対応（シングルユーザーのローカルアプリケーション）
- サーバーサイドデータ同期（すべてブラウザ内で完結）
- 金銭的取引や決済機能
- SNS連携や共有機能
- 医療的アドバイスや健康管理機能

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Browser[ブラウザ]

    subgraph "React 19 + TypeScript Application"
        App[MoneyCounterApp<br/>ルートコンポーネント]
        Main[MainDisplay<br/>金額表示]
        Settings[SettingsPanel<br/>設定画面]
        Future[FuturePrediction<br/>将来予測]

        subgraph "State Management"
            AppContext[AppContext<br/>グローバル状態]
            MoneyState[money<br/>累積金額]
            RateState[rate<br/>増加レート]
            StartDateState[startDate<br/>最終月経日]
        end

        subgraph "Custom Hooks"
            UseTimer[useTimer<br/>1秒更新]
            UseCalculations[useCalculations<br/>金額計算]
            UseStorage[useStorage<br/>永続化]
        end
    end

    subgraph "Browser APIs"
        LocalStorage[localStorage]
        SetInterval[setInterval]
        DOM[DOM]
    end

    Browser --> App
    App --> Main
    App --> Settings
    App --> Future

    Main --> AppContext
    Settings --> AppContext
    Future --> AppContext

    Main --> UseTimer
    Main --> UseCalculations
    Settings --> UseStorage
    Future --> UseCalculations

    UseTimer --> SetInterval
    UseCalculations --> MoneyState
    UseCalculations --> RateState
    UseCalculations --> StartDateState
    UseStorage --> LocalStorage

    Main --> DOM
    Settings --> DOM
    Future --> DOM
```

### Technology Stack and Design Decisions

#### Frontend Framework
- **Selection**: React 19 + TypeScript
- **Rationale**:
  - React 19は最新のAPI（Server Components対応、より効率的なレンダリング）を提供
  - TypeScriptによる完全な型安全性
  - マチュアなエコシステムと豊富なライブラリ
  - 開発者の学習曲線が緩い
- **Alternatives Considered**:
  - Vue 3: React より小規模だが、エコシステムが劣る
  - Svelte: より軽量だが、エコシステムと採用率が低い
  - Angular: 企業向け、このプロジェクトには過剰
- **Selected Approach**: CSR (Client-Side Rendering) + SPA。すべてのデータがブラウザ内で完結。
- **Trade-offs**: JavaScript ベースのため型安全性はRust ほど強力ではないが、TypeScript により相当な型安全性を確保。バンドルサイズはやや大きいが、妥当な範囲。

#### State Management
- **Selection**: React Context API + useState/useReducer
- **Rationale**:
  - 小規模アプリケーションには Context API で十分
  - Redux/Zustand は過剰な複雑性
  - Context + カスタムフックでシンプルかつ保守性高い構成
- **Alternatives Considered**:
  - Redux: 大規模アプリケーション向け、この規模では過剰
  - Zustand: シンプルだが、Context API で実現可能
- **Selected Approach**:
  - `AppContext`: rate, startDate, money を管理
  - `useAppContext()`: カスタムフック経由でアクセス
  - `useReducer`: 複雑な状態遷移がある場合に備える
- **Trade-offs**: Context による全コンポーネントの再レンダリングは避ける工夫が必要（useMemo, useCallback で最適化）

#### Data Persistence
- **Selection**: localStorage (Web Storage API)
- **Rationale**: ブラウザ標準 API で、サーバー不要。JSON による容易なシリアライズ。
- **Alternatives Considered**:
  - IndexedDB: 過剰な機能性
  - SessionStorage: ブラウザ閉じると消える
  - Cookie: サイズ制限が厳しい
- **Selected Approach**:
  - キー: `maternity_counter_rate`, `maternity_counter_start_date`
  - 値: JSON 文字列（JSON.stringify/JSON.parse）
- **Trade-offs**: localStorage は同期 API かつサイズ上限 5-10MB（この用途では問題なし）

#### Date/Time Processing
- **Selection**: date-fns または Day.js
- **Rationale**:
  - Moment.js は非推奨
  - date-fns/Day.js は軽量かつ機能豊富
  - date-fns は tree-shakeable
- **Alternatives Considered**:
  - Native JavaScript Date: 機能不足、計算が複雑
  - Moment.js: 大きい、現在非推奨
- **Selected Approach**:
  - `date-fns` の `differenceInSeconds`, `addWeeks` 等を使用
  - タイムゾーンは Local Time（ユーザーのブラウザ設定）
- **Trade-offs**: date-fns の関数型インターフェースは習慣が必要。

#### Styling
- **Selection**: Tailwind CSS 4.0+ (PostCSS, vite-plugin-tailwindcss)
- **Rationale**:
  - ユーティリティファースト、開発速度が速い
  - Vite 組み込みで、Node.js ネイティブサポート
  - パステルカラーパレット（ピンク、ラベンダー、ミント）実装が容易
- **Alternatives Considered**:
  - CSS Modules: スコープされるが冗長
  - CSS-in-JS (Emotion/Styled-components): パフォーマンスオーバーヘッド
  - Vanilla CSS: 保守性が低い
- **Selected Approach**:
  - `tailwind.config.ts` でカスタムカラー定義
  - パステルカラーパレット（ピンク、ラベンダー、ミント）
  - `rounded-lg`, `rounded-full` による丸みのある要素
  - Noto Sans JP などの親しみやすいフォント
- **Trade-offs**: Tailwind のクラス名は長くなるが、IDE の補完で対応。

#### Build Tool
- **Selection**: Vite (v5+)
- **Rationale**:
  - React に最適化された高速ビルドツール
  - HMR (Hot Module Replacement) によるホットリロード
  - ES Module ベースで最新
  - Node.js v24 対応
- **Alternatives Considered**:
  - Create React App (CRA): slow, outdated
  - webpack: complex configuration
  - esbuild: fast だが、完全な SPA サポートは Vite のほうが優位
- **Selected Approach**: `pnpm create vite@latest maternity-money-counter -- --template react-ts` でプロジェクト初期化
- **Trade-offs**: Vite はまだ新しいがバグフィックスは活発。

### Key Design Decisions

#### Decision 1: useEffect + setInterval による1秒更新

**Context**: 1秒ごとに金額を更新する必要がある。

**Alternatives**:
1. `setInterval` を useEffect 内で使用
2. `requestAnimationFrame` を繰り返す
3. Framer Motion などのアニメーションライブラリ

**Selected Approach**: useEffect + setInterval。

```typescript
useEffect(() => {
  const intervalId = setInterval(() => {
    setMoney(prev => prev + rate);
  }, 1000);

  return () => clearInterval(intervalId);
}, [rate]);
```

**Rationale**:
- setInterval はシンプルで、1秒更新の要件に適している
- クリーンアップ関数で自動停止（メモリリーク対策）
- rate 変更時に自動的にタイマーが再設定される（useEffect 依存配列）

**Trade-offs**:
- setInterval は完全に正確ではない（ブラウザイベントループ依存）が、1秒更新には十分
- requestAnimationFrame よりシンプル

#### Decision 2: 妊娠経過時間の計算方法

**Context**: 最終月経日から現在までの秒数を正確に計算し、増加レートを掛け算して累積金額を算出する。

**Alternatives**:
1. 起動時に一度計算し、以降は1秒ずつ加算
2. 毎秒、最終月経日からの差分を再計算
3. Web Worker で計算

**Selected Approach**: 起動時に一度計算し、以降は1秒ずつ加算。

```typescript
const calculateInitialMoney = (startDate: Date, rate: number): number => {
  const now = new Date();
  const elapsedSeconds = Math.floor((now.getTime() - startDate.getTime()) / 1000);
  return elapsedSeconds * rate;
};
```

**Rationale**:
- 起動時の正確な計算により累積誤差を防止
- 以降は増分計算で軽量かつ高速
- アプリを閉じて再起動しても正確な金額を復元

**Trade-offs**:
- 長時間起動し続けると浮動小数点の累積誤差が発生する可能性があるが、再起動により補正される
- ブラウザタブを閉じている間もカウントは進む（仕様通り）

#### Decision 3: データスキーマと JSON 形式

**Context**: 増加レートと最終月経日を localStorage に保存する。

**Alternatives**:
1. 各フィールドを個別にキーバリューで保存
2. 単一の JSON object として保存

**Selected Approach**: 各フィールドを個別にキーバリューで保存。

```typescript
type AppConfig = {
  rate: number;
  startDate: string; // ISO 8601 format
};

// Storage
const saveConfig = (config: AppConfig) => {
  localStorage.setItem("maternity_counter_rate", JSON.stringify(config.rate));
  localStorage.setItem("maternity_counter_start_date", config.startDate);
};
```

**Rationale**:
- 個別キーにより、一部のみの読み書きが可能
- JSON は人間可読でデバッグしやすい
- Date オブジェクトは ISO 8601 形式で保存（復元時は `new Date(string)` で OK）

**Trade-offs**:
- 個別キーの方がやや冗長だが、将来的な拡張性が高い
- JSON はバイナリより大きいが、データサイズは数百バイト程度で問題なし

## System Flows

### User Journey: 初回設定から金額表示まで

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Storage
    participant Timer
    participant Calc

    User->>App: アプリ起動
    App->>Storage: 設定データ読み込み

    alt 設定が存在しない（初回起動）
        Storage-->>App: null
        App->>User: 初期設定画面表示
        User->>App: 最終月経日入力
        User->>App: 増加レート入力
        App->>Storage: 設定を保存
        Storage-->>App: 保存完了
    else 設定が存在する
        Storage-->>App: 設定データ
    end

    App->>Calc: 経過時間から初期金額計算
    Calc-->>App: 累積金額
    App->>User: メイン画面表示（金額）

    App->>Timer: 1秒タイマー開始

    loop 1秒ごと
        Timer->>Calc: 増加レート取得
        Calc-->>Timer: レート値
        Timer->>App: 金額を増加レート分更新
        App->>User: 金額表示更新
    end
```

### Data Flow: 設定変更時の処理フロー

```mermaid
flowchart TD
    A[ユーザーが設定変更] --> B{入力検証}
    B -->|無効| C[エラーメッセージ表示]
    B -->|有効| D[Context 状態を更新]

    D --> E[StorageService に保存リクエスト]
    E --> F[localStorage.setItem]

    F --> G{保存成功?}
    G -->|失敗| H[エラーハンドリング]
    G -->|成功| I[金額計算をリセット]

    I --> J[新しい増加レートで<br/>タイマー継続]

    C --> K[前回の有効値を保持]
    H --> L[ユーザーに通知]
```

## Requirements Traceability

| 要件 | 要件概要 | コンポーネント | インターフェース | フロー |
|------|---------|--------------|----------------|--------|
| 1.1 | 起動時に累積金額表示 | MoneyCounterApp, useCalculations | `calculateInitialMoney()` | 初回設定フロー |
| 1.2 | 1秒ごとに金額増加 | MainDisplay, useTimer | `setInterval()`, state update | タイマーループ |
| 1.3 | 増加レート適用 | useCalculations | `applyRate()` | タイマーループ |
| 1.4 | 読みやすい形式表示 | MainDisplay | `formatCurrency()` | - |
| 2.1-2.5 | 増加レート設定 | SettingsPanel, useStorage | `updateRate()`, `saveConfig()` | 設定変更フロー |
| 3.1-3.5 | 妊娠経過時間管理 | useCalculations, useStorage | `calculateElapsed()`, `persistStartDate()` | 初回設定フロー |
| 4.1-4.5 | 将来予測表示 | FuturePrediction, useCalculations | `predictFutureMoney()` | - |
| 5.1-5.5 | データ永続化 | useStorage | `save()`, `load()` | 初回設定、設定変更フロー |
| 6.1-6.6 | UI/UX | すべてのコンポーネント | Tailwind CSS クラス、レスポンシブ対応 | - |

## Components and Interfaces

### Presentation Layer

#### MoneyCounterApp (Root Component)

**Responsibility & Boundaries**
- **Primary Responsibility**: グローバル Context の提供と初期化
- **Data Ownership**: `money`, `rate`, `startDate` の管理

**Interface**:
```typescript
interface AppContextValue {
  money: number;
  setMoney: (value: number) => void;
  rate: number;
  setRate: (value: number) => void;
  startDate: Date | null;
  setStartDate: (value: Date) => void;
}
```

**State**:
- `money: number` - 累積金額（円）
- `rate: number` - 増加レート（円/秒）
- `startDate: Date | null` - 最終月経日

#### MainDisplay Component

**Responsibility**: 現在の累積金額をリアルタイム表示

**State & Effects**:
- 初期化: 最終月経日から経過秒数を計算して初期金額を設定
- タイマー: 1秒ごとに金額を増加レート分更新し、cleanup 時にクリア

**Preconditions**:
- `startDate` が有効な過去の日時
- `rate` が正の数

**Postconditions**:
- 金額は 1 秒ごと `rate` 分増加

#### SettingsPanel Component

**Responsibility**: 増加レートと最終月経日の設定 UI を提供

**State & Validation**:
- `tempRate`: フォーム入力の一時状態
- `error`: バリデーションエラー表示
- レート: 正の数のみ許可
- 日付: 過去の日付のみ許可

**Side Effects**:
- 有効な入力時、Context と localStorage を更新
- 無効な入力時、エラーメッセージ表示し前回値を保持

#### FuturePrediction Component

**Responsibility**: 将来の週数ごとの予測金額を表示

**Computed Values** (useMemo):
- 現在の妊娠週数から出産予定日（40週）までの計算
- あと 1 週間、2 週間、出産予定日での予測金額
- 妊娠 40 週超過時は "出産予定日を過ぎています" メッセージ表示

**Preconditions**:
- `startDate` が設定済み
- `rate` が正の数

## Service Layer (Custom Hooks & Utilities)

### useStorage Hook

**Responsibility & Boundaries**
- **Primary Responsibility**: localStorage への設定データの永続化と読み込み
- **Domain Boundary**: インフラストラクチャ層
- **Data Ownership**: なし（永続化のみ）

**Contract Definition**

```typescript
interface AppConfig {
  rate: number;
  startDate: string; // ISO 8601
}

export const useStorage = () => {
  const loadConfig = (): Partial<AppConfig> | null => {
    try {
      const rateStr = localStorage.getItem("maternity_counter_rate");
      const startDateStr = localStorage.getItem("maternity_counter_start_date");

      if (!rateStr || !startDateStr) return null;

      return {
        rate: JSON.parse(rateStr),
        startDate: startDateStr,
      };
    } catch (error) {
      console.warn("Failed to load config from localStorage", error);
      return null;
    }
  };

  const saveRate = (rate: number): void => {
    try {
      localStorage.setItem("maternity_counter_rate", JSON.stringify(rate));
    } catch (error) {
      console.error("Failed to save rate", error);
      throw new Error("設定を保存できませんでした。ブラウザの設定を確認してください");
    }
  };

  const saveStartDate = (date: Date): void => {
    try {
      localStorage.setItem("maternity_counter_start_date", date.toISOString());
    } catch (error) {
      console.error("Failed to save start date", error);
      throw new Error("設定を保存できませんでした。ブラウザの設定を確認してください");
    }
  };

  return { loadConfig, saveRate, saveStartDate };
};
```

**Preconditions**:
- ブラウザで localStorage が有効

**Postconditions**:
- 保存成功時、localStorage に JSON 文字列が格納される
- 読み込み時、存在しない場合や無効な JSON の場合は null を返す

## Data Models

### Domain Model

#### Core Concepts

**Entities**:
- **AppState**: アプリケーション全体の状態を表すルートエンティティ
  - 識別子: なし（シングルトン）
  - ライフサイクル: アプリケーション起動から終了まで

**Value Objects**:
- **Money** (number): 金額（円）。常に 0 以上。
- **Rate** (number): 増加レート（円/秒）。常に正の数。
- **PregnancyStartDate** (Date): 最終月経日。過去の日時。

**Domain Events**:
- **RateChanged**: 増加レートが変更された
- **StartDateChanged**: 最終月経日が変更された
- **MoneyUpdated**: 金額が更新された（1秒ごと）

#### Business Rules & Invariants

- **Rate > 0**: 増加レートは常に正の数でなければならない
- **StartDate < Now**: 最終月経日は現在より過去でなければならない
- **Money >= 0**: 累積金額は常に 0 以上
- **PregnancyWeeks <= 42**: 妊娠週数が42週を超える場合、警告を表示（医学的に過期妊娠）

### Physical Data Model

#### localStorage Schema

**Key-Value Pairs**:

| Key | Value Type | Example | Description |
|-----|------------|---------|-------------|
| `maternity_counter_rate` | JSON (number) | `0.5` | 増加レート（円/秒） |
| `maternity_counter_start_date` | ISO 8601 string | `"2025-06-01T00:00:00.000Z"` | 最終月経日 |

**Constraints**:
- 最大サイズ: 約 100 バイト（localStorage の 5-10MB 上限内）
- TTL: なし（永続）

**Schema Versioning**:
- 現在はバージョン管理なし
- 将来的にフィールド追加時は、キーに `_v2` 等のサフィックスを追加

## Error Handling

### Error Strategy

TypeScript の型システムと例外処理を活用し、エラーハンドリングを実現。ユーザー向けにはわかりやすいエラーメッセージを日本語で表示。

### Error Categories and Responses

#### User Errors (入力エラー)

**Invalid Rate Input (無効な増加レート)**:
- **Trigger**: ユーザーが0以下または数値以外を入力
- **Response**:
  - エラーメッセージ: "有効な正の数値を入力してください"
  - 前回の有効な値を保持
  - 入力フィールドを赤枠でハイライト
- **Implementation**:
  ```typescript
  if (isNaN(newRate) || newRate <= 0) {
    setError("有効な正の数値を入力してください");
    return;
  }
  ```

**Invalid Start Date (無効な最終月経日)**:
- **Trigger**: 未来の日付を入力
- **Response**:
  - エラーメッセージ: "最終月経日は現在より過去の日付を入力してください"
  - 前回の有効な値を保持
- **Implementation**:
  ```typescript
  if (inputDate > new Date()) {
    setError("最終月経日は現在より過去の日付を入力してください");
    return;
  }
  ```

#### System Errors (システムエラー)

**localStorage Access Failure (localStorage アクセス失敗)**:
- **Trigger**: ブラウザで localStorage が無効、プライベートブラウジングモード
- **Response**:
  - エラーメッセージ: "設定を保存できませんでした。ブラウザの設定を確認してください"
  - アプリは動作を継続（デフォルト値使用）
- **Implementation**:
  ```typescript
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.error("localStorage error:", error);
    setError("設定を保存できませんでした。ブラウザの設定を確認してください");
  }
  ```

**JSON Parse Error (JSON パースエラー)**:
- **Trigger**: localStorage のデータが破損
- **Response**:
  - ログに警告を出力
  - 初期設定画面を表示（データをリセット）
- **Implementation**:
  ```typescript
  try {
    const config = JSON.parse(localStorage.getItem("key"));
  } catch (error) {
    console.warn("Failed to parse stored config", error);
    // デフォルト値を使用
  }
  ```

### Monitoring

**ログ出力**:
- `console.error`: エラーログ
- `console.warn`: 警告ログ
- 開発時は詳細情報を出力

**エラートラッキング**:
- 将来的に Sentry 等の統合を検討（現時点では実装しない）


## Security Considerations

### データプライバシー

**個人情報の取り扱い**:
- 最終月経日は機微な個人情報（センシティブデータ）
- すべてのデータはブラウザの localStorage に保存され、サーバーに送信されない
- プライベートブラウジングモードでは永続化されない（仕様通り）

**localStorage のセキュリティ**:
- 同一オリジンポリシーにより、他のサイトからアクセス不可
- XSS 攻撃対策: React はデフォルトでエスケープ処理を行う（JSX 内のテキスト）
- データ暗号化: localStorage は平文保存だが、ローカル環境のため許容

### Input Validation

**すべてのユーザー入力を検証**:
- 増加レート: 正の数値のみ許可
- 最終月経日: 過去の日付のみ許可、未来の日付は拒否
- TypeScript の型システムにより、不正な型はコンパイル時にエラー

### Content Security Policy (CSP)

将来的に本番デプロイ時に設定:
```
Content-Security-Policy: default-src 'self'; script-src 'self'
```

### Optimization Techniques

**React 最適化**:
- `useMemo` で計算結果をキャッシュ（妊娠週数計算等）
- `useCallback` でイベントハンドラーをメモ化
- Context の分割で不要な再レンダリングを防止
- `React.memo` で子コンポーネントの再レンダリング抑止

**バンドルサイズ最適化**:
- `vite build --minify=terser` で最小化
- Tree-shaking による未使用コードの削除
- date-fns は tree-shakeable、必要な関数のみインポート

**Vite 最適化**:
- Code splitting による動的インポート
- 本番ビルドでのプリロード/プリフェッチ設定


