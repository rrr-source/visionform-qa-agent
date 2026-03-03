import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path' // ✅ add

export default defineConfig({
  plugins: [vue()],
  resolve: { // ✅ add
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})