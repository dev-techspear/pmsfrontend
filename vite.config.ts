/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    css: false,
  },
  server: {
    port: 3018,
    host: '0.0.0.0',
    watch: {
      usePolling: true,
      interval: 1000,
    },
    fs: {
      allow: [
        '..',
        'F:/dev-techspear/Techspear',
        'C:/Users/dipak/OneDrive/Documents/Claude/Projects/Techspear',
      ],
    },
  },
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    preserveSymlinks: true,
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  optimizeDeps: {
    include: [
      'primereact/button',
      'primereact/datatable',
      'primereact/column',
      'primereact/dropdown',
      'primereact/multiselect',
      'primereact/inputtext',
      'primereact/calendar',
      'primereact/tag',
      'primereact/toast',
      'primereact/dialog',
      'primereact/fileupload',
      '@tanstack/react-query',
      'recharts',
      'framer-motion',
    ],
  },

  css: {
    devSourcemap: false,
  },

  assetsInclude: ['***.csv'],

  build: {
    target: 'esnext',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: false,
    minify: 'esbuild',
    esbuildOptions: {
      drop: ['console', 'debugger'],
      legalComments: 'none',
    },

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Word and Excel preview libraries load with the preview modal, not with the app.
            if (/node_modules[\\/](docx-preview|jszip|lie|immediate|pako|readable-stream|core-util-is|isarray|process-nextick-args|safe-buffer|string_decoder|util-deprecate|setimmediate|read-excel-file|fflate|saxen|unzipper-esm|worker-f)[\\/]/.test(id)) return 'vendor-preview';
            if (id.includes('recharts')) return 'vendor-charts';
            if (id.includes('framer-motion')) return 'vendor-animation';
            if (id.includes('primereact')) return 'vendor-prime';
            if (id.includes('primeicons')) return 'vendor-prime';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('@tanstack')) return 'vendor-query';
            if (id.includes('axios')) return 'vendor-http';

            return 'vendor';
          }
        },
      },
    },
  },
})

