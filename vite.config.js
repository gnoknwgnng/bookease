import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const GAS_ORIGIN = 'https://script.google.com'
const GAS_PATH   = '/macros/s/AKfycbyegzEK073C-GO5OFTQJpPXIP5oPz5t7xKOMPReBsJrBTb4TvyoPLmy9zMHmClI4fvrbw/exec'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api/gas': {
        target: GAS_ORIGIN,
        changeOrigin: true,
        secure: true,
        followRedirects: true,
        // Rewrite /api/gas → actual GAS path
        rewrite: () => GAS_PATH,
      },
    },
  },
})
