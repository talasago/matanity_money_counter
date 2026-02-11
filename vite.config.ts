import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // 開発サーバー設定
  server: {
    host: '0.0.0.0',
    port: 5173,
    open: false, // Docker環境のため自動オープン無効
  },

  // ビルド最適化設定
  build: {
    outDir: 'dist',
    sourcemap: false, // 本番環境ではソースマップ無効化
    minify: 'terser', // Terserで最小化
    target: 'es2020', // ES2020をターゲット

    // Rollup設定
    rollupOptions: {
      output: {
        // チャンク分割最適化
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('date-fns')) {
              return 'date-vendor';
            }
          }
        },

        // アセットファイル名設定
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },

    // チャンクサイズ警告の閾値（KB）
    chunkSizeWarningLimit: 500,

    // CSSコード分割
    cssCodeSplit: true,
  },

  // プレビューサーバー設定
  preview: {
    port: 4173,
    host: '0.0.0.0',
  },
})
