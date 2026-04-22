import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// Плагин для Figma assets
function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  // 🔥 ВАЖНО для Netlify
  base: '/',

  plugins: [
    figmaAssetResolver(),
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // какие файлы можно импортировать как ассеты
  assetsInclude: ['**/*.svg', '**/*.csv'],

  // немного оптимизации (по желанию, но полезно)
  build: {
    outDir: 'dist',
    sourcemap: false,
  },

  server: {
    port: 5173,
    open: true,
  },
})