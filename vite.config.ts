import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      '^/(config|market|voice-session|exercise/[^/]+|coach|practice\\.js|start|answer|exit|listen|speak)$': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', (outgoing, request) => {
            // Preserve the backend's same-origin check across the local proxy.
            if (request.headers.origin === 'http://' + request.headers.host) {
              outgoing.setHeader('origin', 'http://127.0.0.1:8787')
            } else {
              outgoing.removeHeader('origin')
            }
          })
        },
      },
    },
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
