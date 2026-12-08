// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', 'nuxt-auth-utils'],
  app: {
    head: {
      title: 'RMUTP.SCI',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/images/favicon.png' },
        { rel: 'apple-touch-icon', href: '/images/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600;700&family=Prompt:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap' }
      ]
    }
  },
  tailwindcss: {
    exposeConfig: true,
    viewer: false
  },
  experimental: {
    appManifest: false
  },
  routeRules: {
    // Prerender only static pages that do not depend on frequent DB updates
    '/contact': { prerender: true },
    '/login': { prerender: true },
    // Keep all data-driven and frequently updated pages on real-time SSR
    '/': { ssr: true },
    '/project': { ssr: true },
    '/content/**': { ssr: true },
    '/Allearn_professor': { ssr: true },
    '/Allearn_professor/**': { ssr: true },
    '/Allearn_profile': { ssr: true },
    '/Allearn_uploadui': { ssr: true },
    '/admin': { ssr: true },
    '/verify-email': { ssr: true },
    '/latex-studio': { ssr: true }
  },
  runtimeConfig: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    otpSecret: process.env.OTP_SECRET || '',
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: Number(process.env.SMTP_PORT || 465),
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    smtpFrom: process.env.SMTP_FROM || '',
    public: {
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseKey: process.env.SUPABASE_KEY || ''
    }
  }
})
