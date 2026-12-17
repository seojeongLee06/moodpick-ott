import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // './' 기준 상대 경로로 빌드하여 GitHub Pages의 어떤 하위 경로에서도 동작하도록 함
  base: './',
  plugins: [react(), tailwindcss()],
})
