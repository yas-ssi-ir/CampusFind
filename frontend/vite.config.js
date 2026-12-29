import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
const proxy = (port) => ({ '/api': { target: 'http://127.0.0.1:' + port, changeOrigin: false } })
const repetition = process.env.CF_E2E_PORT || process.env.CF_E2E_API_PORT
const port = Number(process.env.CF_E2E_PORT)
const api = Number(process.env.CF_E2E_API_PORT)
if (repetition && (api === port || [port, api].some((p) =>
  !Number.isInteger(p) || p < 1024 || p > 65535 || [5173, 8080].includes(p)
))) throw new Error('Choisissez deux ports de répétition distincts des ports habituels.')
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy: proxy(8080) },
  preview: repetition
    ? { host: '127.0.0.1', port, strictPort: true, proxy: proxy(api) }
    : { host: '127.0.0.1', proxy: proxy(8080) },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.js', maxWorkers: 2 },
})
