<script setup lang="ts">
const isSidebarOpen = useState<boolean>('sidebar_open', () => false)
const { currentUser, checkAuth } = useAuth()

onMounted(async () => {
  if (!currentUser.value) {
    await checkAuth()
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#FAFAF9] font-sans text-slate-900 antialiased flex flex-col justify-between">
    <Navbar />
    <ToastContainer />
    <div class="pt-[57px] flex-1 flex flex-col">
      <VerifyEmailBanner />
      <div class="flex-1 flex">
        <Sidebar />
        <main class="flex-1 min-w-0 transition-all duration-300">
          <slot />
        </main>
      </div>
    </div>
    <Footer />
    <!-- AI Chatbot Assistant Widget -->
    <ChatWidget />
  </div>
</template>
