import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.{js,ts}',
    './plugins/**/*.{js,ts}',
    './app.{js,ts,vue}',
    './app.vue',
    './Error.{js,ts,vue}',
    './error.vue'
  ],
  theme: {
    extend: {
      colors: {
        'brand-yellow': '#F5C400',
        'brand-dark': '#111111',
        'rmutp-violet': '#582C83',
        'rmutp-purple': '#4C1D95',
        'rmutp-gold': '#F59E0B',
        'rmutp-amber': '#D97706',
        'rmutp-dark': '#0F172A'
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'sans-serif'],
        heading: ['Prompt', '"IBM Plex Sans Thai"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      }
    }
  }
}
