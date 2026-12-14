import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const checkBlur = () => ({
  name: 'check-blur',
  apply: 'build',
  generateBundle(_, bundle) {
    const css = Object.values(bundle)
      .filter(file => file.fileName.endsWith('.css'))
      .map(file => String(file.source))
      .join('\n')
    const rules = (css.match(/\{[^{}]*\}/g) ?? []).filter(rule => rule.includes('backdrop-filter'))
    const broken = rules.filter(rule => {
      const prefixed = rule.indexOf('-webkit-backdrop-filter:')
      const standard = rule.search(/(?<!-webkit-)backdrop-filter:/)
      return prefixed < 0 || standard < 0 || prefixed > standard
    })
    if (!rules.length) this.error('check-blur: no backdrop-filter left in the built CSS')
    if (broken.length) this.error(`check-blur: -webkit-backdrop-filter must precede backdrop-filter in\n${broken.join('\n')}`)
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), checkBlur()],
    base: env.VITE_BASE_URL || '/',

    build: {
      minify:    'oxc',
      cssMinify: false,
      sourcemap: false,
      rollupOptions: {
        output: {
          chunkFileNames:  'assets/[hash].js',
          entryFileNames:  'assets/[hash].js',
          assetFileNames:  'assets/[hash][extname]',
        },
      },
    },
  }
})
