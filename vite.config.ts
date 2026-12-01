import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  // GitHub Pages serves this repository below /SkillUp/; local Vite uses /.
  base: command === 'build' ? '/SkillUp/' : '/',
  plugins: [react()],
}))
