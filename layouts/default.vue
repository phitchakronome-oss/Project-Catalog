<script setup lang="ts">
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
</script>

<template>
  <div class="min-h-screen bg-[#FAFAF9] font-sans text-slate-900 antialiased flex flex-col justify-between">
    <Navbar />
    <div class="flex-1 flex pt-[57px]">
      <Sidebar />
      <main class="flex-1 min-w-0 transition-all duration-300">
        <slot />
      </main>
    </div>
    <Footer />
    <!-- AI Chatbot Assistant Widget -->
    <ChatWidget />
  </div>
</template>
