import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createProxyMiddleware } from './src/server/proxyPlugin.js'

export default defineConfig({
  plugins: [
    react(),
    createProxyMiddleware(),
  ],
  server: {
    port: 5173,
    open: true,
  },
})
