import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
const proxy = { '/api': { target: 'http://127.0.0.1:8080', changeOrigin: false } }
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
  preview: { host: '127.0.0.1', proxy },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.js', maxWorkers: 2 },
})
