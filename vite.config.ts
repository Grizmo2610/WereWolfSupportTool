import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { yamlContent } from './build/yamlContent.ts'

export default defineConfig({
  plugins: [yamlContent(), react(), tailwindcss()],
})
