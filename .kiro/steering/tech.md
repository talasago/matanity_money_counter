# Technology Stack

## Architecture Overview

**Maternity Money Counter** はクライアントサイドのみで動作する Single Page Application (SPA) です。すべてのビジネスロジック、状態管理、データ永続化がブラウザ内で完結します。

```
┌─────────────────────────────────────┐
│        Browser (Client-Side)        │
├─────────────────────────────────────┤
│  React 19 + TypeScript              │
│  ├─ Component Layer (UI)             │
│  ├─ State Management (Context API)   │
│  └─ Business Logic (Custom Hooks)    │
├─────────────────────────────────────┤
│  Tailwind CSS 4.0+                  │
│  ├─ Utility-First Styling           │
│  └─ Responsive Design               │
├─────────────────────────────────────┤
│  Browser APIs                       │
│  ├─ localStorage (Web Storage)      │
│  ├─ setInterval (Timer)             │
│  └─ Intl API (Localization)        │
└─────────────────────────────────────┘
        ↓         ↓         ↓
   [Build]   [Deploy]   [Dist]
     Vite   GitHub     Vercel
              Actions    CDN
```

## Frontend Stack

### Core Framework
- **React 19**
  - Latest React with modern features
  - Hooks-based component architecture
  - Context API for state management
  - Optimized rendering with useMemo, useCallback
  - **Rationale**: Mature ecosystem, extensive library support, excellent TypeScript integration

- **TypeScript**
  - Full type safety from compile time
  - Better IDE support and autocomplete
  - Reduces runtime errors
  - **Version**: Latest (5.x+)
  - **Config**: `tsconfig.json` with strict mode enabled

### Styling Framework
- **Tailwind CSS 4.0+**
  - Utility-first CSS framework
  - PostCSS integration via Vite plugin
  - **Custom Configuration**: `tailwind.config.js`
  - **Pastel Color Palette**:
    - `pastel-pink`: #FFD1DC
    - `pastel-lavender`: #E6E6FA
    - `pastel-mint`: #98FF98
  - **Custom Font**: Noto Sans JP (日本語対応)
  - **Advantages**:
    - Rapid development with utility classes
    - Consistent design system
    - Optimized CSS output with PurgeCSS
    - **Expected CSS Size**: < 20KB (minified + gzip)

### Date & Time Library
- **date-fns**
  - Tree-shakeable, function-based API
  - No mutable Date objects
  - **Key Functions Used**:
    - `differenceInSeconds()`: 経過時間計算
    - `addWeeks()`: 将来日時計算
    - `format()`: 日時フォーマット
  - **Alternative Considered**: Day.js (comparable, slightly heavier)

### State Management
- **React Context API + useState/useReducer**
  - **Global State** (AppContext):
    - `money: number` - 累積金額
    - `rate: number` - 増加レート（円/秒）
    - `startDate: Date | null` - 最終月経日
  - **Custom Hook**: `useAppContext()` for easy access
  - **Rationale**: Suitable for small-to-medium apps, avoids Redux complexity
  - **Performance Optimization**: useMemo, useCallback, React.memo

### Web APIs
- **Web Storage API (localStorage)**
  - Persistent key-value storage
  - **Keys Used**:
    - `maternity_counter_rate`: JSON number
    - `maternity_counter_start_date`: ISO 8601 string
  - **Fallback**: App continues with defaults if localStorage unavailable (private browsing)
  - **Size Limit**: 5-10MB (sufficient for this use case)

- **Timer API (setInterval)**
  - 1-second interval for money increment
  - Cleanup in useEffect return function
  - **Accuracy**: Sufficient for UI updates (not strict real-time requirements)

- **Internationalization API (Intl)**
  - `Intl.NumberFormat()` for JPY currency formatting
  - Locale: `ja-JP`

## Build & Development

### Build Tool
- **Vite v5+**
  - **Advantages**: Fast build, HMR, ES modules, React-optimized
  - **Configuration**: `vite.config.ts` (if needed)
  - **Build Output**: `dist/` directory (static files only)
  - **Dev Server**:
    - Host: `localhost`
    - Port: `5173` (default)
    - HMR enabled for hot reload

### Package Management
- **pnpm** (Performant npm)
  - Lock file: `pnpm-lock.yaml`
  - Node version: 24-alpine (Docker)
  - **Key Dependencies**:
    ```json
    {
      "react": "^19.0.0",
      "react-dom": "^19.0.0",
      "typescript": "^5.x",
      "date-fns": "^3.x",
      "tailwindcss": "^4.0.0"
    }
    ```

### Development Commands
```bash
# Development server with HMR
pnpm dev

# Build for production
pnpm build

# Preview production build locally
pnpm preview

# Run tests
pnpm test

# Run type checking
pnpm type-check
```

### Environment Setup
- **Node.js**: 24-alpine (or 20 LTS minimum)
- **pnpm**: 9+ (Fast, disk space efficient package manager)
- **.env** (if needed): Not currently used (no sensitive data)

## Testing Stack

### Unit & Integration Testing
- **Vitest**
  - Fast unit test runner (Vite-native)
  - Jest-compatible API
  - **Test Coverage Target**: ≥ 80%
  - **Test Scope**:
    - Custom hooks (useTimer, useCalculations, useStorage)
    - Utility functions (calculateInitialMoney, formatCurrency)
    - Component logic (not rendering)

### Component Testing
- **React Testing Library**
  - User-centric testing approach
  - Jest/Vitest integration
  - **Test Scope**:
    - User interactions (input, click)
    - Component rendering and updates
    - Form validation
    - Error messages

### E2E Testing
- **Playwright**
  - Cross-browser testing (Chrome, Firefox, Safari)
  - Real browser automation
  - **Test Scenarios**:
    - Initial setup flow
    - Money counter increment
    - Settings update
    - Data persistence across refresh

## Deployment & Infrastructure

### Local Development
- **Docker Compose** (必須開発環境)
  - **Service**: Node.js development container
  - **Service Name**: `frontend`
  - **Container Name**: `maternity-money-dev`
  - **Base Image**: `node:24-alpine`
  - **Mount**: Source code volume with node_modules exclusion
  - **Command**: `pnpm dev` (Vite dev server)
  - **Port**: 5173 (host:container)
  - **Benefits**: Consistent environment across developers

#### Docker 必須実行ルール
すべての開発コマンドはDocker環境内で実行する：

**起動:**
```bash
docker-compose up          # 開発サーバー起動
docker-compose up -d       # バックグラウンドで起動
```

**コマンド実行:**
```bash
docker-compose exec frontend pnpm install        # 依存関係インストール
docker-compose exec frontend pnpm test           # テスト実行
docker-compose exec frontend pnpm test -- [path] # 特定テスト実行
docker-compose exec frontend pnpm build          # ビルド
docker-compose exec frontend pnpm type-check     # 型チェック
```

**停止:**
```bash
docker-compose down        # コンテナ停止・削除
docker-compose stop        # コンテナ一時停止
```

**ログ確認:**
```bash
docker-compose logs -f frontend  # リアルタイムログ
```

**例外（ホスト環境で実行可能）:**
- ファイル操作: `ls`, `find`, `cat`, `grep`, `read`
- Git操作: `git status`, `git log`, `git diff`, `git commit`, `git push`

**禁止事項:**
- ホスト環境での `npm`, `pnpm`, `node` の直接実行
- ホスト環境での `npm install`, `pnpm install`

### Continuous Integration / Continuous Deployment
- **GitHub Actions**
  - **Trigger**: Push to `main` or PR
  - **Workflow Steps**:
    1. Checkout code
    2. Setup Node.js with pnpm cache
    3. Install dependencies (`pnpm install --frozen-lockfile`)
    4. Run tests (`pnpm test`)
    5. Build project (`pnpm build`)
    6. Deploy to Vercel (main branch only)
  - **File**: `.github/workflows/deploy.yml`

### Production Deployment
- **Vercel**
  - **Platform**: Serverless static hosting
  - **Build Command**: `pnpm build`
  - **Output Directory**: `dist/`
  - **Framework**: None (static SPA)
  - **Custom Domain**: [To be configured]
  - **SSL**: Automatic HTTPS
  - **CDN**: Global edge network
  - **Configuration File**: `vercel.json`

### Deployment Configuration
- **vercel.json**: Route configuration, caching headers
- **Secret Management**:
  - `VERCEL_TOKEN`: GitHub Secrets
  - `VERCEL_ORG_ID`: GitHub Secrets
  - `VERCEL_PROJECT_ID`: GitHub Secrets

## Performance Targets

### Metrics
| Metric | Target | Measurement |
|--------|--------|-------------|
| First Contentful Paint (FCP) | < 1.5s | Lighthouse |
| Largest Contentful Paint (LCP) | < 2.5s | Lighthouse |
| Cumulative Layout Shift (CLS) | < 0.1 | Lighthouse |
| Initial Load Time | < 3s | Manual/Browser |
| Memory Usage (Idle) | < 50MB | DevTools |
| CPU Usage (Idle) | < 1% | DevTools |
| Lighthouse Score | ≥ 90 | Lighthouse |

### Optimization Strategies
1. **Code Splitting**: Lazy loading non-critical components
2. **Tree Shaking**: Remove unused date-fns functions
3. **minify**: Terser for JavaScript minification
4. **CSS Purging**: Tailwind removes unused classes
5. **Caching**: Vercel edge caching with immutable assets
6. **Compression**: Brotli/Gzip by Vercel

## Browser Compatibility

### Supported Browsers
| Browser | Min Version | Status |
|---------|------------|--------|
| Chrome | 90+ | ✅ Supported |
| Firefox | 88+ | ✅ Supported |
| Safari | 14+ | ✅ Supported |
| Edge | 90+ | ✅ Supported |

### Compatibility Considerations
- Web Storage API: Available in all modern browsers
- ES2020+ features: Covered by Babel transpilation
- Flexbox/Grid: Full support
- CSS Custom Properties: Full support
- Intl API: Full support for `ja-JP` locale

## Security Considerations

### Data Protection
- **localStorage**: Client-side only, no server transmission
- **Same-Origin Policy**: localStorage accessible only to same domain
- **XSS Protection**: React auto-escapes JSX content
- **HTTPS**: Enforced by Vercel

### Input Validation
- **Rate Input**: Positive number only (regex validation)
- **Date Input**: Past dates only (date comparison)
- **Type Safety**: TypeScript prevents invalid types

### Content Security Policy (CSP)
Future implementation (Vercel headers):
```
Content-Security-Policy: default-src 'self'; script-src 'self' vercel.app
```

## Development Workflow

### Git Strategy
- **Main Branch**: Protected, PR review required
- **Feature Branches**: Follow naming convention (feature/xxx, fix/xxx)
- **Commits**: Conventional Commits (feat:, fix:, etc.)

### Code Style
- **Formatter**: Prettier (auto-format on save)
- **Linter**: ESLint + TypeScript plugin
- **Pre-commit Hooks**: husky + lint-staged (optional)

### Dependency Management
- **Updates**: Monthly security updates
- **Breaking Changes**: Quarterly review
- **Lock File**: `pnpm-lock.yaml` always committed

## Common Development Commands

**重要**: すべてのコマンドはDocker環境内で実行すること

### Setup & Initialization
```bash
# Clone repository (ホスト環境)
git clone <repo-url>
cd maternity-money-counter

# Docker環境起動
docker-compose up -d

# Install dependencies (Docker内)
docker-compose exec frontend pnpm install
```

### Development
```bash
# Start dev server (Docker Compose起動時に自動実行)
docker-compose up

# または、バックグラウンドで起動
docker-compose up -d

# ログ確認
docker-compose logs -f frontend

# ブラウザでアクセス
# http://localhost:5173
```

### Testing
```bash
# Run all tests (Docker内)
docker-compose exec frontend pnpm test

# Watch mode
docker-compose exec frontend pnpm test -- --watch

# Coverage report
docker-compose exec frontend pnpm test -- --coverage

# 特定のテストファイルを実行
docker-compose exec frontend pnpm test src/utils/validation.test.ts
```

### Building & Deployment
```bash
# Build for production (Docker内)
docker-compose exec frontend pnpm build

# Preview production build (Docker内)
docker-compose exec frontend pnpm preview

# Analyze bundle size (Docker内)
docker-compose exec frontend pnpm build -- --report

# Deploy to Vercel (automatic via GitHub) (ホスト環境)
git push origin main
```

### Type Checking
```bash
# Check TypeScript types (Docker内)
docker-compose exec frontend pnpm type-check

# Or with tsc directly (Docker内)
docker-compose exec frontend tsc --noEmit
```

### Docker Container Management
```bash
# コンテナ停止
docker-compose stop

# コンテナ停止・削除
docker-compose down

# コンテナ再起動
docker-compose restart frontend

# コンテナ内でシェルを開く
docker-compose exec frontend sh
```

## Known Limitations & Future Improvements

### Current Limitations
1. **setInterval Accuracy**: Not perfectly accurate for 1-second intervals (browser event loop dependent)
2. **localStorage Size**: Limited to 5-10MB (sufficient for current use case)
3. **Single Device**: No cloud sync across devices
4. **Single User**: No multi-user or collaborative features

### Future Improvements
1. **Worker Thread**: Move calculations to Web Worker for better performance
2. **IndexedDB**: Upgrade for larger data storage (future expansion)
3. **Service Worker**: PWA support for offline operation
4. **Cloud Sync**: Optional Firebase or Supabase integration
5. **Mobile App**: React Native or Flutter wrapper

---

最終更新: 2026-02-08
