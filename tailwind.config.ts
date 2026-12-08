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
        'rmutp-dark': '#0F172A',
        rmutp: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc5fb',
          400: '#38a5f8',
          500: '#0e87eb',
          600: '#026bc9',
          700: '#0355a2',
          800: '#074885',
          900: '#0c3c6f',
          950: '#082649'
        },
        gold: {
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04'
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'sans-serif'],
        heading: ['Prompt', '"IBM Plex Sans Thai"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      }
    }
  }
}
