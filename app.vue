<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
/* ================= BRIGHT HOLOGRAPHIC SCI-LAB DESIGN SYSTEM ================= */
:root {
  --sci-bg-light: #F7F5FF;
  --sci-bg-surface: #FFFFFF;
  --sci-purple: #582C83;
  --sci-violet: #7C3AED;
  --sci-gold: #F59E0B;
  --sci-yellow: #FACC15;
}

html, body {
  margin: 0;
  padding: 0;
  font-family: 'IBM Plex Sans Thai', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #F7F5FF;
  color: #1E1035;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  scroll-behavior: smooth;
}

::selection {
  background: rgba(245, 158, 11, 0.28);
  color: #4C1D95;
}

/* Custom Luminous Scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #EFEAFF;
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #7C3AED 0%, #F59E0B 100%);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #582C83 0%, #D97706 100%);
}

/* Reusable Bright Holographic Grid & Frosted Glass Cards */
.sci-grid-bg {
  background-image:
    linear-gradient(to right, rgba(124, 58, 237, 0.065) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(245, 158, 11, 0.065) 1px, transparent 1px);
  background-size: 44px 44px;
}

.sci-glass {
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(139, 92, 246, 0.2);
}

.sci-card {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(250, 247, 255, 0.9) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(139, 92, 246, 0.2);
  box-shadow:
    0 12px 34px -8px rgba(88, 44, 131, 0.08),
    0 4px 12px -2px rgba(245, 158, 11, 0.04),
    inset 0 1px 0 0 rgba(255, 255, 255, 0.9);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease;
}

.sci-card:hover {
  border-color: rgba(245, 158, 11, 0.75);
  box-shadow:
    0 22px 48px -12px rgba(245, 158, 11, 0.22),
    0 12px 32px -8px rgba(124, 58, 237, 0.16),
    inset 0 1px 0 0 rgba(255, 255, 255, 1);
}

/* Vibrant Royal Purple -> Gold Gradient for Headings on Light Pages */
.sci-text-gradient {
  background: linear-gradient(135deg, #4C1D95 0%, #7C3AED 45%, #D97706 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Radiant Gold Gradient */
.sci-gold-gradient {
  background: linear-gradient(135deg, #D97706 0%, #F59E0B 50%, #7C3AED 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Hero White-Gold Gradient (over vibrant purple-gold Hero stage) */
.sci-hero-gradient {
  background: linear-gradient(135deg, #FFFFFF 0%, #FEF08A 55%, #FBBF24 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
</style>
