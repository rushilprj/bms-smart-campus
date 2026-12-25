import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//,
            },
            {
              name: 'vendor-supabase',
              test: /node_modules\/@supabase\//,
            },
            {
              name: 'vendor-ui',
              test: /node_modules\/(lucide-react|clsx|tailwind-merge|class-variance-authority)\//,
            },
          ],
        },
      },
    },
  },
})
