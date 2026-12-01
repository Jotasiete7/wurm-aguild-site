import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const supaUrl = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
  const supaKey = env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'emit-gala-supa-env',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'gala-2026/supa-env.js',
            source: `window.__GALA_SUPA__ = ${JSON.stringify({ url: supaUrl, key: supaKey })};\n`,
          })
        },
      },
    ],
    resolve: {
      alias: {
        '@ecossistema-guilda': path.resolve(__dirname, './src/ecossistema-guilda'),
      },
    },
  }
})
