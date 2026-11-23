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
  <div class="relative min-h-screen bg-[#06030d] font-sans text-slate-100 antialiased flex flex-col justify-between overflow-x-hidden selection:bg-amber-500/30 selection:text-amber-200">
    <!-- Layer 0: Deep Cosmic Cyber Grid & Ambient Nebulae -->
    <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div class="absolute inset-0 sci-grid-bg opacity-60" />
      <div class="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-[#582C83]/25 blur-[130px]" />
      <div class="absolute top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-amber-500/12 blur-[140px]" />
      <div class="absolute -bottom-40 left-1/4 w-[560px] h-[560px] rounded-full bg-purple-700/20 blur-[150px]" />

      <!-- Ambient Three.js Quantum Particles across all pages -->
      <ClientOnly>
        <SciQuantumCanvas variant="ambient" class="absolute inset-0 w-full h-full opacity-75" />
      </ClientOnly>

      <!-- Interactive Cursor Spotlight Glow -->
      <div
        v-if="isClient"
        class="fixed inset-0 pointer-events-none transition-opacity duration-300"
        :style="{
          background: `radial-gradient(520px circle at ${cursorX}px ${cursorY}px, rgba(245, 158, 11, 0.065), rgba(139, 92, 246, 0.055) 40%, transparent 75%)`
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
