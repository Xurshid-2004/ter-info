import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Django backend manzili — kerak bo'lsa BACKEND_URL muhit o'zgaruvchisi bilan
// almashtiriladi (masalan 8000-port band bo'lsa: BACKEND_URL=http://localhost:8001)
const backend = process.env.BACKEND_URL ?? 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Django backend (backend/start.cmd) — API va yuklangan rasmlar
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      // `/media/` saytning o'z fayllari (hero-video va h.k.) — proxy qilinmaydi
      '/uploads': { target: backend, changeOrigin: true },
      // Django admin panel va uning statik fayllari (admin sahifadagi havola uchun)
      '/admin': { target: backend, changeOrigin: true },
      '/static': { target: backend, changeOrigin: true },
    },
  },
})
