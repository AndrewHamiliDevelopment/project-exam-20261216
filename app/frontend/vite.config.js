import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      // In Docker the API is reached by its service name.
      '/api': process.env.API_URL || 'http://localhost:8080',
    },
  },
})
