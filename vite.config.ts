import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from /nab-production/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/nab-production/' : '/',
  plugins: [react(), tailwindcss()],
}))
