<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
/* ================= GLOBAL FUTURISTIC SCI-LAB DESIGN SYSTEM ================= */
:root {
  --sci-bg-deep: #06030d;
  --sci-bg-surface: #0e071c;
  --sci-purple: #582C83;
  --sci-violet: #8b5cf6;
  --sci-gold: #f59e0b;
  --sci-yellow: #fde047;
}

html, body {
  margin: 0;
  padding: 0;
  font-family: 'IBM Plex Sans Thai', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #06030d;
  color: #f8fafc;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  scroll-behavior: smooth;
}

::selection {
  background: rgba(245, 158, 11, 0.35);
  color: #fef08a;
}

/* Custom Cyber Scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #080412;
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #582C83 0%, #f59e0b 100%);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #7c3aed 0%, #fbbf24 100%);
}

/* Reusable Sci-Lab Glass & Neon Utilities */
.sci-grid-bg {
  background-image:
    linear-gradient(to right, rgba(139, 92, 246, 0.07) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(245, 158, 11, 0.05) 1px, transparent 1px);
  background-size: 44px 44px;
}

.sci-glass {
  background: rgba(17, 10, 34, 0.72);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(168, 85, 247, 0.22);
}

.sci-card {
  background: linear-gradient(145deg, rgba(23, 13, 44, 0.85) 0%, rgba(12, 7, 24, 0.92) 100%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(168, 85, 247, 0.22);
  box-shadow: 0 12px 40px -10px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease;
}

.sci-card:hover {
  border-color: rgba(245, 158, 11, 0.65);
  box-shadow:
    0 20px 50px -12px rgba(245, 158, 11, 0.18),
    0 0 28px -4px rgba(139, 92, 246, 0.28),
    inset 0 1px 0 0 rgba(253, 224, 71, 0.25);
}

.sci-text-gradient {
  background: linear-gradient(135deg, #ffffff 0%, #fde047 48%, #c084fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sci-gold-gradient {
  background: linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #d97706 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

@keyframes sci-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}

.animate-sci-float {
  animation: sci-float 5s ease-in-out infinite;
}
</style>
