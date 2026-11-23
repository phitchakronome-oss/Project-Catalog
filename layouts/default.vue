<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { currentUser, checkAuth } = useAuth()

// Interactive Quantum Cursor Spotlight
const cursorX = ref(0)
const cursorY = ref(0)
const isClient = ref(false)

const onMouseMove = (e: MouseEvent) => {
  cursorX.value = e.clientX
  cursorY.value = e.clientY
}

onMounted(async () => {
  isClient.value = true
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  if (!currentUser.value) {
    await checkAuth()
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('mousemove', onMouseMove)
  }
})
</script>

<template>
  <div class="relative min-h-screen bg-gradient-to-b from-[#F8F6FF] via-[#FDFBFF] to-[#F5F2FF] font-sans text-slate-900 antialiased flex flex-col justify-between overflow-x-hidden selection:bg-amber-400/30 selection:text-purple-950">
    <!-- Layer 0: Bright Holographic Grid & Pastel Purple-Gold Aurora Orbs -->
    <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div class="absolute inset-0 sci-grid-bg opacity-85" />
      <div class="absolute -top-36 -left-36 w-[540px] h-[540px] rounded-full bg-purple-400/20 blur-[130px]" />
      <div class="absolute top-1/4 -right-36 w-[500px] h-[500px] rounded-full bg-amber-300/25 blur-[130px]" />
      <div class="absolute -bottom-36 left-1/3 w-[560px] h-[560px] rounded-full bg-violet-300/20 blur-[140px]" />

      <!-- Ambient Three.js Quantum Particles across all pages -->
      <ClientOnly>
        <SciQuantumCanvas variant="ambient" class="absolute inset-0 w-full h-full opacity-80" />
      </ClientOnly>

      <!-- Interactive Cursor Spotlight Glow (Warm Gold & Soft Violet) -->
      <div
        v-if="isClient"
        class="fixed inset-0 pointer-events-none transition-opacity duration-300"
        :style="{
          background: `radial-gradient(500px circle at ${cursorX}px ${cursorY}px, rgba(245, 158, 11, 0.11), rgba(139, 92, 246, 0.08) 45%, transparent 75%)`
        }"
      />
    </div>

    <Navbar />
    <ToastContainer />

    <div class="relative z-10 pt-[64px] flex-1 flex flex-col">
      <VerifyEmailBanner />
      <div class="flex-1 flex">
        <Sidebar />
        <main class="flex-1 min-w-0 transition-all duration-300">
          <slot />
        </main>
      </div>
    </div>

    <Footer class="relative z-10" />
    <!-- AI Chatbot Assistant Widget -->
    <ChatWidget />
  </div>
</template>
