# Project Structure & Code Organization

## Root Directory Layout

```
maternity-money-counter/
├── .git/                          # Git version control
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Actions CI/CD pipeline
├── .kiro/                         # Kiro spec-driven development
│   ├── specs/
│   │   └── maternity-money-counter/
│   │       ├── spec.json          # Project metadata
│   │       ├── requirements.md    # Functional requirements
│   │       ├── design.md          # Technical design document
│   │       └── tasks.md           # Implementation tasks
│   └── steering/                  # Project steering documents
│       ├── product.md             # Product vision & features
│       ├── tech.md                # Technology stack decisions
│       └── structure.md           # This file
├── src/                           # Source code (TypeScript/React)
│   ├── components/
│   │   ├── MainDisplay.tsx        # Real-time money display
│   │   ├── SettingsPanel.tsx      # Settings & configuration UI
│   │   └── FuturePrediction.tsx   # Future milestone predictions
│   ├── hooks/
│   │   ├── useAppContext.ts       # Global state context hook
│   │   ├── useTimer.ts            # 1-second timer hook
│   │   ├── useCalculations.ts     # Money calculation logic
│   │   └── useStorage.ts          # localStorage operations
│   ├── utils/
│   │   ├── formatting.ts          # Currency & date formatting
│   │   ├── validation.ts          # Input validation helpers
│   │   └── calculations.ts        # Core math functions
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   ├── App.tsx                    # Root component
│   └── main.tsx                   # Entry point
├── public/                        # Static assets
│   ├── index.html                 # HTML template
│   └── favicon.ico                # Favicon
├── tests/
│   ├── hooks/                     # Hook tests
│   ├── utils/                     # Utility function tests
│   ├── components/                # Component tests
│   └── integration/               # Integration test scenarios
├── style/
│   └── globals.css                # Global styles (Tailwind directives)
├── docker/
│   ├── Dockerfile                 # Multi-stage build
│   └── docker-compose.yml         # Development environment
├── .env.example                   # Environment variable template
├── .gitignore                     # Git ignore rules
├── package.json                   # Project dependencies & scripts
├── pnpm-lock.yaml                 # Dependency lock file
├── tsconfig.json                  # TypeScript configuration
├── vite.config.ts                 # Vite build configuration
├── tailwind.config.js             # Tailwind CSS configuration
├── vercel.json                    # Vercel deployment config
└── README.md                      # Project documentation
```

## Source Code Organization

### `/src/components` - Presentation Layer

React components responsible for rendering the UI. All are functional components using hooks.

#### **MainDisplay.tsx**
- **Responsibility**: Display current accumulated money with real-time update
- **Props**: None (uses context)
- **Hooks**: useAppContext, useEffect (for timer), useMemo
- **UI Elements**:
  - Large money display (¥XXX,XXX format)
  - Pregnancy week counter
  - Current status message
- **Features**:
  - Real-time 1-second increment
  - Handles undefined startDate gracefully

#### **SettingsPanel.tsx**
- **Responsibility**: UI for setting rate and start date
- **Props**: None (uses context)
- **Hooks**: useAppContext, useState (for form fields), useStorage
- **UI Elements**:
  - Rate input (number, step 0.01, min 0)
  - Start date input (HTML5 date)
  - Error message display
  - Submit/Save button (implicit form handling)
- **Features**:
  - Input validation with error messages
  - Immediate localStorage save
  - Visual feedback on invalid input

#### **FuturePrediction.tsx**
- **Responsibility**: Display predictions for future milestones
- **Props**: None (uses context)
- **Hooks**: useAppContext, useMemo
- **UI Elements**:
  - 1-week prediction
  - 2-week prediction
  - Delivery date (40-week) prediction
  - Post-due warning message
- **Features**:
  - Memoized calculations for performance
  - Handles post-due pregnancy (40+ weeks)

### `/src/hooks` - Business Logic Layer

Custom React hooks encapsulating business logic and state management.

#### **useAppContext.ts**
- **Purpose**: Provides access to global app state (AppContext)
- **Returns**:
  ```typescript
  {
    money: number;
    setMoney: (value: number) => void;
    rate: number;
    setRate: (value: number) => void;
    startDate: Date | null;
    setStartDate: (value: Date) => void;
  }
  ```
- **Error Handling**: Throws error if used outside Provider

#### **useTimer.ts**
- **Purpose**: Manages 1-second timer for money increment
- **Dependencies**: Depends on rate from context
- **Side Effects**: setInterval cleanup in return function
- **Logic**:
  ```typescript
  useEffect(() => {
    if (rate <= 0) return;
    const intervalId = setInterval(() => {
      setMoney(prev => prev + rate);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [rate]);
  ```

#### **useCalculations.ts**
- **Purpose**: Pure calculation functions for money and predictions
- **Functions**:
  - `calculateInitialMoney(startDate, rate)`: Elapsed-time-based calculation
  - `calculatePregnancyWeeks(startDate)`: Pregnancy week calculation
  - `predictFutureMoney(startDate, rate, weeksAhead)`: Future amount prediction
  - `formatCurrency(amount)`: JPY formatting
- **No Side Effects**: All functions are pure

#### **useStorage.ts**
- **Purpose**: localStorage abstraction with error handling
- **Functions**:
  - `loadConfig()`: Read rate and startDate from storage
  - `saveRate(rate)`: Save rate to storage
  - `saveStartDate(date)`: Save startDate to storage
- **Error Handling**: Catches localStorage errors, provides fallback

### `/src/utils` - Utility Functions

Pure utility functions for formatting, validation, and calculations.

#### **formatting.ts**
```typescript
export const formatCurrency = (amount: number): string
export const formatDate = (date: Date): string
export const formatPregnancyWeeks = (weeks: number): string
```

#### **validation.ts**
```typescript
export const isValidRate = (value: string | number): boolean
export const isValidDate = (date: Date): boolean
export const validateRate = (value: any): { valid: boolean; error?: string }
export const validateStartDate = (date: any): { valid: boolean; error?: string }
```

#### **calculations.ts**
```typescript
export const calculateElapsedSeconds = (startDate: Date): number
export const calculateMoneyFromElapsed = (seconds: number, rate: number): number
export const calculatePregnancyWeeks = (startDate: Date): number
export const calculateFutureDate = (startDate: Date, weeksAhead: number): Date
```

### `/src/types` - Type Definitions

Centralized TypeScript type and interface definitions.

#### **index.ts**
```typescript
// Domain types
export interface AppState {
  money: number;
  rate: number;
  startDate: Date | null;
}

export interface AppContextValue extends AppState {
  setMoney: (value: number) => void;
  setRate: (value: number) => void;
  setStartDate: (value: Date | null) => void;
}

// Storage types
export interface StorageConfig {
  rate: number;
  startDate: string; // ISO 8601
}

// Validation types
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

// UI types
export interface PredictionItem {
  label: string;
  amount: number;
}
```

### Root Components

#### **App.tsx**
- **Purpose**: Root component and context provider
- **Responsibilities**:
  - Create AppContext
  - Initialize state from localStorage
  - Provide context to child components
  - Load initial data on mount
- **Structure**:
  ```typescript
  export const App = () => {
    const [money, setMoney] = useState(0);
    const [rate, setRate] = useState(0.5);
    const [startDate, setStartDate] = useState<Date | null>(null);

    useEffect(() => {
      // Load from localStorage
    }, []);

    return (
      <AppContext.Provider value={...}>
        <MainDisplay />
        <SettingsPanel />
        <FuturePrediction />
      </AppContext.Provider>
    );
  };
  ```

#### **main.tsx**
- **Purpose**: React application entry point
- **Responsibilities**:
  - Render React app to DOM
  - Mount App component to `#root`
- **Content**:
  ```typescript
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  ```

## Configuration Files

### **tsconfig.json**
- Strict mode enabled
- JSX: react-jsx (React 17+ syntax)
- Module resolution: ESNext
- Target: ES2020
- Type checking: strict

### **vite.config.ts**
```typescript
{
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    minify: 'terser',
  }
}
```

### **tailwind.config.js**
- Content paths: `src/**/*.tsx`
- Custom colors: pastel-pink, pastel-lavender, pastel-mint
- Custom fonts: Noto Sans JP
- Plugins: None (core functionality only)

### **vercel.json**
- Build command: `npm run build`
- Output directory: `dist`
- Routes: SPA routing (all routes → index.html)
- Headers: Security headers (CSP, X-Frame-Options)
- Caching: Immutable assets (CSS, JS), revalidate HTML

## Testing Structure

### `/tests/hooks`
Unit tests for custom hooks using Vitest + React Hooks Testing Library.

**Files**:
- `useAppContext.test.ts`
- `useTimer.test.ts`
- `useCalculations.test.ts`
- `useStorage.test.ts`

### `/tests/utils`
Unit tests for pure utility functions.

**Files**:
- `formatting.test.ts`
- `validation.test.ts`
- `calculations.test.ts`

### `/tests/components`
Component tests using React Testing Library.

**Files**:
- `MainDisplay.test.tsx`
- `SettingsPanel.test.tsx`
- `FuturePrediction.test.tsx`

### `/tests/integration`
End-to-end scenarios using Playwright.

**Files**:
- `initial-setup.spec.ts`
- `money-counter.spec.ts`
- `settings-update.spec.ts`
- `persistence.spec.ts`

## Code Organization Principles

### 1. Component Composition
- Components are small, focused, and reusable
- Props are minimized in favor of Context API
- Hooks handle side effects and state

### 2. Separation of Concerns
- **UI Logic**: Components (`.tsx`)
- **Business Logic**: Hooks (`.ts`)
- **Pure Functions**: Utils (`.ts`)
- **Type Definitions**: Types (`.ts`)

### 3. File Naming Conventions
- **Components**: PascalCase, suffix `.tsx` (e.g., `MainDisplay.tsx`)
- **Hooks**: camelCase, prefix `use`, suffix `.ts` (e.g., `useTimer.ts`)
- **Utilities**: camelCase, suffix `.ts` (e.g., `formatting.ts`)
- **Tests**: Append `.test.ts(x)` or `.spec.ts(x)` (e.g., `useTimer.test.ts`)
- **Types**: PascalCase, suffix `.ts` (e.g., `types/index.ts`)

### 4. Import Organization
```typescript
// External libraries first
import React, { useState } from 'react';
import { addWeeks, differenceInSeconds } from 'date-fns';

// Local components
import { MainDisplay } from './components/MainDisplay';

// Hooks
import { useAppContext } from './hooks/useAppContext';

// Utils
import { formatCurrency } from './utils/formatting';

// Types
import type { AppContextValue } from './types';
```

### 5. Module Exports
- Use named exports for functions/components
- Use default export for App component only
- Barrel exports (`index.ts`) for module organization

## Dependency Graph

```
App.tsx
├── MainDisplay.tsx
│   ├── useAppContext
│   ├── useTimer
│   ├── useCalculations
│   └── formatting.ts
├── SettingsPanel.tsx
│   ├── useAppContext
│   ├── useStorage
│   └── validation.ts
└── FuturePrediction.tsx
    ├── useAppContext
    ├── useCalculations
    └── formatting.ts
```

## Build & Deployment Artifacts

### Development
- **Output**: In-memory, served by Vite dev server
- **Location**: `http://localhost:5173`
- **Rebuild**: Automatic on file change (HMR)

### Production
- **Build Command**: `npm run build`
- **Output Directory**: `dist/`
- **Contents**:
  - `dist/index.html` - Main HTML file (with cache-busting)
  - `dist/assets/` - CSS, JS chunks (content-hashed)
  - Optional: Source maps (disabled in production)
- **Size Target**:
  - JS bundle: 150-200KB (gzip)
  - CSS: 15-20KB (gzip)
  - Total: < 250KB (gzip)

## Static Assets

### `/public`
- `index.html`: Minimal HTML template with `<meta>` tags
- `favicon.ico`: App icon
- **Organization**: Served as-is by Vite (no processing)

### Styling
- `style/globals.css`: Global Tailwind directives
- Component-specific styles: Inline Tailwind classes (no separate CSS files)

## IDE & Editor Setup

### Recommended Tools
- **Editor**: VS Code
- **Extensions**:
  - Prettier (Code Formatter)
  - ESLint
  - TypeScript Vue Plugin
  - Tailwind CSS IntelliSense
  - Thunder Client (API testing, optional)

### EditorConfig (.editorconfig)
```
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
```

## Documentation Locations

- **Product Spec**: `.kiro/specs/maternity-money-counter/`
- **Steering**: `.kiro/steering/`
- **Code Comments**: Inline in source (minimal, only for complex logic)
- **README**: `README.md` (getting started guide)
- **API Docs**: JSDoc comments above exported functions

---

最終更新: 2026-02-08
