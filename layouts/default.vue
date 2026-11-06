<template>
  <div class="min-h-screen bg-[#FAFAF9] font-sans text-slate-900 antialiased flex flex-col justify-between">
    <Navbar />
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
    <!-- AI Chatbot Assistant Widget -->
    <ChatWidget />
  </div>
</template>
